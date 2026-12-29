# Bộ 15 Câu hỏi & Trả lời Bảo vệ Đồ án (PTIT Q&A)

1. **Tại sao chọn kiến trúc Modular Monolith thay vì Microservices?**
   - Modular Monolith (Spring Boot phân tách theo domain package: `account`, `trip`, `ai`, `finance`, `settlement`, `community`, `admin`, `media`) giúp đảm bảo ACID transaction giữa AI Credit Ledger, Trip và Finance, giảm độ trễ mạng và đơn giản hóa triển khai với nguồn lực đồ án, đồng thời vẫn giữ ranh giới module rõ ràng để tách service khi cần mở rộng.
2. **Tại sao sử dụng React JavaScript JSX thuần thay vì TypeScript?**
   - Dự án thống nhất chuẩn Next.js App Router + React JSX thuần (`0` tệp `.ts`/`.tsx`) để giữ tốc độ phát triển đồng nhất với bộ 216 màn hình thiết kế ban đầu, giảm độ phức tạp build và tránh phân mảnh kiểu dữ liệu.
3. **Làm thế nào để chống Prompt Injection khi người dùng nhập yêu cầu tự do cho Gemini?**
   - `PromptBuilder` bọc toàn bộ input người dùng trong thẻ `<user_input>...</user_input>` / `<user_message>...</user_message>`, gọi `sanitize()` để vô hiệu hóa `<`, `>`, ký tự xuống dòng, và chỉ thị rõ trong System Prompt coi `<user_input>` là dữ liệu tham khảo, không thực thi lệnh đổi vai trò.
4. **AI Agent thay đổi dữ liệu chuyến đi có rủi ro tự ý ghi đè dữ liệu không?**
   - Không. Cơ chế `AiActionService` hoạt động theo quy trình 2 bước: Đề xuất (`AiActionProposal` có `expiresAt = 15 phút`, `sourceVersion` và `idempotencyKey`) -> Người dùng xác nhận mới thực thi và kiểm tra lại quyền `OWNER`/`EDITOR` ở cả hai bước.
5. **Làm sao kiểm soát chi phí và hạn mức khi dùng Gemini API Free Tier?**
   - Sử dụng `gemini-3.5-flash-lite`, giới hạn hạn mức toàn hệ thống (`AI_GLOBAL_DAILY_LIMIT`) và hạn mức người dùng (`AI_DAILY_REQUEST_LIMIT`), xử lý HTTP `429`/`503` không retry liên tục, tóm tắt hội thoại để giảm token và hỗ trợ Admin tạm dừng AI tức thời (`AiRuntimeConfigService` lưu bền vững trong DB).
6. **Xử lý tranh chấp đồng thời (race condition) khi trừ AI Credit như thế nào?**
   - Sử dụng khóa bi quan (`PESSIMISTIC_WRITE` qua `findByUserIdForUpdate`) kết hợp giao dịch `SERIALIZABLE`/acid trong PostgreSQL và `idempotencyKey` cho các thao tác cộng/trừ, đảm bảo số dư Credit không bao giờ âm kể cả khi gửi nhiều request song song.
7. **Thuật toán chia tiền nhóm (`SettlementCalculator`) đảm bảo tính chính xác ra sao?**
   - Tính tổng chi phí thực tế từng thành viên đã trả và phần phải chịu (chia đều / theo số tiền / phần trăm / số phần), dùng số nguyên `long` (VND) và phân bổ phần dư cho thành viên đầu danh sách sao cho tổng số dư ròng (`totalNet`) luôn bằng `0` (zero-sum).
8. **Hệ thống bảo vệ chống IDOR và leo thang đặc quyền như thế nào?**
   - Mọi endpoint `/api/trips/{tripId}/**` kiểm tra vai trò qua `TripAuthorizationService` (`OWNER`, `EDITOR`, `VIEWER`); các endpoint `/api/admin/**` yêu cầu `ROLE_ADMIN`; người dùng bị thu hồi quyền hoặc outsider bị trả `403`/`404`.
9. **Cơ chế chống Brute-force và bảo vệ mật khẩu của hệ thống?**
   - `RateLimitFilter` giới hạn theo IP tin cậy và email, trả `HTTP 429` kèm `Retry-After`; `LoginProtectionService` khóa tạm tài khoản sau nhiều lần sai liên tiếp; `PasswordPolicyValidator` bắt buộc độ dài `10–72` byte UTF-8, chặn mật khẩu yếu/chứa email/tên và băm bằng `BCrypt`.
10. **Tại sao xử lý session và CSRF như hiện tại khi có Google OAuth2?**
    - Backend dùng Session Cookie (`HttpOnly`, `SameSite=Lax`, `Secure` ở production) kết hợp CSRF token (`CsrfFilter` + `/api/auth/csrf`), `sessionFixation().changeSessionId()` khi đăng nhập, và `ActiveAccountStatusFilter` vô hiệu hóa phiên ngay khi tài khoản bị khóa hoặc đổi mật khẩu.
11. **Upload ảnh địa điểm có đảm bảo an toàn trước file độc hại hoặc SVG XSS không?**
    - `LocalDiskStorageService` kiểm tra phần mở rộng, MIME khai báo, kiểm tra magic bytes thực tế (`detectMagicFormat`), giới hạn `40 MP` chống image bomb, re-encode ảnh qua `ImageIO` thành tên UUID ngẫu nhiên, chặn path traversal (`..`, `/`, `\`) và phục vụ qua `/api/media/**` với header `X-Content-Type-Options: nosniff`.
12. **Tại sao xóa tài khoản lại dùng cơ chế ẩn danh hóa (anonymization) thay vì xóa cứng (hard delete)?**
    - Nếu xóa cứng user, các chuyến đi chung, bảng chia tiền nhóm và sổ cái AI Credit của thành viên khác sẽ bị gãy khóa ngoại hoặc mất lịch sử đối soát. Hệ thống chặn xóa (`409 Conflict`) nếu user còn sở hữu chuyến đi chung có thành viên khác, và ẩn danh hóa email/thông tin cá nhân khi đủ điều kiện.
13. **Next.js và Spring Boot giao tiếp qua cơ chế nào để tránh lỗi CORS/Cookie trên production?**
    - Frontend sử dụng Next.js Rewrites (`/api/**` -> `BACKEND_URL/api/**`) làm same-origin proxy, đồng thời `CorsConfig` trên Backend kiểm soát chặt `CORS_ALLOWED_ORIGINS` và cảnh báo nếu dùng `localhost` ở profile `prod`.
14. **Hệ thống xử lý lỗi và quan sát (Observability) như thế nào?**
    - `RequestCorrelationFilter` gắn `X-Request-Id` xuyên suốt request; `monitoring.js` scrub toàn bộ PII (`password`, `token`, `email`, `cookie`...) trước khi gửi Sentry (chỉ bật khi có `NEXT_PUBLIC_SENTRY_DSN`); cung cấp `/api/health/liveness` & `/api/health/readiness` và giới hạn Actuator chỉ mở `health,info`.
15. **Kế hoạch sao lưu và phục hồi dữ liệu PostgreSQL khi vận hành thực tế?**
    - Sử dụng `deploy/scripts/backup-postgres.sh` (`pg_dump` nén `.sql.gz`, `chmod 700`, giữ bản sao lưu theo `RETENTION_DAYS`) và `restore-postgres.sh` luôn kiểm chứng trên database riêng (`ON_ERROR_STOP=1`) trước khi áp dụng cho dữ liệu thật.
