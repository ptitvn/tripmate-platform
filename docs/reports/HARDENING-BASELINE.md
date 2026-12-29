# Hardening Baseline (`HARDENING-BASELINE.md`)

**Ngày ghi nhận:** 2026-12-21  
**Nhánh:** `hardening/production-readiness` (từ commit `518c56c`)  
**Môi trường:** Windows · JDK 23 (`release 21`) · Maven 3.8.5 · Node `v22.18.0` · Docker có sẵn (`gitleaks` chưa cài trên máy local)

## 1. Backend Baseline (`cd backend && mvn -B clean test`)
- **Kết quả:** `BUILD SUCCESS` (EXIT 0)
- **Thời gian:** `02:36 min`
- **Số test:** `Tests run: 91, Failures: 0, Errors: 0, Skipped: 0` (28 lớp test, H2 `MODE=PostgreSQL`)
- **Cảnh báo ghi nhận:**
  - `WikimediaImageSearchService.java` có cảnh báo deprecated API (`-Xlint:deprecation`).
  - `TripBudgetConcurrencyTest` ghi 4 dòng log `HHH000247 / SQLState 23505` (cố ý kiểm thử unique index chống trùng).
  - H2 `2.4.240` mới hơn bản Flyway đã verify (`2.3.232`).

## 2. Frontend Baseline (`cd frontend && npm run check:routes && npm run lint && npm run build`)
- `npm run check:routes`: **EXIT 0** — `216 màn hình · 323 file JSX · 830 liên kết nội bộ tĩnh đã kiểm tra · 0 lỗi`
- `npm run lint`: **EXIT 0** — `228 problems (0 errors, 228 warnings)` (chủ yếu `@next/next/no-img-element` trên các màn Stitch cũ và 2 cảnh báo font ở `layout.jsx`)
- `npm run build`: **EXIT 0** — Next.js 16.5.1 (Turbopack), compile `1294ms`, `46/46` static pages.
- *(Ghi chú: Không chạy lại `npm ci` trong baseline để tránh xóa/khóa `node_modules` đang ổn định trên Windows; kiểm tra `package-lock.json` giữ nguyên.)*

## 3. Xác minh nhanh các mục ban đầu (Trước khi sửa)
- **A1 Rate limit:** Chưa có cho `/api/auth/login`, `/register`, `/forgot-password`, `/reset-password`, `/oauth/link`, `/api/analytics/events`, `/api/ai/assistant/public-guide/ask` → **CẦN SỬA**.
- **A2 Khóa tạm & chống timing:** Chưa có lockout/dummy BCrypt → **CẦN SỬA**.
- **A3 Xác minh email:** Chưa có (`AccountService.register` cấp AI quota ngay) → **CẦN SỬA**.
- **A4 Gửi email:** `PasswordResetService` đã trung thực (`mailConfigured: false`), nhưng chỉ gửi text thuần, chưa có HTML/DEBUG dev link → **CẦN NÂNG CẤP**.
- **A5 Chính sách mật khẩu:** Mới kiểm tra min `8` ký tự, chưa chặn mật khẩu phổ biến/email/tên → **CẦN SỬA**.
- **A6 Phiên & CSRF:** CSRF đã bật toàn cục (tốt); thiếu `changeSessionId()` tường minh ở `AuthController.establishSession` & OAuth2, và chưa vô hiệu hóa phiên cũ khi đổi/đặt lại mật khẩu → **CẦN SỬA**.
- **A7 Security headers:** Spring mới có `contentTypeOptions`, `frameOptions(sameOrigin)`, `referrerPolicy` → thiếu CSP, HSTS (prod), Permissions-Policy, COOP → **CẦN SỬA**.
- **A8 CORS:** `CorsConfig` đã chặn wildcard `"*"` khi `allowCredentials=true` (tốt); cần cảnh báo/chặn localhost ở profile `prod` → **CẦN TĂNG CƯỜNG**.

---

## 4. Baseline trước khi triển khai Phase 17.2 (2026-12-23)
- **Nhánh:** `hardening/production-readiness` · **HEAD:** `c6f3d56` (kèm thay đổi chưa commit của Phase 17.1B–17.1E)
- **Flyway mới nhất trên PostgreSQL 17.12:** `V22__phase17_1c_community_moderation.sql` (`v22`)
- **Backend (`mvn -B clean test` trước Phase 17.2):** `107/107 PASS` (EXIT 0)
- **Frontend (`npm test && check:routes && lint && build` trước Phase 17.2):** `npm test` `19/19 PASS`, `check:routes` `0 lỗi`, `lint` `0 errors`, `build` `51/51` (EXIT 0)
- **Các thiếu sót phát hiện khi rà soát A1/A2/A5/E1:**
  - `RateLimitFilter` chỉ đọc `request.getParameter("email")` nên bỏ sót email/token trong JSON body của `/api/auth/register`, `/forgot-password`, `/reset-password`, `/oauth/link`; chưa giới hạn `/api/analytics/heartbeat`.
  - `InMemoryRateLimitStore` & `LoginProtectionService` chưa hỗ trợ tiêm `Clock` để kiểm thử hết hạn xác định.
  - `PasswordPolicyValidator` dùng `String.length()` thay vì `codePointCount` cho ký tự Unicode; `frontend/src/app/reset-password/page.jsx` vẫn đang kiểm tra tối thiểu 8 ký tự.
  - `api.js` / `api-client.js` chưa trích xuất `Retry-After` thành trường `retryAfterSeconds` trên lỗi `429`.
