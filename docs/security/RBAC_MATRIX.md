# TripMate AI — Ma trận phân quyền hệ thống (RBAC Matrix)

Cập nhật: Phase 18 (2026-12-29) — Nhánh `fix/reliability-round2`

## 1. Quy ước mã lỗi HTTP
- **HTTP `401 Unauthorized`**: Khách chưa đăng nhập (hoặc phiên đã hết hạn / bị thu hồi sau khi đổi mật khẩu).
- **HTTP `403 Forbidden`**: Đã đăng nhập nhưng thiếu vai trò (`ROLE_ADMIN`, `OWNER`, `EDITOR`) hoặc tài khoản bị khóa / chưa xác minh email (đối với API AI yêu cầu credit).
- **HTTP `404 Not Found` (chống dò quét ID)**: Khi người dùng đã đăng nhập cố truy cập chuyến đi riêng tư mà họ không phải thành viên cộng tác (`TripAuthorizationService.requireView`).

## 2. Ma trận quyền theo chức năng & API

| Chức năng / API | Khách (Anon) | USER (Chưa xác minh) | USER (Đã xác minh) | VIEWER | EDITOR | OWNER | Split-only Member (chưa có tài khoản) | ADMIN | Tài khoản bị khóa |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Xem địa điểm (`GET /api/destinations/**`) | ✅ 200 | ✅ 200 | ✅ 200 | — | — | — | — | ✅ 200 | ❌ 401/403 |
| Tìm kiếm bản đồ (`GET /api/places/search`) | ✅ 200 | ✅ 200 | ✅ 200 | — | — | — | — | ✅ 200 | ❌ 401/403 |
| Hỏi AI công khai (`POST /api/ai/assistant/public-guide/ask`) | ✅ 200 (RL) | ✅ 200 | ✅ 200 | — | — | — | — | ✅ 200 | ❌ 401/403 |
| Dùng AI tốn Credit (`/api/ai/**`, Global AI) | ❌ 401 | ❌ 403 `EMAIL_NOT_VERIFIED` | ✅ 200 | — | — | — | — | ✅ 200 | ❌ 401/403 |
| Tạo chuyến đi (`POST /api/trips`) | ❌ 401 | ✅ 201 | ✅ 201 | — | — | — | — | ✅ 201 | ❌ 401/403 |
| Xem chuyến đi / lịch trình (`GET /api/trips/{id}/itinerary`) | ❌ 401 | ❌ 404 (ngoài) | ❌ 404 (ngoài) | ✅ 200 | ✅ 200 | ✅ 200 | ❌ | ✅ (nếu tham gia) | ❌ 401/403 |
| Sửa lịch trình (`/api/trips/{id}/days/*/activities`, `/reorder`) | ❌ 401 | — | — | ❌ 403 `TRIP_EDIT_FORBIDDEN` | ✅ 200/201 | ✅ 200/201 | ❌ | — | ❌ 401/403 |
| Sửa / Xóa chuyến đi (`PUT/DELETE /api/trips/{id}`) | ❌ 401 | — | — | ❌ 404 | ❌ 404 | ✅ 200/204 | ❌ | — | ❌ 401/403 |
| Mời / thu hồi lời mời (`/api/trips/{id}/invitations`) | ❌ 401 | — | — | ❌ 403 | ❌ 403 | ✅ 200/201 | ❌ | — | ❌ 401/403 |
| Đổi quyền thành viên (`PATCH /collaborators/{id}`) | ❌ 401 | — | — | ❌ 403 | ❌ 403 | ✅ 200 | ❌ | — | ❌ 401/403 |
| Quản lý chi tiêu (`POST/PATCH/DELETE /finance/expenses`) | ❌ 401 | — | — | ❌ 403 `TRIP_EDIT_FORBIDDEN` | ✅ 200/201 | ✅ 200/201 | ❌ | — | ❌ 401/403 |
| Tạo / Xác nhận / Từ chối / Hủy công nợ (`/finance/settlements/**`) | ❌ 401 | — | — | ❌ 403 `TRIP_EDIT_FORBIDDEN` | ✅ (đúng vai người trả/nhận) | ✅ (đúng vai người trả/nhận) | ❌ | — | ❌ 401/403 |
| Tạo / thu hồi link chia sẻ (`/api/trips/{id}/share`) | ❌ 401 | — | — | ❌ 403 | ❌ 403 | ✅ 200/201 | ❌ | — | ❌ 401/403 |
| Xem chia sẻ công khai (`GET /api/public/trips/{token}`) | ✅ 200 (ẩn ngân sách/mô tả/chi phí) | ✅ 200 | ✅ 200 | ✅ 200 | ✅ 200 | ✅ 200 | ✅ 200 | ✅ 200 | ✅ 200 |
| Xem bài viết cộng đồng công khai (`GET /api/community/posts`) | ✅ 200 | ✅ 200 | ✅ 200 | — | — | — | — | ✅ 200 | ❌ 401/403 |
| Xem báo cáo của tôi (`GET /api/community/posts/reports/my`) | ❌ **401** *(đã sửa Phase 18)* | ✅ 200 | ✅ 200 | — | — | — | — | ✅ 200 | ❌ 401/403 |
| Quản trị hệ thống & Audit (`/api/admin/**`) | ❌ 401 | ❌ 403 | ❌ 403 | ❌ 403 | ❌ 403 | ❌ 403 | ❌ | ✅ 200 | ❌ 401/403 |
| Điều chỉnh AI Credit (`/api/admin/**`) | ❌ 401 | ❌ 403 | ❌ 403 | ❌ 403 | ❌ 403 | ❌ 403 | ❌ | ✅ 200 | ❌ 401/403 |

## 3. Lỗi đã phát hiện & khắc phục trong Phase 18
- **`GET /api/community/posts/reports/my`**: trước đây nằm dưới pattern `permitAll()` của `/api/community/posts/**` nên khách chưa đăng nhập nhận **`HTTP 500`** (`NullPointerException`). Đã thêm rule `.requestMatchers(HttpMethod.GET, "/api/community/posts/reports/my").authenticated()` trước `permitAll()` trong `SecurityConfig.java`. Kiểm thử thực tế trả **`HTTP 401`** cho khách và **`HTTP 200`** cho user đã đăng nhập.
- **Thu hồi phiên sau đổi/đặt lại mật khẩu**: `ActiveAccountStatusFilter` đối chiếu `passwordChangedAt` lưu trong session với database, tự hủy phiên cũ ngay ở request kế tiếp.
- **Tài khoản bị khóa**: `ActiveAccountStatusFilter` kiểm tra trạng thái `active`/`SUSPENDED` trên từng request, thu hồi phiên khi bị khóa.
