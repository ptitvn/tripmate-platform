# BÁO CÁO TRIỂN KHAI PHASE 06B – FINANCE MANAGEMENT, GROUP EXPENSE SPLITTING AND DEBT SETTLEMENT

> **Dự án:** TripMate AI (`TripMate`)  
> **Giai đoạn:** Phase 06B (`T061` → `T070`) – Ngân sách chuyến đi, Chi tiêu thực tế, Chia tiền nhóm 4 chế độ, Đơn giản hóa công nợ & Thanh toán công nợ  
> **Ngày báo cáo:** 2026-12-14  
> **Công nghệ:** Next.js 16.5.1 App Router (pure JavaScript/JSX, Tailwind CSS v3.4) + Spring Boot 4.1.2 (Java 21, Maven, Flyway, Spring Data JPA, Spring Security)

---

## 1. Tổng quan Phase 06B

Phase 06B xây dựng hoàn chỉnh hệ thống **Quản lý Tài chính Chuyến đi, Chia tiền Nhóm & Thanh toán Công nợ** cho TripMate AI với nguyên tắc cốt lõi:

- **100% phép tính tài chính bằng thuật toán xác định trong Backend Java** (số nguyên đồng `long` VND và basis points `0..10000`, tuyệt đối không dùng `float`/`double`, tuyệt đối không dùng LLM để tính tiền hay chia nợ, **0 AI Credit**).
- **Bảo toàn hoàn toàn hệ thống hiện có:** Không làm hỏng legacy `TripController`, `SettlementCalculatorTest`, `StayValidationTest` và toàn bộ các Phase 01–06A.
- **Giao diện dữ liệu thật trên `WorkspaceLayout`:** Hai trang `/budget` (Ngân sách & Chi tiêu thực tế + Xuất CSV + AI Budget Context) và `/split` (Chia tiền 4 chế độ + Xem trước chia tiền + Net Balance + Đơn giản hóa công nợ + Workflow xác nhận thanh toán).

---

## 2. Kết quả Audit các Phase trước (`T061`)

| Hạng mục | Trạng thái | Ghi chú thực tế |
|---|---|---|
| Phase 01 – Auth & AI 3 Options (`V2`) | **DONE** | Hoạt động ổn định, không bị ảnh hưởng. |
| Phase 02 – Detailed Itinerary & VND Budget Engine (`V3`) | **DONE** | Dự toán AI gốc được đọc làm `aiBaselineBudgetVnd` để đối chiếu. |
| Phase 03 – Interactive Customization (`V4`) | **DONE** | Hoạt động ổn định. |
| Phase 04 – AI→Trip & Collaboration RBAC (`V5`) | **DONE** | `TripAuthorizationService` (`OWNER/EDITOR/VIEWER`) tái sử dụng trực tiếp cho mọi Finance API. |
| Phase 05 – Preferences, History & Credits (`V6`) | **DONE** | Hoạt động ổn định; toàn bộ thao tác tài chính tiêu tốn **0 Credit**. |
| Phase 06A – Explore, Maps & Accommodations (`V7`) | **DONE** | Bảng `trip_stays` kết nối với `relatedAccommodationId` để chống tính trùng chi phí lưu trú. |
| Legacy `TripController` Expenses & `SettlementCalculator` | **DONE** | Giữ nguyên tương thích ngược; Phase 06B mở rộng qua `/api/trips/{tripId}/budget/**` và `/api/trips/{tripId}/finance/**` (0 trùng route). |
| PostgreSQL Docker Container & Chrome DevTools | **BLOCKED** | Docker Desktop và Chrome Remote Debugging hiện đang tắt trên máy host. |

---

## 3. Trạng thái từng Task (`T061`–`T070`)

