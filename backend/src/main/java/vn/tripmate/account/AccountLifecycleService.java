package vn.tripmate.account;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.tripmate.ai.repository.AiCreditTransactionRepository;
import vn.tripmate.ai.repository.UserTravelPreferenceRepository;
import vn.tripmate.favorite.Favorite;
import vn.tripmate.favorite.FavoriteRepository;
import vn.tripmate.trip.Trip;
import vn.tripmate.trip.TripRepository;
import vn.tripmate.trip.entity.TripCollaborator;
import vn.tripmate.trip.repository.TripCollaboratorRepository;
import vn.tripmate.utilities.repository.UserNotificationRepository;

/**
 * C3 Account Deletion (Anonymization) & Personal Data Export (JSON).
 * Preserves shared trip and financial ledger integrity by blocking deletion when the user still owns
 * a shared trip with other collaborators, and anonymizes the user record instead of hard-deleting.
 */
@Service
public class AccountLifecycleService {

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final PasswordResetTokenRepository resetTokens;
    private final EmailVerificationTokenRepository verifTokens;
    private final UserOAuthIdentityRepository oauthIdentities;
    private final UserTravelPreferenceRepository preferences;
    private final FavoriteRepository favorites;
    private final UserNotificationRepository notifications;
    private final TripRepository trips;
    private final TripCollaboratorRepository collaborators;
    private final AiCreditTransactionRepository creditTransactions;

    public AccountLifecycleService(
        UserRepository users,
        PasswordEncoder passwordEncoder,
        PasswordResetTokenRepository resetTokens,
        EmailVerificationTokenRepository verifTokens,
        UserOAuthIdentityRepository oauthIdentities,
        UserTravelPreferenceRepository preferences,
        FavoriteRepository favorites,
        UserNotificationRepository notifications,
        TripRepository trips,
        TripCollaboratorRepository collaborators,
        AiCreditTransactionRepository creditTransactions
    ) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.resetTokens = resetTokens;
        this.verifTokens = verifTokens;
        this.oauthIdentities = oauthIdentities;
        this.preferences = preferences;
        this.favorites = favorites;
        this.notifications = notifications;
        this.trips = trips;
        this.collaborators = collaborators;
        this.creditTransactions = creditTransactions;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> exportMyData(String email) {
        UserAccount user = users.findByEmail(email)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Tài khoản không tồn tại."));

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("exportedAt", Instant.now().toString());
        out.put("profile", UserDto.from(user));
        out.put("favorites", favorites.findAllByOwnerId(user.getId()).stream().map(Favorite::getPlaceSlug).toList());
        out.put("trips", trips.findAllByOwnerIdOrderByIdDesc(user.getId()).stream().map(t -> Map.of(
            "id", t.getId(),
            "title", t.getTitle(),
            "destination", t.getDestination(),
            "startDate", t.getStartDate().toString(),
            "endDate", t.getEndDate().toString(),
            "budgetVnd", t.getBudgetVnd(),
            "status", t.getStatus()
        )).toList());
        out.put("creditTransactions", creditTransactions.findTop50ByUserIdOrderByCreatedAtDesc(user.getId()).stream().map(tx -> Map.of(
            "id", tx.getId(),
            "type", tx.getTransactionType(),
            "amount", tx.getAmount(),
            "balanceBefore", tx.getBalanceBefore(),
            "balanceAfter", tx.getBalanceAfter(),
            "description", tx.getDescription() != null ? tx.getDescription() : "",
            "createdAt", tx.getCreatedAt().toString()
        )).toList());
        return out;
    }

    @Transactional
    public void deleteAndAnonymize(String email, String confirmPassword, String confirmPhrase) {
        UserAccount user = users.findByEmail(email)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Tài khoản không tồn tại."));

        if (user.isHasPassword()) {
            if (confirmPassword == null || !passwordEncoder.matches(confirmPassword, user.getPasswordHash())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mật khẩu xác nhận không chính xác.");
            }
        } else {
            if (!"XOA TAI KHOAN".equalsIgnoreCase(confirmPhrase == null ? "" : confirmPhrase.trim())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng nhập chính xác \"XOA TAI KHOAN\" để xác nhận xóa.");
            }
        }

        // Prevent breaking shared trips still owned by this user
        List<Trip> ownedTrips = trips.findAllByOwnerIdOrderByIdDesc(user.getId());
        for (Trip trip : ownedTrips) {
            List<TripCollaborator> collabs = collaborators.findAllByTripIdOrderByIdAsc(trip.getId());
            boolean hasOtherActiveMembers = collabs.stream()
                .anyMatch(c -> c.getUserId() != null && !c.getUserId().equals(user.getId()) && "ACTIVE".equalsIgnoreCase(c.getStatus()));
            if (hasOtherActiveMembers) {
                throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Bạn đang là chủ sở hữu chuyến đi chung \"" + trip.getTitle()
                        + "\" còn thành viên khác. Vui lòng xóa/chuyển quyền thành viên trước khi xóa tài khoản."
                );
            }
        }

        // Delete personal credentials & ephemeral personal records
        resetTokens.deleteByUserId(user.getId());
        verifTokens.deleteByUserId(user.getId());
        oauthIdentities.deleteByUserId(user.getId());
        preferences.findById(user.getId()).ifPresent(preferences::delete);
        favorites.findAllByOwnerId(user.getId()).forEach(favorites::delete);
        notifications.findTop100ByUserIdOrderByCreatedAtDescIdDesc(user.getId()).forEach(notifications::delete);

        // Anonymize account while keeping shared ledger/trip foreign keys intact
        String randomHash = passwordEncoder.encode(UUID.randomUUID().toString() + UUID.randomUUID());
        user.anonymizeAccount(randomHash);
        users.saveAndFlush(user);
    }
}
