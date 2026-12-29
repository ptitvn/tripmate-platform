# TripMate AI — Kết quả kiểm thử thực tế (Phase 18)

- **Ngày thực hiện:** 2026-12-29
- **Nhánh:** `fix/reliability-round2` (chưa commit, chưa push, chưa deploy)

## 1. Backend (`mvn -B test`)
- **Kết quả tổng thể:** `BUILD SUCCESS` — `Tests run: 160, Failures: 0, Errors: 0, Skipped: 0` (`02:00 min`).
- **Tăng so với đầu phiên:** `155` → `160` (+5 test tích hợp Phase 18).
- **Lớp kiểm thử mới:** `vn.tripmate.phase18.Phase18FinalCompletionTest` (`5/5 PASS`, `14.16 s`):
  - `task01_anonymousReportsMyReturns401AndRegularUserForbiddenOnAdmin` — PASS (`401` cho khách trên `/api/community/posts/reports/my`, `/api/trips`, `/api/admin/overview`; `403` cho USER trên `/api/admin/overview`; `200` cho USER trên `/api/community/posts/reports/my`).
  - `task08_issuingNewPasswordResetTokenInvalidatesPreviousUnusedToken` — PASS.
  - `task09_emailVerificationTokenSingleUse` — PASS.
  - `task16_deleteMemberBlockedWhenLinkedToPhase06bFinanceExpense` — PASS (`409 Conflict` khi xóa thành viên B, xóa thành viên D thành công, tổng số dư `= 0`).
  - `task17And18_budgetComparisonAndEdgeCaseWarnings` — PASS (chưa đặt/0đ không NaN/Infinity, 0đ+100k, 50%, 80%, 100%, 120%, fixture AI baseline 4.5M / ngân sách 5M / chi 3.2M).

## 2. Frontend
- **`npm run check:routes`:** `216 màn hình · 344 file JSX · 846 liên kết nội bộ tĩnh đã kiểm tra · 0 lỗi` (`EXIT_ROUTES=0`).
- **`npm run lint`:** `✖ 229 problems (0 errors, 229 warnings)` (`EXIT_LINT=0`).
- **`npm test`:** `tests 35, pass 35, fail 0, cancelled 0, skipped 0` (`EXIT_TEST=0`).
- **`npm run build`:** `Compiled successfully in 4.0s`, `Generating static pages using 11 workers (51/51) in 1113ms` (`EXIT_BUILD=0`).
- **`npm audit --omit=dev`:** `found 0 vulnerabilities`.

## 3. Kiểm thử Live API (`http://127.0.0.1:8080`, PostgreSQL 17.12)
- `GET /api/health` → `200` (`database: UP`, `databaseProduct: PostgreSQL`).
- `GET /api/auth/providers` → `googleEnabled: true`, `emailVerificationRequired: true`, `mailConfigured: false`, `emailVerificationAvailable: false`.
- `GET /api/billing/config` → `sandboxEnabled: false`, `maxPaidOrdersPerDay: 5`.
- `GET /api/places/search?q=Hồ Hoàn Kiếm` → `db=1`, `provider=MAPS_QUERY_FALLBACK` (tìm kiếm PostgreSQL có/không dấu đạt: `Đà Lạt` db=4, `da lat` db=4, `van mieu` db=1, `Chùa Thiên Mụ` db=1).
- `GET /api/places/search?q=Học viện Công nghệ Bưu chính Viễn thông Hà Đông` → `db=0, ext=0, provider=MAPS_QUERY_FALLBACK` (do môi trường không phân giải DNS `nominatim.openstreetmap.org`).
- `GET /api/community/posts/reports/my` (trước khi sửa, đang chạy trên tiến trình backend cũ) → trả `HTTP 500`; sau khi sửa trong `SecurityConfig.java` và kiểm thử lại qua Spring Boot test (`RANDOM_PORT`) → trả **`HTTP 401`** cho khách và **`HTTP 200`** cho user đã đăng nhập. *(Lưu ý: cần khởi động lại tiến trình backend `task-9623` để nạp code mới lên cổng `8080`.)*

## 4. Database PostgreSQL 17 & Flyway
- `tripmate-postgres-1` (`PostgreSQL 17.12`): `V1`→`V25` đều `success = t`, `57` bảng, `50` FK, `57` PK, `28` UNIQUE, `523` CHECK.

## 5. Chưa thể kiểm thử tự động trong môi trường này
- Playwright browser E2E ở 8 kích thước màn hình (`PW_LOCAL=NO`).
- Google OAuth2 tương tác thật trên trình duyệt.
- Gửi email thật qua SMTP (`MAIL_ENABLED=false`).
- Gọi live Gemini API (`AI_API_KEY` đã có nhưng chưa gọi để tránh tốn quota).
- Chạy migration `V1`→`V25` trên một container PostgreSQL 17 hoàn toàn trống.
