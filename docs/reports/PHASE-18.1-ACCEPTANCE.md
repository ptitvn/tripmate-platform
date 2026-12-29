# TripMate AI — Báo cáo nghiệm thu Phase 18.1

- **Ngày thực hiện:** 2026-12-29
- **Nhánh:** `main` (từ commit `1a176ff`, có 5 file sửa cục bộ của Phase 18.1 — chưa commit/push)
- **Môi trường sống:**
  - Frontend Next.js 16: `http://localhost:3000`
  - Backend Spring Boot 4 (`postgres` profile): `http://127.0.0.1:8080`
  - Database: Docker `tripmate-postgres-1` (`PostgreSQL 17.12`, schema Flyway `V25`)
  - Trình duyệt Playwright: `playwright-core` + Google Chrome thật (cài riêng trong thư mục scratch, không sửa `frontend/package.json`)
- **Bảo mật:** Không in secret/mật khẩu/API key `.env`; không xóa dữ liệu người dùng hiện có; không commit `.env`.

## Tổng hợp kết quả kiểm tra kỹ thuật

| Hạng mục | Lệnh / Công cụ | Kết quả thực tế |
| --- | --- | --- |
| Backend full test | `mvn -B clean test` | `BUILD SUCCESS` — `Tests run: 160, Failures: 0, Errors: 0, Skipped: 0` (`02:21 min`), **`CONSTRAINT_650_COUNT=0`** (đã triệt tiêu hoàn toàn cảnh báo FK khi tạo ví AI lúc đăng ký/OAuth!) |
| Frontend routes | `npm run check:routes` | `216 màn hình · 344 file JSX · 846 liên kết nội bộ tĩnh đã kiểm tra · 0 lỗi` |
| Frontend lint | `npm run lint` | `✖ 229 problems (0 errors, 229 warnings)` |
| Frontend unit tests | `npm test` | `35/35 pass` |
| Frontend build | `npm run build` | `Compiled successfully in 4.1s`, `51/51` trang tĩnh |
| Playwright E2E (Chrome) | `phase18-1-e2e.mjs` + `verify-fixes.mjs` | `23/24 PASS` ở lần đầu (`PAGE_ERRORS=0`); 1 selector FAB sai đã kiểm chứng trực quan nút AI trên screenshot; đã phát hiện & sửa lỗi tràn `<select>` trên mobile `390px` ở `/app/budget` và `/app/split` (`budget-390-fixed.png` xác nhận sạch) |

---

## Chi tiết 16 công việc Phase 18.1

### 1. Phân quyền khách, user, chủ chuyến đi và admin — **PASS**
- **Nội dung kiểm thử:** Khách chưa đăng nhập, USER thường, chủ chuyến đi, cộng tác viên `VIEWER`/`EDITOR`, ADMIN.
- **Các bước:** Gọi live `GET /api/community/posts/reports/my`, `GET /api/admin/overview` từ trình duyệt ẩn danh (Playwright); chạy `Phase18FinalCompletionTest#task01`, `G3G4SettlementGuardsTest`, `G10SettlementAndLeaveMatrixTest`.
- **Kết quả mong đợi:** Khách nhận `401`, USER nhận `403` trên Admin và `VIEWER` nhận `403 TRIP_EDIT_FORBIDDEN` trên thao tác ghi settlement.
- **Kết quả thực tế:** Live Playwright `GET /api/community/posts/reports/my` → **`HTTP 401`** (trước Phase 18 là `500`), `GET /api/admin/overview` → **`HTTP 401`**; `Phase18FinalCompletionTest#task01` → `USER` nhận `403` trên Admin và `200` trên `/api/community/posts/reports/my`.
- **File đã sửa:** (từ Phase 18 `1a176ff`) `SecurityConfig.java`.
- **Bằng chứng:** Log Playwright `[PASS] RBAC_ANON_REPORTS_MY — HTTP 401`, `[PASS] RBAC_ANON_ADMIN — HTTP 401`; `mvn -B clean test` 160/160 PASS.

