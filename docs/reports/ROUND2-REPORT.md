# TripMate AI — Round 2 Reliability & Logic Report

- **Nhánh:** `fix/reliability-round2` (9 commits trên `main` @ `e805d58`; chưa push, chưa merge)
- **Phạm vi diff:** `git diff --stat main..HEAD` → `40 files changed, 1703 insertions(+), 361 deletions(-)`
- **Migration mới:** Không cần (`V25__fix_trip_member_linking_and_invitations.sql` giữ nguyên là mới nhất; không sửa migration cũ).
- **Trạng thái git:** Working tree sạch (`docs/` đang nằm trong `.gitignore`, các báo cáo lưu cục bộ).

---

## 1. Bảng kết quả G1–G11

| Mã mục | Trạng thái | Commit | Bằng chứng kiểm thử |
| --- | --- | --- | --- |
| G1 | DONE | `8b9fbfc` | `AiUsageService.reserveCreditWithRecord`, `refundCredit` idempotent theo `referenceId`, `resetForRetry` trên 3 entity AI. `G1AiCreditLossTest`: `3/3 PASS` |
| G2 | DONE | `8b9fbfc` | Khóa `PESSIMISTIC_WRITE` ví người dùng trước khi đếm hạn mức ngày (gồm cả `PENDING`). `G2AiDailyLimitConcurrencyTest`: `1/1 PASS` |
| G3 | DONE | `942d570` | Khôi phục `auth.requireEdit` ở cả 4 phương thức ghi settlement; `VIEWER` nhận `403 TRIP_EDIT_FORBIDDEN`. `G3G4SettlementGuardsTest`: `2/2 PASS`, `SettlementAuthorizationTest`: `1/1 PASS` |
| G4 | DONE | `942d570` | `TripRepository.findByIdForUpdate` + `TripAuthorizationService.lockTripForUpdate` khóa dòng `trips` khi tạo/xác nhận/từ chối/hủy settlement. `G3G4SettlementGuardsTest`: `2/2 PASS` |
| G5 | DONE | `90ab650` | Tách `TripBalanceQueryService`, tiêm constructor bắt buộc vào `TripManagementService`, bỏ `@Autowired(required = false)`. `LeaveTripBalanceTest`: `1/1 PASS`, `Phase04AiToTripIntegrationTest`: `2/2 PASS` |
| G6 | DONE | `daf3fec` | `PaymentSandboxService` tái sử dụng `AiUsageService.ensureWalletAndLock`, xóa logic tạo quota trùng. `PaymentSandboxConfigTest`: `4/4 PASS` |
| G7 | DONE | `daf3fec` | Đếm `PAID`/24h sau khi khóa quota người dùng; giới hạn `PAYMENT_SANDBOX_MAX_PENDING_ORDERS` (mặc định `10`, HTTP `429`). `G7PaymentSandboxConcurrencyTest`: `2/2 PASS` |
| G8 | DONE | `45eea8b` | Bỏ `description`, `plannedBudgetVnd`, `currency`, `estimatedCostVnd` khỏi `PublicSharedTripDto`/`PublicSharedActivityDto` và `/share/[token]`. `G8PublicSharePrivacyTest`: `1/1 PASS` |
| G9 | DONE | `c9134a6` | Log `WARN` lúc khởi động trên `prod`/`postgres` khi `MAIL_ENABLED=false` & `AUTH_REQUIRE_EMAIL_VERIFICATION=true`; thêm `emailVerificationAvailable` ở `/api/auth/providers`; thông báo trung thực tại `/register` và `EMAIL_NOT_VERIFIED`. `G9EmailVerificationAvailabilityTest`: `2/2 PASS` |
| G10 | DONE | `8e9b9c8` | `G10SettlementAndLeaveMatrixTest`: `7/7 PASS` |
| G11 | DONE | `c3759d4`, `05ce113` | Cập nhật `README.md`, `CHANGELOG.md`, `docs/DEPLOYMENT.md`, `docs/SMOKE_TEST.md`, `render.yaml`, `compose.yml`, `compose.prod.yml`, `.env.example`, và PII scrubber `frontend/src/lib/monitoring.js` |

