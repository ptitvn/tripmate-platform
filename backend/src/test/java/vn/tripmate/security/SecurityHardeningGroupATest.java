package vn.tripmate.security;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.web.server.ResponseStatusException;
import vn.tripmate.account.*;
import vn.tripmate.ai.service.AiUsageService;
import vn.tripmate.exception.BusinessException;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;

@SpringBootTest
@ActiveProfiles("test")
@TestPropertySource(properties = {
    "spring.datasource.url=jdbc:h2:mem:tripmate_hardening_a;MODE=PostgreSQL;DB_CLOSE_DELAY=-1",
    "tripmate.auth.require-email-verification=true"
})
class SecurityHardeningGroupATest {

    @Autowired private AccountService accountService;
    @Autowired private UserRepository userRepository;
    @Autowired private LoginProtectionService loginProtection;
    @Autowired private PasswordPolicyValidator passwordPolicy;
    @Autowired private EmailVerificationService emailVerification;
    @Autowired private AiUsageService aiUsageService;
    @Autowired private InMemoryRateLimitStore rateLimitStore;
    @Autowired private ClientIpResolver clientIpResolver;

    @Test
    void a1_rateLimiterBlocksAfterThresholdAndProtectsAgainstXffSpoofing() {
        rateLimitStore.clearAll();
        String key = "test:ip:1.2.3.4";
        assertThat(rateLimitStore.checkAndIncrement(key, 3, Duration.ofMinutes(1)).allowed()).isTrue();
        assertThat(rateLimitStore.checkAndIncrement(key, 3, Duration.ofMinutes(1)).allowed()).isTrue();
        assertThat(rateLimitStore.checkAndIncrement(key, 3, Duration.ofMinutes(1)).allowed()).isTrue();
        RateLimitStore.Decision blocked = rateLimitStore.checkAndIncrement(key, 3, Duration.ofMinutes(1));
        assertThat(blocked.allowed()).isFalse();
        assertThat(blocked.retryAfterSeconds()).isGreaterThan(0);

        // Untrusted remote IP MUST NOT spoof X-Forwarded-For
        MockHttpServletRequest untrusted = new MockHttpServletRequest();
        untrusted.setRemoteAddr("203.0.113.99");
        untrusted.addHeader("X-Forwarded-For", "198.51.100.1");
        assertThat(clientIpResolver.resolve(untrusted)).isEqualTo("203.0.113.99");

        // Trusted loopback proxy MAY forward valid client IP
        MockHttpServletRequest trusted = new MockHttpServletRequest();
        trusted.setRemoteAddr("127.0.0.1");
        trusted.addHeader("X-Forwarded-For", "198.51.100.5, 10.0.0.1");
        assertThat(clientIpResolver.resolve(trusted)).isEqualTo("198.51.100.5");
    }

    @Test
    void a2_loginLockoutAndGenericErrorPreventEnumeration() {
        String email = "lockout-" + UUID.randomUUID().toString().substring(0, 8) + "@tripmate.local";
        accountService.register(new RegisterRequest("Lock Test", email, "TripMate!Strong99", true, "2026-12"));

        // Non-existent user throws identical generic error
        BadCredentialsException exMissing = assertThrows(BadCredentialsException.class, () ->
            loginProtection.authenticate("nonexistent@tripmate.local", "WrongPass123!"));
        assertThat(exMissing.getMessage()).isEqualTo("Email hoặc mật khẩu không đúng.");

        // 5 consecutive failures lock account
        for (int i = 0; i < 5; i++) {
            BadCredentialsException ex = assertThrows(BadCredentialsException.class, () ->
                loginProtection.authenticate(email, "WrongPass123!"));
            assertThat(ex.getMessage()).isEqualTo("Email hoặc mật khẩu không đúng.");
        }
        UserAccount locked = userRepository.findByEmail(email).orElseThrow();
        assertThat(locked.isLocked(Instant.now())).isTrue();

        // Even correct password is rejected while locked
        assertThrows(BadCredentialsException.class, () ->
            loginProtection.authenticate(email, "TripMate!Strong99"));
    }

    @Test
    void a3_unverifiedAccountBlockedFromFreeAiCreditsUntilVerified() {
        String email = "verify-" + UUID.randomUUID().toString().substring(0, 8) + "@tripmate.local";
        UserDto created = accountService.register(new RegisterRequest("Verify Test", email, "TripMate!Verify99", true, "2026-12"));
        assertThat(created.emailVerified()).isFalse();
        assertThat(aiUsageService.getQuotaStatus(created.id()).creditsRemaining()).isZero();

        BusinessException aiBlocked = assertThrows(BusinessException.class, () ->
            aiUsageService.reserveCreditOrThrow(created.id(), 1));
        assertThat(aiBlocked.getCode()).isEqualTo("EMAIL_NOT_VERIFIED");

        // Issue & consume single-use SHA-256 verification token
        UserAccount acc = userRepository.findById(created.id()).orElseThrow();
        String rawToken = emailVerification.issueAndSendVerificationEmail(acc);
        UserDto verified = emailVerification.confirmVerification(rawToken);
        assertThat(verified.emailVerified()).isTrue();
        assertThat(aiUsageService.getQuotaStatus(created.id()).creditsRemaining()).isGreaterThan(0);

        // Reusing the same token must fail
        assertThrows(ResponseStatusException.class, () -> emailVerification.confirmVerification(rawToken));
    }

    @Test
    void a5_passwordPolicyBlocksShortCommonEmailNameAndOversizedUtf8() {
        assertThrows(ResponseStatusException.class, () -> passwordPolicy.validate("Short!1", "u@tripmate.vn", "Test User"));
        assertThrows(ResponseStatusException.class, () -> passwordPolicy.validate("password123", "u@tripmate.vn", "Test User"));
        assertThrows(ResponseStatusException.class, () -> passwordPolicy.validate("myuser1234", "myuser1234@tripmate.vn", "Other"));
        assertThrows(ResponseStatusException.class, () -> passwordPolicy.validate("NguyenVanA", "other@tripmate.vn", "Nguyen Van A"));
        String tooManyBytes = "é".repeat(40); // 80 UTF-8 bytes > 72
        assertThat(tooManyBytes.getBytes(StandardCharsets.UTF_8).length).isGreaterThan(72);
        assertThrows(ResponseStatusException.class, () -> passwordPolicy.validate(tooManyBytes, "u@tripmate.vn", "Test"));
        passwordPolicy.validate("TripMate!Safe2026#", "u@tripmate.vn", "Test User");
    }

    @Test
    void a6_changePasswordUpdatesTimestampToRevokeOldSessions() {
        String email = "pwdrev-" + UUID.randomUUID().toString().substring(0, 8) + "@tripmate.local";
        accountService.register(new RegisterRequest("Pwd Rev", email, "TripMate!OldPass99", true, "2026-12"));
        assertThat(userRepository.findByEmail(email).orElseThrow().getPasswordChangedAt()).isNull();

        accountService.changePassword(email, "TripMate!OldPass99", "TripMate!NewPass88");
        assertThat(userRepository.findByEmail(email).orElseThrow().getPasswordChangedAt()).isNotNull();
    }
}
