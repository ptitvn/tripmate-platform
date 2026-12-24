package vn.tripmate.account;

import java.util.Locale;
import java.util.Set;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import vn.tripmate.utilities.service.DomainNotificationEvent;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.tripmate.ai.service.AiUsageService;

@Service
public class AccountService {
    private static final Set<String> ALLOWED_LANGUAGES = Set.of("vi", "en");
    private static final Set<String> ALLOWED_CURRENCIES = Set.of("VND", "USD");

    private final UserRepository users;
    private final PasswordEncoder passwords;
    private final AiUsageService aiUsageService;
    private final PasswordPolicyValidator passwordPolicy;
    private final EmailVerificationService emailVerification;
    private final boolean requireEmailVerification;

    @Autowired(required = false)
    private ApplicationEventPublisher eventPublisher;

    public AccountService(
        UserRepository users,
        PasswordEncoder passwords,
        AiUsageService aiUsageService,
        PasswordPolicyValidator passwordPolicy,
        EmailVerificationService emailVerification,
        @Value("${tripmate.auth.require-email-verification:true}") boolean requireEmailVerification
    ) {
        this.users = users;
        this.passwords = passwords;
        this.aiUsageService = aiUsageService;
        this.passwordPolicy = passwordPolicy;
        this.emailVerification = emailVerification;
        this.requireEmailVerification = requireEmailVerification;
    }

    @Transactional
    public UserDto register(RegisterRequest request) {
        String email = request.email().strip().toLowerCase(Locale.ROOT);
        String name = request.name().strip();
        if (name.length() < 2) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tên phải có ít nhất 2 ký tự.");
        }
        passwordPolicy.validate(request.password(), email, name);
        if (users.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email đã được đăng ký.");
        }
        UserAccount newUser = new UserAccount(name, email, passwords.encode(request.password()));
        if (Boolean.TRUE.equals(request.termsAccepted())) {
            newUser.acceptTerms(request.termsVersion());
        }
        newUser.setEmailVerified(!requireEmailVerification);
        UserAccount saved = users.saveAndFlush(newUser);
        if (requireEmailVerification) {
            emailVerification.issueAndSendVerificationEmail(saved);
        } else {
            aiUsageService.getQuotaStatus(saved.getId());
        }
        return UserDto.from(saved);
    }

    @Transactional(readOnly = true)
    public UserAccount getByEmail(String email) {
        return users.findByEmail(email)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Phiên đăng nhập không hợp lệ."));
    }

    @Transactional
    public UserDto updateProfile(
        String email,
        String name,
        String city,
        String bio,
        String language,
        String currency,
        Boolean profilePublic
    ) {
        UserAccount user = getByEmail(email);
        if (name != null) {
            String trimmed = name.strip();
            if (trimmed.length() < 2 || trimmed.length() > 80) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Họ và tên phải từ 2 đến 80 ký tự.");
            }
        }
        if (city != null && city.strip().length() > 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tên thành phố tối đa 100 ký tự.");
        }
        if (bio != null && bio.strip().length() > 300) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Giới thiệu tối đa 300 ký tự.");
        }
        if (language != null && !language.isBlank() && !ALLOWED_LANGUAGES.contains(language.strip().toLowerCase(Locale.ROOT))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ngôn ngữ chỉ hỗ trợ vi hoặc en.");
        }
        if (currency != null && !currency.isBlank() && !ALLOWED_CURRENCIES.contains(currency.strip().toUpperCase(Locale.ROOT))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Đơn vị tiền tệ chỉ hỗ trợ VND hoặc USD.");
        }

        user.updateProfile(name, city, bio, language, currency, profilePublic);
        return UserDto.from(users.saveAndFlush(user));
    }

    @Transactional
    public UserDto updateAnalyticsConsent(String email, String consent) {
        UserAccount user = getByEmail(email);
        user.updateAnalyticsConsent(consent);
        return UserDto.from(users.saveAndFlush(user));
    }

    @Transactional
    public void changePassword(String email, String currentPassword, String newPassword) {
        UserAccount user = getByEmail(email);
        if (user.isHasPassword()) {
            if (currentPassword == null || !passwords.matches(currentPassword, user.getPasswordHash())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mật khẩu hiện tại không chính xác.");
            }
            if (passwords.matches(newPassword, user.getPasswordHash())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mật khẩu mới không được trùng mật khẩu hiện tại.");
            }
        }
        passwordPolicy.validate(newPassword, user.getEmail(), user.getName());
        user.changePasswordHash(passwords.encode(newPassword));
        users.saveAndFlush(user);
        if (eventPublisher != null) {
            eventPublisher.publishEvent(new DomainNotificationEvent(
                user.getId(),
                user.getId(),
                "SECURITY_PASSWORD_CHANGED",
                "SECURITY",
                "HIGH",
                "Mật khẩu tài khoản đã được thay đổi",
                "Mật khẩu đăng nhập của bạn vừa được cập nhật thành công. Nếu không phải bạn thực hiện, hãy khôi phục tài khoản ngay.",
                "USER",
                String.valueOf(user.getId()),
                "/app/settings",
                null,
                null
            ));
        }
    }
}