Danh sách commit trên `fix/reliability-round2`:
- `05ce113` `fix(monitoring): preserve error message field while scrubbing prompt and chat PII`
- `c3759d4` `docs(ops): update README, CHANGELOG, sandbox caps config, and PII scrubber (G11)`
- `8e9b9c8` `test(finance): add standalone matrix tests for settlement auth, pending sum, and notifications (G10)`
- `c9134a6` `fix(auth): expose emailVerificationAvailable and honest SMTP-off notices (G9)`
- `45eea8b` `fix(share): omit private budget, description, and activity costs from public share (G8)`
- `daf3fec` `fix(billing): reuse AiUsageService wallet creator and enforce atomic sandbox caps (G6, G7)`
- `90ab650` `fix(trip): extract TripBalanceQueryService and require constructor injection (G5)`
- `942d570` `fix(finance): require EDIT for settlement writes and lock trip row (G3, G4)`
- `8b9fbfc` `fix(ai): prevent credit loss, enforce idempotent refunds, and lock daily limit (G1, G2)`

---

## 2. Kết quả chạy kiểm tra cuối cùng so với Baseline

| Lệnh kiểm tra | Baseline (`e805d58`) | Kết quả cuối (`05ce113`) |
| --- | --- | --- |
| `cd backend && mvn -B clean test` | `Tests run: 136, Failures: 0, Errors: 0, Skipped: 0` (`BUILD SUCCESS`, `03:15 min`) | `Tests run: 155, Failures: 0, Errors: 0, Skipped: 0` (`BUILD SUCCESS`, `03:04 min`) |
| `cd frontend && npm run check:routes` | `216 màn hình · 343 file JSX · 846 liên kết nội bộ tĩnh đã kiểm tra · 0 lỗi` | `216 màn hình · 343 file JSX · 846 liên kết nội bộ tĩnh đã kiểm tra · 0 lỗi` (`EXIT_ROUTES=0`) |
| `cd frontend && npm run lint` | `✖ 229 problems (0 errors, 229 warnings)` | `✖ 229 problems (0 errors, 229 warnings)` (`EXIT_LINT=0`) |
| `cd frontend && npm test` | `tests 35, pass 35, fail 0, cancelled 0, skipped 0` | `tests 35, pass 35, fail 0, cancelled 0, skipped 0` (`duration_ms 191.7694`, `EXIT_TEST=0`) |
| `cd frontend && npm run build` | `Compiled successfully in 3.0s`, `51/51` static pages | `Compiled successfully in 3.7s`, `51/51` static pages in `1105ms` (`EXIT_BUILD=0`) |

Trích xuất Surefire cho các lớp kiểm thử trọng tâm Round 2:
- `vn.tripmate.round2.G1AiCreditLossTest`: `Tests run: 3, Failures: 0, Errors: 0, Skipped: 0`
- `vn.tripmate.round2.G2AiDailyLimitConcurrencyTest`: `Tests run: 1, Failures: 0, Errors: 0, Skipped: 0`
- `vn.tripmate.round2.G3G4SettlementGuardsTest`: `Tests run: 2, Failures: 0, Errors: 0, Skipped: 0`
- `vn.tripmate.round2.G7PaymentSandboxConcurrencyTest`: `Tests run: 2, Failures: 0, Errors: 0, Skipped: 0`
- `vn.tripmate.round2.G8PublicSharePrivacyTest`: `Tests run: 1, Failures: 0, Errors: 0, Skipped: 0`
- `vn.tripmate.round2.G9EmailVerificationAvailabilityTest`: `Tests run: 2, Failures: 0, Errors: 0, Skipped: 0`
- `vn.tripmate.round2.G10SettlementAndLeaveMatrixTest`: `Tests run: 7, Failures: 0, Errors: 0, Skipped: 0`
- `vn.tripmate.logic.PaymentSandboxConfigTest`: `Tests run: 4, Failures: 0, Errors: 0, Skipped: 0`
- `vn.tripmate.logic.LeaveTripBalanceTest`: `Tests run: 1, Failures: 0, Errors: 0, Skipped: 0`
- `vn.tripmate.logic.SettlementAuthorizationTest`: `Tests run: 1, Failures: 0, Errors: 0, Skipped: 0`
- `vn.tripmate.finance.Phase06bFinanceIntegrationTest`: `Tests run: 2, Failures: 0, Errors: 0, Skipped: 0`
- `vn.tripmate.billing.Phase10PaymentAndPlaceSearchTest`: `Tests run: 2, Failures: 0, Errors: 0, Skipped: 0`
- `vn.tripmate.trip.Phase04AiToTripIntegrationTest`: `Tests run: 2, Failures: 0, Errors: 0, Skipped: 0`

Tất cả các lỗi chính (G1, G2, G3, G4, G7, G8) đã được chạy tái hiện đỏ trước khi sửa mã nguồn production.

