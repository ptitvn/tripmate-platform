# Phase 17.1H – Báo cáo Triển khai Hệ thống Thông báo Toàn diện (`PHASE-17.1H-NOTIFICATION-IMPLEMENTATION.md`)

**Ngày cập nhật:** 2026-12-23  
**Nhánh:** `hardening/production-readiness`  
**Phạm vi:** Backend (Spring Boot 4 / Java 21 / PostgreSQL 17 / Flyway `V24`) & Frontend (Next.js 16 App Router / pure React JSX).

---

## 1. Database & Migration (`V24__phase17_1h_complete_notifications.sql`)
- Mở rộng bảng `notifications`: bổ sung `actor_user_id`, `category`, `priority`, `action_url`, `archived_at`, `expires_at`, `deleted_at` và các index phục vụ lọc theo `user_id`, `category`, `read_at`, `archived_at`, `deleted_at`, `created_at`.
- Mở rộng bảng `notification_preferences`: bổ sung `community_enabled`, `product_updates_enabled`, `in_app_enabled`, `email_enabled`, `quiet_hours_start`, `quiet_hours_end`, `departure_hours_before`, `activity_minutes_before`, `task_hours_before`.
- Tạo bảng `admin_notification_campaigns` lưu chiến dịch thông báo quản trị (tiêu đề, nội dung, nhóm, mức độ ưu tiên, đối tượng nhận, `action_url`, lịch hẹn giờ `scheduled_at`, trạng thái `DRAFT`/`SCHEDULED`/`SENT`/`CANCELLED`, số người nhận).

## 2. Backend (`vn.tripmate.utilities` & các module nghiệp vụ)
- **Event-driven & Real-time SSE:**
  - `DomainNotificationEvent` + `NotificationEventListener` (`@TransactionalEventListener(AFTER_COMMIT)`): phát sinh thông báo sau khi transaction nghiệp vụ commit thành công.
  - `NotificationSseService` + endpoint `GET /api/notifications/stream` (truyền cookie phiên, heartbeat, giới hạn số kết nối mỗi user, push sự kiện `notification` & `unread-count`).
  - `GlobalExceptionHandler`: bổ sung `@ExceptionHandler({AsyncRequestTimeoutException.class, AsyncRequestNotUsableException.class})` để đóng kết nối SSE sạch sẽ khi client ngắt kết nối hoặc timeout, tránh `HttpMessageNotWritableException`.
- **NotificationService & NotificationController:**
  - Lọc, tìm kiếm theo từ khóa, khoảng ngày, phân trang phía server (`GET /api/notifications`), đếm chưa đọc (`GET /api/notifications/unread-count`).
  - Đánh dấu đã đọc / chưa đọc, đọc tất cả, lưu trữ (`archive`), khôi phục (`restore`), xóa mềm (`delete`), thao tác hàng loạt (`batch`).
  - Cài đặt cá nhân (`GET/PUT /api/notifications/preferences`, `POST /api/notifications/preferences/reset`): hỗ trợ quiet hours, lead time, kênh nhận, luôn bật cảnh báo bảo mật (`SECURITY` không thể tắt).
  - Scheduler (`Clock`-injected) nhắc lịch khởi hành chuyến đi, hoạt động sắp diễn ra (bỏ qua hoạt động đã hủy), check-in/check-out lưu trú, công việc quá hạn / sắp đến hạn với chống trùng (`dedupeKey`).
- **Tích hợp nghiệp vụ:**
  - `AccountService`: cảnh báo bảo mật (đổi mật khẩu, đặt lại mật khẩu, xác minh email).
  - `AiUsageService`: thông báo kết quả AI, hoàn Credit khi AI lỗi, cảnh báo Credit thấp / hết Credit (`AiUsageService.getOrCreateQuota` chạy trong `REQUIRES_NEW` an toàn trước race condition `ai_user_quotas_pkey` trên PostgreSQL).
  - `TripManagementService` & `TripFinanceService`: lời mời thành viên, cập nhật vai trò, khoản chi mới, nhắc thanh toán / xác nhận trả nợ.
  - `AdminManagementService` & `CommunityService`: phản hồi báo cáo vi phạm, xử lý bài viết, khóa/mở khóa tài khoản, cấp/trừ Credit quản trị.
- **Admin Notification Campaigns:**
  - `AdminNotificationCampaign`, `AdminNotificationCampaignRepository`, `AdminNotificationCampaignService`, `AdminNotificationController` (`/api/admin/notifications/campaigns`): tạo, xem trước, gửi ngay, hẹn giờ, hủy, thống kê tỷ lệ đã đọc và ghi Audit Log.

## 3. Frontend (Pure React JSX)
- **Context & Real-time Sync:**
  - `ToastContext.jsx`: tối đa 3 toast cùng lúc tại `top-20 right-4`.
  - `NotificationContext.jsx`: kết nối SSE qua cookie, tự động fallback polling khi cần, đồng bộ đa tab qua `BroadcastChannel`, reset state khi đăng xuất.
- **Components & Pages:**
  - `NotificationBell.jsx`: gắn trên `WorkspaceTopbar.jsx` và `AdminTopbar.jsx`, badge `99+`, Portal Popover trên desktop và bottom sheet trên mobile.
  - `app/notifications/page.jsx`: Trung tâm thông báo đầy đủ với chip lọc nhóm (`Tất cả`, `Chưa đọc`, `Chuyến đi`, `AI & Credit`, `Chi tiêu`, `Checklist`, `Cộng đồng`, `Bảo mật`, `Hệ thống`, `Đã lưu trữ`), tìm kiếm, lọc ngày, chọn nhiều / thao tác hàng loạt.
  - `SettingsContent.jsx` (`?tab=notifications`): quản lý 8 nhóm thông báo, kênh trong ứng dụng & ghi chú trung thực kênh Email khi chưa cấu hình SMTP, giờ yên lặng, thời gian nhắc trước và khôi phục mặc định.
  - `AdminNotificationManagement.jsx` + `admin-navigation.js` + `app/admin/page.jsx`: tab Quản lý thông báo hệ thống (`/admin?tab=notifications`) với form soạn thảo, xem trước trực tiếp, chọn đối tượng, hẹn giờ và bảng lịch sử kèm tỷ lệ đã đọc.
