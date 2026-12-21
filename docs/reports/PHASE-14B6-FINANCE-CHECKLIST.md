# BÁO CÁO PHASE 14B.6 – NGÂN SÁCH, CHIA TIỀN VÀ CHECKLIST

**Ngày thực hiện:** 21/12/2026  
**Môi trường kiểm thử:**
- Frontend: Next.js 16.5.1 (React JSX thuần, `0` file `.ts`/`.tsx`) tại `http://localhost:3000`
- Backend: Spring Boot 4.1.2 (Java 23.0.2) tại `http://localhost:8080`
- Database thật (E2E): **PostgreSQL 17** (`tripmate-postgres-1`, healthy)
- Database unit/integration Maven: **H2 PostgreSQL mode** (profile `test`)
- Ràng buộc tuân thủ: Giữ nguyên CSRF, phân quyền, AI Credits, `.env`, API Keys, không bật thanh toán thật, **không commit / không push Git / không deploy / không xóa dữ liệu có sẵn**.

---

## 1. Kết quả kiểm tra trước khi sửa & lỗi gốc đã phát hiện

1. **CSRF (`csrf.js`, `api.js`, `api-client.js`):** Đã dùng chung helper `fetchCsrfHeader()` cho mọi request ghi cùng nguồn `/api/*`, **không vô hiệu hóa CSRF**, **không tự thử lại** request ghi có nguy cơ ghi trùng. Đã xác nhận `200`/`201` trên toàn bộ thao tác ghi thật với PostgreSQL 17.
2. **Đồng bộ `tripId` trên `split/page.jsx` (BUG):** Trang Chia tiền nhóm trước đó chưa đọc/ghi `?tripId=` trên URL, chưa chặn `tripId` không hợp lệ và chưa gọi `registerTripContext(...)` với Trợ lý AI dùng chung.
3. **Nguy cơ ghi trùng trên `split/page.jsx` (BUG):** `idempotencyKey` trước đây được sinh bằng `Date.now()` ngay trong hàm submit thay vì giữ cố định theo bản nháp form; các nút `Từ chối` / `Hủy` thanh toán chưa có khóa `busySettlementId`.
4. **Lệch tên trường DTO trên `split/page.jsx` (BUG phát hiện qua kiểm thử thật PostgreSQL 17):** Backend trả `totalExpensesVnd` (không phải `totalActiveExpensesVnd`) và `linkedUserId` (không phải `userId`), khiến thẻ `Tổng chi thực tế` ban đầu hiển thị `0 ₫` thay vì `100.000 ₫`! Đã sửa và xác minh lại trực tiếp trên ảnh chụp màn hình.
5. **Thiếu lọc & thẻ mobile trên `budget/page.jsx`:** Chưa có lọc theo người trả, chưa có giao diện thẻ giao dịch cho điện thoại, chưa có hộp thoại xác nhận khi hủy khoản chi, chưa đưa `Còn lại / Đã chi / Ngân sách` + nút `+ Thêm khoản chi` lên đầu trang, và liên kết rỗng tới `/app/split` thiếu `?tripId=`.
6. **Checklist & Công việc (`checklist/page.jsx`):** Thiếu ô nhập số lượng (`itemQty`), thiếu bộ lọc công việc (`Chưa xong`, `Quá hạn`, `Đã xong`), hiển thị mã enum thô (`TODO`, `IN_PROGRESS`, `DONE`, `HIGH`, `ESSENTIAL`) thay vì tiếng Việt, chưa có cảnh báo `Quá hạn` và xác nhận khi xóa.

---

## 2. File đã thay đổi

1. **[split/page.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/app/split/page.jsx)**
   - Đồng bộ URL `?tripId=` (bọc `<Suspense>`), chặn `tripId` không hợp lệ, đồng bộ ngữ cảnh Trợ lý AI dùng chung (`registerTripContext`).
   - Giữ `idempotencyKey` cố định theo từng bản nháp form + khóa `submitLockRef` chống gửi trùng; khóa `busySettlementId` cho cả `Xác nhận`, `Từ chối`, `Hủy`.
   - Thêm 3 thẻ tóm tắt đầu trang: **Bạn cần trả**, **Bạn được nhận**, **Tổng kiểm tra số dư ròng** (`Tổng chi thực tế`).
   - Sửa tên trường thực tế `totalExpensesVnd` và `linkedUserId` (kèm fallback `memberName === 'Bạn'` cho chủ chuyến đi).
   - Bổ sung ngày chi (`expenseDate`), ghi chú (`notes`) và giao diện thẻ mobile cho số dư thành viên.
   - Truyền `?tripId=${selectedTripId}` trên liên kết sang `/app/budget`.
2. **[budget/page.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/app/budget/page.jsx)**
   - Đưa **Còn lại**, **Đã chi thực tế**, **Ngân sách đặt** lên đầu kèm nút **`+ Thêm khoản chi`** trỏ thẳng `/app/split?tripId=...`.
   - Phân biệt rõ 3 trạng thái: **Chưa đặt (`0 ₫`)**, **Vượt ngân sách** (nền đỏ, ghi rõ số vượt), và **Trong hạn mức**.
   - Bổ sung **lọc theo người trả** (`payerFilter`), badge `Lưu trú` cho khoản chi liên kết chỗ ở, **thẻ giao dịch mobile (`sm:hidden`)** và xác nhận trước khi hủy khoản chi.