| Mã Task | Mô tả | Trạng thái | Ghi chú |
|---|---|---|---|
| `T061` | Audit dự án hiện tại | **DONE** | Xác định rõ `TripController` legacy routes và Sidebar routes (`/budget`, `/split`). |
| `T062` | Finance Domain & Database Design (`V8`) | **DONE** | 6 bảng mới + cột `trip_members.user_id`, toàn bộ số tiền dùng `BIGINT` VND. |
| `T063` | Trip Budget Management & Category Allocations | **DONE** | Tổng ngân sách, khoản dự phòng, đối chiếu AI baseline, 8 danh mục, phát hiện vượt ngân sách. |
| `T064` | Actual Expense Management & Integration | **DONE** | CRUD + hủy mềm + tìm kiếm/lọc/phân trang + chống trùng chỗ ở + giữ lịch sử thanh toán. |
| `T065` | Group Expense Splitting Engine (Java) | **DONE** | 4 chế độ (`EQUAL`, `EXACT_AMOUNT`, `PERCENTAGE`, `SHARES`), làm tròn xác định, Preview API. |
| `T066` | Net Balance & Debt Simplification | **DONE** | Công thức chuẩn 4 thành phần, `sum(Net Balance) == 0`, thuật toán Greedy ghép cặp. |
| `T067` | Debt Settlement Management | **DONE** | Workflow `PENDING → CONFIRMED / REJECTED / CANCELLED`, atomic confirm chống trùng, thanh toán 1 phần. |
| `T068` | Finance Dashboard, Charts & CSV Export | **DONE** | `/budget` và `/split` dùng dữ liệu thật, biểu đồ chi tiêu theo ngày & danh mục, CSV chống CSV Injection. |
| `T069` | AI Budget Optimization Integration | **DONE** | `GET /api/trips/{tripId}/finance/ai-context` (0 Credit, chỉ gửi tổng hợp + hoạt động chưa khóa, không lộ dữ liệu ngân hàng). |
| `T070` | Testing, Security & Production Build | **DONE** (Unit/Integration/Concurrency/Security/Build) / **BLOCKED** (Docker PG & Chrome) | `42/42` Backend tests PASS, `check:routes` 0 lỗi, `eslint` 0 lỗi, `next build` PASS. |

---

## 4. Danh sách File đã tạo

### Backend
- `TripMate/backend/src/main/resources/db/migration/V8__phase06b_finance_and_settlements.sql`
- `TripMate/backend/src/main/java/vn/tripmate/finance/entity/TripBudget.java`
- `TripMate/backend/src/main/java/vn/tripmate/finance/entity/BudgetAllocation.java`
- `TripMate/backend/src/main/java/vn/tripmate/finance/entity/FinanceExpense.java`
- `TripMate/backend/src/main/java/vn/tripmate/finance/entity/FinanceExpenseSplit.java`
- `TripMate/backend/src/main/java/vn/tripmate/finance/entity/FinanceSettlement.java`
- `TripMate/backend/src/main/java/vn/tripmate/finance/entity/FinanceAuditLog.java`
- `TripMate/backend/src/main/java/vn/tripmate/finance/repository/TripBudgetRepository.java`
- `TripMate/backend/src/main/java/vn/tripmate/finance/repository/BudgetAllocationRepository.java`
- `TripMate/backend/src/main/java/vn/tripmate/finance/repository/FinanceExpenseRepository.java`
- `TripMate/backend/src/main/java/vn/tripmate/finance/repository/FinanceExpenseSplitRepository.java`
- `TripMate/backend/src/main/java/vn/tripmate/finance/repository/FinanceSettlementRepository.java`
- `TripMate/backend/src/main/java/vn/tripmate/finance/repository/FinanceAuditLogRepository.java`
- `TripMate/backend/src/main/java/vn/tripmate/finance/dto/Phase06bFinanceDtos.java`
- `TripMate/backend/src/main/java/vn/tripmate/finance/service/ExpenseSplitEngine.java`
- `TripMate/backend/src/main/java/vn/tripmate/finance/service/DebtSimplificationEngine.java`
- `TripMate/backend/src/main/java/vn/tripmate/finance/service/TripFinanceService.java`
- `TripMate/backend/src/main/java/vn/tripmate/finance/TripFinanceController.java`
- `TripMate/backend/src/test/java/vn/tripmate/finance/ExpenseSplitEngineTest.java`
- `TripMate/backend/src/test/java/vn/tripmate/finance/Phase06bFinanceIntegrationTest.java`

