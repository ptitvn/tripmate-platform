package vn.tripmate.account;

import jakarta.annotation.PostConstruct;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Locale;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.tripmate.ai.service.AiUsageService;

@Service
public class EmailVerificationService {
    private static final Logger log = LoggerFactory.getLogger(EmailVerificationService.class);
    private static final long TOKEN_TTL_HOURS = 24;
    private static final int MAX_RESENDS_PER_HOUR = 3;

    private final UserRepository users;
    private final EmailVerificationTokenRepository tokens;
    private final MailDeliveryService mailDelivery;
    private final AiUsageService aiUsageService;
    private final boolean requireEmailVerification;

    public EmailVerificationService(
        UserRepository users,
        EmailVerificationTokenRepository tokens,
        MailDeliveryService mailDelivery,
        AiUsageService aiUsageService,
        @Value("${tripmate.auth.require-email-verification:true}") boolean requireEmailVerification
    ) {
        this.users = users;
        this.tokens = tokens;
        this.mailDelivery = mailDelivery;
        this.aiUsageService = aiUsageService;
        this.requireEmailVerification = requireEmailVerification;
    }

    @PostConstruct
    void warnIfVerificationRequiredWithoutMail() {
        if (requireEmailVerification && !mailDelivery.isConfigured()
            && (mailDelivery.isProdProfile() || mailDelivery.isPostgresProfile())) {
            log.warn("Email verification is REQUIRED (AUTH_REQUIRE_EMAIL_VERIFICATION=true) but SMTP is NOT configured (MAIL_ENABLED=false or missing JavaMailSender). Email-registered users cannot verify and will be blocked from AI Credits until SMTP is configured or Google OAuth is used.");
        }
    }

    public boolean isRequired() {
        return requireEmailVerification;
    }

    public boolean isEmailVerificationAvailable() {
        return mailDelivery.isConfigured();
    }

    public record ResendVerificationResponse(
        boolean accepted,
        boolean mailConfigured,
        String message
    ) {}

    @Transactional
    public String issueAndSendVerificationEmail(UserAccount user) {
        // Invalidate previous unused verification tokens for this user before issuing a new one
        tokens.findByUserIdAndUsedAtIsNull(user.getId()).forEach(prev -> {
            prev.markUsed();
            tokens.save(prev);
        });
        String rawToken = GoogleOAuthAccountService.generateSecureToken();
        EmailVerificationToken entity = new EmailVerificationToken(
            user.getId(),
            GoogleOAuthAccountService.sha256Hex(rawToken),
            Instant.now().plus(TOKEN_TTL_HOURS, ChronoUnit.HOURS)
        );
        tokens.saveAndFlush(entity);

        String link = mailDelivery.buildFrontendLink("/verify-email?token=" + rawToken);
        mailDelivery.sendActionEmail(
            user.getEmail(),
            "TripMate AI — Xác minh địa chỉ email của bạn",
            "Xác minh email tài khoản TripMate AI",
            "Cảm ơn bạn đã đăng ký TripMate AI. Hãy xác minh email để nhận gói AI Credits miễn phí và sử dụng đầy đủ trợ lý lập lịch trình.",
            "Xác minh email",
            link,
            "Liên kết có hiệu lực 24 giờ và chỉ sử dụng một lần. Nếu bạn không đăng ký tài khoản này, vui lòng bỏ qua email."
        );
        return rawToken;
    }

    @Transactional
    public ResendVerificationResponse resendVerification(String rawEmail) {
        if (rawEmail == null || rawEmail.isBlank() || !rawEmail.contains("@")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng nhập địa chỉ email hợp lệ.");
        }
        String email = rawEmail.strip().toLowerCase(Locale.ROOT);
        Optional<UserAccount> userOpt = users.findByEmail(email);
        if (userOpt.isPresent()) {
            UserAccount user = userOpt.get();
            if (user.isActive() && !user.isEmailVerified()) {
                long recent = tokens.countByUserIdAndCreatedAtAfter(user.getId(), Instant.now().minus(1, ChronoUnit.HOURS));
                if (recent < MAX_RESENDS_PER_HOUR) {
                    issueAndSendVerificationEmail(user);
                }
            }
        }
        // Generic response — never reveal whether an account exists
        return new ResendVerificationResponse(
            true,
            mailDelivery.isConfigured(),
            mailDelivery.isConfigured()
                ? "Nếu tài khoản tồn tại và chưa được xác minh, email xác minh mới đã được gửi."
                : "Máy chủ gửi email (SMTP) chưa được cấu hình. Vui lòng liên hệ quản trị viên để xác minh."
        );
    }

    @Transactional
    public UserDto confirmVerification(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mã xác minh email không hợp lệ.");
        }
        EmailVerificationToken token = tokens.findByTokenHashForUpdate(GoogleOAuthAccountService.sha256Hex(rawToken.strip()))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Liên kết xác minh không hợp lệ hoặc đã hết hạn."));
        if (!token.isUsable(Instant.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Liên kết xác minh đã hết hạn hoặc đã được sử dụng.");
        }
        UserAccount user = users.findById(token.getUserId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tài khoản không tồn tại."));
        if (!user.isActive()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Tài khoản hiện đang bị khóa.");
        }
        user.markEmailVerified();
        users.saveAndFlush(user);
        token.markUsed();
        tokens.saveAndFlush(token);

        // Grant free AI quota idempotently once email is verified
        aiUsageService.getQuotaStatus(user.getId());
        return UserDto.from(user);
    }
}
