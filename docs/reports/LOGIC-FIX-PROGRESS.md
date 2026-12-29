# TripMate AI — Logic Fix Progress

Nhánh làm việc: `fix/finance-member-linking` (từ `main` @ `3d26602`)

| Mã mục | Trạng thái | Commit | Ghi chú |
| --- | --- | --- | --- |
| BASELINE | DONE | — | Backend 124/124 PASS; Frontend check:routes/lint/build PASS. Xem `LOGIC-FIX-BASELINE.md`. |
| F1 | DONE | committed | V25 migration (link_member_id + backfill + unique index), linked TripMember on all trip/invite paths, 22/22 tests PASS. |
| F2 | DONE | committed | Helper `isActionableMember`, payer-only create, recipient-only confirm/reject (chặn tự xác nhận), creator/owner cancel, chặn cứng `SETTLEMENT_EXCEEDS_DEBT` (create 400 / confirm 409) tính cả `PENDING`, thông báo thật. `SettlementAuthorizationTest` PASS. |
| F3 | DONE | committed | Chỉ OWNER/người tạo/người trả được sửa/hủy khoản chi (403); khóa sửa ảnh hưởng số dư & hủy khi đã có settlement `CONFIRMED` (409 `EXPENSE_LOCKED_BY_SETTLEMENT`), vẫn cho sửa metadata & thêm khoản mới. `ExpenseIntegrityTest` & `Phase06bFinanceIntegrationTest` PASS. |
| F4 | DONE | committed | `leaveTrip` chặn 409 `LEAVE_BLOCKED_OUTSTANDING_BALANCE`; `removeCollaborator` giữ `TripMember` (khách + cảnh báo); mời lại gắn đúng `TripMember` cũ theo `userId`. `LeaveTripBalanceTest` & `Phase04AiToTripIntegrationTest` PASS. |
| F5 | DONE | committed | Map `PAYMENT_SANDBOX_ENABLED` trong `application.yml`, `render.yaml`, `compose*.yml`, `.env.example`; fail-fast thiếu secret ngoài `test`; WARN log; giới hạn đơn/ngày (default 5); thống nhất `AI_DEFAULT_CREDITS`; API `/api/billing/config`. `PaymentSandboxConfigTest` & `Phase10PaymentAndPlaceSearchTest` PASS. |
| F6 | DONE | committed | `/split` & `/app/split` dùng `linkedUserId`, badge `"Đã liên kết tài khoản"`/`"Khách"`, ẩn/hiện nút Confirm/Reject/Cancel theo quyền; dropdown `"Gán vào thành viên đã có"` ở form mời; `PricingContent` & `ai-credits` đọc `/api/billing/config`; `api.js` giữ `code`. `check:routes`, `lint`, `build` PASS (0 errors). |
| F7 | DONE | — | Repro-first xác nhận 8/9 fail trước khi sửa; sau sửa `mvn -B clean test` 136/136 PASS, frontend `check:routes`/`lint`/`build` PASS (0 lỗi). Xem `LOGIC-FIX-REPORT.md`. |