### Frontend
- `TripMate/frontend/src/services/finance.service.js`
- `TripMate/frontend/src/app/budget/page.jsx`
- `TripMate/frontend/src/app/split/page.jsx`

### Tài liệu
- `TripMate/docs/reports/PHASE-06B-REPORT.md`

---

## 5. Danh sách File đã chỉnh sửa

- `TripMate/backend/src/main/java/vn/tripmate/member/TripMember.java` — bổ sung cột tùy chọn `userId` (liên kết thành viên chuyến đi với tài khoản người dùng thật để kiểm tra quyền người nhận xác nhận thanh toán).

---

## 6. Database Schema

- **`trip_budgets`:** `id`, `trip_id` (UNIQUE FK → `trips`), `total_budget_vnd`, `ai_baseline_budget_vnd`, `reserve_budget_vnd`, `currency` (`VND`), `version` (`@Version`), `created_at`, `updated_at`.
- **`trip_budget_allocations`:** `id`, `trip_budget_id` (FK → `trip_budgets`), `category`, `allocated_amount_vnd`, `notes`, `UNIQUE(trip_budget_id, category)`.
- **`finance_expenses`:** `id`, `trip_id` (FK → `trips`), `title`, `description`, `category`, `amount_vnd` (`CHECK > 0`), `currency`, `paid_by_member_id`, `expense_date`, `split_method`, `related_activity_id`, `related_accommodation_id`, `receipt_url`, `idempotency_key` (`UNIQUE(trip_id, idempotency_key)`), `status` (`ACTIVE`/`CANCELLED`), `created_by_user_id`, `version`, `created_at`, `updated_at`.
- **`finance_expense_splits`:** `id`, `expense_id` (FK → `finance_expenses`), `member_id`, `owed_amount_vnd` (`CHECK >= 0`), `percentage_bps` (0..10000), `shares`, `UNIQUE(expense_id, member_id)`.
- **`finance_settlements`:** `id`, `trip_id` (FK → `trips`), `from_member_id`, `to_member_id` (`CHECK from <> to`), `amount_vnd` (`CHECK > 0`), `currency`, `payment_method`, `payment_reference`, `notes`, `status` (`PENDING`/`CONFIRMED`/`REJECTED`/`CANCELLED`), `idempotency_key` (`UNIQUE(trip_id, idempotency_key)`), `created_by_user_id`, `confirmed_by_user_id`, `paid_at`, `confirmed_at`, `version`, `created_at`, `updated_at`.
- **`finance_audit_logs`:** `id`, `trip_id`, `actor_user_id`, `action`, `entity_type`, `entity_id`, `summary`, `created_at`.

---

## 7. Database Migration (`V8`)

- File: `TripMate/backend/src/main/resources/db/migration/V8__phase06b_finance_and_settlements.sql`
- Hoàn toàn không phá hủy (`CREATE TABLE/INDEX IF NOT EXISTS`, `ALTER TABLE trip_members ADD COLUMN IF NOT EXISTS user_id BIGINT`), tương thích PostgreSQL 15–17 và H2 (`MODE=PostgreSQL`).
- Đã xác minh chạy sạch toàn bộ chuỗi Flyway `V1` → `V8` trong `42/42` tests.

---

## 8. API Endpoints

