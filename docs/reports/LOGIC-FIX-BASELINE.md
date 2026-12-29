# TripMate AI — Logic Fix Baseline

- **Ngày thực hiện:** 2026-12-29
- **Nhánh:** `fix/finance-member-linking` (tạo từ `main` tại commit `3d26602`)
- **Môi trường:** Windows, Java 23 (`--release 21`), Maven 3.8.5, Node/npm, PostgreSQL 17 Docker (`tripmate-postgres-1` chạy ở `127.0.0.1:5432`)
- **Flyway migration mới nhất:** `V24__phase17_1h_complete_notifications.sql` (migration tiếp theo: `V25`)

## 1. Backend Baseline (`mvn -B clean test`)

- **Kết quả:** `BUILD SUCCESS` (exit code 0)
- **Thời gian:** `02:58 min`
- **Tổng hợp Surefire:** `Tests run: 124, Failures: 0, Errors: 0, Skipped: 0`
- **Ghi chú:** Compile `260` source files và `42` test files. Cảnh báo deprecation sẵn có ở `WikimediaImageSearchService.java` và `Phase171dDestinationsAndCategoriesTest.java`. Một số test đăng ký user có log FK warning ở H2 (sẵn có từ trước, test vẫn PASS).

## 2. Frontend Baseline (`npm ci && npm run check:routes && npm run lint && npm run build`)

- **Kết quả:** exit code 0
- **`npm ci`:** `added 450 packages, and audited 451 packages in 1m`, `found 0 vulnerabilities`
- **`npm run check:routes`:** `216 màn hình · 343 file JSX · 846 liên kết nội bộ tĩnh đã kiểm tra · 0 lỗi`
- **`npm run lint`:** `✖ 229 problems (0 errors, 229 warnings)`
- **`npm run build`:** `Compiled successfully in 3.2s`, `Generating static pages using 11 workers (51/51) in 670ms`

## 3. Kiểm chứng hiện trạng code trước khi sửa

1. **F1 — `TripMember.userId` không bao giờ được gán trong `backend/src/main`:**
   - `TripService.java`: dòng 71 (`ensureMembers`), 120 (`create`), 131 (`createSample`), 180 (`addMember`), 407 & 417 (`importTrip`) — tất cả chỉ gọi `new TripMember(tripId, name)` với `userId = null`.
   - `TripManagementService.java`: dòng 195 (`applyAiItineraryToTrip`), 408 (`duplicateTrip`) — chỉ gọi `new TripMember(tripId, "Bạn")`.
   - `TripManagementService.acceptInvitation` (dòng 617): chỉ tạo `TripCollaborator`, không tạo/liên kết `TripMember`; `TripInvitation` chưa có `linkMemberId`.
   - `AiAssistantDataToolService.java` (dòng 234): lọc thành viên theo `userId.equals(m.linkedUserId())` nên không bao giờ tìm thấy "tôi" trên dữ liệu production.
2. **F2 — `TripFinanceService.java`:**
   - `createSettlement` (dòng 581): chỉ gọi `auth.requireEdit`, không kiểm tra người gọi là người trả; trả vượt nợ chỉ tạo chuỗi `warning`, không tính các settlement `PENDING` khác.
   - `confirmSettlement` (dòng 646) & `rejectSettlement` (dòng 682): chỉ kiểm tra khi `recipient.getUserId() != null` nên luôn bị bỏ qua; cho phép tự xác nhận; không kiểm tra lại nợ khi xác nhận.
   - `cancelSettlement` (dòng 704): chỉ gọi `auth.requireEdit`, mọi EDITOR đều hủy được.
3. **F3 — `TripFinanceService.java`:**
   - `FinanceExpense` đã có sẵn cột `created_by_user_id` (`NOT NULL`) trong migration `V8__phase06b_finance_and_settlements.sql`! Không cần thêm cột mới.
   - `updateExpense` (dòng 398) & `cancelExpense` (dòng 459): chỉ gọi `auth.requireEdit`; sau khi đã có settlement `CONFIRMED` chỉ trả chuỗi `warning` thay vì chặn sửa ảnh hưởng số dư / hủy.
4. **F4 — `TripManagementService.java`:**
   - `leaveTrip` (dòng 706) & `removeCollaborator` (dòng 684): xóa thẳng `TripCollaborator`, không kiểm tra số dư công nợ.
5. **F5 — `PaymentSandboxService.java` & cấu hình:**
   - `tripmate.payment.sandbox-enabled` chỉ có trong `application-prod.yml`, chưa có trong `application.yml` (profile `postgres` dùng ở `render.yaml` và `compose.yml`).
   - Khi `PAYMENT_SANDBOX_SECRET` rỗng, dòng 62–63 tự sinh random UUID thay vì fail-fast.
   - Dòng 206 hardcode `new AiUserQuota(userId, 20)` thay vì `AI_DEFAULT_CREDITS` (10).
   - Chưa có giới hạn số đơn `PAID` mỗi ngày (`PAYMENT_SANDBOX_MAX_PAID_ORDERS_PER_DAY`).
   - Chưa expose `sandboxEnabled` cho frontend.
6. **F6 — Frontend:**
   - `frontend/src/app/split/page.jsx`: xác định "tôi" có fallback `memberName === 'Bạn'`, chưa hiển thị trạng thái `"Đã liên kết tài khoản"` / `"Khách"`, chưa ẩn nút Xác nhận/Từ chối/Hủy theo quyền.
   - `frontend/src/app/trips/[tripId]/page.jsx`: form mời chưa có dropdown `"Gán vào thành viên đã có"`.
   - `frontend/src/components/features/PricingContent.jsx` & `frontend/src/app/ai-credits/page.jsx`: chưa đọc `sandboxEnabled` từ backend.
   - `frontend/src/lib/api-client.js` & `frontend/src/lib/api.js`: đã giữ nguyên `payload.message` / `body.message` cho 403/409/429 (sẽ kiểm tra kỹ và giữ `code` trong `ApiError` ở `api.js` nếu cần).
