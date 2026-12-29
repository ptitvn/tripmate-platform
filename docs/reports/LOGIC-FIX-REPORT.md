# TripMate AI — Logic Fix Report (F1–F7)

- **Nhánh:** `fix/finance-member-linking` (tạo từ `main` @ `3d26602`, chưa push/merge)
- **Ngày hoàn tất:** 2026-12-29
- **Trạng thái tổng thể:** **PASS** (136/136 backend tests, frontend `check:routes`/`lint`/`build` 0 lỗi)

## 1. Tóm tắt các commit

| Commit | Hạng mục | Nội dung |
| --- | --- | --- |
| `d067e57` | F1 | Migration `V25`, liên kết `TripMember.user_id` ở mọi luồng tạo chuyến đi/nhân bản/AI/mời, hỗ trợ `linkMemberId`, test `TripMemberLinkingIntegrationTest` |
| `2d2f48b` | F2 | Quy tắc phân quyền settlement (`isActionableMember`, payer create, recipient confirm/reject, cấm tự xác nhận, creator/owner cancel), chặn cứng `SETTLEMENT_EXCEEDS_DEBT` tính cả `PENDING`, thông báo thật |
| `9d213fc` | F3 | Quyền sửa/hủy khoản chi (OWNER/người tạo/người trả -> 403), khóa sửa ảnh hưởng số dư & hủy sau settlement `CONFIRMED` (409 `EXPENSE_LOCKED_BY_SETTLEMENT`), vẫn cho sửa metadata & thêm khoản mới |
| `6ae70c1` | F4 | Chặn `leaveTrip` 409 `LEAVE_BLOCKED_OUTSTANDING_BALANCE`, `removeCollaborator` giữ `TripMember` dưới dạng khách + cảnh báo, mời lại tự gắn lại `TripMember` cũ theo `userId` |
| `93a1119` | F5 | Map `PAYMENT_SANDBOX_ENABLED` trong `application.yml`/`render.yaml`/`compose*.yml`/`.env.example`, fail-fast thiếu secret ngoài `test`, WARN log, giới hạn đơn/ngày (`PAYMENT_SANDBOX_MAX_PAID_ORDERS_PER_DAY=5`), thống nhất `AI_DEFAULT_CREDITS`, API `/api/billing/config` |
| `1f70f90` | F1 (bổ sung) | Sửa lời gọi `ensureMembers(tripId)` còn sót ở `TripService.validateExpenseMembers` (phát hiện khi chạy `mvn clean test`) |
| `e805d58` | F6 | Cập nhật tối thiểu `/split` & `/app/split` (`linkedUserId`, badge liên kết/khách, ẩn/hiện nút theo quyền), dropdown `Gán vào thành viên đã có` ở form mời, `PricingContent` & `ai-credits` đọc `/api/billing/config`, giữ `body.code` ở `api.js` |

## 2. Chi tiết kiểm chứng trước & sau (Repro-first)

- **Baseline (`LOGIC-FIX-BASELINE.md`):**
  - Backend: `124 tests, 0 failures, 0 errors, 0 skipped`
  - Frontend: `check:routes` 0 lỗi, `lint` 0 lỗi (229 warnings), `build` 51/51 trang
- **Repro-first (`task-9259` trước khi sửa `src/main`):**
  - `TripMemberLinkingIntegrationTest`: 4/4 FAIL (`userId` trả về `null` trên `create`, `createSample`, `duplicateTrip`, `acceptInvitation`)
  - `SettlementAuthorizationTest`, `ExpenseIntegrityTest`, `LeaveTripBalanceTest`: ERROR (`NoSuchElement` khi tìm `TripMember` gắn với tài khoản chủ chuyến đi)
  - `PaymentSandboxConfigTest`: phát hiện `AccountService.register` tạo quota sẵn nên test đã cập nhật dùng `UserRepository` trực tiếp để tái hiện trường hợp ví chưa tồn tại
- **Sau khi sửa:**
  - `mvn -B clean test` (`task-9364`): **`Tests run: 136, Failures: 0, Errors: 0, Skipped: 0` (`BUILD SUCCESS`, `02:44 min`)** — bao gồm 12 test mới cho F1–F5 & backfill idempotency.
  - `frontend`: `npm run check:routes` (`216 màn hình · 343 file JSX · 846 liên kết nội bộ tĩnh đã kiểm tra · 0 lỗi`), `npm run lint` (`229 problems (0 errors, 229 warnings)`), `npm run build` (`Compiled successfully in 3.4s`, `51/51` static pages).

## 3. Các file chính đã thay đổi

