# PHASE 17.4 – CẤU HÌNH TRÌNH DUYỆT, PROXY VÀ CORS (`A7`, `A8`)

- **Ngày thực hiện:** 2026-12-23
- **Nhánh:** `hardening/production-readiness`

## 1. Sơ đồ luồng & Nguồn tài nguyên (CSP Report-Only)
- **Luồng local:** Trình duyệt (`http://localhost:3000`) → Next.js Rewrite Proxy (`/api/**`, `/oauth2/**`, `/login/oauth2/**` trong [next.config.mjs](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/next.config.mjs)) → Spring Boot (`http://127.0.0.1:8080`).
- **Luồng production mẫu:** Trình duyệt → Vercel/Nginx (`deploy/nginx/tripmate.conf` có `client_max_body_size 12m`, `server_tokens off`, TLS 1.2/1.3, HSTS) → Spring Boot.
- **Bảng nguồn CSP (`Content-Security-Policy-Report-Only`):**
  - `script-src`: `'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://va.vercel-scripts.com`
  - `style-src`: `'self' 'unsafe-inline' https://fonts.googleapis.com`
  - `font-src`: `'self' data: https://fonts.gstatic.com`
  - `img-src`: `'self' data: blob: https://upload.wikimedia.org https://*.wikimedia.org https://*.googleusercontent.com https://*.tile.openstreetmap.org https://maps.googleapis.com https://maps.gstatic.com`
  - `connect-src`: `'self' https://www.google-analytics.com https://*.google-analytics.com https://region1.google-analytics.com https://vitals.vercel-insights.com https://*.sentry.io https://nominatim.openstreetmap.org`
  - `frame-src`: `'self' https://www.google.com https://maps.google.com`
  - `form-action`: `'self' https://accounts.google.com`
- **Các header bảo mật khác:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=(self)`, `Cross-Origin-Opener-Policy: same-origin-allow-popups` (tương thích popup Google OAuth).

## 2. CORS (`A8` — [CorsConfig.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/config/CorsConfig.java))
- Đọc từ `CORS_ALLOWED_ORIGINS` và `FRONTEND_URL`, **loại bỏ wildcard `*`** khi `allowCredentials=true` và **loại bỏ `localhost`/`127.0.0.1`** kèm log cảnh báo khi chạy profile `prod`.
- Hỗ trợ `OPTIONS` preflight, CSRF (`X-XSRF-TOKEN`, `X-CSRF-TOKEN`), `X-Request-Id` và `Retry-After`.

## 3. Kết quả kiểm thử
- **`mvn -B -Dtest=Phase174BrowserSecurityAndCorsTest test`:** **PASS (`Tests run: 2, Failures: 0, Errors: 0`)** — xác minh đầy đủ response headers (`A7`), preflight hợp lệ (`200`), origin ngoài danh sách (`403` không cấp `Access-Control-Allow-Origin`), profile `prod` bỏ `localhost` và cấu hình trống trả về danh sách rỗng.
- *(Ghi chú: CSP giữ ở `Report-Only` để không chặn tài nguyên bên thứ 3 trước khi kiểm thử trên domain production thật.)*