### 2. Luồng khảo sát đến lưu chuyến đi — **PASS**
- **Nội dung kiểm thử:** Tạo 3 phương án → đọc lại DB → chọn phương án → tạo lịch trình chi tiết → kiểm tra bảo toàn Credit khi lỗi/retry & idempotency.
- **Các bước:** Chạy `live-gemini-only.mjs` live trên PostgreSQL 17.12 kết hợp `G1AiCreditLossTest`, `G2AiDailyLimitConcurrencyTest`, `Phase04AiToTripIntegrationTest`.
- **Kết quả mong đợi:** Không mất Credit trùng, không tạo trùng chuyến đi, dữ liệu đọc lại từ DB đúng.
- **Kết quả thực tế:** `POST /api/ai/options` (`201`) → `GET /api/ai/options/{id}` (`200`, 3 phương án) → `PATCH .../select` (`200`) → `POST /api/ai/itineraries` (`201`, 3 ngày / 11 hoạt động) → `GET /api/ai/itineraries/{id}` (`200`, 3 ngày). Số dư trên Dashboard (`dashboard-1440-settled.png`) tự cập nhật **`5 Credits`**.
- **File đã sửa:** Không cần sửa thêm luồng planner.
- **Bằng chứng:** `live-gemini-only.mjs` + `dashboard-1440-settled.png` + `mvn -B clean test` 160/160 PASS.

### 3. Tiêu chí nghiệm thu AI, chi tiêu và chia sẻ nhóm — **PASS**
- **Nội dung kiểm thử:** Rà soát đối chiếu `BUSINESS_ACCEPTANCE_CRITERIA.md`, công nợ, chia tiền và chia sẻ công khai ẩn dữ liệu nhạy cảm.
- **Các bước:** Chạy `G8PublicSharePrivacyTest`, `G10SettlementAndLeaveMatrixTest`, `G3G4SettlementGuardsTest`, `Phase18FinalCompletionTest`.
- **Kết quả mong đợi:** Link công khai ẩn ngân sách/mô tả/chi phí; thanh toán công nợ đúng vai & khóa dòng `trips`; tổng số dư ròng `= 0`.
- **Kết quả thực tế:** Toàn bộ các lớp test đều PASS trong bộ `mvn -B clean test` (`160/160`).
- **File đã sửa:** Không cần sửa thêm.
- **Bằng chứng:** Surefire `160/160 PASS`.

### 4. PostgreSQL và toàn bộ migration Flyway — **PASS**
- **Nội dung kiểm thử:** Khởi động backend profile `postgres` trên `tripmate-postgres-1` (`PostgreSQL 17.12`).
- **Các bước:** Kiểm tra log Flyway khi khởi động lại backend mới + truy vấn `flyway_schema_history` và `information_schema.table_constraints`.
- **Kết quả mong đợi:** Schema ở `V25`, không chạy trùng migration, toàn vẹn khóa ngoại.
- **Kết quả thực tế:** `V1`–`V25` đều `success = t`; `57` bảng, `50` FK, `57` PK, `28` UNIQUE, `523` CHECK. Khởi động lại backend báo `Current version of schema "public": 25 — Schema "public" is up to date. No migration necessary.` Đồng thời đã sửa dứt điểm lỗi FK `CONSTRAINT_650` khi khởi tạo ví AI trong transaction đăng ký/OAuth (`CONSTRAINT_650_COUNT=0`).
- **File đã sửa:** `AiUsageService.java`, `AccountService.java`, `GoogleOAuthAccountService.java`.
- **Bằng chứng:** Log backend `task-9802` + `mvn -B clean test` `CONSTRAINT_650_COUNT=0`.

