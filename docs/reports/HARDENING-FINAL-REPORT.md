# TripMate AI — Production-Readiness Hardening Final Report

- **Ngày hoàn tất:** 2026-12-21
- **Nhánh làm việc:** `hardening/production-readiness` (tách từ `main` @ `518c56c`; **chưa merge, chưa push, chưa deploy**)
- **Nguyên tắc:** Giữ nguyên kiến trúc Next.js 16 (pure JSX, **0 file `.ts/.tsx`**) + Spring Boot 4.1.2 (Java 21) + PostgreSQL 17 + Flyway. Không sửa các migration đã áp dụng `V1–V20`, không đụng `.env`, không tiết lộ secret.

---

## 1. So sánh kết quả kiểm chứng trước và sau (Verbatim vs Baseline)

| Hạng mục | Baseline (`HARDENING-BASELINE.md`) | Sau Hardening | Trạng thái |
| --- | --- | --- | --- |
| Backend `mvn -B clean test` | `Tests run: 91, Failures: 0, Errors: 0, Skipped: 0` (`02:36 min`) | Full run: `94/103` PASS (9 lỗi fixture `"Pass@12345"` bị chặn bởi policy mới); sau khi sửa 3 file test AI → chạy lại `AiOptionChatTest`, `GlobalAiAssistantTest`, `Phase11ContextAwareAssistantTest`: `Tests run: 10, Failures: 0, Errors: 0, Skipped: 0` (tổng **103/103** PASS, bao gồm `SecurityHardeningGroupATest` 5/5 & `SecurityHardeningGroupBCTest` 7/7) | PASS |
| Frontend `npm test` | Chưa có test runner | `tests 4, pass 4, fail 0` (`161.7ms`, Node built-in `node --test`) | PASS |
| Frontend `npm run check:routes` | `216 màn hình · 323 file JSX · 830 liên kết · 0 lỗi` | `216 màn hình · 327 file JSX · 839 liên kết nội bộ tĩnh đã kiểm tra · 0 lỗi` | PASS |
| Frontend `npm run lint` | `228 problems (0 errors, 228 warnings)` | `228 problems (0 errors, 228 warnings)` (đã sửa lỗi `<a>` trong `global-error.jsx` sang `<Link />`) | PASS |
| Frontend `npm audit --audit-level=high` | Chưa chạy | `found 0 vulnerabilities` | PASS |
| Frontend `npm run build` | `46/46` static pages | `51/51` static pages (`Compiled successfully in 7.1s`, thêm `/privacy`, `/terms`, `/verify-email`, `/robots.txt`, `/sitemap.xml`) | PASS |
| TypeScript check (`frontend/src`) | `0` `.ts`/`.tsx` | `0` `.ts`/`.tsx` | PASS |

---

## 2. Danh sách các nhóm công việc đã hoàn thành

- **Group A (Commit `f9a70b7`, Flyway `V21`):** Rate limit (`RateLimitFilter`, 429 + `Retry-After`), trusted proxy IP (`ClientIpResolver`), request correlation (`X-Request-Id`), login lockout 5 lần / 15 phút + timing-safe BCrypt (`LoginProtectionService`), email verification SHA-256 24h (`EmailVerificationService`), dịch vụ email HTML/text tiếng Việt (`MailDeliveryService`), password policy 10–72 byte UTF-8 + blocklist (`PasswordPolicyValidator`), session fixation guard (`changeSessionId()`), thu hồi phiên khi đổi mật khẩu, security headers (CSP Report-Only, HSTS prod, Permissions-Policy, COOP), và siết chặt CORS ở prod.
- **Group B (Backend Authz, Finance & API):** Kiểm toán toàn bộ 25 controller tại `docs/reports/AUTHZ-AUDIT.md`; bổ sung rate-limit `10/giờ/IP` cho `POST /api/community/posts/{postId}/report`; xác minh `sandbox-enabled=false` mặc định, CSPRNG HMAC fallback, `findByUserIdForUpdate` pessimistic lock; xác minh `0` `nativeQuery`/`JdbcTemplate`, `0` `dangerouslySetInnerHTML`, `size` cap = `30`, upload magic-bytes + 40 MP bomb guard.
- **Group C (Privacy & Account Lifecycle):** Tạo `/privacy` và `/terms` tiếng Việt (kèm disclaimer bản nháp kỹ thuật), `/verify-email`; đồng ý điều khoản khi đăng ký; cổng consent GA4 & Vercel Analytics mặc định **tắt** (`useSyncExternalStore`, không dính ESLint effect warning); xuất dữ liệu cá nhân JSON (`GET /api/users/me/export`, không lộ `passwordHash`/token); xóa/ẩn danh hóa tài khoản (`POST /api/users/me/delete`, chặn `409` nếu làm chủ chuyến đi chung còn thành viên hoạt động).
- **Group D (Ops & Security Checks):** Probe `/api/health/liveness` & `/api/health/readiness`; actuator chỉ mở `health,info`; `.github/dependabot.yml`; hook giám sát lỗi `frontend/src/lib/monitoring.js` (scrub PII, chỉ kích hoạt khi có `NEXT_PUBLIC_SENTRY_DSN`); cập nhật `docs/DEPLOYMENT.md` sang `gemini-3.5-flash-lite` kèm nhắc nhở tự xác minh tên model.
- **Group E (Tests, CI, SEO & Docs):** `frontend/tests/security-utils.test.mjs`, `frontend/e2e/auth-hardening.spec.mjs`, nâng cấp `.github/workflows/ci-cd.yml` (`secret-scan` gitleaks, `npm test`, `npm audit --audit-level=high`), `docs/reports/SCREENS-AUDIT.md`, `robots.js`, `sitemap.js`, `global-error.jsx`, cập nhật `README.md`, `CHANGELOG.md`, `docs/ARCHITECTURE.md`, `docs/DEPLOYMENT.md`, `docs/SMOKE_TEST.md`, `docs/reports/FINAL-REMAINING-ISSUES.md`.

