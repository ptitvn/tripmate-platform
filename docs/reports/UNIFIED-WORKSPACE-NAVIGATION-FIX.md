# TRIPMATE AI – CRITICAL FIX REPORT: UNIFIED WORKSPACE LAYOUT & NAVIGATION ARCHITECTURE

- **Ngày hoàn tất:** 2026-12-14
- **Nhánh Git:** `main` (`https://github.com/ptitvn/tripmate-platform.git`)
- **Trạng thái nghiệm thu:** **PASS (17/17 Navigation E2E · AI Draft Persistence PASS · 12/12 Responsive · 0 JS Errors · 0 HTTP 5xx)**

---

## 1. Nguyên nhân gốc rễ (Root Cause)

1. `USER_SIDEBAR_GROUPS` trong `frontend/src/config/navigation.js` điều hướng trực tiếp các mục *Khám phá địa điểm*, *Bản đồ du lịch*, *Tìm chỗ ở*, *Cộng đồng du lịch* sang các route công khai (`/explore`, `/map`, `/stays`, `/community`) vốn sử dụng `PublicLayout` — khiến `UserSidebar` và `WorkspaceTopbar` biến mất ngay khi bấm.
2. Mục *Gói dịch vụ* trong Sidebar trỏ về `/screens/pay-03` (route thiết kế nội bộ, trả `404` trên production).
3. Thiếu Persistent Nested Layout của Next.js App Router cho không gian làm việc, khiến mỗi trang tự bọc `<WorkspaceLayout>` riêng và làm mất trạng thái thu gọn Sidebar khi chuyển trang.
4. `AiPlannerApp.jsx` lưu nháp `form` vào `sessionStorage` dùng chung (không phân tách theo tài khoản) và không lưu `step` hiện tại của `AiQuestionnaire`, đồng thời còn chứa liên kết dev-only `Xem mẫu Stitch #ai-p01`.

## 2. Phân tách không gian Route (Cũ → Mới)

- **Public Space (`PublicLayout`):** `/`, `/explore`, `/map`, `/stays`, `/community`, `/pricing`, `/about`, `/contact`, `/help`, `/terms`, `/privacy`, `/login`, `/register`.
- **Workspace Space (Persistent Nested `src/app/app/layout.jsx`):**
  - `/app/dashboard`
  - `/app/explore`, `/app/map`, `/app/stays`
  - `/app/trips`, `/app/trips/[tripId]`, `/app/ai-planner`, `/app/favorites`
  - `/app/budget`, `/app/split`, `/app/checklist`
  - `/app/community`
  - `/app/pricing`, `/app/billing`, `/app/billing/credits`, `/app/billing/history`
  - `/app/notifications`, `/app/profile`, `/app/settings`
- **Tương thích ngược:** Toàn bộ URL/bookmark cũ (`/dashboard`, `/ai-planner`, `/trips`, `/budget`, `/split`, `/checklist`, `/favorites`, `/notifications`, `/ai-credits`, `/preferences`) vẫn hoạt động bình thường, không làm gãy deep link.

## 3. Các Layout & Shared Content Components

- **Persistent Workspace Layout (`src/app/app/layout.jsx` + `WorkspaceLayout.jsx`):** Sử dụng `InsideWorkspaceContext` để giữ duy nhất 1 `UserSidebar` + `WorkspaceTopbar` liên tục xuyên suốt mọi route `/app/*` mà không unmount hay lồng trùng Sidebar.
- **5 Shared Content Components dùng chung (0 trùng lặp nghiệp vụ):**
  - `src/components/features/ExploreContent.jsx`
  - `src/components/features/MapContent.jsx`
  - `src/components/features/AccommodationContent.jsx`
  - `src/components/features/CommunityContent.jsx`
  - `src/components/features/PricingContent.jsx`
  Mỗi component nhận prop `inWorkspace` để giữ các CTA nội bộ ở đúng không gian hiện tại.

## 4. Cấu hình Navigation, Sidebar, Topbar & Loại bỏ Dev UI

- **`navigation.js`:** Cập nhật đầy đủ 7 nhóm (`TỔNG QUAN`, `KHÁM PHÁ`, `LẬP KẾ HOẠCH`, `QUẢN LÝ CHUYẾN ĐI`, `CỘNG ĐỒNG`, `THANH TOÁN`, `TÀI KHOẢN`) trỏ 100% về `/app/*`.
- **`UserSidebar.jsx`:** Lưu trạng thái thu gọn/mở rộng vào `localStorage` (`tripmate_sidebar_collapsed`), logo dẫn về `/app/dashboard`, có nút chủ động *Xem trang chủ công khai* trong menu tài khoản.
- **`WorkspaceTopbar.jsx`:** Global Search dẫn về `/app/explore?q=...` (không đá ra Public), bổ sung nút *Trang chủ* và *Về Dashboard*.
- **`PublicHeader.jsx`:** Khi đã đăng nhập có nút *Vào không gian làm việc* (`/app/dashboard`).
- **`AiPlannerApp.jsx` & `ScreenShell.jsx`:** Đã gỡ `Xem mẫu Stitch #ai-p01` khỏi Workspace người dùng và ẩn Debug Badge / Danh mục 216 màn hình trong môi trường production.

## 5. Lưu bản nháp khảo sát AI theo tài khoản (AI Draft Persistence)

- Khóa lưu trữ theo tài khoản: `tripmate_ai_draft_u_<userId>` trong `localStorage` (tách biệt hoàn toàn giữa các tài khoản, không lưu API key hay token nhạy cảm).
- Lưu đồng thời toàn bộ `form` (điểm đến, ngày đi/về, ngân sách, số người, sở thích…) và `step` hiện tại (`1`–`9`).
- Không gọi AI và không trừ AI Credit khi điều hướng sang `/app/stays` hoặc `/app/map` rồi quay lại `/app/ai-planner`.

## 6. Kết quả Kiểm thử thực tế (Chrome E2E, Responsive & Build)

- **Route Checker (`npm run check:routes`):** `216 màn hình · 300 file JSX · 813 liên kết · 0 lỗi`.
- **ESLint (`npm run lint`):** `0 errors`.
- **Production Build (`npm run build`):** **PASS** (38 static pages + 5 dynamic routes).
- **Browser E2E 17 bước (`frontend/scripts/workspace-nav-e2e.mjs`):**
  - `WORKSPACE_NAV_STEPS`: **17/17 PASS** (Sidebar & Topbar giữ nguyên 100%, `activeHref` chính xác, không xuất hiện `PublicFooter`).
  - `AI_DRAFT_PERSISTENCE`: **PASS** (`hasDraftKey: true`, `savedStep: 3`, `savedDestination: "Phú Quốc"`, `uiShowsStep3: true`).
  - `RESPONSIVE_CHECKS`: **12/12 PASS** (0px tràn ngang tại `360px`, `390px`, `768px`, `1280px`, `1440px`, `1920px`).
  - `JS_ERRORS: 0 | HTTP_5XX: 0`.
- **Ảnh chụp màn hình thực tế sau khi sửa (`docs/reports/screenshots/`):**
  - `nav-app-stays.png` (Tìm chỗ ở bên trong WorkspaceLayout, Sidebar & Topbar giữ nguyên)
  - `nav-app-map.png` (Bản đồ du lịch bên trong WorkspaceLayout)
  - `nav-app-pricing.png` (Gói dịch vụ bên trong WorkspaceLayout)
  - `nav-app-ai-draft.png` (AI Travel Planner giữ nguyên Bước 3/9 & điểm đến *Phú Quốc* sau khi chuyển trang quay lại)
