# Hardening Progress (`HARDENING-PROGRESS.md`)

| Mã | Hạng mục | Trạng thái | Ghi chú |
| --- | --- | --- | --- |
| BASE | Baseline Backend (91/91) + Frontend (lint/routes/build) | DONE | `docs/reports/HARDENING-BASELINE.md` |
| A1 | Rate limit + trusted proxy IP + 429 Retry-After | DONE | `f9a70b7` + Phase 17.2: hỗ trợ JSON body (`CachedBodyHttpServletRequest`), `Clock`, heartbeat limit, `Retry-After` (`Phase172AuthSecurityTest`) |
| A2 | Lockout đăng nhập sai + timing-safe BCrypt | DONE | `f9a70b7` + Phase 17.2: tiêm `Clock`, reset streak sau hết hạn, ngưỡng test độc lập (`Phase172AuthSecurityTest`) |
| A3 | Xác minh email (SHA-256, 24h, chặn AI free quota) | DONE | Committed `f9a70b7`; UI `/verify-email` hoàn tất |
| A4 | Dịch vụ gửi email tiếng Việt HTML/Text + dev DEBUG log | DONE | Committed `f9a70b7` (`MailDeliveryService`) |
| A5 | Chính sách mật khẩu (10–72, blocklist, email/tên) | DONE | `f9a70b7` + Phase 17.2: `codePointCount` Unicode, đồng bộ `/reset-password` 10 ký tự/72 byte (`Phase172AuthSecurityTest`) |
| A6 | Session fixation, vô hiệu hóa phiên khi đổi mật khẩu, CSRF | DONE | Committed `f9a70b7` (`changeSessionId()`, `ActiveAccountStatusFilter`) |
| A7 | Security headers (CSP, HSTS prod, Permissions, COOP) | DONE | Committed `f9a70b7` (`SecurityConfig`, `next.config.mjs`, nginx) |
| A8 | CORS hardening & cảnh báo localhost ở prod | DONE | Committed `f9a70b7` (`CorsConfig`) |
| B1 | Kiểm toán IDOR/RBAC toàn bộ 25 controller + `AUTHZ-AUDIT.md` | DONE | `docs/reports/AUTHZ-AUDIT.md` + `SecurityHardeningGroupBCTest` + `Phase175AuthzAndCreditIntegrityTest` (`2/2 PASS`) |
| B2 | Tính đúng đắn tiền/Credit, concurrency & khóa sandbox | DONE | `sandbox-enabled=false` mặc định, CSPRNG fallback, `findByUserIdForUpdate`, `Phase175AuthzAndCreditIntegrityTest` (`2/2 PASS`) |
| B3 | AI an toàn (prompt injection, xác nhận server, input cap) | DONE | `PromptBuilder` `<user_input>` guard + `Phase176AiSafetyMediaAndQueryTest` (`3/3 PASS`) |
| B4 | XSS cộng đồng, URL scheme, upload path/headers, report limit | DONE | `0` `dangerouslySetInnerHTML`; magic-bytes + 40 MP guard; report `10/giờ/IP`; `Phase176AiSafetyMediaAndQueryTest` (`3/3 PASS`) |
| B5 | SQL/JPQL injection, sort whitelist, pagination cap | DONE | `0` `nativeQuery`/`JdbcTemplate`; `CommunityService` `size` cap = `30`; `Phase176AiSafetyMediaAndQueryTest` (`3/3 PASS`) |
| C1 | Trang `/privacy` & `/terms` (tiếng Việt, bản nháp kỹ thuật) | DONE | Kèm disclaimer không phải tư vấn pháp lý |
| C2 | Đồng ý điều khoản khi đăng ký & consent GA4/Vercel Analytics | DONE | Mặc định OFF (`localStorage` + `user.analyticsConsent`), `Phase177PrivacyConsentAndAccountLifecycleTest` (`1/1 PASS`) |
| C3 | Xóa tài khoản kiểu ẩn danh hóa + xuất dữ liệu JSON | DONE | `AccountLifecycleService` + UI trong `SettingsContent.jsx` + `Phase177PrivacyConsentAndAccountLifecycleTest` (`1/1 PASS`) |
| D1 | Hook Sentry (scrub PII, chỉ bật khi có DSN) + `X-Request-Id` | DONE (local stub + test) | `RequestCorrelationFilter` (`Phase178DevOpsObservabilityTest`) + `monitoring.js` (`monitoring.test.mjs`); chưa cài `@sentry/nextjs` (chỉ bật khi có DSN) |
| D2 | Logging cấu trúc, health readiness/liveness, actuator | DONE | `/api/health/liveness`, `/api/health/readiness`, actuator chỉ `health,info` (`Phase178DevOpsObservabilityTest` `1/1 PASS`) |
| D3 | Kiểm chứng backup/restore script | DONE | `backup-postgres.sh`/`restore-postgres.sh` (`set -euo pipefail`, `chmod 700`) + diễn tập PG17 backup/restore trên DB tạm `tripmate_backup_rehearsal` PASS (`21` rows `app_users`) |
| D4 | Docker non-root, limits, nginx body/gzip/headers | DONE | Non-root user (`tripmate`/`nextjs`), `server_tokens off`, `client_max_body_size 12m` |
| D5 | Dependabot, `npm audit`, secret scan CI | PARTIAL | `.github/dependabot.yml` + `npm audit` (0 high+) + CI `gitleaks`; local chưa cài `gitleaks` |
| D6 | Hành vi sai model AI & ghi chú tự xác minh | DONE | Cập nhật `docs/DEPLOYMENT.md` sang `gemini-3.5-flash-lite` + ghi chú tự xác minh |
| E1 | Frontend unit tests (`node --test`) | DONE | `tests/*.test.mjs` (`24/24 PASS`, gồm `security-utils`, `auth-client`, `admin-separation`, `community-moderation`, `destinations-categories`, `dashboard-analytics-ai`, `monitoring`) |
| E2 | Playwright E2E spec cho CI | DONE | `frontend/e2e/auth-hardening.spec.mjs` + đã chạy Playwright Chrome Headless E2E thực tế (`35/35` ma trận responsive 360..1920px PASS, `1440/768/390` Admin PASS) |
| E3 | Nâng cấp `.github/workflows/ci-cd.yml` | DONE | Thêm `secret-scan`, `npm test`, `npm audit --audit-level=high`; giữ `deploy-production` manual gate |
| E4 | `SCREENS-AUDIT.md` (không xóa `src/screens/`) | DONE | `docs/reports/SCREENS-AUDIT.md` (216 screens, 26 `<img>` ngoài screens) |
| E5 | `global-error.jsx`, `robots.js`, `sitemap.js` | DONE | Đã build tĩnh trong `next build` (51/51 pages) |
| E6 | Cập nhật README, CHANGELOG, ARCHITECTURE, DEPLOYMENT, SMOKE_TEST, FINAL-REMAINING-ISSUES | DONE | Đã đồng bộ hoàn toàn + `docs/reports/TRIPMATE-MASTER-FINAL-REPORT.md` |
