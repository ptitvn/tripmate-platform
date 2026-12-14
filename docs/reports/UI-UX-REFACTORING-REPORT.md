# Báo cáo Chuẩn hóa & Khắc phục Đồng bộ UI/UX Toàn Hệ thống — TripMate AI

**Ngày thực hiện:** 14/12/2026  
**Phạm vi:** Frontend Next.js App Router (`TripMate/frontend`) — 100% JavaScript & JSX, Tailwind CSS v3.4  
**Nguyên tắc bảo toàn:** Giữ nguyên toàn bộ 216 màn hình gốc, không chuyển sang TypeScript/TSX, không thay đổi Backend/Database Schema, không ảnh hưởng công việc Tuần 1, không `git push`.

---

## 1. Tổng quan Số liệu Kiểm tra

| Chỉ số | Kết quả Thực tế |
| :--- | :--- |
| **Tổng số màn hình phát hiện thực tế** | **216** màn hình JSX (`src/screens/**`, khớp 100% `docs/route-map.json`) |
| **Tổng số màn hình đã kiểm tra trực tiếp trên `next dev`** | **216 / 216** màn hình + `/design-index` (HTTP `200`, `0` lỗi) |
| **Số màn hình đã đồng bộ Layout tập trung** | **153** màn hình Desktop (`30` Admin, `48` User Workspace, `34` Trip Workspace, `41` Public) |
| **Số màn hình Standalone bảo toàn nguyên bản** | **63** màn hình (`31` Mobile, `4` Tablet, `9` Auth, `12` System, `7` UI library) |
| **Kiểm tra Route tĩnh (`npm run check:routes`)** | **PASS** — `216 màn hình · 238 file JSX · 761 liên kết nội bộ tĩnh · 0 lỗi` |
| **Kiểm tra ESLint (`npm run lint`)** | **PASS** — `0 errors`, `203 warnings` (`<img>` gốc & Google Fonts link) |
| **Kiểm tra Production Build (`npm run build`)** | **PASS** — `Compiled successfully in 4.2s`, Exit code `0` |
| **Kiểm tra Trình duyệt Chrome DevTools (Viewport/Console trực quan)** | **BLOCKED** — Chrome trên máy chưa bật remote debugging (`DevToolsActivePort` không tồn tại) |

---

## 2. Danh sách Lỗi Phát hiện & Đã Sửa (Phân loại P0 – P3)

