# PHASE 17.2 – AUTHENTICATION SECURITY & TESTING FOUNDATION (`E1`, `A1`, `A2`, `A5`)

- **Ngày thực hiện:** 2026-12-23
- **Nhánh:** `hardening/production-readiness` (chưa commit / chưa push / chưa deploy)
- **Phiên bản Flyway thực tế:** `v22` (`V22__phase17_1c_community_moderation.sql`) — không sửa migration cũ, không thêm migration mới.

---

## 1. Phạm vi & Các điểm đã hoàn thiện

### E1 – Frontend Testing Foundation
- Giữ nguyên bộ test `node --test tests/*.test.mjs` (chạy một lần rồi thoát, `exit code 0`), đã tích hợp trong `.github/workflows/ci-cd.yml`.
- Bổ sung [auth-client.test.mjs](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/tests/auth-client.test.mjs) kiểm thử `api-client.js`, `api.js` (HTTP `429` + `Retry-After`, timeout `408`, không tự retry), `csrf.js` (`fetchCsrfHeader` xử lý `503`), `ProtectedRoute.jsx` và đồng bộ form `/register`, `/reset-password`.
- Bổ sung trích xuất `Retry-After` -> `retryAfterSeconds` và thông báo tiếng Việt khi nhận `429` trong [api-client.js](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/lib/api-client.js) và [api.js](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/lib/api.js).

### A1 – Rate Limiting (IP + Email / Token Hash, JSON Body, Clock)
- Nâng cấp [RateLimitFilter.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/security/RateLimitFilter.java):
  - Bổ sung `CachedBodyHttpServletRequest` (giới hạn 16 KB) cho các endpoint JSON `/api/auth/register`, `/api/auth/forgot-password`, `/api/auth/reset-password`, `/api/auth/oauth/link`, `/api/auth/resend-verification` để đọc được `email`/`token`/`challengeId` mà **không làm mất request body** khi chuyển tiếp tới Spring MVC `@RequestBody`.
  - Áp dụng ngưỡng cấu hình qua biến môi trường (mẫu trong [.env.example](file:///d:/Pictures/Downloads/TripMate-source/TripMate/.env.example)): Login (`5/15m/email`, `20/15m/IP`), Register (`3/hr/email`, `5/hr/IP`), Forgot Password (`3/hr/email`, `10/hr/IP`), Reset Password (`5/15m/tokenHash`, `10/15m/IP`), OAuth Link (`5/15m/idHash`, `10/15m/IP`), Analytics events & heartbeat (`60/min/IP`), Public Guide (`20/min/IP`).
  - Băm SHA-256 mọi định danh email/token trước khi lưu làm key; trả `HTTP 429` + header `Retry-After` nguyên giây + JSON tiếng Việt (`RATE_LIMITED`).
  - [ClientIpResolver.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/security/ClientIpResolver.java): chỉ tin cậy `X-Forwarded-For` / `X-Real-IP` từ proxy nằm trong danh sách tin cậy, chặn giả mạo header từ IP ngoài.
- Nâng cấp [InMemoryRateLimitStore.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/security/InMemoryRateLimitStore.java): tiêm `Clock` để kiểm thử hết hạn xác định, giới hạn bộ nhớ `MAX_ENTRIES = 20_000`.
  - *Hạn chế đã ghi nhận:* `InMemoryRateLimitStore` lưu trạng thái trên 1 JVM; khi scale nhiều instance cần thay bằng implementation `RateLimitStore` dùng chung (PostgreSQL/Redis).

### A2 – Temporary Account Lock & Anti-Enumeration
- Nâng cấp [LoginProtectionService.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/account/LoginProtectionService.java) và [UserAccount.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/account/UserAccount.java):
  - Tiêm `Clock` để kiểm thử chính xác ngưỡng `AUTH_MAX_FAILED_ATTEMPTS=5` và tự mở khóa sau `AUTH_LOCKOUT_MINUTES=15`.
  - Không gia hạn `lockedUntil` khi đang khóa; đăng nhập đúng xóa chuỗi sai (`clearLoginFailures`); hết hạn tự mở khóa và reset bộ đếm khi thử lại.
  - Luôn thực hiện `BCrypt.matches` giả (`dummyHash`) và trả cùng thông báo `"Email hoặc mật khẩu không đúng."` cho tài khoản không tồn tại, sai mật khẩu và đang bị khóa tạm.
  - Tách biệt hoàn toàn khóa tạm (`lockedUntil`) với trạng thái đình chỉ bởi Admin (`status = SUSPENDED`).

### A5 – Password Policy
- Nâng cấp [PasswordPolicyValidator.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/account/PasswordPolicyValidator.java): dùng `codePointCount` đếm chính xác tối thiểu **10 ký tự Unicode** và tối đa **72 byte UTF-8** (không cắt ngầm BCrypt), chặn trùng email/local-part/họ tên và danh sách mật khẩu phổ biến [common-passwords.txt](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/resources/security/common-passwords.txt) (có ghi rõ nguồn/giấy phép CC0).
- Đồng bộ [reset-password/page.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/app/reset-password/page.jsx) từ ngưỡng cũ `8` ký tự lên **10 ký tự Unicode & 72 byte UTF-8**, khớp với `/register` và `/settings` mà không ảnh hưởng quyền đăng nhập của tài khoản cũ.

---

## 2. Kết quả kiểm thử thực tế (sau lần sửa cuối)

| Hạng mục | Lệnh thực chạy | Exit code | Kết quả |
|---|---|---|---|
| **Backend Full Suite** (`mvn -B clean test`) | `mvn.cmd -B clean test` | `0` | **PASS** — `Tests run: 111, Failures: 0, Errors: 0, Skipped: 0` (gồm [Phase172AuthSecurityTest.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/test/java/vn/tripmate/security/Phase172AuthSecurityTest.java): `Clock` A1/A2, đồng thời 8 luồng, 2 IP cùng email, JSON body 429 + `Retry-After`, 401 vs 429, auto-unlock, Unicode 9/10 ký tự & 72/73 byte UTF-8) |
| **Frontend Unit Tests** | `npm test` | `0` | **PASS** — `tests 22, pass 22, fail 0` |
| **Frontend Route Integrity** | `npm run check:routes` | `0` | **PASS** — `216 màn hình · 333 file JSX · 842 liên kết nội bộ tĩnh · 0 lỗi` |
| **Frontend ESLint** | `npm run lint` | `0` | **PASS** — `0 errors, 229 warnings` |
| **Frontend Production Build** | `npm run build` | `0` | **PASS** — `Compiled successfully in 3.3s · 51/51 static pages` |
| **TS/TSX Guard** | `Get-ChildItem frontend\src -Include *.ts,*.tsx` | `0` | **PASS** — `0` file `.ts`/`.tsx` |

*(Ghi chú: Hệ thống giữ nguyên `.env` thật, Google OAuth, Session Cookie/CSRF, Gemini/AI Credit và toàn bộ các phân hệ Admin Phase 17.1B–17.1E.)*
