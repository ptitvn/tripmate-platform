# Phase 17.1K – Visual QA (`PHASE-17.1K-VISUAL-QA.md`)

**Ngày kiểm thử:** 2026-12-24  
**Môi trường:** Backend `:8080` (PostgreSQL 17) + Frontend Next.js `:3000`.

## Kết quả tự động
- **Frontend `npm test`:** `35/35 PASS`
- **Frontend `npm run check:routes`:** `216 màn hình · 342 file JSX · 846 liên kết nội bộ tĩnh đã kiểm tra · 0 lỗi`
- **Playwright (`ocean-171k-qa.mjs`):** `K_AFTER_ALL_PASSED { viewports: 8, pageErrors: 0, serverErrors: 0 }`, `K_GOOGLE_LOGIN_VISIBLE=true` (`360px` → `1920px`).
- **Frontend `npm run lint`:** `0 errors` (`229 warnings` sẵn có ở `src/screens/`).

## Bộ ảnh BEFORE / AFTER
- BEFORE: `k-before-home-1440.png`, `k-before-home-390.png`, `k-before-login-1440.png`, `k-before-register-1440.png`, `k-before-forgot-1440.png`.
- AFTER: `k-after-home-1440.png`, `k-after-home-scroll-1440.png`, `k-after-footer-1440.png`, `k-after-home-390.png`, `k-after-login-1440.png`, `k-after-login-390.png`, `k-after-register-1440.png`, `k-after-register-390.png`, `k-after-forgot-1440.png`, `k-after-reset-1440.png`.