| Mức độ | Mã lỗi | Mô tả Lỗi Phát hiện khi Audit | Trạng thái | Cách Khắc phục |
| :---: | :--- | :--- | :---: | :--- |
| **P0** | UI-01 | **20 shell trùng lặp** trong `shared-shells.jsx` (9 `UserSidebar` khác nhau từ 3 đến 11 mục, 6 `AdminSidebar` hardcode active, 4 Header, 1 Footer thiếu liên kết) gây nhảy menu và lệch kích thước khi chuyển trang | **ĐÃ SỬA** | Hợp nhất 100% vào bộ component chính thức trong `src/components/navigation/` & `src/components/layouts/`; rút gọn `shared-shells.jsx` từ 1.415 dòng xuống còn adapter 65 dòng |
| **P0** | UI-02 | **8 màn hình Admin** (`adm-03, 04, 07, 08, 09, 10, 11, 12`) thiếu hoàn toàn `AdminSidebar`; **6 màn hình Admin** khác tự nhúng `<aside>` cục bộ | **ĐÃ SỬA** | Áp dụng `AdminLayout` (`AdminSidebar` + `AdminTopbar`) thống nhất cho toàn bộ **30/30** màn hình Admin |
| **P0** | UI-03 | **11 màn hình User/Trip Workspace** tự nhúng `<aside>` cứng và **143 màn hình** tự viết `<header>` topbar/breadcrumb khác nhau | **ĐÃ SỬA** | Áp dụng `WorkspaceLayout` (48 trang) và `TripLayout` (34 trang) với duy nhất 1 `UserSidebar`, 1 `WorkspaceTopbar` và 1 `TripNavigation` |
| **P1** | UI-04 | Trạng thái active menu bị hardcode `aria-current="page"` từng file, sai active trên nested route (`/trips/new`, `/screens/adm-03`, `/screens/fin-04`, `/screens/ai-p*`) | **ĐÃ SỬA** | Xây dựng `src/config/navigation.js` dùng `usePathname()` ánh xạ chính xác duy nhất **1 menu active** cho mỗi trang (đã xác minh `30/30` Admin, `82/82` Workspace/Trip, `34/34` Trip tabs) |
| **P1** | UI-05 | `[[...slug]]/page.jsx` render đồng thời cả 3 cây DOM Desktop + Mobile + Tablet trên cùng route gây trùng `id`, tăng gấp 3 kích thước DOM và nhảy giao diện khác hẳn khi co màn hình | **ĐÃ SỬA** | Render 1 route với Layout responsive duy nhất (Sidebar thu gọn + `MobileNavigation` Drawer có overlay & đóng bằng `Escape`); giữ nguyên toàn bộ 31 màn hình `mob-*` và 4 màn hình `tab-*` qua `/screens/*` và `/design-index` |
| **P1** | UI-06 | `PublicHeader` và `PublicFooter` không đồng nhất giữa Trang chủ (`01.jsx`), Khám phá, Bản đồ, Cộng đồng, Bảng giá và nhóm trang `pub-*` | **ĐÃ SỬA** | Áp dụng duy nhất `PublicLayout` (`PublicHeader` + `PublicFooter`) cho toàn bộ **41** trang Public (ẩn footer trên 10 màn hình bản đồ split-screen) |
| **P1** | UI-07 | Topbar thiếu Breadcrumb động, thiếu Global Search, thiếu Dropdown tài khoản đóng khi click outside / `Escape` | **ĐÃ SỬA** | Xây dựng `WorkspaceTopbar` (cao `64px`) và `AdminTopbar` (cao `64px`) với `Breadcrumb` động theo route, tìm kiếm `/search?q=...`, dropdown đóng khi click ngoài/Escape |
| **P2** | UI-08 | Thiếu `TripHeader` & `TripNavigation` thống nhất giữa 34 màn hình chi tiết chuyến đi (Tổng quan, Lịch trình, Bản đồ, Địa điểm, Chỗ ở, Thành viên, Ngân sách, Chia tiền, Checklist, Ghi chú, Cài đặt) | **ĐÃ SỬA** | Xây dựng `TripLayout` + `TripHeader` + `TripNavigation` (11 tab liên kết thực tế, highlight đúng tab đang xem) |
| **P2** | UI-09 | `ScreenShell.jsx` chặn luôn `onSubmit` của form tìm kiếm trên `WorkspaceTopbar` nếu đặt trong cùng wrapper | **ĐÃ SỬA** | Giới hạn `ScreenShell.submit` chỉ xử lý form bên trong `[data-screen]`, để form tìm kiếm Topbar điều hướng thật sang `/search?q=...`; bổ sung đóng modal bằng phím `Escape` |
| **P3** | UI-10 | 203 cảnh báo ESLint `@next/next/no-img-element` trong 216 màn hình tĩnh xuất từ Stitch & 2 cảnh báo font link ở `layout.jsx` | **GHI NHẬN** | Giữ nguyên ảnh và font gốc theo quy tắc bảo toàn 216 màn hình (không lỗi build, `0` errors) |

---

## 3. Các Thành phần Kiến trúc Đã Chuẩn hóa

### 3.1. 5 Layout Chính thức (`src/components/layouts/`)
1. **`PublicLayout.jsx`**: `PublicHeader` (`64px`) + nội dung + `PublicFooter` (tùy chọn `hideFooter` cho bản đồ).
2. **`AuthLayout.jsx`**: Header tối giản nhận diện TripMate AI cho nhóm trang xác thực.
3. **`WorkspaceLayout.jsx`**: `UserSidebar` (`256px` / thu gọn `72px`) + `WorkspaceTopbar` (`64px`) + nội dung.
4. **`TripLayout.jsx`**: `UserSidebar` + `WorkspaceTopbar` + `TripHeader` + `TripNavigation` (11 tab) + nội dung.
5. **`AdminLayout.jsx`**: `AdminSidebar` tối màu (`256px` / thu gọn `72px`) + `AdminTopbar` (`64px`) + nội dung.

### 3.2. Bộ Navigation Chính thức (`src/components/navigation/` & `src/config/navigation.js`)
- **`UserSidebar.jsx`**: 6 nhóm menu đúng chuẩn (*TỔNG QUAN, KHÁM PHÁ, LẬP KẾ HOẠCH, QUẢN LÝ CHUYẾN ĐI, CỘNG ĐỒNG, TÀI KHOẢN*), thu gọn `256px ↔ 72px`, cuộn độc lập `overflow-y-auto`, trạng thái active nền xanh mint (`bg-secondary`) + chữ & icon `#087F73` (`text-primary font-semibold`), footer tài khoản chế độ Preview an toàn.
- **`WorkspaceTopbar.jsx` & `AdminTopbar.jsx`**: Chiều cao cố định `64px`, nút mở `MobileNavigation`, `Breadcrumb` động, Global Search, thông báo, menu tài khoản.
- **`AdminSidebar.jsx`**: 14 nhóm quản trị ánh xạ đầy đủ 30 màn hình `adm-01` → `adm-30`, có nhãn `Admin UI Preview`.
- **`PublicHeader.jsx` & `PublicFooter.jsx`**: Đồng bộ toàn bộ 41 màn hình công khai, kiểm chứng 100% link tồn tại.
- **`MobileNavigation.jsx`**: Drawer responsive cho 3 ngữ cảnh (`public`, `workspace`, `admin`), có overlay, đóng sau khi chọn menu và đóng bằng phím `Escape`.

