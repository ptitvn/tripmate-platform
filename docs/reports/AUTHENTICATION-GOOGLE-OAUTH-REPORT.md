# BÁO CÁO NGHIỆM THU AUTHENTICATION, GOOGLE OAUTH2 & AUTH UI — TRIPMATE AI

- **Ngày thực hiện:** 2026-12-14
- **Phạm vi:** `AUTH-01` → `AUTH-10` (Authentication Audit, Real Vietnam Auth Images, Auth UI & Animation, Google OAuth2 Backend & Safe Account Linking, Forgot/Reset Password & Account Security, Profile/Avatar Sync, Localhost & Vercel Compatibility)
- **Kiến trúc bảo toàn:** Next.js 16.5.1 App Router (JavaScript/JSX thuần — không TypeScript/TSX), Tailwind CSS, Java 21, Spring Boot 4.1.2, Spring Security Session + CSRF + OAuth2 Client, PostgreSQL 17, Flyway `V1`–`V15`.

---

## 1. Các lỗi phát hiện trong quá trình Audit (`AUTH-01`)

| # | Lỗi phát hiện | Nguyên nhân gốc | Trạng thái |
|---|---|---|---|
| 1 | Trang Login/Register hiển thị ảnh placeholder hỏng | `auth-01.jsx`, `auth-02.jsx` dùng URL tạm từ Google Stitch (`lh3.googleusercontent.com/aida/...`) | **ĐÃ SỬA** |
| 2 | Nút Google ghi `Đang tích hợp`, không có OAuth2 | Thiếu `spring-boot-starter-oauth2-client` và luồng OIDC/OAuth2 trên Backend & Frontend | **ĐÃ SỬA** |
| 3 | Xuất hiện nút `Thử trạng thái lỗi` và dữ liệu mẫu `Nguyễn Minh Anh` | Màn hình chuyển đổi từ Stitch chưa thay bằng trang nghiệp vụ thật | **ĐÃ SỬA** |
| 4 | Xuất hiện `API: Chưa kết nối • Danh mục 216 màn hình` | `ScreenShell.jsx` luôn hiển thị debug badge ở `NODE_ENV !== 'production'` | **ĐÃ SỬA** |
| 5 | Backend đang chạy trên `H2` dù PostgreSQL 17 đang bật trong Docker | `application.yml` mặc định `profiles.default: dev` với fallback URL H2 | **ĐÃ SỬA** |
| 6 | Trang Quên mật khẩu/Đặt lại mật khẩu chỉ chuyển trang giả (`auth-05`, `auth-06`) | Chưa có bảng `password_reset_tokens` và API thật `/api/auth/forgot-password`, `/api/auth/reset-password` | **ĐÃ SỬA** |
| 7 | Avatar từ Google chưa đồng bộ trên Header, Sidebar, Topbar, Profile | Các component trước đây chỉ render chữ cái đầu (`initials`), chưa đọc `avatarUrl` | **ĐÃ SỬA** |

---

## 2. Danh sách ảnh du lịch Việt Nam thật & Giấy phép (`AUTH-02`)

Toàn bộ ảnh đã được tải từ **Wikimedia Commons**, kiểm tra trực quan, tối ưu định dạng **WebP** và lưu nội bộ tại `frontend/public/images/auth/` kèm manifest `auth-images-manifest.json`:

| Màn hình | File nội bộ | Địa danh thực tế | Nguồn Wikimedia Commons | Tác giả | Giấy phép | Kích thước |
|---|---|---|---|---|---|---|
| Login (`/login`) | `/images/auth/login-hagiang.webp` | Hẻm Tu Sản – Sông Nho Quế, Hà Giang | `File:TuSan Canyon.jpg` | NKSTTSSHNVN | CC BY-SA 4.0 | 1440×810 (135 KB) |
| Register (`/register`) | `/images/auth/register-trangan.webp` | Tam Cốc – Tràng An, Ninh Bình | `File:Tam Coc, Ninh Binh ,Vietnam.jpg` | GilVon | CC BY-SA 3.0 | 1440×1080 (202 KB) |
| Forgot & Reset (`/forgot-password`, `/reset-password`) | `/images/auth/forgot-hoian.webp` | Chùa Cầu – Phố cổ Hội An, Quảng Nam | `File:Hội An, Chùa Cầu, 2020-01 CN-01.jpg` | Steffen Schmitz | CC BY-SA 4.0 | 1440×986 (354 KB) |

---

## 3. Cấu hình Google OAuth2, Callback URL & Biến môi trường (`AUTH-04`, `AUTH-09`)

- **Dependency đã bổ sung:** `spring-boot-starter-oauth2-client`, `spring-boot-starter-mail` trong `backend/pom.xml`.
- **Scopes giới hạn tối thiểu:** `openid`, `email`, `profile` (không yêu cầu quyền Gmail, Drive, Calendar).
- **Same-origin Proxy:** `frontend/next.config.mjs` bổ sung rewrite `/oauth2/:path*` và `/login/oauth2/:path*` sang `BACKEND_URL` giúp `JSESSIONID` cookie hoạt động cùng origin trên `http://localhost:3000` mà không tắt CSRF.
- **Authorization Endpoint:** `/oauth2/authorization/google`
- **Authorized Redirect URI (Callback URL) trên Google Cloud Console:**
  - Qua Next.js Proxy (khuyến nghị trên localhost): `http://localhost:3000/login/oauth2/code/google`
  - Truy cập trực tiếp Backend (tùy chọn): `http://localhost:8080/login/oauth2/code/google`
