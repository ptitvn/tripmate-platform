package vn.tripmate.account;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Locale;
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class PasswordResetService {
    private static final int MAX_REQUESTS_PER_HOUR = 3;
    private static final long TOKEN_TTL_MINUTES = 15;

    private final UserRepository users;
    private final PasswordResetTokenRepository resetTokens;
    private final PasswordEncoder passwords;
    private final MailDeliveryService mailDelivery;
    private final PasswordPolicyValidator passwordPolicy;

    public PasswordResetService(
        UserRepository users,
        PasswordResetTokenRepository resetTokens,
        PasswordEncoder passwords,
        MailDeliveryService mailDelivery,
        PasswordPolicyValidator passwordPolicy
    ) {
        this.users = users;
        this.resetTokens = resetTokens;
        this.passwords = passwords;
        this.mailDelivery = mailDelivery;
        this.passwordPolicy = passwordPolicy;
    }

    public boolean isMailConfigured() {
        return mailDelivery.isConfigured();
    }

    public record ForgotPasswordResponse(
        boolean accepted,
        boolean emailSent,
        boolean mailConfigured,
        String message
    ) {}

    @Transactional
    public ForgotPasswordResponse requestPasswordReset(String rawEmail) {
        if (rawEmail == null || rawEmail.isBlank() || !rawEmail.contains("@")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng nhập địa chỉ email hợp lệ.");
        }
        String email = rawEmail.strip().toLowerCase(Locale.ROOT);

        // Do not fake email delivery when SMTP provider is not configured (outside dev/test fallback log)
        if (!isMailConfigured() && !mailDelivery.isDevOrTestProfile()) {
            return new ForgotPasswordResponse(
                false,
                false,
                false,
                "Hệ thống chưa cấu hình máy chủ gửi email (SMTP). Chức năng gửi liên kết đặt lại mật khẩu qua email tạm thời chưa khả dụng."
            );
        }

        Optional<UserAccount> userOpt = users.findByEmail(email);
        if (userOpt.isPresent()) {
            UserAccount user = userOpt.get();
            if (user.isActive()) {
                Instant oneHourAgo = Instant.now().minus(1, ChronoUnit.HOURS);
                long recentCount = resetTokens.countByUserIdAndCreatedAtAfter(user.getId(), oneHourAgo);
                if (recentCount < MAX_REQUESTS_PER_HOUR) {
                    String rawToken = issueTokenForUser(user.getId());
                    String link = mailDelivery.buildFrontendLink("/reset-password?token=" + rawToken);
                    mailDelivery.sendActionEmail(
                        user.getEmail(),
                        "TripMate AI — Đặt lại mật khẩu tài khoản",
                        "Yêu cầu đặt lại mật khẩu",
                        "Bạn vừa yêu cầu đặt lại mật khẩu cho tài khoản TripMate AI. Nhấn nút bên dưới để tạo mật khẩu mới (chỉ sử dụng một lần).",
                        "Đặt lại mật khẩu",
                        link,
                        "Liên kết có hiệu lực trong vòng 15 phút. Nếu bạn không yêu cầu thao tác này, hãy bỏ qua email."
                    );
                }
            }
        }

        // Generic response ALWAYS: never disclose whether the email is registered
        return new ForgotPasswordResponse(
            true,
            isMailConfigured(),
            isMailConfigured(),
            "Nếu địa chỉ email đã được đăng ký, hướng dẫn đặt lại mật khẩu (hiệu lực 15 phút) đã được gửi tới hộp thư của bạn."
        );
    }

    @Transactional
    public String issueTokenForUser(Long userId) {
        // Invalidate previous unused reset tokens so only the latest link works
        resetTokens.findByUserIdAndUsedAtIsNull(userId).forEach(prev -> {
            prev.markUsed();
            resetTokens.save(prev);
        });
        String rawToken = GoogleOAuthAccountService.generateSecureToken();
        PasswordResetToken entity = new PasswordResetToken(
            userId,
            GoogleOAuthAccountService.sha256Hex(rawToken),
            Instant.now().plus(TOKEN_TTL_MINUTES, ChronoUnit.MINUTES)
        );
        resetTokens.saveAndFlush(entity);
        return rawToken;
    }

    @Transactional
    public void confirmPasswordReset(String rawToken, String newPassword) {
        if (rawToken == null || rawToken.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Liên kết đặt lại mật khẩu không hợp lệ.");
        }

        PasswordResetToken token = resetTokens.findByTokenHashForUpdate(GoogleOAuthAccountService.sha256Hex(rawToken.strip()))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn."));

        Instant now = Instant.now();
        if (!token.isUsable(now)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Liên kết đặt lại mật khẩu đã hết hạn hoặc đã được sử dụng.");
        }

        UserAccount user = users.findById(token.getUserId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tài khoản không tồn tại."));
        if (!user.isActive()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Tài khoản đang bị khóa, không thể đặt lại mật khẩu.");
        }

        passwordPolicy.validate(newPassword, user.getEmail(), user.getName());
        user.changePasswordHash(passwords.encode(newPassword));
        users.saveAndFlush(user);

        token.markUsed();
        resetTokens.saveAndFlush(token);
    }
}