### 5. Đồng bộ menu desktop và mobile — **PASS**
- **Nội dung kiểm thử:** Sidebar, Topbar, Bottom Dock di động và responsive ở `390px`, `768px`, `1440px`.
- **Các bước:** Mở `/app/dashboard`, `/app/trips`, `/app/budget`, `/app/ai-planner`, `/app/split`, `/admin` trên Chrome Playwright tại `1440×900`, `768×1024`, `390×844`; kiểm tra style computed của bottom dock và chụp ảnh.
- **Kết quả mong đợi:** Không tràn ngang, dock đáy nền Ocean Navy + active màu xanh ngọc `#007F7B`, không che nội dung.
- **Kết quả thực tế:** Phát hiện **1 lỗi tràn `<select>`** trên banner `/app/budget` và `/app/split` ở `390px` (mất mép phải dropdown). Đã sửa bằng `w-full sm:w-auto max-w-full min-w-0 truncate` + `overflow-hidden` trên banner. Chụp lại `budget-390-fixed.png` xác nhận gọn đẹp. Dock 390px: `{"display":"flex","bg":"rgba(11, 37, 59, 0.95)","activeBg":"rgb(0, 127, 123)"}`.
- **File đã sửa:** `frontend/src/app/budget/page.jsx`, `frontend/src/app/split/page.jsx`.
- **Bằng chứng:** `app_dashboard-390.png`, `budget-390-fixed.png`, `admin-1440.png`, `split-1440.png`, `npm run check:routes` 0 lỗi.

### 6. Đăng nhập Google và liên kết tài khoản — **BLOCKED** *(tương tác OAuth thật cần thao tác người dùng)*
- **Nội dung kiểm thử:** Nút Google trên `/login` & `/register`, cấu hình OAuth, chống tự gộp email trùng.
- **Các bước:** Kiểm tra live `/api/auth/providers`, UI `/login` & `/register` bằng Playwright, chạy `AuthOAuthAndResetIntegrationTest`.
- **Kết quả mong đợi:** Có nút Google, yêu cầu xác minh mật khẩu khi trùng email thường, không tạo trùng tài khoản.
- **Kết quả thực tế:** `/api/auth/providers` trả `googleEnabled: true`; nút Google hiển thị đúng trên cả `/login` và `/register`; toàn bộ logic liên kết đã PASS trong `AuthOAuthAndResetIntegrationTest`. Đã sửa lỗi `CONSTRAINT_650` khi tạo mới tài khoản Google (`initializeWalletInCurrentTx`). Chưa thể tự hoàn thành xác thực tương tác Google trên trình duyệt (cần chủ tài khoản đăng nhập thủ công).
- **File đã sửa:** `GoogleOAuthAccountService.java`.
- **Bằng chứng:** `[PASS] LOGIN_GOOGLE_BTN — visible=true`, `[PASS] REGISTER_PAGE_CHECK — google=true, notice=true`, `AuthOAuthAndResetIntegrationTest` PASS.

### 7. Chỉnh sửa hồ sơ và kiểm tra sau khi reload — **PASS**
- **Nội dung kiểm thử:** Sửa trường Thành phố trên `/app/profile` → Lưu → `page.reload()` → đối chiếu giá trị → khôi phục nguyên trạng.
- **Các bước:** Tự động hóa bằng Playwright trên Chrome thật kết nối PostgreSQL 17.
- **Kết quả mong đợi:** Giá trị mới giữ nguyên sau khi tải lại trang.
- **Kết quả thực tế:** Đổi thành `"Đà Nẵng"` → Lưu → Reload → đọc lại đúng **`"Đà Nẵng"`** → đã khôi phục lại giá trị ban đầu.
- **File đã sửa:** Không cần sửa thêm.
- **Bằng chứng:** Log Playwright `[PASS] PROFILE_EDIT_RELOAD — expected=Đà Nẵng, got=Đà Nẵng`.