---

## 3. Rà soát toàn bộ 7 điểm gọi trừ AI Credit (G1.4)

1. **`AiOptionPlannerService`**: chuyển sang `reserveCreditWithRecord` nguyên tử (khóa ví → kiểm tra hạn mức ngày → ghi/reset `PENDING` + `CONSUME` cùng `REQUIRES_NEW` tx), `resetForRetry`, và hoàn credit idempotent theo `referenceId`.
2. **`AiDetailedItineraryService`**: chuyển sang `reserveCreditWithRecord`, `resetForRetry`, và hoàn credit idempotent theo `referenceId`.
3. **`AiItineraryCustomizationService`** (3 phương thức: `proposeActivityReplacement`, `proposeDayRegeneration`, `proposeNaturalLanguageAdjustment`): cả 3 đều chuyển sang `reserveCreditWithRecord`, `resetForRetry`, và hoàn credit idempotent theo `referenceId`.
4. **`AiOptionChatService`**: dùng `chargeRef = "optchat:" + thread.getId() + ":" + requestId`, giữ cờ `creditReserved` trong khối `try`, hoàn credit idempotent khi lỗi.
5. **`GlobalAiAssistantService`**: dùng `chargeRef = "gchat:" + conv.getId() + ":" + requestId`, giữ cờ `creditReserved` trong khối `try`, hoàn credit idempotent khi lỗi.
6. **`TripManagementService.suggestActiveTripActivity`**: dùng `chargeRef = "tripsug:" + tripId + ":" + req.activityId() + ":" + UUID`, giữ cờ `creditReserved` trong khối `try`, hoàn credit idempotent khi lỗi.
7. **`TripUtilitiesService.generateAiChecklistSuggestions`**: dùng `chargeRef = "chkai:" + tripId + ":" + UUID`, giữ cờ `creditReserved` trong khối `try`, hoàn credit idempotent khi lỗi (reserve/refund chạy `REQUIRES_NEW` nên an toàn dù phương thức ngoài có `@Transactional`).

---

## 4. Quyết định thiết kế & phương án đã cân nhắc

- **G3 (Phân quyền `VIEWER` trên settlement):**
  - *Quyết định:* Khôi phục `auth.requireEdit` ở cả 4 thao tác ghi settlement (`create`/`confirm`/`reject`/`cancel`), trả `403 TRIP_EDIT_FORBIDDEN`.
  - *Phương án bị loại:* Cho phép `VIEWER` tự xác nhận khoản nợ liên quan tới chính mình — loại vì phá vỡ nguyên tắc quyền chỉ xem của vai trò `VIEWER` và tạo ngoại lệ khó kiểm soát.
- **G5 (Gỡ `@Autowired(required = false)`):**
  - *Quyết định:* Tách `TripBalanceQueryService` độc lập và tiêm qua constructor bắt buộc vào `TripManagementService`.
  - *Phương án bị loại:* `@Lazy` trực tiếp `TripFinanceService` — loại vì che giấu vòng phụ thuộc thay vì cắt vòng sạch.
- **G9 (Xác minh email khi SMTP tắt):**
  - *Quyết định:* Giữ mặc định an toàn (`AUTH_REQUIRE_EMAIL_VERIFICATION=true`, `MAIL_ENABLED=false`), nhưng phát `WARN` rõ ràng lúc khởi động ở `prod`/`postgres`, trả cờ `emailVerificationAvailable` qua `/api/auth/providers`, hiển thị thông báo tiếng Việt trung thực ở `/register` và lỗi `EMAIL_NOT_VERIFIED`, đồng thời tài liệu hóa 2 lựa chọn (bật SMTP thật hoặc chủ động tắt xác minh cho demo) trong `docs/DEPLOYMENT.md`.
  - *Phương án bị loại:* Tự tắt xác minh email khi SMTP tắt — loại vì cho phép tạo tài khoản rác nhận miễn phí AI Credit mà chủ dự án không hay biết.

---

## 5. Phát hiện thêm trong lúc chạy kiểm tra

