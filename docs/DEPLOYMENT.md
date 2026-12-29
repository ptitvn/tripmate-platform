# TripMate AI — Hướng dẫn Triển khai (DEPLOYMENT)

## 1. Sao lưu trước khi triển khai / chạy migration
Trước khi nâng cấp backend (ví dụ migration `V25`), **luôn sao lưu PostgreSQL**:
```bash
pg_dump -h <host> -U <user> -d <db> -F c -f tripmate_backup_$(date +%Y%m%d_%H%M%S).dump
```

## 2. Xác minh Email trên môi trường Demo / Production (G9)

Mặc định an toàn của TripMate AI là:
- `AUTH_REQUIRE_EMAIL_VERIFICATION=true`
- `MAIL_ENABLED=false`

Nếu bạn triển khai với hai giá trị mặc định này, tài khoản đăng ký bằng email sẽ **không nhận được email xác minh** và bị chặn dùng AI Credits (`EMAIL_NOT_VERIFIED`). Backend sẽ ghi log `WARN` khi khởi động ở profile `prod` hoặc `postgres`, và giao diện đăng ký sẽ cảnh báo người dùng.

Có **2 lựa chọn rõ ràng**:

### Lựa chọn A (Khuyến nghị cho production): Cấu hình SMTP thật
- Đặt `MAIL_ENABLED=true`
- Đặt `MAIL_FROM`, `SPRING_MAIL_HOST`, `SPRING_MAIL_PORT=587`, `SPRING_MAIL_USERNAME`, `SPRING_MAIL_PASSWORD`
- Giữ `AUTH_REQUIRE_EMAIL_VERIFICATION=true`
- **Ưu điểm:** Bảo vệ tốt trước đăng ký email giả để spam AI Credits miễn phí; hỗ trợ đầy đủ quên mật khẩu.

### Lựa chọn B (Chỉ dành cho demo/kiểm thử nội bộ có ý thức): Tắt xác minh email
- Đặt `AUTH_REQUIRE_EMAIL_VERIFICATION=false`
- **Hệ quả bảo mật:** Bất kỳ ai đăng ký bằng email bất kỳ (kể cả không sở hữu email) đều nhận ngay `AI_DEFAULT_CREDITS` (mặc định 10) mà không cần xác nhận hộp thư. Nên kết hợp `AI_GLOBAL_DAILY_LIMIT` và rate limit phù hợp.

## 3. Cấu hình Thanh toán Sandbox (G7)
- Production luôn giữ `PAYMENT_SANDBOX_ENABLED=false`.
- Nếu bật Sandbox để kiểm thử nội bộ (`PAYMENT_SANDBOX_ENABLED=true`):
  - **Bắt buộc** đặt `PAYMENT_SANDBOX_SECRET` (ứng dụng sẽ từ chối khởi động ngoài profile `test` nếu để trống).
  - Kiểm soát spam bằng `PAYMENT_SANDBOX_MAX_PAID_ORDERS_PER_DAY` (mặc định `5`) và `PAYMENT_SANDBOX_MAX_PENDING_ORDERS` (mặc định `10`).

## 4. Triển khai bằng Docker Compose (VPS) hoặc Render
- **Render (`render.yaml`):** profile `postgres`, `SERVER_ADDRESS=0.0.0.0`, `SESSION_COOKIE_SECURE=true`, health check `/api/health`.
- **Docker Compose (`compose.prod.yml`):** chỉ Nginx mở cổng 80/443; PostgreSQL và Backend nằm trong mạng nội bộ.
- **Lưu ý 1 instance:** `InMemoryRateLimitStore` lưu trong bộ nhớ tiến trình backend. Không chạy nhiều replica backend chung một dịch vụ khi chưa thay bằng store phân tán (Redis).
