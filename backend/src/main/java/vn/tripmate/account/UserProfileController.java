package vn.tripmate.account;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import java.security.Principal;
import org.springframework.web.bind.annotation.*;
import vn.tripmate.common.ApiResponse;

@RestController
@RequestMapping("/api/users/me")
public class UserProfileController {

    private final AccountService accounts;

    public UserProfileController(AccountService accounts) {
        this.accounts = accounts;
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
        @NotBlank String currentPassword,
        @NotBlank String newPassword
    ) {}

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

    @PostMapping("/password")
    public ApiResponse<Void> changePassword(Principal principal, @Valid @RequestBody ChangePasswordRequest req) {
        accounts.changePassword(principal.getName(), req.currentPassword(), req.newPassword());
        return ApiResponse.ok("Đã đổi mật khẩu thành công.", null);
    }
}
