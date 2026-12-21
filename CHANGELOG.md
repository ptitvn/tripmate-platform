# CHANGELOG — TripMate AI

## [1.1.0-hardening] — 2026-12-21

### Added & Changed (Production-Readiness Hardening)
- **Bảo mật xác thực (Group A, `V21`):**
  - Rate limit (`RateLimitFilter`, HTTP 429 + `Retry-After`) + `ClientIpResolver` chống giả mạo `X-Forwarded-For` + `RequestCorrelationFilter` (`X-Request-Id`).
  - Khóa đăng nhập sai 5 lần (15 phút tự mở khóa) & BCrypt giả lập chống dò email (`LoginProtectionService`).
  - Xác minh email (`EmailVerificationService`, SHA-256 single-use 24h) + gửi email tiếng Việt HTML/text (`MailDeliveryService`); chặn AI Credits miễn phí khi chưa xác minh (khi bật cờ cấu hình).
  - Chính sách mật khẩu 10–72 byte UTF-8 + blocklist mật khẩu yếu (`PasswordPolicyValidator`).
  - Chống session fixation (`changeSessionId()`), thu hồi phiên cũ khi đổi mật khẩu (`ActiveAccountStatusFilter`).
  - HTTP Security Headers (CSP Report-Only, HSTS ở prod, `Permissions-Policy`, COOP) và siết chặt CORS ở prod (`CorsConfig`).
- **Phân quyền, tài chính & API (Group B):**
  - Kiểm toán toàn bộ 25 controller (`docs/reports/AUTHZ-AUDIT.md`), kiểm thử IDOR & RBAC (`SecurityHardeningGroupBCTest`).
  - Rate limit `POST /api/community/posts/{postId}/report` (10 lượt/giờ/IP).
  - Tắt thanh toán Sandbox mặc định (`tripmate.payment.sandbox-enabled=false`) + CSPRNG HMAC fallback + pessimistic locking.
- **Quyền riêng tư & vòng đời tài khoản (Group C):**
  - Trang `/privacy`, `/terms` (bản nháp kỹ thuật tiếng Việt kèm disclaimer), `/verify-email`.
  - Bắt buộc đồng ý điều khoản khi đăng ký (`termsAccepted`, `termsVersion`), consent toggle GA4/Vercel Analytics (mặc định **tắt**).
  - Xuất dữ liệu cá nhân JSON (`GET /api/users/me/export`) và xóa/ẩn danh hóa tài khoản (`POST /api/users/me/delete`, chặn 409 nếu làm chủ chuyến đi chung còn thành viên).
- **Vận hành, CI & SEO (Groups D & E):**
  - Probe `GET /api/health/liveness` & `/api/health/readiness`.
  - `.github/dependabot.yml`, `gitleaks` & `npm audit` & `npm test` trong `.github/workflows/ci-cd.yml`.
  - Unit test frontend (`frontend/tests/security-utils.test.mjs`, Node built-in `node --test`) và Playwright smoke spec (`frontend/e2e/auth-hardening.spec.mjs`).
  - `robots.js`, `sitemap.js`, `global-error.jsx`, `monitoring.js` (PII-scrubbed optional Sentry hook).
  - Kiểm toán màn hình `docs/reports/SCREENS-AUDIT.md`.

## [1.0.0-mvp] — 2026-12-14

### Added
- **Phase 00 (UI/UX & Layout):** Chuẩn hóa 216 màn hình JSX, `PublicLayout`, `AuthLayout`, `WorkspaceLayout`, `TripLayout`, `AdminLayout` và Design System TripMate AI.
- **Phase 01 (Auth & AI Core, `V2`):** Đăng ký/đăng nhập Session Cookie + BCrypt + CSRF; AI Travel Planner tạo 3 phương án du lịch cá nhân hóa & so sánh.
- **Phase 02 (Detailed Itinerary, `V3`):** AI tạo lịch trình chi tiết theo ngày/khung giờ kèm Java VND Budget Engine 9 nhóm chi phí.
- **Phase 03 (Smart Customization, `V4`):** Chỉnh sửa thủ công (0 Credit), kéo thả & khóa hoạt động, AI thay thế hoạt động / tạo lại ngày / điều chỉnh ngôn ngữ tự nhiên (1 Credit), Versioning & Undo/Redo.
- **Phase 04 (Trip Management & Collaboration, `V5`):** Chuyển lịch trình AI thành Trip thực tế (0 Credit, idempotent), Dashboard thật, RBAC (`OWNER`/`EDITOR`/`VIEWER`), lời mời SHA-256, chia sẻ read-only `/share/[token]`.
- **Phase 05 (Preferences, History & Credits, `V6`):** Hồ sơ sở thích `/preferences`, lịch sử AI `/ai-history`, ví & sổ cái Credit bất biến `/ai-credits`, phản hồi AI và Admin AI Monitoring.
- **Phase 06A (Explore, Maps & Stays, `V7`):** 35 địa điểm du lịch chọn lọc thuộc 10 tỉnh/thành Việt Nam, tìm kiếm không dấu `/explore`, `/explore/[slug]`, `/map` (Google Maps Embed API + External Links), `/favorites`, `/stays` (Booking/Agoda/Traveloka links + lưu chỗ ở vào chuyến đi), và AI Destination Grounding (0 Credit).
- **Phase 06B (Finance & Debt Settlement, `V8`):** Quản lý ngân sách & phân bổ danh mục `/budget`, Java Expense Splitting Engine 4 chế độ (`EQUAL`, `EXACT_AMOUNT`, `PERCENTAGE`, `SHARES`), làm tròn xác định đến 1 VND, Net Balance & Greedy Debt Simplification, Settlement Workflow với atomic concurrency guard `/split`, xuất CSV chống CSV Injection, và AI Financial Context.
- **Phase 06C (Utilities, Notifications & Community, `V9`):** Checklist 12 danh mục + AI Smart Checklist, công việc nhóm, ghi chú `PERSONAL`/`SHARED`, Notification Center + `@Scheduled` reminder chống trùng, Export Preview in/PDF, và Cộng đồng chia sẻ lịch trình snapshot `/community`.
- **Phase 07A (Admin & Governance, `V10`):** `/admin` console bảo vệ bằng `hasRole("ADMIN")`, Admin Bootstrap an toàn qua env var, quản lý user (bảo vệ Admin cuối cùng), quản lý địa điểm & 14 danh mục, kiểm duyệt cộng đồng, AI Emergency Disable, điều chỉnh Credit idempotent, System Health và Immutable Audit Log.
- **Phase 07B (Production Readiness):** `ActiveAccountStatusFilter` thu hồi phiên tức thì khi tài khoản bị khóa, HTTP Security Headers (Spring Security + Next.js), `compose.prod.yml`, Nginx Reverse Proxy + HTTPS template, script Backup/Restore PostgreSQL, GitHub Actions CI/CD, và bộ báo cáo nghiệm thu MVP.
