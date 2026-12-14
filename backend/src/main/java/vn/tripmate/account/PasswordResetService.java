package vn.tripmate.account;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Locale;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class PasswordResetService {
    private static final Logger log = LoggerFactory.getLogger(PasswordResetService.class);
    private static final int MAX_REQUESTS_PER_HOUR = 3;
    private static final long TOKEN_TTL_MINUTES = 15;

    private final UserRepository users;
    private final PasswordResetTokenRepository resetTokens;
    private final PasswordEncoder passwords;
    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final boolean mailEnabled;
    private final String mailFrom;
    private final String frontendUrl;

    public PasswordResetService(
        UserRepository users,
        PasswordResetTokenRepository resetTokens,
        PasswordEncoder passwords,
        ObjectProvider<JavaMailSender> mailSenderProvider,
        @Value("${tripmate.mail.enabled:false}") boolean mailEnabled,
        @Value("${tripmate.mail.from:no-reply@tripmate.vn}") String mailFrom,
        @Value("${tripmate.frontend.url:http://localhost:3000}") String frontendUrl
    ) {
        this.users = users;
        this.resetTokens = resetTokens;
        this.passwords = passwords;
        this.mailSenderProvider = mailSenderProvider;
        this.mailEnabled = mailEnabled;
        this.mailFrom = mailFrom;
        this.frontendUrl = frontendUrl;
    }

    public boolean isMailConfigured() {
        return mailEnabled && mailSenderProvider.getIfAvailable() != null;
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

        // Do not fake email delivery when SMTP provider is not configured
        if (!isMailConfigured()) {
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
                    sendResetEmail(user.getEmail(), rawToken);
                }
            }
        }

        // Generic response: never disclose whether the email is registered
        return new ForgotPasswordResponse(
            true,
            true,
            true,
            "Nếu địa chỉ email đã được đăng ký, hướng dẫn đặt lại mật khẩu (hiệu lực 15 phút) đã được gửi tới hộp thư của bạn."
        );
    }

    @Transactional
    public String issueTokenForUser(Long userId) {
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
        validatePasswordStrength(newPassword);

        PasswordResetToken token = resetTokens.findByTokenHash(GoogleOAuthAccountService.sha256Hex(rawToken.strip()))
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

        user.changePasswordHash(passwords.encode(newPassword));
        users.saveAndFlush(user);

        token.markUsed();
        resetTokens.saveAndFlush(token);
    }

    private void sendResetEmail(String toEmail, String rawToken) {
        try {
            JavaMailSender sender = mailSenderProvider.getIfAvailable();
            if (sender == null) return;
            String base = frontendUrl.endsWith("/") ? frontendUrl.substring(0, frontendUrl.length() - 1) : frontendUrl;
            String link = base + "/reset-password?token=" + rawToken;
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom(mailFrom);
            msg.setTo(toEmail);
            msg.setSubject("TripMate AI — Đặt lại mật khẩu tài khoản");
            msg.setText(
                "Xin chào,\n\n"
                    + "Bạn vừa yêu cầu đặt lại mật khẩu tài khoản TripMate AI.\n"
                    + "Vui lòng mở liên kết sau trong vòng 15 phút (chỉ sử dụng một lần):\n"
                    + link + "\n\n"
                    + "Nếu bạn không yêu cầu thao tác này, hãy bỏ qua email này.\n"
            );
            sender.send(msg);
        } catch (Exception ex) {
            log.warn("Failed to send password reset email: {}", ex.getClass().getSimpleName());
        }
    }

    private static void validatePasswordStrength(String password) {
        if (password == null || password.length() < 8) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mật khẩu mới phải có ít nhất 8 ký tự.");
        }
        if (password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mật khẩu mới vượt quá 72 byte UTF-8.");
        }
    }
}
