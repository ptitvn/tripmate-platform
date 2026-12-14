package vn.tripmate.account;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Locale;
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.tripmate.ai.service.AiUsageService;

@Service
public class GoogleOAuthAccountService {
    public static final String PROVIDER_GOOGLE = "GOOGLE";
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final UserRepository users;
    private final UserOAuthIdentityRepository identities;
    private final OAuthLinkChallengeRepository linkChallenges;
    private final PasswordEncoder passwords;
    private final AiUsageService aiUsageService;

    public GoogleOAuthAccountService(
        UserRepository users,
        UserOAuthIdentityRepository identities,
        OAuthLinkChallengeRepository linkChallenges,
        PasswordEncoder passwords,
        AiUsageService aiUsageService
    ) {
        this.users = users;
        this.identities = identities;
        this.linkChallenges = linkChallenges;
        this.passwords = passwords;
        this.aiUsageService = aiUsageService;
    }

    public record GoogleOidcClaims(
        String issuer,
        String subject,
        String email,
        boolean emailVerified,
        String displayName,
        String pictureUrl
    ) {}

    public record OAuthLoginOutcome(
        String status, // AUTHENTICATED | REQUIRES_LINKING | BLOCKED
        UserAccount user,
        boolean newlyCreated,
        String linkChallengeToken,
        String emailHint,
        String errorCode
    ) {
        public static OAuthLoginOutcome authenticated(UserAccount user, boolean newlyCreated) {
            return new OAuthLoginOutcome("AUTHENTICATED", user, newlyCreated, null, user.getEmail(), null);
        }

        public static OAuthLoginOutcome requiresLinking(String rawToken, String email) {
            return new OAuthLoginOutcome("REQUIRES_LINKING", null, false, rawToken, email, null);
        }

        public static OAuthLoginOutcome blocked(String errorCode) {
            return new OAuthLoginOutcome("BLOCKED", null, false, null, null, errorCode);
        }
    }

    @Transactional
    public OAuthLoginOutcome handleGoogleOidcLogin(GoogleOidcClaims claims) {
        if (claims == null || isBlank(claims.issuer()) || isBlank(claims.subject())) {
            return OAuthLoginOutcome.blocked("invalid_claims");
        }
        if (isBlank(claims.email()) || !claims.emailVerified()) {
            return OAuthLoginOutcome.blocked("email_unverified");
        }

        String issuer = claims.issuer().strip();
        String subject = claims.subject().strip();
        String email = claims.email().strip().toLowerCase(Locale.ROOT);
        String name = !isBlank(claims.displayName())
            ? claims.displayName().strip().substring(0, Math.min(80, claims.displayName().strip().length()))
            : email.substring(0, Math.min(80, email.indexOf('@') > 0 ? email.indexOf('@') : email.length()));
        String picture = !isBlank(claims.pictureUrl()) ? claims.pictureUrl().strip() : null;

        // 1. Lookup strictly by (provider, issuer, subject) — never by email alone
        Optional<UserOAuthIdentity> existingIdentity = identities.findByProviderAndIssuerAndSubject(
            PROVIDER_GOOGLE, issuer, subject
        );
        if (existingIdentity.isPresent()) {
            UserOAuthIdentity identity = existingIdentity.get();
            UserAccount user = users.findById(identity.getUserId()).orElse(null);
            if (user == null || !user.isActive()) {
                return OAuthLoginOutcome.blocked("account_suspended");
            }
            user.syncOAuthProfileIfNotCustomized(name, picture);
            user.touchLastActive(Instant.now());
            users.saveAndFlush(user);

            identity.touchLogin(email, picture);
            identities.saveAndFlush(identity);

            // Idempotent check: ensures quota exists without ever granting duplicate credits
            aiUsageService.getQuotaStatus(user.getId());
            return OAuthLoginOutcome.authenticated(user, false);
        }

        // 2. Check if email already belongs to an existing TripMate account
        Optional<UserAccount> existingByEmail = users.findByEmail(email);
        if (existingByEmail.isPresent()) {
            UserAccount existing = existingByEmail.get();
            if (!existing.isActive()) {
                return OAuthLoginOutcome.blocked("account_suspended");
            }
            // Do NOT auto-merge; require explicit password verification via single-use challenge
            String rawToken = generateSecureToken();
            OAuthLinkChallenge challenge = new OAuthLinkChallenge(
                sha256Hex(rawToken),
                PROVIDER_GOOGLE,
                issuer,
                subject,
                email,
                name,
                picture,
                Instant.now().plus(10, ChronoUnit.MINUTES)
            );
            linkChallenges.saveAndFlush(challenge);
            return OAuthLoginOutcome.requiresLinking(rawToken, email);
        }

        // 3. First-time Google user: create USER account (never ADMIN) with strong random unguessable hash
        String randomSecret = generateSecureToken();
        UserAccount created = UserAccount.createOAuthUser(
            name,
            email,
            passwords.encode(randomSecret),
            PROVIDER_GOOGLE,
            picture
        );
        created.touchLastActive(Instant.now());
        UserAccount savedUser = users.saveAndFlush(created);

        identities.saveAndFlush(new UserOAuthIdentity(
            savedUser.getId(),
            PROVIDER_GOOGLE,
            issuer,
            subject,
            email,
            true,
            picture
        ));

        // Initialize AI Credit Wallet once per new account
        aiUsageService.getQuotaStatus(savedUser.getId());
        return OAuthLoginOutcome.authenticated(savedUser, true);
    }

    @Transactional
    public UserAccount completeAccountLinking(String rawChallengeToken, String currentPassword) {
        if (isBlank(rawChallengeToken) || isBlank(currentPassword)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng nhập mật khẩu để xác nhận liên kết tài khoản.");
        }
        OAuthLinkChallenge challenge = linkChallenges.findByTokenHash(sha256Hex(rawChallengeToken.strip()))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Phiên liên kết Google không hợp lệ hoặc đã hết hạn."));

        Instant now = Instant.now();
        if (!challenge.isValid(now)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Phiên liên kết Google đã hết hạn hoặc đã được sử dụng. Vui lòng thử lại.");
        }

        UserAccount user = users.findByEmail(challenge.getEmail())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản tương ứng."));
        if (!user.isActive()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Tài khoản này đang bị tạm khóa và không thể liên kết.");
        }
        if (!user.isHasPassword() || !passwords.matches(currentPassword, user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Mật khẩu tài khoản TripMate không chính xác.");
        }

        if (!identities.existsByUserIdAndProvider(user.getId(), challenge.getProvider())) {
            identities.saveAndFlush(new UserOAuthIdentity(
                user.getId(),
                challenge.getProvider(),
                challenge.getIssuer(),
                challenge.getSubject(),
                challenge.getEmail(),
                true,
                challenge.getPictureUrl()
            ));
        }

        user.markOAuthLinked(challenge.getProvider());
        user.syncOAuthProfileIfNotCustomized(challenge.getDisplayName(), challenge.getPictureUrl());
        user.touchLastActive(now);
        users.saveAndFlush(user);

        challenge.consume();
        linkChallenges.saveAndFlush(challenge);

        // Keep existing credits and data intact (no duplicate welcome credits)
        aiUsageService.getQuotaStatus(user.getId());
        return user;
    }

    public static String generateSecureToken() {
        byte[] bytes = new byte[32];
        SECURE_RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    public static String sha256Hex(String value) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(md.digest(value.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 unavailable", e);
        }
    }

    private static boolean isBlank(String s) {
        return s == null || s.isBlank();
    }
}