| Nhóm | Method | Endpoint | Quyền |
|---|---|---|---|
| Budget | `GET` / `PUT` | `/api/trips/{tripId}/budget` | View / Edit |
| Allocations | `GET` / `PUT` | `/api/trips/{tripId}/budget/allocations` | View / Edit |
| Budget Summary | `GET` | `/api/trips/{tripId}/budget/summary` | View |
| Split Preview | `POST` | `/api/trips/{tripId}/finance/expenses/preview-split` | View (0 Credit) |
| Expenses | `GET` / `POST` | `/api/trips/{tripId}/finance/expenses` | View / Edit |
| Expense Detail | `GET` / `PATCH` / `DELETE` | `/api/trips/{tripId}/finance/expenses/{expenseId}` | View / Edit |
| Expense Summary | `GET` | `/api/trips/{tripId}/finance/expenses/summary` | View |
| Export CSV | `GET` | `/api/trips/{tripId}/finance/expenses/export.csv` | View |
| Balances & Debts | `GET` | `/api/trips/{tripId}/finance/balances`, `/debts`, `/settlement-suggestions` | View (0 Credit) |
| Settlements | `GET` / `POST` | `/api/trips/{tripId}/finance/settlements` | View / Edit |
| Settlement Actions | `POST` | `/api/trips/{tripId}/finance/settlements/{id}/confirm`, `/reject`, `/cancel` | Edit (+ Recipient Guard) |
| AI Context | `GET` | `/api/trips/{tripId}/finance/ai-context` | View (0 Credit) |

---

## 9. Budget Management (`T063`)

- Phân biệt rõ 5 đại lượng: `totalBudgetVnd` (người dùng đặt), `aiBaselineBudgetVnd` (dự toán AI gốc giữ nguyên để đối chiếu), `reserveBudgetVnd` (dự phòng, **không tính là chi tiêu thực tế**), `estimatedTripCostVnd` (ước tính hoạt động + lưu trú), và `actualExpensesVnd` (tổng khoản chi `ACTIVE`).
- Chặn `reserveBudgetVnd > totalBudgetVnd` và tổng phân bổ danh mục vượt ngân sách khả dụng sau dự phòng.
- Tự động tính `remainingBudgetVnd`, `budgetUsagePercent`, `overbudget`, `overbudgetAmountVnd`, `overbudgetCategories` ở Backend.

---

## 10. Expense Management (`T064`)

- Hỗ trợ 8 danh mục chuẩn (`TRANSPORTATION`, `ACCOMMODATION`, `FOOD`, `ATTRACTION`, `ENTERTAINMENT`, `SHOPPING`, `HEALTH`, `OTHER`).
- Hỗ trợ tìm kiếm từ khóa, lọc danh mục, người trả, thành viên tham gia, khoảng ngày, sắp xếp và phân trang.
- **Chống tính trùng chỗ ở:** Kiểm tra `existsByTripIdAndRelatedAccommodationIdAndStatus(..., "ACTIVE")` → trả `409 Conflict` nếu đã ghi nhận khoản chi cho chỗ ở đó.
- **Bảo toàn công nợ đã xác nhận:** Hủy khoản chi là soft-cancel (`status = CANCELLED`); khi sửa/hủy khoản chi trong chuyến đi đã có `CONFIRMED` settlement, hệ thống giữ nguyên settlement cũ, tính lại Net Balance và trả cảnh báo `settlementAdjustmentWarning`.
- **Idempotency:** Hỗ trợ `idempotencyKey` chống double-click tạo trùng khoản chi.

---

## 11. Expense Splitting Algorithm (`T065`)

Triển khai tại `ExpenseSplitEngine`:
- **`EQUAL`:** Chia đều cho danh sách thành viên được chọn (người trả có thể nằm ngoài danh sách hưởng khoản chi).
- **`EXACT_AMOUNT`:** Kiểm tra từng phần `>= 0` và tổng bằng chính xác `amountVnd`.
- **`PERCENTAGE`:** Chuyển phần trăm sang số nguyên basis points (`0..10000` bằng `BigDecimal`), bắt buộc tổng bằng `10000` (100.00%).
- **`SHARES`:** Kiểm tra từng `shares > 0`, phân bổ tỷ lệ theo `shares / totalShares`.
- Kiểm tra hậu điều kiện (invariant): `sum(owedAmountVnd) == totalAmountVnd` cho mọi kết quả trước khi trả về.

---