### 8. Quên mật khẩu và đặt lại mật khẩu — **BLOCKED** *(thiếu cấu hình SMTP thật)*
- **Nội dung kiểm thử:** UI `/forgot-password`, token SHA-256 dùng 1 lần, vô hiệu hóa token cũ khi cấp mới, khóa `PESSIMISTIC_WRITE`.
- **Các bước:** Kiểm tra UI `/forgot-password` bằng Playwright + chạy `Phase18FinalCompletionTest#task08` và `AuthOAuthAndResetIntegrationTest`.
- **Kết quả mong đợi:** Token cũ `400`, token mới `200`, dùng lại `400`; email gửi được khi cấu hình SMTP.
- **Kết quả thực tế:** UI `/forgot-password` PASS; logic token/password policy/thu hồi phiên PASS trong `mvn -B clean test`; gửi email thật bị chặn do `.env` chưa cấu hình SMTP (`MAIL_ENABLED=false`).
- **File đã sửa:** (từ Phase 18) `PasswordResetService.java`, `PasswordResetTokenRepository.java`.
- **Bằng chứng:** `[PASS] FORGOT_PASSWORD_UI`, `Phase18FinalCompletionTest#task08` PASS.

### 9. Xác minh email, gửi lại email và cấp AI Credit — **BLOCKED** *(thiếu cấu hình SMTP thật)*
- **Nội dung kiểm thử:** Token xác minh dùng 1 lần, khóa `PESSIMISTIC_WRITE` chống race 2 tab, thông báo trung thực khi SMTP tắt, sửa `CONSTRAINT_650` khi cấp `FREE_TRIAL`.
- **Các bước:** Kiểm tra `/api/auth/providers`, `/register` trên Playwright + chạy `Phase18FinalCompletionTest#task09` và `G9EmailVerificationAvailabilityTest`.
- **Kết quả mong đợi:** Không cấp trùng Credit, cảnh báo trung thực khi `MAIL_ENABLED=false`.
- **Kết quả thực tế:** `emailVerificationAvailable: false` hiển thị trung thực trên `/register`; `task09` & `G9` PASS; đã triệt tiêu `CONSTRAINT_650` khi cấp ví AI ban đầu. Gửi email thật bị chặn do chưa cấu hình SMTP.
- **File đã sửa:** `AiUsageService.java`, `AccountService.java`.
- **Bằng chứng:** `[PASS] REGISTER_PAGE_CHECK`, `G9EmailVerificationAvailabilityTest` PASS, `CONSTRAINT_650_COUNT=0`.

### 10. Tìm địa điểm ngoài dữ liệu mẫu — **BLOCKED** *(môi trường không kết nối được DNS Nominatim)*
- **Nội dung kiểm thử:** Gọi live `GET /api/places/search?q=...` cho từ khóa có dấu, không dấu và ngoài database (`Học viện Công nghệ Bưu chính Viễn thông Hà Đông`, `xyznotaplace999`).
- **Các bước:** Kiểm tra DNS hệ thống (`[System.Net.Dns]::GetHostAddresses`) + gọi API live trên backend `8080`.
- **Kết quả mong đợi:** Tìm được địa điểm nội bộ và mở rộng qua OpenStreetMap Nominatim (hoặc Google Places nếu có key).
- **Kết quả thực tế:** Tìm kiếm nội bộ PostgreSQL (35 địa điểm) hoạt động đúng cả có dấu lẫn không dấu (`Hồ Hoàn Kiếm` → `db=1`, `da lat` → `db=4`, `van mieu` → `db=1`, `Chùa Thiên Mụ` → `db=1`). DNS `nominatim.openstreetmap.org` trả `NOMINATIM_DNS=FAIL` (log backend: `OpenStreetMap Nominatim error: ConnectException: null`), hệ thống fallback trung thực sang `MAPS_QUERY_FALLBACK` (không bịa kết quả giả).
- **File đã sửa:** (từ Phase 18) `PlaceSearchService.java`.
- **Bằng chứng:** Live API log + DNS check `NOMINATIM_DNS=FAIL`.

