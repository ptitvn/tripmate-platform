# TripMate AI — Smoke Test Checklist

1. **Health & Config:**
   - `GET /api/health` → `200`, `database: UP`
   - `GET /api/auth/providers` → có đủ `emailVerificationRequired`, `emailVerificationAvailable`, `googleEnabled`, `mailConfigured`
   - `GET /api/billing/config` → có `sandboxEnabled`, `maxPaidOrdersPerDay`
2. **Authentication:**
   - Đăng ký / Đăng nhập / Đăng xuất hoạt động, CSRF token được gửi tự động ở các thao tác ghi.
   - Khi `MAIL_ENABLED=false` và `AUTH_REQUIRE_EMAIL_VERIFICATION=true`, trang `/register` hiển thị thông báo trung thực.
3. **Trips & Members (`V25`):**
   - Tạo chuyến đi mới → kiểm tra `/app/split` hiển thị đúng `"Đã liên kết tài khoản"` và `"(Bạn)"` cho chủ chuyến đi.
   - Mời cộng tác viên (có thể chọn gán vào thành viên khách đã có) → chấp nhận lời mời → hiển thị trong danh sách thành viên chia tiền.
4. **Finance & Settlements:**
   - Tạo khoản chi → tạo settlement → người trả không thể tự xác nhận (`403`).
   - `VIEWER` không thể tạo/xác nhận/từ chối/hủy settlement (`403 TRIP_EDIT_FORBIDDEN`).
   - Người nhận xác nhận → nhận thông báo `SETTLEMENT_CONFIRMED`.
   - Sau khi đã có settlement `CONFIRMED`, sửa số tiền/xóa khoản chi cũ bị chặn (`409 EXPENSE_LOCKED_BY_SETTLEMENT`), vẫn sửa được tiêu đề/mô tả và thêm khoản mới.
   - Thành viên còn công nợ ≠ 0 không thể tự rời chuyến đi (`409 LEAVE_BLOCKED_OUTSTANDING_BALANCE`).
5. **Public Share (`/share/[token]`):**
   - Không hiển thị mô tả cá nhân, ngân sách chuyến đi hay chi phí từng hoạt động.
   - Thu hồi link → mở lại báo không tồn tại (`404`).
6. **AI Planner & Credits:**
   - Kiểm tra tạo 3 phương án / lịch trình chi tiết và lịch sử AI Credit.
   - Kiểm tra gọi lặp cùng `idempotencyKey` khi thất bại hoặc đang `PENDING` không làm mất Credit.