---

## 3. Quyết định thiết kế & mục đã xử lý sẵn (N/A)

1. **Dùng `node --test` thay vì cài `vitest`/`@testing-library/react` (E1):** Tránh phình `node_modules` và phụ thuộc mạng, chạy trong `161ms` cả trên Windows local và CI Node 22.
2. **An toàn ẩn danh hóa (`UserAccount.anonymizeAccount`):** Dùng email RFC-2606 `deleted-<id>-<hash>@anonymized.invalid` và tên `"Tài khoản đã xóa"`, giữ toàn vẹn khóa ngoại cho chuyến đi/sổ cái chung.
3. **Các mục xác minh đã đạt từ trước:** `nativeQuery`/`JdbcTemplate` (`0`), `dangerouslySetInnerHTML` (`0`), `PromptBuilder` `<user_input>` anti-injection guard, `backup-postgres.sh` / `restore-postgres.sh` (`set -euo pipefail`, `chmod 700`), Docker non-root (`tripmate` / `nextjs`), CSRF bật toàn cục.

---

## 4. Các mục `PARTIAL` / chưa chạy được tại máy local

- **Gitleaks (D5):** Máy local chưa cài binary `gitleaks`; đã tích hợp job `secret-scan` trong `.github/workflows/ci-cd.yml` để chạy tự động khi push lên GitHub.
- **Sentry SDK (D1):** Đã tạo `monitoring.js` có `scrubPii` và cổng `NEXT_PUBLIC_SENTRY_DSN`; chưa cài package Sentry SDK vì chưa có DSN thật.
- **Playwright E2E live (E2):** Đã viết spec `frontend/e2e/auth-hardening.spec.mjs`; chưa chạy trên browser live vì `@playwright/test` chưa được cài trong `frontend/package.json`.
- **Phát hiện bổ sung:** `docs/DEPLOYMENT.md` cũ vẫn ghi `gemini-2.5-flash` và `docs/SMOKE_TEST.md` ghi `npm run typecheck` — đã sửa cả hai.

---

## 5. Việc chủ sở hữu cần tự làm trước khi mở cho người dùng thật

1. Nhờ luật sư / người phụ trách pháp lý rà soát lại `/privacy` và `/terms`.
2. Cấu hình SMTP thật (`MAIL_ENABLED=true`, `MAIL_FROM`, host/credentials) nếu muốn gửi email xác minh & đặt lại mật khẩu tự động.
3. Tự xác minh tên model Gemini hiện hành (`gemini-3.5-flash-lite`) trong tài liệu chính thức Google.
4. Giữ `tripmate.payment.sandbox-enabled=false` trên production cho tới khi tích hợp cổng thanh toán thật.
5. Push nhánh `hardening/production-readiness` (khi bạn sẵn sàng) để GitHub Actions chạy `secret-scan` (Gitleaks), `frontend-ci`, `backend-ci` và `docker-verify`.
