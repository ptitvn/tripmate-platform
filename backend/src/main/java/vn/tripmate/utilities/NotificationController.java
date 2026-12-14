package vn.tripmate.utilities;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import vn.tripmate.account.AccountService;
import vn.tripmate.common.ApiResponse;
import vn.tripmate.utilities.dto.Phase06cDtos.*;
import vn.tripmate.utilities.service.NotificationService;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
public class NotificationController {
    private final NotificationService notifications;
    private final AccountService accounts;

    public NotificationController(NotificationService notifications, AccountService accounts) {
        this.notifications = notifications;
        this.accounts = accounts;
    }

    private Long userId(Principal p) {
        return accounts.getByEmail(p.getName()).getId();
    }

    @GetMapping("/api/notifications")
    public ApiResponse<List<NotificationDto>> list(Principal p) {
        return ApiResponse.ok("Danh sách thông báo.", notifications.listForUser(userId(p)));
    }

    @GetMapping("/api/notifications/unread-count")
    public ApiResponse<Map<String, Long>> unreadCount(Principal p) {
        return ApiResponse.ok("Số thông báo chưa đọc.", Map.of("unreadCount", notifications.getUnreadCount(userId(p))));
    }

    @PatchMapping("/api/notifications/{notificationId}/read")
    public ApiResponse<NotificationDto> markRead(Principal p, @PathVariable Long notificationId) {
        return ApiResponse.ok("Đã đánh dấu đã đọc.", notifications.markRead(userId(p), notificationId));
    }

    @PostMapping("/api/notifications/read-all")
    public ApiResponse<Map<String, Integer>> markAllRead(Principal p) {
        int count = notifications.markAllRead(userId(p));
        return ApiResponse.ok("Đã đánh dấu tất cả thông báo là đã đọc.", Map.of("markedCount", count));
    }

    @DeleteMapping("/api/notifications/{notificationId}")
    public ApiResponse<Void> delete(Principal p, @PathVariable Long notificationId) {
        notifications.delete(userId(p), notificationId);
        return ApiResponse.ok("Đã xóa thông báo.", null);
    }

    @GetMapping("/api/users/me/notification-preferences")
    public ApiResponse<NotificationPreferenceDto> getPreferences(Principal p) {
        return ApiResponse.ok("Cấu hình thông báo.", notifications.getPreferences(userId(p)));
    }

    @PutMapping("/api/users/me/notification-preferences")
    public ApiResponse<NotificationPreferenceDto> updatePreferences(
        Principal p, @Valid @RequestBody NotificationPreferenceRequest req
    ) {
        return ApiResponse.ok("Đã lưu cấu hình thông báo.", notifications.updatePreferences(userId(p), req));
    }
}
