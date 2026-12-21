# Hardening Progress (`HARDENING-PROGRESS.md`)

| Mã | Hạng mục | Trạng thái | Ghi chú |
| --- | --- | --- | --- |
| BASE | Baseline Backend (91/91) + Frontend (lint/routes/build) | DONE | `docs/reports/HARDENING-BASELINE.md` |
| A1 | Rate limit + trusted proxy IP + 429 Retry-After | DONE | Committed `f9a70b7` (`RateLimitFilter`, `ClientIpResolver`) |
| A2 | Lockout đăng nhập sai + timing-safe BCrypt | DONE | Committed `f9a70b7` (`LoginProtectionService`) |
| A3 | Xác minh email (SHA-256, 24h, chặn AI free quota) | DONE | Committed `f9a70b7`; UI `/verify-email` hoàn tất |
| A4 | Dịch vụ gửi email tiếng Việt HTML/Text + dev DEBUG log | DONE | Committed `f9a70b7` (`MailDeliveryService`) |
| A5 | Chính sách mật khẩu (10–72, blocklist, email/tên) | DONE | Committed `f9a70b7`; UI register/settings đồng bộ `10` |
| A6 | Session fixation, vô hiệu hóa phiên khi đổi mật khẩu, CSRF | DONE | Committed `f9a70b7` (`changeSessionId()`, `ActiveAccountStatusFilter`) |
| A7 | Security headers (CSP, HSTS prod, Permissions, COOP) | DONE | Committed `f9a70b7` (`SecurityConfig`, `next.config.mjs`, nginx) |
| A8 | CORS hardening & cảnh báo localhost ở prod | DONE | Committed `f9a70b7` (`CorsConfig`) |
| B1 | Kiểm toán IDOR/RBAC toàn bộ 25 controller + `AUTHZ-AUDIT.md` | DONE | `docs/reports/AUTHZ-AUDIT.md` + `SecurityHardeningGroupBCTest` |
| B2 | Tính đúng đắn tiền/Credit, concurrency & khóa sandbox | DONE | `sandbox-enabled=false` mặc định, CSPRNG fallback, `findByUserIdForUpdate` |
| B3 | AI an toàn (prompt injection, xác nhận server, input cap) | DONE | `PromptBuilder` `<user_input>` guard đã có sẵn |
| B4 | XSS cộng đồng, URL scheme, upload path/headers, report limit | DONE | `0` `dangerouslySetInnerHTML`; magic-bytes + 40 MP guard; report `10/giờ/IP` |
| B5 | SQL/JPQL injection, sort whitelist, pagination cap | DONE | `0` `nativeQuery`/`JdbcTemplate`; `CommunityService` `size` cap = `30` |
| C1 | Trang `/privacy` & `/terms` (tiếng Việt, bản nháp kỹ thuật) | DONE | Kèm disclaimer không phải tư vấn pháp lý |
| C2 | Đồng ý điều khoản khi đăng ký & consent GA4/Vercel Analytics | DONE | Mặc định OFF (`localStorage` + `user.analyticsConsent`) |
| C3 | Xóa tài khoản kiểu ẩn danh hóa + xuất dữ liệu JSON | DONE | `AccountLifecycleService` + UI trong `SettingsContent.jsx` |
| D1 | Hook Sentry (scrub PII, chỉ bật khi có DSN) + `X-Request-Id` | PARTIAL | `RequestCorrelationFilter` DONE; `monitoring.js` scaffold sẵn sàng (chưa cài SDK Sentry) |
| D2 | Logging cấu trúc, health readiness/liveness, actuator | DONE | `/api/health/liveness`, `/api/health/readiness`, actuator chỉ `health,info` |
| D3 | Kiểm chứng backup/restore script | N-A / VERIFIED | Script `backup-postgres.sh`/`restore-postgres.sh` đã có `set -euo pipefail`, `chmod 700` |
| D4 | Docker non-root, limits, nginx body/gzip/headers | DONE | Non-root user (`tripmate`/`nextjs`), `server_tokens off`, `client_max_body_size 12m` |
| D5 | Dependabot, `npm audit`, secret scan CI | PARTIAL | `.github/dependabot.yml` + `npm audit` (0 high+) + CI `gitleaks`; local chưa cài `gitleaks` |
| D6 | Hành vi sai model AI & ghi chú tự xác minh | DONE | Cập nhật `docs/DEPLOYMENT.md` sang `gemini-3.5-flash-lite` + ghi chú tự xác minh |
| E1 | Frontend unit tests (`node --test`) | DONE | `frontend/tests/security-utils.test.mjs` (4/4 PASS) — chọn Node built-in thay vì Vitest để không phình dependency |
| E2 | Playwright E2E spec cho CI | PARTIAL | `frontend/e2e/auth-hardening.spec.mjs` đã tạo; chưa chạy browser E2E live vì chưa cài `@playwright/test` |
| E3 | Nâng cấp `.github/workflows/ci-cd.yml` | DONE | Thêm `secret-scan`, `npm test`, `npm audit --audit-level=high`; giữ `deploy-production` manual gate |
| E4 | `SCREENS-AUDIT.md` (không xóa `src/screens/`) | DONE | `docs/reports/SCREENS-AUDIT.md` (216 screens, 26 `<img>` ngoài screens) |
| E5 | `global-error.jsx`, `robots.js`, `sitemap.js` | DONE | Đã build tĩnh trong `next build` (51/51 pages) |
| E6 | Cập nhật README, CHANGELOG, ARCHITECTURE, DEPLOYMENT, SMOKE_TEST, FINAL-REMAINING-ISSUES | DONE | Đã đồng bộ hoàn toàn |
