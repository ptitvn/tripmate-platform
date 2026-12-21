package vn.tripmate.account;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import java.security.Principal;
import java.util.Map;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import vn.tripmate.common.ApiResponse;

@RestController
@RequestMapping("/api/users/me")
public class UserProfileController {

    private final AccountService accounts;
    private final AccountLifecycleService lifecycle;

    public UserProfileController(AccountService accounts, AccountLifecycleService lifecycle) {
        this.accounts = accounts;
        this.lifecycle = lifecycle;
    }

    public record UpdateProfileRequest(
        String name,
        String city,
        String bio,
        String language,
        String currency,
        Boolean profilePublic
    ) {}

    public record ChangePasswordRequest(
        String currentPassword,
        @NotBlank String newPassword
    ) {}

    public record AnalyticsConsentRequest(@NotBlank String consent) {}

    public record DeleteAccountRequest(String confirmPassword, String confirmPhrase) {}

    @GetMapping
    public ApiResponse<UserDto> getMyProfile(Principal principal) {
        return ApiResponse.ok("Thông tin hồ sơ cá nhân.", UserDto.from(accounts.getByEmail(principal.getName())));
    }

    @PatchMapping
    public ApiResponse<UserDto> updateMyProfile(Principal principal, @Valid @RequestBody UpdateProfileRequest req) {
        UserDto updated = accounts.updateProfile(
            principal.getName(),
            req.name(),
            req.city(),
            req.bio(),
            req.language(),
            req.currency(),
            req.profilePublic()
        );
        return ApiResponse.ok("Đã cập nhật hồ sơ cá nhân thành công.", updated);
    }

    @PatchMapping("/analytics-consent")
    public ApiResponse<UserDto> updateAnalyticsConsent(Principal principal, @Valid @RequestBody AnalyticsConsentRequest req) {
        UserDto updated = accounts.updateAnalyticsConsent(principal.getName(), req.consent());
        return ApiResponse.ok("Đã cập nhật tùy chọn phân tích.", updated);
    }

    @PostMapping("/password")
    public ApiResponse<Void> changePassword(Principal principal, @Valid @RequestBody ChangePasswordRequest req) {
        accounts.changePassword(principal.getName(), req.currentPassword(), req.newPassword());
        return ApiResponse.ok("Đã đổi mật khẩu thành công. Các phiên đăng nhập khác đã bị thu hồi.", null);
    }

    @GetMapping("/export")
    public ApiResponse<Map<String, Object>> exportMyData(Principal principal) {
        return ApiResponse.ok("Bản xuất dữ liệu cá nhân (JSON).", lifecycle.exportMyData(principal.getName()));
    }

    @PostMapping("/delete")
    public ApiResponse<Void> deleteMyAccount(
        Principal principal,
        @RequestBody DeleteAccountRequest req,
        HttpServletRequest request
    ) {
        lifecycle.deleteAndAnonymize(principal.getName(), req.confirmPassword(), req.confirmPhrase());
        SecurityContextHolder.clearContext();
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        return ApiResponse.ok("Tài khoản đã được ẩn danh hóa và đăng xuất an toàn.", null);
    }
}
