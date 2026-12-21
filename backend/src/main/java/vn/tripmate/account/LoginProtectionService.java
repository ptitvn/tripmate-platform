package vn.tripmate.account;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Locale;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * A2 Login Lockout + Timing-Safe Verification:
 * - Always performs a BCrypt comparison even when the email does not exist or account is locked.
 * - After maxFailedAttempts consecutive failures, locks the account for lockoutMinutes (auto-unlocks).
 * - Always throws the same generic message to prevent email enumeration.
 */
@Service
public class LoginProtectionService {
    private static final String GENERIC_ERROR = "Email hoặc mật khẩu không đúng.";

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final String dummyHash;
    private final int maxFailedAttempts;
    private final int lockoutMinutes;

    public LoginProtectionService(
        UserRepository users,
        PasswordEncoder passwordEncoder,
        @Value("${AUTH_MAX_FAILED_ATTEMPTS:5}") int maxFailedAttempts,
        @Value("${AUTH_LOCKOUT_MINUTES:15}") int lockoutMinutes
    ) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.dummyHash = passwordEncoder.encode("tripmate-timing-safe-dummy-password-value");
        this.maxFailedAttempts = Math.max(3, maxFailedAttempts);
        this.lockoutMinutes = Math.max(1, lockoutMinutes);
    }

    @Transactional(noRollbackFor = BadCredentialsException.class)
    public UserAccount authenticate(String rawEmail, String rawPassword) {
        String email = rawEmail == null ? "" : rawEmail.trim().toLowerCase(Locale.ROOT);
        String password = rawPassword == null ? "" : rawPassword;
        Instant now = Instant.now();

        Optional<UserAccount> userOpt = users.findByEmail(email);
        if (userOpt.isEmpty()) {
            // Timing protection: always run BCrypt verification even when user does not exist
            passwordEncoder.matches(password, dummyHash);
            throw new BadCredentialsException(GENERIC_ERROR);
        }

        UserAccount user = userOpt.get();
        if (!user.isActive() || user.isLocked(now)) {
            passwordEncoder.matches(password, dummyHash);
            throw new BadCredentialsException(GENERIC_ERROR);
        }

        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            user.recordFailedLogin(maxFailedAttempts, now.plus(lockoutMinutes, ChronoUnit.MINUTES));
            users.saveAndFlush(user);
            throw new BadCredentialsException(GENERIC_ERROR);
        }

        user.clearLoginFailures();
        user.touchLastActive(now);
        return users.saveAndFlush(user);
    }
}
