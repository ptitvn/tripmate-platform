package vn.tripmate.utilities;

import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
import vn.tripmate.account.AccountService;
import vn.tripmate.common.ApiResponse;
import vn.tripmate.utilities.dto.Phase06cDtos.*;
import vn.tripmate.utilities.service.NotificationService;
import vn.tripmate.utilities.service.NotificationSseService;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
public class NotificationController {
    private final NotificationService notifications;
    private final NotificationSseService sseService;
    private final AccountService accounts;

    public NotificationController(
        NotificationService notifications,
        NotificationSseService sseService,
        AccountService accounts
    ) {
        this.notifications = notifications;
        this.sseService = sseService;
        this.accounts = accounts;
    }

    private Long userId(Principal p) {
        return accounts.getByEmail(p.getName()).getId();
    }

    @GetMapping("/api/notifications")
    public ApiResponse<List<NotificationDto>> list(Principal p) {
        return ApiResponse.ok("Danh sách thông báo.", notifications.listForUser(userId(p)));
    }

    @GetMapping("/api/notifications/feed")
    public ApiResponse<NotificationPageDto> feed(
        Principal p,
        @RequestParam(required = false) String category,
        @RequestParam(required = false) String status,
        @RequestParam(required = false) String q,
        @RequestParam(required = false) Integer days,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size
    ) {
        return ApiResponse.ok(
            "Danh sách thông báo.",
            notifications.queryForUser(userId(p), category, status, q, days, page, size)
        );
    }

    @GetMapping(value = "/api/notifications/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter stream(Principal p) {
        Long uid = userId(p);
        long unread = notifications.getUnreadCount(uid);
        return sseService.subscribe(uid, unread);
    }

    @GetMapping("/api/notifications/unread-count")
    public ApiResponse<Map<String, Long>> unreadCount(Principal p) {
        return ApiResponse.ok("Số thông báo chưa đọc.", Map.of("unreadCount", notifications.getUnreadCount(userId(p))));
    }

    @PatchMapping("/api/notifications/{notificationId}/read")
    public ApiResponse<NotificationDto> markRead(Principal p, @PathVariable Long notificationId) {
        return ApiResponse.ok("Đã đánh dấu đã đọc.", notifications.markRead(userId(p), notificationId));
    }

    @PatchMapping("/api/notifications/{notificationId}/unread")
    public ApiResponse<NotificationDto> markUnread(Principal p, @PathVariable Long notificationId) {
        return ApiResponse.ok("Đã đánh dấu chưa đọc.", notifications.markUnread(userId(p), notificationId));
    }

    @PatchMapping("/api/notifications/{notificationId}/archive")
    public ApiResponse<NotificationDto> archive(Principal p, @PathVariable Long notificationId) {
        return ApiResponse.ok("Đã lưu trữ thông báo.", notifications.archive(userId(p), notificationId));
    }

    @PatchMapping("/api/notifications/{notificationId}/restore")
    public ApiResponse<NotificationDto> restore(Principal p, @PathVariable Long notificationId) {
        return ApiResponse.ok("Đã khôi phục thông báo.", notifications.restore(userId(p), notificationId));
    }

    @PostMapping("/api/notifications/read-all")
    public ApiResponse<Map<String, Integer>> markAllRead(Principal p) {
        int count = notifications.markAllRead(userId(p));
        return ApiResponse.ok("Đã đánh dấu tất cả thông báo là đã đọc.", Map.of("markedCount", count));
    }

    @PostMapping("/api/notifications/batch")
    public ApiResponse<Map<String, Integer>> batch(Principal p, @Valid @RequestBody NotificationBatchRequest req) {
        int affected = notifications.batchAction(userId(p), req);
        return ApiResponse.ok("Đã xử lý " + affected + " thông báo.", Map.of("affectedCount", affected));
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

    @PostMapping("/api/users/me/notification-preferences/reset")
    public ApiResponse<NotificationPreferenceDto> resetPreferences(Principal p) {
        return ApiResponse.ok("Đã khôi phục cài đặt thông báo mặc định.", notifications.resetPreferences(userId(p)));
    }
}
