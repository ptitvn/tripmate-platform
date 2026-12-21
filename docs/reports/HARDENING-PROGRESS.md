# Hardening Progress (`HARDENING-PROGRESS.md`)

| Mã | Hạng mục | Trạng thái | Commit | Ghi chú |
| --- | --- | --- | --- | --- |
| BASE | Baseline Backend (91/91) + Frontend (lint/routes/build) | DONE | pending | `docs/reports/HARDENING-BASELINE.md` |
| A1 | Rate limit + trusted proxy IP + 429 Retry-After | TODO | — | |
| A2 | Lockout đăng nhập sai + timing-safe BCrypt | TODO | — | |
| A3 | Xác minh email (SHA-256, 24h, chặn AI free quota) | TODO | — | |
| A4 | Dịch vụ gửi email tiếng Việt HTML/Text + dev DEBUG log | TODO | — | |
| A5 | Chính sách mật khẩu (10–72, blocklist, email/tên) | TODO | — | |
| A6 | Session fixation, vô hiệu hóa phiên khi đổi mật khẩu, CSRF | TODO | — | |
| A7 | Security headers (CSP, HSTS prod, Permissions, COOP) | TODO | — | |
| A8 | CORS hardening & cảnh báo localhost ở prod | TODO | — | |
| B1 | Kiểm toán IDOR/RBAC toàn bộ controller + AUTHZ-AUDIT.md | TODO | — | |
| B2 | Tính đúng đắn tiền/Credit, concurrency & khóa sandbox | TODO | — | |
| B3 | AI an toàn (prompt injection, xác nhận server, input cap) | TODO | — | |
| B4 | XSS cộng đồng, URL scheme, upload path/headers | TODO | — | |
| B5 | SQL/JPQL injection, sort whitelist, pagination cap, N+1, index | TODO | — | |
| C1 | Trang `/privacy` & `/terms` (tiếng Việt, bản nháp kỹ thuật) | TODO | — | |
| C2 | Đồng ý điều khoản khi đăng ký & consent GA4/Vercel Analytics | TODO | — | |
| C3 | Xóa tài khoản kiểu ẩn danh hóa + xuất dữ liệu JSON | TODO | — | |
| D1 | Sentry (chỉ bật khi có DSN, scrub PII) + X-Request-Id | TODO | — | |
| D2 | Logging cấu trúc, health readiness/liveness, actuator | TODO | — | |
| D3 | Kiểm chứng backup/restore script trên PG17 thật | TODO | — | |
| D4 | Docker non-root, limits, nginx body/gzip/headers | TODO | — | |
| D5 | Dependabot, npm audit, secret scan report | TODO | — | |
| D6 | Hành vi sai model AI & ghi chú tự xác minh | TODO | — | |
| E1 | Vitest + React Testing Library cho logic frontend | TODO | — | |
| E2 | Playwright E2E cho CI (luồng chính + 429) | TODO | — | |
| E3 | Nâng cấp `.github/workflows/ci-cd.yml` | TODO | — | |
| E4 | `SCREENS-AUDIT.md` + giảm warning `<img>` ngoài screens cũ | TODO | — | |
| E5 | Error boundary, not-found, aria, SEO, robots, sitemap | TODO | — | |
| E6 | Cập nhật README, CHANGELOG, ARCHITECTURE, DEPLOYMENT, SMOKE_TEST, FINAL-REMAINING-ISSUES | TODO | — | |