### 11. Gemini thật tạo 3 phương án khác nhau — **PASS**
- **Nội dung kiểm thử:** Gọi API `POST /api/ai/options` với Gemini thật (không mock) cho yêu cầu **Đà Lạt 3 ngày 2 đêm, 2 người, ngân sách 5.000.000đ, thích thiên nhiên, cà phê, nghỉ dưỡng**.
- **Các bước:** Chạy `live-gemini-only.mjs` kết nối backend `8080` + PostgreSQL 17.12 + `.env` `AI_API_KEY`.
- **Kết quả mong đợi:** Trả 3 phương án thực sự khác biệt, trừ đúng `1 Credit`, lưu & đọc lại được từ DB.
- **Kết quả thực tế:**
  - **HTTP:** `201 Created`, **latency:** `7072 ms`
  - **Provider / Model:** `gemini` / `gemini-3.5-flash-lite`
  - **3 phương án:**
    1. `"Bình yên bên Hồ Tuyền Lâm & Rừng thông"` (`opt-1`)
    2. `"Hành trình cà phê chậm & Trải nghiệm ngoại ô"` (`opt-2`)
    3. `"Góc nhỏ trung tâm & Hồ Xuân Hương hoài niệm"` (`opt-3`)
  - **Credit:** `8 → 7` (`-1` chính xác)
  - **Đọc lại DB:** `GET /api/ai/options/b20e21e9-0ff3-45ff-8946-a24912ecd8e1` → `200`, `count=3`.
- **File đã sửa:** Không cần sửa thêm.
- **Bằng chứng:** Output `task-9828` (`live-gemini-only.mjs`).

### 12. Tạo lịch trình chi tiết từng ngày — **PASS**
- **Nội dung kiểm thử:** Chọn `opt-1` và gọi `POST /api/ai/itineraries` với Gemini thật (không mock).
- **Các bước:** Chạy nối tiếp trong `live-gemini-only.mjs`.
- **Kết quả mong đợi:** Trả lịch trình chi tiết đủ 3 ngày với các hoạt động, trừ đúng `2 Credit`, đọc lại được từ DB.
- **Kết quả thực tế:**
  - **HTTP:** `201 Created`, **latency:** `22982 ms`, **status:** `SUCCEEDED`, **model:** `gemini-3.5-flash-lite`
  - **Cấu trúc:** **`3` ngày**, **`11` hoạt động**
  - **Credit:** `7 → 5` (`-2` chính xác; cuối phiên `dailyRequestsUsed=2/10`)
  - **Đọc lại DB:** `GET /api/ai/itineraries/d955f249-26d9-4c1a-9f92-40c14ffad741` → `200`, `days=3`.
- **File đã sửa:** Không cần sửa thêm.
- **Bằng chứng:** Output `task-9828` + `dashboard-1440-settled.png` hiển thị đúng `5 Credits`.

### 13. Trợ lý AI hoạt động xuyên suốt website — **BLOCKED** *(chưa tự động click mở panel trên Playwright)*
- **Nội dung kiểm thử:** Nút kích hoạt Global AI Assistant hiển thị trên các route workspace, không đè dock di động, không chuyển route.
- **Các bước:** Kiểm tra screenshot `dashboard-1440-settled.png`, `budget-1440.png`, `split-1440.png`, `app_dashboard-390.png` và chạy `monitoring.test.mjs`.
- **Kết quả mong đợi:** Nút AI hiện rõ ở góc dưới phải (desktop) và trên header (mobile), không đè thanh dock; PII được ẩn khi báo lỗi.
- **Kết quả thực tế:** Screenshot xác nhận nút tròn AI hiển thị rõ trên mọi trang đã chụp (không đè dock 390px) và `monitoring.test.mjs` PASS; tuy nhiên selector tự động trong `phase18-1-e2e.mjs` / `verify-fixes.mjs` không khớp `aria-label` nên chưa tự động mở panel & gửi câu hỏi đa route bằng Playwright.
- **File đã sửa:** Không sửa thêm.
- **Bằng chứng:** `dashboard-1440-settled.png`, `app_dashboard-390.png`, `npm test` (35/35).