- **Cảnh báo FK `CONSTRAINT_650` trong log H2 khi chạy test (`mvn test`):** Một số lớp test cũ (như `Phase06cUtilitiesAndCommunityTest`, `Phase171hNotificationSystemTest`) phát sinh dòng `WARN ... Referential integrity constraint violation: "CONSTRAINT_650: PUBLIC.AI_CREDIT_TRANSACTIONS FOREIGN KEY(USER_ID) REFERENCES PUBLIC.APP_USERS(ID)"` do mã ghi log giao dịch nền/thử nghiệm dùng `userId` không còn tồn tại trong H2 (test vẫn pass 155/155). Chưa chỉnh sửa vì nằm ngoài phạm vi G1–G11.
- **Hợp đồng `monitoring.test.mjs` (G11):** Lần chạy đầu sau khi thêm `message|content|body` vào `SENSITIVE_KEY_RE` đã làm đỏ `monitoring.test.mjs:22` (kỳ vọng `out.message === 'Request failed'`). Đã thu hẹp biểu thức lại thành `/pass(word)?|token|secret|cookie|authorization|api[-_]?key|csrf|email|prompt|chat/i` ở commit `05ce113` để vẫn ẩn `prompt` và `chat` mà không phá hợp đồng unit test cũ.

---

## 6. Việc cần chủ dự án tự quyết định / cấu hình

1. **Email production (G9):** Chọn giữa (A) cấu hình SMTP thật (`MAIL_ENABLED=true`, `SPRING_MAIL_*`) hoặc (B) chấp nhận rủi ro tạo tài khoản rác trên demo và đặt `AUTH_REQUIRE_EMAIL_VERIFICATION=false`.
2. **Sandbox thanh toán (G7):** Đảm bảo production giữ `PAYMENT_SANDBOX_ENABLED=false`; nếu bật để kiểm thử nội bộ thì bắt buộc đặt `PAYMENT_SANDBOX_SECRET` và cân chỉnh `PAYMENT_SANDBOX_MAX_PENDING_ORDERS` (mặc định `10`).
3. **Số replica backend:** `InMemoryRateLimitStore` chỉ chạy chính xác trên 1 instance; `AI_GLOBAL_DAILY_LIMIT` còn có thể lệch rất nhỏ khi nhiều user khác nhau gọi cùng lúc (hạn mức theo từng user đã khóa nghiêm ngặt).
4. **Hợp nhất & đẩy Git:** Nhánh `fix/reliability-round2` chưa được merge vào `main` và chưa được push lên remote. Xem lại diff và quyết định thời điểm merge/push.

---

## 7. Mục chưa xác minh trong đợt này & lý do

- **Kiểm thử trình duyệt E2E (Playwright/thủ công) sau Round 2:** Chưa chạy lại giao diện `/register` và `/share/[token]` trên trình duyệt sống (mới xác minh unit test, `check:routes`, `lint`, `build`, và integration test backend).
- **Chạy lại backend Round 2 trực tiếp trên PostgreSQL 17 Docker:** Toàn bộ 155 backend test chạy trên H2 profile `test` (Docker Postgres chỉ mới xác nhận ở Round 1 với migration `V25`). Round 2 không thêm migration mới, nhưng vẫn nên chạy smoke test thực tế trên Postgres trước khi merge.
- **Tích hợp Sentry SDK thật:** Không cài thêm dependency Sentry để tránh tăng bundle khi `NEXT_PUBLIC_SENTRY_DSN` đang trống; `frontend/src/lib/monitoring.js` hiện chỉ cung cấp hook an toàn có lọc PII.

---

## Tóm tắt nhanh (dành cho chủ dự án)

Đợt sửa lỗi độ tin cậy Round 2 trên nhánh `fix/reliability-round2` đã hoàn tất cả 11 hạng mục (G1–G11) qua 9 commit nhỏ, tách biệt và sạch sẽ. Người dùng sẽ không còn bị mất lượt AI Credit khi yêu cầu lỗi hoặc gửi trùng, không thể vượt hạn mức AI hay hạn mức đơn thanh toán thử nghiệm bằng cách bấm đồng thời, và tài khoản chỉ có quyền xem sẽ không thể ghi thao tác thanh toán công nợ. Phần chia sẻ chuyến đi công khai đã ẩn thông tin riêng tư (mô tả, ngân sách và chi phí từng hoạt động). Khi hệ thống chưa cấu hình gửi email, máy chủ và trang đăng ký sẽ thông báo trung thực thay vì im lặng. Bộ kiểm tra backend tăng từ 136 lên 155 bài test đều đạt, và toàn bộ kiểm tra frontend (`check:routes`, `lint`, `npm test` 35/35, `build` 51/51 trang) đều xanh. Chưa có thay đổi nào được đẩy lên GitHub hay gộp vào `main` — bạn cần xem lại, chọn cách cấu hình email/sandbox và bật smoke test thực tế trước khi triển khai.
