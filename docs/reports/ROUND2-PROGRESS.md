# TripMate AI — Round 2 Reliability & Logic Progress

Nhánh làm việc: `fix/reliability-round2` (tạo từ `main` @ `e805d58`)

| Mã mục | Trạng thái | Commit | Ghi chú |
| --- | --- | --- | --- |
| BASELINE | DONE | — | Backend 136/136 PASS (`03:15 min`); Frontend `npm ci`, `check:routes` 0 lỗi, `lint` 0 lỗi/229 warnings, `npm test` 35/35, `build` 51/51. |
| G1 | DONE | `8b9fbfc` | Atomic `reserveCreditWithRecord` (khóa ví → kiểm tra hạn mức ngày → `PENDING` + `CONSUME` cùng `REQUIRES_NEW` tx), retry reset cho `FAILED`, 409 `AI_REQUEST_IN_PROGRESS` cho `PENDING`, refund idempotent theo `referenceId`, rà soát toàn bộ 7 service gọi trừ credit. `G1AiCreditLossTest` (3/3 PASS). |
| G2 | DONE | `8b9fbfc` | Khóa `PESSIMISTIC_WRITE` quota user TRƯỚC khi đếm `userToday` (đếm cả `PENDING`). `G2AiDailyLimitConcurrencyTest` (1/1 PASS: 5 song song còn 1 slot → đúng 1 qua, 4 bị 429). |
| G3 | DONE | `942d570` | Khôi phục `auth.requireEdit` cho cả 4 thao tác ghi settlement (`create`/`confirm`/`reject`/`cancel`); `VIEWER` bị 403 `TRIP_EDIT_FORBIDDEN`. `G3G4SettlementGuardsTest` & `SettlementAuthorizationTest` PASS. |
| G4 | DONE | `942d570` | Thêm `TripRepository.findByIdForUpdate` + `TripAuthorizationService.lockTripForUpdate` khóa hàng `trips` bao quanh kiểm tra số dư và chuyển trạng thái. `G3G4SettlementGuardsTest` (2/2 PASS: 2 pending song song → đúng 1 confirmed, 1 bị 409). |
| G5 | DONE | `90ab650` | Tách `TripBalanceQueryService` dùng chung, tiêm bằng constructor vào `TripManagementService`, bỏ `@Autowired(required = false)`. `LeaveTripBalanceTest` & `Phase04AiToTripIntegrationTest` PASS. |
| G6 | DONE | `daf3fec` | `PaymentSandboxService` tái sử dụng `AiUsageService.ensureWalletAndLock`, xóa logic tạo quota trùng. `PaymentSandboxConfigTest` (4/4 PASS). |
| G7 | DONE | `daf3fec` | Đếm `PAID`/24h SAU khi khóa quota người dùng; thêm `PAYMENT_SANDBOX_MAX_PENDING_ORDERS` (mặc định 10, HTTP 429 khi vượt). `G7PaymentSandboxConcurrencyTest` (2/2 PASS). |
| G8 | DONE | `45eea8b` | Bỏ `description`, `plannedBudgetVnd`, `currency`, `estimatedCostVnd` khỏi `PublicSharedTripDto`/`PublicSharedActivityDto` và `frontend/src/app/share/[token]/page.jsx`. `G8PublicSharePrivacyTest` (1/1 PASS). |
| G9 | DONE | `c9134a6` | Cảnh báo startup `WARN` ở profile `prod`/`postgres` khi `AUTH_REQUIRE_EMAIL_VERIFICATION=true` mà `MAIL_ENABLED=false`; thêm `emailVerificationAvailable` vào `/api/auth/providers`; thông báo tiếng Việt trung thực ở `/register` & `EMAIL_NOT_VERIFIED`; ghi rõ 2 lựa chọn trong `docs/DEPLOYMENT.md`. `G9EmailVerificationAvailabilityTest` (2/2 PASS). |
| G10 | DONE | `8e9b9c8` | Bổ sung `G10SettlementAndLeaveMatrixTest` (7/7 PASS) cho mã lỗi settlement, cộng dồn `PENDING`, kiểm tra lại khi `confirm` sau giảm chi phí, thông báo, rời chuyến/mời lại. |
| G11 | DONE | `c3759d4`, `05ce113` | Cập nhật `README.md`, `CHANGELOG.md`, `docs/DEPLOYMENT.md`, `docs/SMOKE_TEST.md`, `render.yaml`/`compose.yml`/`compose.prod.yml`/`.env.example`, và mở rộng PII scrubber trong `frontend/src/lib/monitoring.js` (giữ nguyên trường `message` theo hợp đồng `monitoring.test.mjs`). |