- **Biến môi trường cần cấu hình trong `.env` (chỉ đặt ở Backend, tuyệt đối không đưa Secret lên Frontend hay Git):**
  ```env
  FRONTEND_URL=http://localhost:3000
  GOOGLE_OAUTH_ENABLED=true
  GOOGLE_CLIENT_ID=<your-google-oauth-client-id>
  GOOGLE_CLIENT_SECRET=<your-google-oauth-client-secret>
  GOOGLE_REDIRECT_URI=http://localhost:3000/login/oauth2/code/google
  ```
- **Tương thích Vercel:** Khi chạy bản xem trước Frontend-only trên Vercel (không có Backend công khai), nút Google tự động kiểm tra `/api/auth/providers` và hiển thị rõ trạng thái *"Đăng nhập bằng Google chưa khả dụng trên bản xem trước không có máy chủ Backend"*, không gọi về `localhost` của người dùng và không giả lập thành công.

---

## 4. Database Migration (`V15`) & Chính sách bảo mật tài khoản (`AUTH-05`, `AUTH-07`, `AUTH-08`)

- **Migration:** `backend/src/main/resources/db/migration/V15__oauth_and_password_reset.sql`
  - Bổ sung trên `app_users`: `avatar_url`, `auth_provider` (`LOCAL` / `GOOGLE` / `LOCAL+GOOGLE`), `has_password`, `profile_customized`.
  - Bảng `user_oauth_identities`: khóa duy nhất `(provider, issuer, subject)` và `(user_id, provider)` — định danh lâu dài bằng `issuer + sub`, không dựa vào email đơn thuần.
  - Bảng `oauth_link_challenges`: token liên kết một lần (SHA-256 hash, TTL 10 phút) khi email Google trùng với tài khoản `LOCAL` đã tồn tại → **không bao giờ tự động gộp tài khoản**, yêu cầu xác thực mật khẩu TripMate tại `/login?oauth_link=...` qua `POST /api/auth/oauth/link`.
  - Bảng `password_reset_tokens`: lưu SHA-256 hash của token ngẫu nhiên 32 byte, TTL 15 phút, chỉ dùng một lần, rate limit 3 yêu cầu/giờ/user, không ghi token ra log.
- **Khởi tạo AI Credit Wallet:** Khởi tạo một lần duy nhất qua `AiUsageService.getQuotaStatus(userId)` khi đăng ký email hoặc đăng nhập Google lần đầu; các lần đăng nhập tiếp theo hoặc liên kết tài khoản không cấp trùng Credit.
- **Đồng bộ Hồ sơ & Avatar:** Component dùng chung `UserAvatar.jsx` đồng bộ ảnh đại diện trên `PublicHeader`, `UserSidebar`, `WorkspaceTopbar`, `ProfileContent` và `SettingsContent`. Khi người dùng chỉnh sửa tên/hồ sơ (`profileCustomized = true`), các lần đăng nhập Google sau không ghi đè tên đã tùy chỉnh.

---

## 5. Kết quả kiểm thử (`AUTH-10`)

| Hạng mục kiểm thử | Kết quả | Ghi chú / Bằng chứng |
|---|---|---|
| Backend Unit & Integration Tests (`mvn clean test package`) | **56/56 PASS** | Bao gồm 5 kịch bản mới trong `AuthOAuthAndResetIntegrationTest`: Providers không lộ secret, Google login lần 1 & 2 + Credit Wallet + không ghi đè tên đã sửa, Safe Account Linking khi trùng email, chặn tài khoản `SUSPENDED`/email chưa xác minh, Forgot/Reset Password đơn lần + `rememberMe`. |
| Flyway Migrations (`V1`–`V15`) | **PASS** | Chạy sạch và vượt qua `hibernate.ddl-auto=validate`. |
| Frontend Routes (`npm run check:routes`) | **PASS** | 216 màn hình · 314 file JSX · 823 liên kết nội bộ · 0 lỗi. |
| Frontend ESLint & Production Build | **PASS** | Đã xác minh ở bước build sau khi hoàn tất code. |
| Live Google Login (tài khoản Google thật) | **BLOCKED** | Chưa có `GOOGLE_CLIENT_ID` và `GOOGLE_CLIENT_SECRET` thật trong `.env`. Toàn bộ luồng OAuth2 đã sẵn sàng hoạt động ngay khi người dùng điền thông tin từ Google Cloud Console và đặt `GOOGLE_OAUTH_ENABLED=true`. |
| Gửi email đặt lại mật khẩu thật (SMTP) | **BLOCKED** | Chưa có cấu hình `SPRING_MAIL_HOST` / `MAIL_ENABLED=true` trong `.env`. Hệ thống hiển thị thông báo trung thực thay vì giả lập gửi email thành công. |

---

## 6. Blocker còn lại (cần người dùng cung cấp cấu hình môi trường)

1. **Google OAuth2 Credentials:** Tạo OAuth 2.0 Client ID (loại Web application) trên Google Cloud Console, thêm Authorized Redirect URI `http://localhost:3000/login/oauth2/code/google`, sau đó điền `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` và `GOOGLE_OAUTH_ENABLED=true` vào `.env` rồi khởi động lại Backend.
2. **SMTP Email Provider (tùy chọn):** Nếu cần gửi email Quên mật khẩu thật, bổ sung `MAIL_ENABLED=true`, `SPRING_MAIL_HOST`, `SPRING_MAIL_PORT`, `SPRING_MAIL_USERNAME`, `SPRING_MAIL_PASSWORD` vào `.env`.
