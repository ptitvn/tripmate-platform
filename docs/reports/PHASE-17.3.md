# PHASE 17.3 – EMAIL VERIFICATION, MAIL DELIVERY & SESSION/CSRF (`A3`, `A4`, `A6`)

- **Ngày thực hiện:** 2026-12-23
- **Nhánh:** `hardening/production-readiness` (Flyway `v22`)

## 1. Kiểm tra & Khắc phục thực tế
1. **A3 – Khởi tạo ví AI Credit an toàn (`AiUsageService.java`):**
   - Trước đó `getOrCreateQuota` chạy trong transaction kế thừa từ caller (`@Transactional(readOnly = true)`), gây `PSQLException: cannot execute INSERT in a read-only transaction` trên PostgreSQL 17 khi tài khoản mới mở ví lần đầu, hoặc xung đột nếu mở nhiều tab song song.
   - Đã chuyển `getOrCreateQuota` sang `TransactionTemplate` (`PROPAGATION_REQUIRES_NEW`) và bắt `DataIntegrityViolationException` để đọc lại an toàn — đảm bảo cấp AI Credit miễn phí **đúng 1 lần** khi email đã xác minh, không lỗi `409`/`500` khi chỉ đọc.
2. **A3 – Vô hiệu token xác minh cũ khi gửi lại (`EmailVerificationService.java`, `EmailVerificationTokenRepository.java`):**
   - Bổ sung `findByUserIdAndUsedAtIsNull` và đánh dấu vô hiệu toàn bộ token xác minh cũ trước khi phát hành token mới (`24h`, SHA-256, xác nhận bằng `POST /api/auth/verify-email`).
3. **A4 – Tách cờ `AUTH_DEBUG_TOKEN_LOG_ENABLED` (`MailDeliveryService.java`, `.env.example`):**
   - Tách riêng `MAIL_ENABLED` và `AUTH_DEBUG_TOKEN_LOG_ENABLED` (mặc định `false`). Link DEBUG chỉ log khi `AUTH_DEBUG_TOKEN_LOG_ENABLED=true` trong profile `dev`/`test`, **tuyệt đối tắt** ở `prod` và `CI`.
4. **A6 – Session & CSRF (`SecurityConfig.java`, `ActiveAccountStatusFilter.java`):**
   - Kiểm chứng xoay vòng `JSESSIONID` khi đăng nhập, hủy phiên khi đăng xuất, và vô hiệu hóa toàn bộ phiên cũ khi người dùng đổi mật khẩu qua `POST /api/users/me/password`.

## 2. Kết quả kiểm thử
- **`mvn -B -Dtest=Phase173EmailAndSessionSecurityTest test`:** **PASS (`Tests run: 3, Failures: 0, Errors: 0`)** — xác minh vô hiệu token cũ, `readOnly` outer transaction, 6 luồng đọc quota song song chỉ tạo 1 giao dịch `GRANT`, `MailDeliveryService` ở profile `prod`, xoay vòng `JSESSIONID` và thu hồi phiên sau đổi mật khẩu.
- *(Lưu ý: Đăng nhập Google OIDC thật cần client secret & trình duyệt tương tác; luồng OAuth account linking đã được kiểm thử qua `AuthOAuthAndResetIntegrationTest`.)*