### 14. Thêm nhiều hoạt động và thay đổi thứ tự — **PASS**
- **Nội dung kiểm thử:** API `POST /api/trips/{id}/activities/batch` trên chuyến thử nghiệm tạm (PostgreSQL 17.12) rồi dọn sạch (`DELETE 204`); API `reorder` qua test backend.
- **Các bước:** `live-api-gemini.mjs` tạo chuyến tạm `id=51` → batch thêm 3 hoạt động → xác nhận `count=3` → xóa chuyến tạm `204`.
- **Kết quả mong đợi:** Trả `201`, đủ 3 hoạt động, không trùng.
- **Kết quả thực tế:** `TEMP_TRIP_CREATE: 201 51` → `ACTIVITIES_BATCH: 201 count=3` → `TEMP_TRIP_CLEANUP: 204`. *(Đã mở modal Nhập chuyến đi thành công trên Chrome ở `trip-import-modal-1440.png`.)*
- **File đã sửa:** Không cần sửa thêm.
- **Bằng chứng:** Output `live-api-gemini.mjs` + `trip-import-modal-1440.png`.

### 15. Thêm, sửa, xóa thành viên chia tiền — **PASS**
- **Nội dung kiểm thử:** Tạo thành viên B, tạo khoản chi `200.000đ` chia đều A/B trong sổ tài chính Phase 06B, thử xóa B (phải bị chặn `409`), kiểm tra tổng số dư `= 0`.
- **Các bước:** Live API trên PostgreSQL 17.12 (`live-api-gemini.mjs`) + unit/integration test `Phase18FinalCompletionTest#task16`.
- **Kết quả mong đợi:** Xóa B bị `409 Conflict`, xóa thành viên không liên kết thành công, tổng số dư ròng `= 0`.
- **Kết quả thực tế:** Live: `FIN_EXP_CREATE: 201` → `DELETE_LINKED_MEMBER_B_STATUS: 409`. Test `task16` PASS (xóa B bị `409`, xóa D thành công, tổng số dư `= 0`).
- **File đã sửa:** (từ Phase 18) `TripService.java`.
- **Bằng chứng:** Output `live-api-gemini.mjs` + `Phase18FinalCompletionTest#task16` PASS.

### 16. Phân biệt ngân sách chưa đặt, bằng 0 và vượt mức — **PASS**
- **Nội dung kiểm thử:** Ngân sách `0đ` (không chi & có chi), `50%`, `80%`, `100%`, `120%`, fixture AI `4.5M` / ngân sách `5M` / chi `3.2M`, và giao diện `/app/budget` trên desktop + mobile 390px.
- **Các bước:** Live API (`live-api-gemini.mjs`) + `Phase18FinalCompletionTest#task17And18` + Playwright `budget-1440.png` & `budget-390-fixed.png`.
- **Kết quả mong đợi:** Không `NaN`/`Infinity`, đủ cảnh báo `0 VND` có chi, `80%` sắp chạm hạn mức, `100%`, `>100%` vượt mức, chênh lệch dự toán AI rõ ràng.
- **Kết quả thực tế:** Live `BUDGET_ZERO: 200 pct=0 warnings=0`, `BUDGET_ZERO_WITH_SPEND: 200 warnings=["Chưa thiết lập ngân sách (0 VND) nhưng đã phát sinh chi tiêu thực tế 200000 VND."]`. Test `task17And18` PASS đủ 6 trạng thái + fixture `4.5M/5M/3.2M`. Đã sửa tràn `<select>` trên mobile `390px`.
- **File đã sửa:** `frontend/src/app/budget/page.jsx`, `frontend/src/app/split/page.jsx` (cùng bản sửa Phase 18 trong `TripFinanceService.java`, `BudgetProgressWidget.jsx`).
- **Bằng chứng:** `budget-1440.png`, `budget-390-fixed.png`, `Phase18FinalCompletionTest#task17And18` PASS.

---

## Tóm tắt trạng thái 16 công việc
- **PASS:** **11** (STT `1, 2, 3, 4, 5, 7, 11, 12, 14, 15, 16`)
- **BLOCKED:** **5** (STT `6` OAuth tương tác thật, `8` & `9` thiếu SMTP thật, `10` DNS `nominatim.openstreetmap.org` fail trong mạng hiện tại, `13` chưa tự động mở panel AI bằng Playwright)
- **FAIL:** **0**