---

## 4. Danh sách File Đã Tạo, Chỉnh sửa & Loại bỏ

- **File mới tạo:**
  - `src/config/navigation.js`, `src/config/screen-layouts.js`
  - `src/components/navigation/Breadcrumb.jsx`, `MobileNavigation.jsx`, `PublicHeader.jsx`, `PublicFooter.jsx`, `UserSidebar.jsx`, `WorkspaceTopbar.jsx`, `AdminSidebar.jsx`, `AdminTopbar.jsx`, `TripNavigation.jsx`
  - `src/components/layouts/PublicLayout.jsx`, `AuthLayout.jsx`, `WorkspaceLayout.jsx`, `AdminLayout.jsx`, `TripLayout.jsx`
  - `docs/reports/UI-UX-REFACTORING-REPORT.md`
- **File đã chỉnh sửa:**
  - `src/app/[[...slug]]/page.jsx` (áp dụng Layout Registry, bỏ render trùng 3 cây DOM Desktop/Mobile/Tablet)
  - `src/components/shared-shells.jsx` (rút gọn 20 shell trùng lặp thành adapter trỏ về 4 component chính thức)
  - `src/components/layout/index.jsx` (re-export từ `layouts/` & `navigation/`, loại bỏ code layout trùng lặp)
  - `src/components/ScreenShell.jsx` (phân biệt submit Topbar vs `[data-screen]`, hỗ trợ `Escape` đóng modal, tương thích `/api/health`)
  - **153 file màn hình** trong `src/screens/{adm,ai,check,col,com,core,exp,fin,map,pay,pub,stay,trip,user}/` (gỡ bỏ sidebar/header/footer trùng lặp bên trong để dùng Layout tập trung)
- **File đã loại bỏ:** Không xóa bất kỳ màn hình nào trong 216 màn hình gốc; giữ nguyên `src/screens/mob/*`, `src/screens/tab/*`, `src/screens/auth/*`, `src/screens/sys/*`, `src/screens/ui/*`.

---

## 5. Kết quả Kiểm thử Thực tế

| Hạng mục Kiểm thử | Lệnh / Phương thức | Trạng thái | Chi tiết Kết quả |
| :--- | :--- | :---: | :--- |
| Routing toàn vẹn | `npm run check:routes` | **PASS** | `216` màn hình, `238` file JSX, `761` liên kết tĩnh, `0` lỗi |
| ESLint toàn dự án | `npm run lint` (`eslint .`) | **PASS** | `0` errors (`203` warnings không chặn build) |
| Production Build | `npm run build` (`next build`) | **PASS** | Biên dịch thành công trong `4.2s`, Exit code `0` |
| Dev Server SSR & Layout Consistency | Kiểm thử HTTP trực tiếp toàn bộ `216` route + `/design-index` | **PASS** | `216/216` HTTP `200`, `30/30` Admin OK, `48/48` Workspace OK, `34/34` Trip OK, `41/41` Public OK, `63/63` Standalone OK, `0` lỗi |
| Browser Visual & Console (390/768/1280/1440/1920px) | Chrome DevTools Automation | **BLOCKED** | Không kết nối được Chrome (`DevToolsActivePort` chưa được bật trên máy người dùng) |

---

## 6. Vấn đề Còn Tồn tại & Ghi nhận cho Tuần Tiếp theo
1. **Kiểm tra trực quan trên trình duyệt (BLOCKED):** Cần mở Chrome (`http://localhost:3000` và `/design-index`) hoặc bật `chrome://inspect/#remote-debugging` để xác nhận trực quan 5 mốc viewport (`390px`, `768px`, `1280px`, `1440px`, `1920px`) và Console sạch trước khi chốt 100%.
2. **Dữ liệu thật (Chuyển sang Tuần 2–14):** Thông tin tài khoản ở `UserSidebar`/`WorkspaceTopbar`, ngữ cảnh `tripId` động trên `TripHeader`, dữ liệu bảng Admin và các hành động lưu/thanh toán hiện hiển thị rõ trạng thái *Preview* và sẽ nối Backend ở các tuần tương ứng.