3. **[checklist/page.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/app/checklist/page.jsx)**
   - Bổ sung ô nhập **số lượng** trong form thêm vật dụng.
   - Bổ sung bộ lọc công việc: **Tất cả / Chưa xong / Quá hạn / Đã xong** kèm badge **`Quá hạn`** màu đỏ.
   - Việt hóa toàn bộ trạng thái và mức độ ưu tiên (`Chưa làm`, `Đang làm`, `Hoàn thành`, `Cao`, `Trung bình`, `Thấp`, `Thiết yếu`, `Nên mang`, `Tùy chọn`).
   - Bổ sung xác nhận trước khi xóa vật dụng, công việc và ghi chú.

---

## 3. Kết quả kiểm thử (Tách rõ H2 vs PostgreSQL 17 vs Mock)

### A. Kiểm thử Backend (Maven / H2 PostgreSQL mode)
- `ExpenseSplitEngineTest`: **5/5 PASS**
- `Phase06bFinanceIntegrationTest`: **2/2 PASS**
- `TripBudgetConcurrencyTest`: **3/3 PASS** (mở đồng thời không tạo trùng `TripBudget`)
- `Phase06cUtilitiesAndCommunityTest`: **2/2 PASS**
- **Tổng Maven:** **12/12 PASS (`BUILD SUCCESS`)**

### B. Kiểm thử Frontend tĩnh & Build
- `eslint` (5 file: `budget`, `split`, `checklist`, `csrf.js`, `api-client.js`): **PASS** (`0 errors`, `0 warnings`)
- `npm run check:routes`: **PASS** (`216` màn hình · `321` file JSX · `832` liên kết nội bộ tĩnh · `0` lỗi)
- `npm run build`: **PASS** (`46/46` trang tĩnh)

### C. Nghiệm thu thật trên PostgreSQL 17 + Chrome (`verify-phase14b6.mjs`)
*(Sử dụng tài khoản thử nghiệm cô lập `p14b6-qa-*@tripmate.local`, 2 chuyến thử `QA Huế` ngân sách `50.000 ₫` & `QA Đà Lạt` ngân sách `2.000.000 ₫` — không chạm dữ liệu hiện có)*

| Ca kiểm thử | Trạng thái | Kết quả thực tế |
| --- | --- | --- |
| Đăng ký + Đăng nhập (CSRF thật) | **PASS** | `register: 201`, `login: 200` |
| A trả `100.000 ₫` chia đều A, B, C | **PASS** | `splits: [33334, 33333, 33333]`, tổng đúng `100.000 ₫`, chênh lệch tối đa `1 ₫` |
| Replay chống ghi trùng (`idempotencyKey`) | **PASS** | Gửi 2 lần → vẫn chỉ có đúng `1` khoản chi (`activeExpenseCount: 1`) |
| Số dư ròng trước đối soát | **PASS** | `netBalanceCheckSumVnd: 0`, `totalExpensesVnd: 100000`, `2` đề xuất chuyển tiền |
| Xác nhận đối soát đủ B→A, C→A | **PASS** | `netBalanceCheckSumVnd: 0`, tất cả thành viên về `0 ₫`, `totalExpensesVnd` giữ nguyên `100.000 ₫` (`didNotInflateCost: true`) |
| Chặn tính trùng chi phí khách sạn | **PASS** | Lần 1: `201`, lần 2: **`409 Conflict`** |
| Cô lập Checklist Huế / Đà Lạt + Toggle + F5 | **PASS** | Huế có mục đã hoàn thành (`true`), Đà Lạt không bị lẫn (`true`) |
| Guard `tripId=99999999` trên Budget & Split | **PASS** | Hiển thị thông báo lỗi quyền/tồn tại, không tự thay bằng chuyến đầu tiên |
| Responsive Overflow (5 viewport × 3 trang) | **PASS** | **15/15 PASS** (`360px` → `1440px`), `0` page error |
| Ảnh chụp màn hình thực tế | **PASS** | `phase14b6-budget-overbudget-1440.png` (Huế vượt `50.000 ₫`, còn lại `-50.000 ₫`, `200%`), `phase14b6-checklist-1440.png`, `phase14b6-split-mobile-390.png` (hiển thị đúng `Tổng chi thực tế: 100.000 ₫`) |

### D. Hạng mục chưa chạy trực tiếp trong phiên này (`NOT RUN` / `PARTIAL`)
- **Kiểm thử quyền thành viên `VIEWER` / người đã rời nhóm trên trình duyệt 2 tài khoản cùng lúc:** `NOT RUN` trong script E2E trình duyệt (đã được phủ bởi test backend `Phase06bFinanceIntegrationTest`).
- **Gợi ý hành lý AI thật (Gemini):** `NOT RUN` để không tiêu hao hạn mức Gemini miễn phí & Credit.

---

## 4. Hạng mục còn lại / ghi chú
- Dữ liệu QA cô lập (`p14b6-qa-*@tripmate.local`) nằm tách biệt trong DB cục bộ; không có dữ liệu người dùng hiện có nào bị chỉnh sửa hoặc xóa.
- Đã dừng các tiến trình server nền tạm thời sau khi kiểm thử xong.
- **Không commit, không push Git, không deploy.** Đã dừng sau Phase 14B.6.