## 12. Rounding Rules

- Làm tròn chính xác đến **đơn vị 1 VND** bằng phép chia nguyên (`long`) kết hợp **phương pháp phần dư lớn nhất (Hamilton / Largest Remainder)** cho `PERCENTAGE` & `SHARES`, và phân bổ phần dư `total % n` theo **thứ tự tăng dần `memberId`** cho `EQUAL` (và tie-break).
- Ví dụ `100.000 VND / 3` → `33.334`, `33.333`, `33.333` (tổng chính xác `100.000 VND`, hoàn toàn xác định giữa mọi lần chạy).

---

## 13. Net Balance Calculation (`T066`)

Công thức chuẩn trên từng thành viên (`DebtSimplificationEngine`):
`Net Balance = Total Paid - Total Owed + Confirmed Settlements Paid - Confirmed Settlements Received`
- Chỉ tính `FinanceExpense` có `status = ACTIVE` và `FinanceSettlement` có `status = CONFIRMED`.
- Không tính khoản chi đã hủy (`CANCELLED`) và không tính settlement đang chờ (`PENDING`) hay bị từ chối (`REJECTED`).
- Luôn kiểm tra bất biến `netBalanceCheckSumVnd == 0`.

---

## 14. Debt Simplification Algorithm (`T066`)

- Phân loại **Creditors** (`net > 0`) và **Debtors** (`net < 0`) vào hai `PriorityQueue` giảm dần theo giá trị tuyệt đối (tie-break theo `memberId` tăng dần).
- Ghép cặp Greedy chuyển khoản `min(creditor, debtor)` đến khi hết công nợ; không sinh giao dịch `0 VND` và không tự chuyển cho chính mình.
- Công bố minh bạch trên API & UI đây là **phương án đơn giản hóa công nợ bằng thuật toán Greedy** (bảo toàn chính xác Net Balance, không tuyên bố luôn tối ưu toàn cục NP-hard trong mọi đồ thị).

---

## 15. Settlement Workflow (`T067`)

- Trạng thái: `PENDING` → `CONFIRMED` / `REJECTED` / `CANCELLED`.
- Phương thức ghi nhận: `CASH`, `BANK_TRANSFER`, `E_WALLET`, `OTHER` (kèm tuyên bố TripMate chỉ ghi nhận, không giữ tiền hay tự động chuyển khoản).
- Hỗ trợ thanh toán một phần, cảnh báo nếu số tiền vượt nợ ròng hiện tại, chống tự trả cho chính mình, và chặn xác nhận thay người nhận khi thành viên đã liên kết `userId`.

---

## 16. Transaction Management

- Mọi thao tác ghi ngân sách, phân bổ danh mục, tạo/sửa/hủy khoản chi + splits, tạo/xác nhận/từ chối/hủy settlement đều bọc trong `@Transactional` của Spring.
- Khi lỗi xảy ra giữa quá trình lưu `FinanceExpense` và `FinanceExpenseSplit`, toàn bộ transaction được rollback nguyên vẹn.

---

## 17. Concurrency Handling

- Sử dụng `@Version` (Optimistic Locking) trên `TripBudget`, `FinanceExpense`, `FinanceSettlement`.
- Đặc biệt tại `confirmSettlement`, sử dụng truy vấn cập nhật nguyên tử có điều kiện (`FinanceSettlementRepository.confirmAtomicallyIfPending`: `WHERE id = :id AND trip_id = :tripId AND status = 'PENDING'`) → khi 2 luồng xác nhận đồng thời cùng một giao dịch, chỉ đúng **1 luồng thành công**, luồng còn lại nhận `409 Conflict (SETTLEMENT_ALREADY_PROCESSED)`.

---

## 18. Finance Dashboard (`T068`)

