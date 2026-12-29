# PHASE 17.1F – GLOBAL DRAWER & MODAL SCROLL FIX

- **Ngày thực hiện:** 2026-12-23
- **Nhánh:** `hardening/production-readiness`
- **Trạng thái:** **PASS**

---

## 1. Nguyên nhân gốc thực tế

1. **Containing block `transform` từ `.tm-tab-panel`:**
   - Trong `frontend/src/app/globals.css`, animation `tmTabEnter` dùng `transform: translateY(...)` với `animation-fill-mode: both` trên lớp `.tm-tab-panel` bọc toàn bộ nội dung tab trong `frontend/src/app/admin/page.jsx`.
   - Theo đặc tả CSS, phần tử cha có `transform` khác `none` (kể cả `translateY(0)` sau khi animation kết thúc) trở thành containing block cho mọi phần tử con `position: fixed`.
   - Do đó, Drawer trong `AdminUserManagement.jsx` (và các Drawer/Modal inline tương tự) bị neo vào `.tm-tab-panel` thay vì viewport (`dialogRect.top = -523px`, `closeBtnRect.top = -499px`, `x = 256px` sau Sidebar khi cuộn xuống cuối danh sách `scrollY = 603`).
2. **Thiếu Portal, tách vùng cuộn & khóa cuộn nền:**
   - Các Drawer trước đây render inline trong DOM component cha, đặt `overflow-y-auto` lên toàn bộ `<aside>` (làm Header và nút đóng cuộn trôi theo nội dung), và không khóa cuộn nền / không reset `scrollTop` khi đổi người dùng.

---

## 2. Thành phần & File đã tạo / sửa

- **Tạo mới thành phần dùng chung (React JSX):**
  - [`frontend/src/hooks/useScrollLock.js`](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/hooks/useScrollLock.js): Khóa cuộn nền theo cơ chế reference-counted (hỗ trợ Drawer + Modal lồng nhau không mở khóa sớm), bù chiều rộng thanh cuộn (`paddingRight`) chống giật layout, lưu và khôi phục chính xác `window.scrollY` khi đóng.
  - [`frontend/src/components/ui/Drawer.jsx`](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/ui/Drawer.jsx): Render qua `createPortal(..., document.body)`, tách 3 vùng cố định Header / Body (`flex-1 min-h-0 overflow-y-auto overscroll-contain`) / Footer, `100dvh`, animation trượt mượt (`prefers-reduced-motion`), focus trap, trả focus về nút kích hoạt khi đóng, ESC & backdrop dismiss, tự reset `scrollTop = 0` của Body khi mở hoặc đổi `resetScrollKey`.
  - [`frontend/src/components/ui/Modal.jsx`](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/ui/Modal.jsx): Portal Modal dùng chung (`z-[1350]`) với `useScrollLock`, focus trap, ESC & backdrop dismiss.
- **Sửa lỗi gốc & đồng bộ các module Admin:**
  - [`frontend/src/app/globals.css`](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/app/globals.css): Chuyển `tmTabEnter` sang chỉ animate `opacity` (loại bỏ `transform`).
  - [`frontend/src/components/admin/AdminUserManagement.jsx`](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/admin/AdminUserManagement.jsx): Chuyển Drawer chi tiết người dùng (bổ sung avatar badge) và Modal khóa/mở khóa sang `<Drawer>` và `<Modal>`.
  - [`frontend/src/components/admin/AdminAuditLog.jsx`](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/admin/AdminAuditLog.jsx): Chuyển Audit Detail Drawer sang `<Drawer>`.
  - [`frontend/src/components/admin/AdminCreditManagement.jsx`](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/admin/AdminCreditManagement.jsx): Chuyển Confirm Adjustment Modal sang `<Modal>`.
  - [`frontend/src/components/admin/AdminCommunityModeration.jsx`](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/admin/AdminCommunityModeration.jsx): Chuyển Moderation Inspection Drawer sang `<Drawer>`.
  - [`frontend/tests/drawer-scroll-lock.test.mjs`](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/tests/drawer-scroll-lock.test.mjs): Regression unit tests cho `tmTabEnter`, `Drawer`, `Modal`, `useScrollLock` và các module Admin.

---

## 3. Kết quả kiểm thử thực tế

| Kiểm tra | Kết quả |
|---|---|
| **Playwright Chrome Headless E2E (TEST 01–14)** | **PASS** — Trước sửa: `asideRect.top = -523`, `closeBtnRect.top = -499`. Sau sửa: `asideRect.top = 0`, `closeBtnRect.top = 16`, `savedScrollY = 603 -> restoredScrollY = 603`, khóa/mở cuộn nền đúng, đổi user reset `scrollTop = 0`, ESC & backdrop đóng đúng, chuyển sang Credit Management mở khóa cuộn bình thường, Sidebar thu/mở & responsive `360/390/768/1024/1440/1920px` đều PASS. |
| **Ảnh minh chứng (Artifacts)** | `phase17-1f-before-drawer-1440.png`, `phase17-1f-after-drawer-1440.png`, `phase17-1f-after-drawer-390.png` |
| **Frontend Unit Tests (`npm test`)** | **27/27 PASS** (`0` fail) |
| **Route Integrity (`npm run check:routes`)** | **216 màn hình · 335 file JSX · 842 liên kết nội bộ · 0 lỗi** |
| **ESLint (`npm run lint`)** | **0 errors** |
| **Production Build (`npm run build`)** | **PASS** (`51/51` pages) |
