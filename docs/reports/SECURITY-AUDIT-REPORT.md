# BÁO CÁO KIỂM TOÁN BẢO MẬT — TRIPMATE AI (v1.0.0-mvp)

> **Ngày kiểm toán:** 2026-12-14  
> **Phạm vi:** Backend Spring Security, Session/CSRF, RBAC, IDOR, AI Security, Financial Integrity, Secret Management & HTTP Headers

## 1. Xác thực & Quản lý phiên (Authentication & Session)
- **Password Hashing:** BCrypt (`strength = 12`); `passwordHash` không bao giờ trả về qua DTO/API.
- **Session Cookie:** `HttpOnly=true`, `SameSite=Lax`, `Secure=true` trong profile `prod`, timeout 30 phút, hủy session & xóa cookie `JSESSIONID` khi đăng xuất.
- **CSRF Protection:** Bật mặc định qua Spring Security (`/api/auth/csrf` + `X-CSRF-TOKEN`).
- **Active Session Revocation (Phase 07B):** `ActiveAccountStatusFilter` kiểm tra trạng thái tài khoản trên mỗi request đã xác thực — nếu Admin khóa tài khoản (`SUSPENDED`/`DISABLED`), phiên đang mở lập tức bị `session.invalidate()` và trả `403 ACCOUNT_SUSPENDED` (đã xác minh bằng integration test).
- **Admin Bootstrap an toàn:** Chỉ tạo tài khoản Admin nếu `ADMIN_BOOTSTRAP_EMAIL` và `ADMIN_BOOTSTRAP_PASSWORD` (`>= 12` ký tự) được cung cấp qua biến môi trường; không hardcode, không ghi log mật khẩu.

## 2. Phân quyền & Chống IDOR (Authorization)
- **System RBAC:** `/api/admin/**` và `/api/v1/admin/**` yêu cầu `ROLE_ADMIN` tại Spring Security (`401` cho guest, `403` cho `USER`).
- **Trip RBAC (`OWNER`/`EDITOR`/`VIEWER`):** Thực thi tập trung qua `TripAuthorizationService` trên Trip, Activities, Accommodations, Finance, Checklist, Tasks, Notes.
- **Data Isolation:**
  - `PERSONAL` checklist & `PERSONAL` notes ẩn hoàn toàn khỏi người khác (kể cả Owner/Editor trong cùng chuyến đi).
  - Notifications chỉ đọc/sửa/xóa bởi chính `userId`.
  - Public Share, Export Preview & Community Snapshot tách biệt hoàn toàn khỏi Private Trip Entity (không lộ email, mã đặt phòng, chi tiêu, công nợ hay ghi chú cá nhân).

## 3. Bảo mật API, Tài chính & AI
- **Financial & Credit Integrity:** Không cho client tự đặt số dư Credit hay trạng thái `CONFIRMED` của Settlement; dùng `PESSIMISTIC_WRITE` lock cho Credit Ledger và atomic conditional SQL update (`confirmAtomicallyIfPending`) cho Settlement.
- **Input & Injection Defense:** Bean Validation (`@Valid`), JPA parameterized queries (chống SQLi), plain text notes (chống XSS), chặn `javascript:`/`data:` URL trên `bookingUrl`/`receiptUrl`/`coverImageUrl`/`sourceUrl`, chống CSV Injection (`=`, `+`, `-`, `@` prefix `'`), chống SSRF (không cho phép sửa AI Provider URL từ Admin UI).
- **AI Emergency Disable:** Cho phép Admin chặn toàn bộ request AI mới (`503`) trước khi trừ Credit mà không làm gián đoạn lịch trình đã lưu.
- **Production Preview Guard:** `[[...slug]]/page.jsx` tự động trả `404` cho `/design-index` và `/screens/*` khi `NODE_ENV=production`.

## 4. Quét Secret & HTTP Security Headers
- **Secret Scan (`src/**` & `.env.example`):** **0 secret thật** bị phát hiện trong mã nguồn hoặc `.env.example`.
- **HTTP Security Headers:** Đã bật `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin` (trên cả Spring Security, Next.js và Nginx) và `Permissions-Policy` (tương thích Google Maps Embed); `HSTS` cấu hình sẵn trên Nginx khi chạy HTTPS.
- **Actuator Exposure:** Chỉ mở `health` và `info` (`show-details: never`); Nginx chặn thêm `/actuator/(env|heapdump|beans|mappings|configprops)`.

## 5. Lưu ý bảo mật trước khi mở Public Production
1. Đảm bảo thu hồi/xoay vòng mọi API Key đã từng chia sẻ trong quá trình phát triển trước khi đưa lên production.
2. Bật `SESSION_COOKIE_SECURE=true` và HTTPS Let's Encrypt khi chạy trên VPS có domain thật.
3. Không bao giờ commit file `.env` hay `.env.prod` vào Git.
