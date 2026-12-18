# TRIPMATE AI – PREMIUM VISUAL REDESIGN STAGE 07: FINANCE, CREDITS AND TRAVEL UTILITIES

- **Ngày hoàn thành:** 2026-12-18
- **Phạm vi:** Finance Dashboard, Expense Management, Group Expense Splitting, Settlement Workflow, AI Credit Wallet, 3-Tab Billing Consolidation & Smart Checklist (`UI-701` → `UI-710`).
- **Trạng thái Git:** Chưa commit / chưa push — đang lưu local cùng Stage 01–06 và bản sửa Google OAuth chờ người dùng duyệt.

---

## 1. Các hạng mục đã thiết kế lại & hoàn thiện

### 1.1. Finance Dashboard & Expense Management (`UI-701`, `UI-702`, `UI-709`)
- **[budget/page.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/app/budget/page.jsx):**
  - Nâng cấp Header theo phong cách Stripe/Linear Minimal SaaS (Forest Green `#103D35`) tích hợp bộ chọn chuyến đi, nút **Chia tiền & Công nợ** (`/app/split`) và **Xuất CSV**.
  - 5 thẻ KPI dùng định dạng VND và `.tm-num` (tabular numerals), phân biệt rõ **Dự toán AI / Lịch trình** với **Chi tiêu thực tế**, **Ngân sách còn lại** và **Chi phí / thành viên**.
  - Bổ sung biểu đồ **SVG Donut Chart (`ActualSpendDonut`)** tính trực tiếp 100% từ dữ liệu chi tiêu thực tế của Backend (không hardcode số liệu), kết hợp biểu đồ chi tiêu theo ngày và bảng lịch sử khoản chi có tìm kiếm, lọc theo danh mục và hủy khoản chi.

### 1.2. Group Expense Splitting & Settlement (`UI-703`, `UI-704`)
- **[split/page.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/app/split/page.jsx):**
  - Header Forest Green đồng bộ Workspace (`/app/budget`, `/app/trips`).
  - Bảng **Net Balance** từng thành viên có **Avatar viết tắt**, định dạng `.tm-num` và màu trạng thái rõ ràng (`+` xanh lục được nhận, `-` đỏ cần trả), giữ nguyên thuật toán chia tiền chính xác 4 phương thức (*Chia đều*, *Số tiền*, *Phần trăm*, *Số phần*) tính bằng Java phía Backend (không dùng AI để tính tiền).
  - Giao diện **Thanh toán công nợ (Settlement):** Nhãn trạng thái tiếng Việt (`Đã xác nhận`, `Chờ xác nhận`, `Đã từ chối`, `Đã hủy`), chống bấm xác nhận trùng (`disabled={submitting}`), và ghi chú minh bạch TripMate chỉ ghi nhận xác nhận giữa thành viên, không thực hiện chuyển tiền ngân hàng trực tiếp.

### 1.3. AI Credit Wallet & Unified 3-Tab Billing (`UI-705`, `UI-706`, `UI-707`)
- **[ai-credits/page.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/app/ai-credits/page.jsx):**
  - Thẻ **Credit Wallet** nổi bật (gradient Forest Green `#103D35` → `#087F73`, Champagne Accent `#E5C992`) hiển thị số dư khả dụng, gói hiện tại, Credits đã dùng, đã nạp thêm và hạn mức AI trong ngày — tuyệt đối không hiển thị thuật ngữ kỹ thuật (HMAC, Idempotency, Model Cost, Token Usage) cho người dùng thông thường.
  - Hợp nhất hoàn chỉnh `/app/billing/credits` và `/app/billing/history` (redirect sang `/app/billing/credits?tab=history`, không trùng mục trong Sidebar) thành 3 Tab rõ ràng: **Tổng quan**, **Gói Credits** (15 Credits – 19.000đ, 40 Credits – 39.000đ, 100 Credits – 79.000đ, ghi rõ giá thử nghiệm chưa mở bán thật) và **Lịch sử giao dịch**.

### 1.4. Smart Checklist Experience (`UI-708`)
- **[checklist/page.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/app/checklist/page.jsx):**
  - Nâng cấp Header Forest Green, sửa toàn bộ link điều hướng ở trong Workspace (`/app/trips`, `/app/notifications`).
  - Progress Bar mượt mà với số lượng hoàn thành thực tế, bổ sung **bộ lọc trạng thái** (*Tất cả*, *Chưa chuẩn bị*, *Đã hoàn thành*), nhãn mức độ ưu tiên tiếng Việt (*Thiết yếu*, *Nên mang*, *Tùy chọn*), giữ nguyên **AI Smart Checklist** và chính sách Credit hiện tại.

---

## 2. Kết quả kiểm tra kỹ thuật

| Kiểm tra | Kết quả | Chi tiết |
| :--- | :---: | :--- |
| `npm run check:routes` | **PASS** | 216 màn hình · 316 file JSX · 828 liên kết nội bộ tĩnh · 0 lỗi |
| `npm run lint` | **PASS** | 0 errors (218 warnings `@next/next/no-img-element` / custom font hiện hữu) |
| `npm run build` | **PASS** | Next.js 16.5.1 Turbopack build thành công (2.3s), 46/46 static pages |
| Backend Finance & Credits Tests | **PASS** | `ExpenseSplitEngineTest` (5/5), `Phase06bFinanceIntegrationTest` (2/2), `Phase05PersonalizationAndCreditsTest` (2/2) — **9/9 PASS** (xác minh 4 kiểu chia, tổng Net Balance = 0, Settlement, Credit Wallet) |
