# TripMate AI — Danh sách vấn đề còn lại & hướng dẫn cấu hình (Phase 18)

Cập nhật: 2026-12-29

## 1. Các mục bị chặn bởi dịch vụ bên ngoài / môi trường (BLOCKED / PARTIAL)
1. **Gửi email thật (`SMTP` / `MAIL_ENABLED=false`) — Ảnh hưởng Task 08 & 09:**
   - Biến môi trường SMTP (`MAIL_ENABLED`, `SPRING_MAIL_HOST`, `SPRING_MAIL_USERNAME`, `SPRING_MAIL_PASSWORD`, `MAIL_FROM`) chưa được cấu hình trong `.env`.
   - Backend đang bật `AUTH_REQUIRE_EMAIL_VERIFICATION=true` nên phát log `WARN` trung thực lúc khởi động và `/api/auth/providers` trả `emailVerificationAvailable: false`.
   - *Cách xử lý:* Cấu hình SMTP (Lựa chọn A khuyến nghị) hoặc chủ động đặt `AUTH_REQUIRE_EMAIL_VERIFICATION=false` chỉ cho demo nội bộ (Lựa chọn B — xem `docs/DEPLOYMENT.md`).
2. **Đăng nhập Google OAuth2 tương tác thật (Task 06):**
   - `GOOGLE_OAUTH_ENABLED=true`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` đều đã có trong `.env`.
   - Cần người dùng trực tiếp nhấn nút "Đăng nhập bằng Google" trên trình duyệt và xác nhận tài khoản Google; không giả lập thành công OAuth thật.
3. **OpenStreetMap Nominatim DNS (Task 10):**
   - Tìm kiếm cơ sở dữ liệu nội bộ (35 địa điểm PostgreSQL, có dấu & không dấu) hoạt động đúng.
   - Môi trường hiện tại không phân giải được tên miền `nominatim.openstreetmap.org` (`UnresolvedAddressException`). Để tìm kiếm địa điểm ngoài database ổn định trên production, có thể cấu hình `GOOGLE_PLACES_API_KEY` (hoặc đảm bảo server có DNS/internet ra Nominatim).
4. **Kiểm thử Gemini AI trực tiếp (Task 11 & 12):**
   - `AI_API_KEY` đã có trong `.env`, nhưng phiên này chưa gọi trực tiếp API Gemini để tránh tiêu thụ quota của chủ dự án.
5. **Kiểm thử trình duyệt E2E (Playwright) ở 8 kích thước màn hình (Phase 18F):**
   - `playwright` chưa được cài local trong `frontend/node_modules` (`PW_LOCAL=NO`, cache `ms-playwright` trống); Chrome hệ thống có sẵn. Cần cài Playwright hoặc kiểm thử thủ công trên trình duyệt cho: modal Nhập chuyến đi (JSON/CSV), kéo thả sắp xếp hoạt động, responsive 360px→1920px, Global AI Assistant đa route.

## 2. Phát hiện kỹ thuật quan trọng cần xử lý tiếp theo
- **Cảnh báo `CONSTRAINT_650` trong log H2 khi đăng ký tài khoản:**
  - Trong `AccountService.register` (`@Transactional`), lời gọi `aiUsageService.getQuotaStatus(saved.getId())` mở giao dịch `REQUIRES_NEW` trong khi hàng `app_users(id)` mới tạo ở transaction ngoài chưa commit. Do đó ở DB hỗ trợ FK chặt, lần tạo ví/lô `FREE_TRIAL` đầu tiên gặp lỗi FK `ai_credit_transactions.user_id -> app_users.id` (bị log WARN; ví được tạo lại ở lần gọi sau).
  - *Khuyến nghị:* Phát sự kiện `@TransactionalEventListener(phase = AFTER_COMMIT)` hoặc gọi `getQuotaStatus` sau khi transaction đăng ký đã commit (bên ngoài `@Transactional`).

## 3. Lưu ý triển khai
- Chưa commit, chưa push Git, chưa merge `fix/reliability-round2` vào `main` và chưa deploy VPS theo đúng quy tắc Phase 18.
- Các warning ESLint (`229 warnings`) chủ yếu là khuyến nghị `@next/next/no-img-element` và custom font link — `0 errors`.
- `npm audit --omit=dev`: `0 vulnerabilities`.
