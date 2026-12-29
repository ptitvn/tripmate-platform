package vn.tripmate.trip.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import vn.tripmate.exception.BusinessException;
import vn.tripmate.trip.Trip;
import vn.tripmate.trip.TripRepository;
import vn.tripmate.trip.entity.TripCollaborator;
import vn.tripmate.trip.repository.TripCollaboratorRepository;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Optional;

@Service
public class TripAuthorizationService {
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final TripRepository tripRepo;
    private final TripCollaboratorRepository collabRepo;

    public TripAuthorizationService(TripRepository tripRepo, TripCollaboratorRepository collabRepo) {
        this.tripRepo = tripRepo;
        this.collabRepo = collabRepo;
    }

    public record AuthorizedTrip(Trip trip, String role) {}

    public Optional<String> resolveRole(Long userId, Trip trip) {
        if (trip.getOwnerId().equals(userId)) {
            return Optional.of("OWNER");
        }
        return collabRepo.findByTripIdAndUserId(trip.getId(), userId)
            .filter(c -> "ACTIVE".equals(c.getStatus()))
            .map(TripCollaborator::getRole);
    }

    public boolean isActiveParticipant(Trip trip, Long userId) {
        if (userId == null) return false;
        return resolveRole(userId, trip).isPresent();
    }

    public AuthorizedTrip requireView(Long userId, Long tripId) {
        Trip trip = tripRepo.findById(tripId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "TRIP_NOT_FOUND", "Không tìm thấy chuyến đi."));
        String role = resolveRole(userId, trip)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "TRIP_NOT_FOUND", "Không tìm thấy chuyến đi hoặc bạn không có quyền truy cập."));
        return new AuthorizedTrip(trip, role);
    }

    public AuthorizedTrip requireEdit(Long userId, Long tripId) {
        AuthorizedTrip auth = requireView(userId, tripId);
        if (!"OWNER".equals(auth.role()) && !"EDITOR".equals(auth.role())) {
            throw new BusinessException(HttpStatus.FORBIDDEN, "TRIP_EDIT_FORBIDDEN", "Bạn chỉ có quyền xem (VIEWER), không thể chỉnh sửa chuyến đi này.");
        }
        return auth;
    }

    public AuthorizedTrip requireOwner(Long userId, Long tripId) {
        AuthorizedTrip auth = requireView(userId, tripId);
        if (!"OWNER".equals(auth.role())) {
            throw new BusinessException(HttpStatus.FORBIDDEN, "TRIP_OWNER_REQUIRED", "Chỉ chủ sở hữu (OWNER) mới được phép thực hiện thao tác này.");
        }
        return auth;
    }

    /**
     * Khóa PESSIMISTIC_WRITE hàng trips để tuần tự hóa các thao tác công nợ (G4) trong cùng giao dịch.
     */
    public Trip lockTripForUpdate(Long tripId) {
        return tripRepo.findByIdForUpdate(tripId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "TRIP_NOT_FOUND", "Không tìm thấy chuyến đi."));
    }

    public String generateSecureToken() {
        byte[] bytes = new byte[32];
        SECURE_RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    public String sha256Hex(String rawToken) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] hash = md.digest(rawToken.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (Exception e) {
            throw new IllegalStateException("SHA-256 unavailable", e);
        }
    }
}