- **`/budget`:** 5 thẻ tổng quan định dạng chuẩn `1.250.000 ₫`, cảnh báo vượt ngân sách, form cập nhật ngân sách/dự phòng & phân bổ 8 danh mục kèm thanh tiến độ, biểu đồ cột chi tiêu thực tế theo ngày, lịch sử khoản chi có lọc/tìm kiếm/hủy, và nút **Xuất CSV** (chống CSV Injection).
- **`/split`:** Quản lý nhanh thành viên chia tiền, form thêm khoản chi 4 chế độ chia + nút **Xem trước chia tiền (0 Credit)**, bảng Net Balance kèm badge tổng kiểm tra `0 ₫`, danh sách đề xuất đơn giản hóa công nợ (1 click điền thanh toán), form ghi nhận thanh toán và lịch sử xác nhận/từ chối/hủy.

---

## 19. AI Budget Integration (`T069`)

- `GET /api/trips/{tripId}/finance/ai-context` trả về tổng ngân sách, chi tiêu thực tế, ngân sách khả dụng còn lại, danh mục vượt ngân sách và danh sách **hoạt động chưa khóa (`locked == false`)** sắp diễn ra.
- Tuyệt đối không gửi thông tin ngân hàng, mã giao dịch hay công nợ cá nhân sang LLM; AI không bao giờ được sửa/xóa Expense thực tế hay xác nhận Settlement.

---

## 20. Kết quả Unit Test

- `ExpenseSplitEngineTest`: **`5/5` PASS** (`Case 1` 1.000.000/4, `Case 2` 100.000/3 làm tròn xác định, `Case 4` tổng `% != 100%` bị từ chối, `Case 5` `EXACT_AMOUNT` lệch tổng bị từ chối, `SHARES` 2:1:1 và các guard danh sách rỗng/trùng thành viên/thành viên ngoài chuyến đi/số tiền <= 0).
- `SettlementCalculatorTest` (legacy): **`2/2` PASS**.

---

## 21. Kết quả Integration Test

- Lệnh chạy: `mvn.cmd -f TripMate\backend\pom.xml clean test package`
- Kết quả thực tế: **`Tests run: 42, Failures: 0, Errors: 0, Skipped: 0`** (`BUILD SUCCESS`, `50.963 s`).
- `Phase06bFinanceIntegrationTest`: **`2/2` PASS** — kiểm chứng toàn bộ luồng Budget → Allocation → Overbudget → 4-member Debt Simplification → Partial Settlement → Confirm → Edit Expense after Settlement → CSV Export → Concurrency Confirm → Accommodation Double-Counting Guard → AI Financial Context.

---

## 22. Kết quả Security Test

- Cross-user (người ngoài chuyến đi) gọi Finance API → bị chặn `404` (`Case 10`).
- Thao tác sửa đổi của `VIEWER` bị chặn `403` qua `TripAuthorizationService.requireEdit`.
- Chặn chỉnh tiền tệ khác `VND` (`USD` → `400`), chặn `receiptUrl` độc hại (`javascript:alert(1)` → `400`), chặn tự thanh toán cho chính mình (`400`), và chống **CSV Injection** (`=SUM(A1)` được escape thành `"'=SUM(A1)"`).

---

## 23. Kết quả Financial Invariant Test

Đã kiểm chứng tự động trong `ExpenseSplitEngineTest` và `Phase06bFinanceIntegrationTest`:
- `sum(ExpenseSplit.owedAmountVnd) == Expense.amountVnd` (ở cả 4 chế độ chia).
- `sum(NetBalance) == 0` sau tạo khoản chi, sau xác nhận thanh toán 1 phần, và sau khi sửa khoản chi có sẵn settlement.
- Xác nhận đồng thời (2 luồng cùng lúc): `successes == 1`, `conflicts == 1` (`Case 6`).
- Khoản dự phòng và dự toán AI không bao giờ bị cộng vào `actualExpensesVnd`.
- Không cho phép tạo 2 khoản chi `ACTIVE` cho cùng một `relatedAccommodationId`.

---

## 24. Kết quả Browser Test

