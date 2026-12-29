# Báo cáo Phase 17.7 – Privacy, Consent & Account Lifecycle (`C1`, `C2`, `C3`)

- **Thời gian thực hiện:** 2026-12-23
- **Nhánh:** `hardening/production-readiness`
- **Trạng thái:** **PASS**

## 1. Phạm vi kiểm tra & kết quả

### C1 – Trang `/privacy` và `/terms`
- Xác nhận tồn tại `frontend/src/app/privacy/page.jsx` và `frontend/src/app/terms/page.jsx` bằng tiếng Việt, kèm tuyên bố miễn trừ trách nhiệm (bản nháp kỹ thuật, không phải tư vấn pháp lý chính thức).

### C2 – Đồng ý điều khoản & Analytics Consent
- Kiểm tra `PATCH /api/users/me/analytics-consent`: người dùng có thể cập nhật `consent = GRANTED` / `DECLINED` qua API bảo vệ bởi CSRF; mặc định analytics tắt.

### C3 – Xuất dữ liệu cá nhân & Xóa tài khoản kiểu ẩn danh hóa
- Kiểm thử tích hợp trong [`Phase177PrivacyConsentAndAccountLifecycleTest.java`](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/test/java/vn/tripmate/security/Phase177PrivacyConsentAndAccountLifecycleTest.java):
  - `GET /api/users/me/export` trả về `exportedAt`, `profile`, `trips`, `favorites`, `creditTransactions`.
  - `POST /api/users/me/delete` với mật khẩu sai -> `400 Bad Request`.
  - `POST /api/users/me/delete` khi còn là chủ sở hữu chuyến đi chung có thành viên khác đang hoạt động -> `409 Conflict` (chặn xóa để bảo toàn dữ liệu chia tiền/chuyến đi chung).
  - Sau khi không còn thành viên khác -> `POST /api/users/me/delete` thành công (`200`), tài khoản chuyển sang `status = ANONYMIZED`, email ẩn danh `@anonymized.invalid`, và phiên đăng nhập hiện tại bị vô hiệu hóa (`401`/`403`).

## 2. Kết quả chạy kiểm thử

- Lệnh: `mvn -B -Dtest=Phase177PrivacyConsentAndAccountLifecycleTest test` (profile `test`, H2 in-memory)
- Kết quả: **Tests run: 1, Failures: 0, Errors: 0, Skipped: 0** (`BUILD SUCCESS`).