- **Backend & DB:**
  - `V25__fix_trip_member_linking_and_invitations.sql`
  - `MemberRepository.java`, `MemberDto.java`, `TripInvitation.java`, `Phase04TripDtos.java`
  - `TripService.java`, `TripAuthorizationService.java`, `TripManagementService.java`, `TripManagementController.java`
  - `TripFinanceService.java`
  - `PaymentOrderRepository.java`, `PaymentSandboxService.java`, `PaymentController.java`, `SecurityConfig.java`
  - `application.yml`, `render.yaml`, `compose.yml`, `compose.prod.yml`, `.env.example`
- **Frontend (pure JSX, không redesign):**
  - `frontend/src/lib/api.js`, `frontend/src/services/billing.service.js`
  - `frontend/src/components/features/PricingContent.jsx`, `frontend/src/app/ai-credits/page.jsx`
  - `frontend/src/app/split/page.jsx`, `frontend/src/app/trips/[tripId]/page.jsx`
- **Tests:**
  - Mới: `TripMemberLinkingIntegrationTest`, `SettlementAuthorizationTest`, `ExpenseIntegrityTest`, `LeaveTripBalanceTest`, `PaymentSandboxConfigTest`
  - Điều chỉnh: `Phase11ContextAwareAssistantTest`, `Phase06bFinanceIntegrationTest`, `Phase10PaymentAndPlaceSearchTest`

## 4. Thay đổi hợp đồng API / Migration

- **Flyway `V25`**: thêm cột nullable `trip_invitations.link_member_id`, backfill idempotent `trip_members.user_id` cho dòng `"Bạn"` đầu tiên của mỗi chuyến đi chưa có chủ, tạo unique index `uk_trip_member_trip_user (trip_id, user_id)`.
- **Mới:** `GET /api/billing/config` (public, trả `sandboxEnabled` & `maxPaidOrdersPerDay`).
- **Mở rộng tương thích ngược:** `CreateInvitationRequest.linkMemberId` (optional), `MemberDto.userId` (optional).
- **Mã lỗi mới:** `SETTLEMENT_EXCEEDS_DEBT` (400/409), `CANNOT_SELF_CONFIRM_SETTLEMENT` (403), `ONLY_PAYER_CAN_CREATE_SETTLEMENT` (403), `ONLY_OWNER_CAN_SETTLE_FOR_GUEST` (403), `ONLY_CREATOR_OR_OWNER_CAN_CANCEL` (403), `EXPENSE_EDIT_FORBIDDEN` (403), `EXPENSE_CANCEL_FORBIDDEN` (403), `EXPENSE_LOCKED_BY_SETTLEMENT` (409), `LEAVE_BLOCKED_OUTSTANDING_BALANCE` (409), `INVALID_LINK_MEMBER` (400), `MEMBER_ALREADY_LINKED` (409).

## 5. Ghi chú chưa kiểm thử trực tiếp

- Migration `V25` đã chạy thực tế trên H2 (`MODE=PostgreSQL`) trong toàn bộ test Spring Boot; **chưa** chạy kiểm chứng trực tiếp trên container PostgreSQL thật (`tripmate-postgres-1`) hoặc kiểm thử trình duyệt E2E tương tác trên `/split` & `/trips/[tripId]` sau khi sửa.
- Chưa push Git, chưa merge `main`, chưa deploy.

## 6. Tóm tắt ngắn (dễ hiểu)

Đã vá toàn bộ 6 nhóm lỗi logic nghiệp vụ chính về chia tiền nhóm, thành viên chuyến đi và cấu hình thanh toán thử nghiệm trên nhánh `fix/finance-member-linking`. Từ nay, mọi người tham gia chuyến đi (chủ nhóm và người được mời) đều được gắn đúng với tài khoản thật thay vì chỉ là tên rời. Nhờ vậy, chỉ người trả mới tạo được yêu cầu trả nợ, chỉ người nhận mới xác nhận được, không thể tự xác nhận hay trả vượt nợ, và thông báo nhắc trả/đã nhận tiền gửi đúng người. Các khoản chi sau khi đã có xác nhận tất toán sẽ được khóa số tiền để tránh làm sai lệch công nợ cũ, và thành viên còn nợ không thể tự rời nhóm. Cấu hình thanh toán Sandbox đã được kiểm soát chặt ở mọi môi trường, không còn tự sinh khóa bí mật ngẫu nhiên và giao diện phản ánh đúng trạng thái bật/tắt. Toàn bộ 136/136 test backend và các kiểm tra build/lint/routes frontend đều đạt 0 lỗi; chưa push Git hay deploy.