- **Trạng thái:** **BLOCKED**
- **Nguyên nhân:** Chrome Remote Debugging (`DevToolsActivePort`) chưa được bật trên máy host nên không thể chạy kiểm thử trình duyệt tự động trên các viewport `390px / 768px / 1280px / 1440px`.
- **Kiểm tra tĩnh Frontend đã PASS:** `check:routes` (`216 màn hình · 266 file JSX · 790 liên kết nội bộ tĩnh · 0 lỗi`), `eslint .` (`0 errors`), `next build` (`Compiled successfully`).

---

## 25. Kết quả Production Build

- **Backend (`mvn clean test package`):** **PASS** — Đóng gói `TripMate/backend/target/tripmate-api-0.1.0-SNAPSHOT.jar` (`42/42` test PASS).
- **Frontend (`npm run build`):** **PASS** — Next.js 16.5.1 (Turbopack) biên dịch thành công trong `3.2s`, tạo đầy đủ route `/budget` và `/split` cùng toàn bộ route các Phase trước.

---

## 26. Các lỗi đã sửa trong Phase 06B

1. Đồng bộ đúng tên method Spring Data JPA trên `ActivityRepository`, `StayRepository`, `MemberRepository` trong `TripFinanceService`.
2. Tái cấu trúc `useEffect` trên `/budget` và `/split` để tuân thủ quy tắc React 19 ESLint (`react-hooks/set-state-in-effect`), đạt `0 errors`.
3. Sử dụng namespace `/api/trips/{tripId}/budget/**` và `/api/trips/{tripId}/finance/**` để tránh xung đột mapping với `TripController` legacy.

---

## 27. Các chức năng chưa hoàn thành / thuộc phạm vi P1–P2

- **Nhiều người cùng thanh toán một khoản chi (`ExpensePayer` multi-payer):** Thuộc P1 nâng cao; Phase 06B hỗ trợ đầy đủ 1 người thanh toán/khoản chi (người thanh toán có thể nằm ngoài danh sách hưởng).
- **Upload file ảnh hóa đơn trực tiếp lên Object Storage:** Hiện hỗ trợ trường `receiptUrl` (`https://`/`http://`), chưa tích hợp dịch vụ lưu trữ trả phí.
- **OCR hóa đơn, VietQR tự động, Payment Gateway, Đa tiền tệ / Tỷ giá thời gian thực:** Thuộc phạm vi không triển khai (P2 / sau MVP).

---

## 28. Các Blocker hiện tại

| Blocker | Ảnh hưởng | Hướng xử lý phía người dùng |
|---|---|---|
| **Docker Desktop đang tắt** | Chưa chạy được kiểm thử transaction/concurrency trực tiếp trên container PostgreSQL 17 (hiện đã xác minh trên H2 `MODE=PostgreSQL` với Flyway `V1`–`V8`) | Khởi động Docker Desktop và chạy `docker compose up -d postgres`. |
| **Chrome DevTools chưa bật** | Chưa chạy được Browser Smoke Test tự động | Mở ứng dụng trên trình duyệt tại `http://localhost:3000/budget` và `http://localhost:3000/split`. |
| **Vertex AI trả `403 SERVICE_DISABLED`** | Chưa kiểm thử Live AI cho bước đề xuất tối ưu lịch trình (tính năng tài chính Phase 06B không bị ảnh hưởng vì dùng 100% Java) | Bật `aiplatform.googleapis.com` hoặc cập nhật `TRIPMATE_AI_KEY` trong `TripMate/.env`. |

---

## 29. Điều kiện bắt đầu Phase 06C

Phase 06B đã đạt đầy đủ tiêu chí MVP trên mã nguồn, Migration `V8`, Backend Tests (`42/42`) và Frontend Production Build. Trước khi triển khai **Phase 06C**:

1. Khởi động Docker Desktop để xác minh chạy Flyway `V1` → `V8` và concurrency test trên PostgreSQL 17 thực tế.
2. Kiểm tra nhanh giao diện `/budget` và `/split` trên trình duyệt thực tế (Desktop & Mobile) sau khi đăng nhập.
