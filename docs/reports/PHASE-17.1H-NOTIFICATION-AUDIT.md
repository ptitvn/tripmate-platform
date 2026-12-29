# PHASE 17.1H – TASK 01: AUDIT HỆ THỐNG THÔNG BÁO HIỆN TẠI

- **Ngày kiểm toán:** 2026-12-23
- **Nhánh:** `hardening/production-readiness`

## 1. Hiện trạng đã hoạt động thật
- **Database (`V9`):** Bảng `notifications` và `notification_preferences` trên PostgreSQL 17.
- **Backend:** `NotificationController`, `NotificationService`, `UserNotification`, `NotificationPreference`, `UserNotificationRepository`, `NotificationPreferenceRepository`.
- **Frontend:**
  - `WorkspaceTopbar.jsx`: Có nút chuông, hiển thị `unreadCount`, dropdown 5 thông báo gần nhất, đánh dấu đã đọc từng mục.
  - `/notifications` (`/app/notifications`): Trang danh sách thông báo với bộ lọc cơ bản (`ALL`, `UNREAD`, `TRIP`, `INVITE`, `TASK`, `FINANCE`, `SYSTEM`) và lưu `NotificationPreference`.
  - `SettingsContent.jsx`: Tab `Thông báo & Riêng tư` đã kết nối API `GET/PUT /api/users/me/notification-preferences`.
- **Nghiệp vụ đã phát sinh thông báo:** `CommunityService` (auto-hide), `AdminCommunityModerationService` (ẩn/gỡ/cảnh cáo/khôi phục/bác bỏ + thông báo người báo cáo), `TripUtilitiesService` (giao việc, việc sắp đến hạn), `NotificationService` (nhắc khởi hành).

## 2. Các lỗ hổng & phần còn thiếu cần hoàn thiện
1. **Database (`notifications` & `notification_preferences`):** Thiếu `actor_user_id`, `category`, `priority`, `action_url`, `archived_at`, `expires_at`, `deleted_at`, cấu hình giờ yên lặng (`quiet_hours_start/end`), cấu hình thời điểm nhắc (`departure_hours_before`, `activity_minutes_before`, `task_hours_before`), và bảng `admin_notification_campaigns` cho Admin gửi thông báo hàng loạt/lên lịch.
2. **Backend Event & API:** Chưa có cơ chế `AFTER_COMMIT` để đảm bảo không phát thông báo khi rollback; thiếu API đánh dấu chưa đọc, lưu trữ/khôi phục, xử lý hàng loạt, lọc/tìm kiếm/phân trang server-side; thiếu SSE realtime stream (`GET /api/notifications/stream`).
3. **Tích hợp nghiệp vụ:** Thiếu thông báo cho Trip/Collaboration (mời, chấp nhận/từ chối, xóa thành viên, đổi vai trò, cập nhật lịch trình/ngày đi), AI & Credits (tạo phương án, hoàn thành lịch trình, thất bại, hoàn Credit, Admin cộng/trừ Credit, Credit thấp/hết), Finance & Split (thêm/sửa/xóa khoản chi, yêu cầu/xác nhận/từ chối chia tiền, cảnh báo 80%/90%/100% ngân sách), Checklist & Scheduler (nhắc hoạt động 30 phút, nhận/trả phòng lưu trú, tiêm `Clock`), và Bảo mật tài khoản (đổi mật khẩu, xác minh email, liên kết Google, khóa/mở khóa tài khoản).
4. **Frontend UI/UX & Realtime:** Thiếu `NotificationContext` (SSE + `BroadcastChannel` đa tab + fallback polling), thiếu `NotificationBell` trên `AdminTopbar`, Popover chưa có tab `Tất cả`/`Chưa đọc` & bottom sheet mobile, `/notifications` thiếu tìm kiếm/lưu trữ/chọn nhiều, thiếu hệ thống `Toast` chuẩn hóa và module `AdminNotificationManagement`.
