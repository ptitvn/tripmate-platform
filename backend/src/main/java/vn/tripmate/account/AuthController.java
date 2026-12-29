package vn.tripmate.account;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import java.security.Principal;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;
import vn.tripmate.common.ApiResponse;
import vn.tripmate.config.ActiveAccountStatusFilter;
import vn.tripmate.config.GoogleOAuthProperties;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AccountService accounts;
    private final GoogleOAuthAccountService googleOAuth;
    private final PasswordResetService passwordReset;
    private final EmailVerificationService emailVerification;
    private final GoogleOAuthProperties oauthProperties;
    private final HttpSessionSecurityContextRepository securityContextRepository = new HttpSessionSecurityContextRepository();

    public AuthController(
        AccountService accounts,
        GoogleOAuthAccountService googleOAuth,
        PasswordResetService passwordReset,
        EmailVerificationService emailVerification,
        GoogleOAuthProperties oauthProperties
    ) {
        this.accounts = accounts;
        this.googleOAuth = googleOAuth;
        this.passwordReset = passwordReset;
        this.emailVerification = emailVerification;
        this.oauthProperties = oauthProperties;
    }

    public record LinkGoogleRequest(
        @NotBlank String token,
        @NotBlank String password
    ) {}

    public record ForgotPasswordRequest(
        @NotBlank @Email String email
    ) {}

    public record ResetPasswordRequest(
        @NotBlank String token,
        @NotBlank String newPassword
    ) {}

    public record VerifyEmailRequest(@NotBlank String token) {}

    @GetMapping("/csrf")
    public Map<String, String> csrf(CsrfToken token) {
        return Map.of("headerName", token.getHeaderName(), "token", token.getToken());
    }

    @GetMapping("/providers")
    public Map<String, Object> providers() {
        boolean configured = oauthProperties.isConfigured();
        return Map.of(
            "googleEnabled", oauthProperties.isGoogleEnabled(),
            "googleConfigured", configured,
            "authorizationUrl", "/oauth2/authorization/google",
            "callbackPath", "/login/oauth2/code/google",
            "mailConfigured", passwordReset.isMailConfigured(),
            "emailVerificationRequired", emailVerification.isRequired(),
            "emailVerificationAvailable", emailVerification.isEmailVerificationAvailable()
        );
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public UserDto register(@Valid @RequestBody RegisterRequest input) {
        return accounts.register(input);
    }

    @GetMapping("/me")
    public UserDto me(Principal principal) {
        return UserDto.from(accounts.getByEmail(principal.getName()));
    }

    @PostMapping("/verify-email")
    public ApiResponse<UserDto> verifyEmail(@Valid @RequestBody VerifyEmailRequest req) {
        UserDto verified = emailVerification.confirmVerification(req.token());
        return ApiResponse.ok("Đã xác minh địa chỉ email thành công. Bạn đã có thể sử dụng đầy đủ AI Credits.", verified);
    }

    @PostMapping("/resend-verification")
    public ApiResponse<EmailVerificationService.ResendVerificationResponse> resendVerification(
        @Valid @RequestBody ForgotPasswordRequest req
    ) {
        EmailVerificationService.ResendVerificationResponse res = emailVerification.resendVerification(req.email());
        return ApiResponse.ok(res.message(), res);
    }

    @PostMapping("/oauth/link")
    public ApiResponse<UserDto> linkGoogleAccount(
        @Valid @RequestBody LinkGoogleRequest req,
        HttpServletRequest request,
        HttpServletResponse response
    ) {
        UserAccount linkedUser = googleOAuth.completeAccountLinking(req.token(), req.password());
        establishSession(linkedUser, request, response);
        return ApiResponse.ok("Đã liên kết tài khoản Google an toàn thành công.", UserDto.from(linkedUser));
    }

    @PostMapping("/forgot-password")
    public ApiResponse<PasswordResetService.ForgotPasswordResponse> forgotPassword(
        @Valid @RequestBody ForgotPasswordRequest req
    ) {
        PasswordResetService.ForgotPasswordResponse result = passwordReset.requestPasswordReset(req.email());
        return ApiResponse.ok(result.message(), result);
    }

    @PostMapping("/reset-password")
    public ApiResponse<Void> resetPassword(@Valid @RequestBody ResetPasswordRequest req) {
        passwordReset.confirmPasswordReset(req.token(), req.newPassword());
        return ApiResponse.ok("Đã đặt lại mật khẩu thành công. Các phiên đăng nhập cũ đã bị thu hồi; vui lòng đăng nhập bằng mật khẩu mới.", null);
    }

    private void establishSession(UserAccount user, HttpServletRequest request, HttpServletResponse response) {
        String role = user.getRole() == null || user.getRole().isBlank() ? "USER" : user.getRole().toUpperCase();
        UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
            user.getEmail(),
            null,
            List.of(new SimpleGrantedAuthority("ROLE_" + role))
        );
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(auth);
        SecurityContextHolder.setContext(context);
        // Prevent session fixation explicitly
        HttpSession session = request.getSession(true);
        if (!session.isNew()) {
            request.changeSessionId();
        }
        session.setAttribute(
            ActiveAccountStatusFilter.SESSION_PWD_CHANGED_ATTR,
            user.getPasswordChangedAt() != null ? user.getPasswordChangedAt().toEpochMilli() : 0L
        );
        securityContextRepository.saveContext(context, request, response);
    }
}
