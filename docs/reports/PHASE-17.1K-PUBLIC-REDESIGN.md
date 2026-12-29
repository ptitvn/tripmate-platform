# Phase 17.1K – Public Website Redesign (`PHASE-17.1K-PUBLIC-REDESIGN.md`)

**Ngày hoàn thành:** 2026-12-24

## File đã chỉnh sửa
- [frontend/src/components/home/Sunrise.module.css](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/home/Sunrise.module.css)
- [frontend/src/components/home/HomePage.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/home/HomePage.jsx)
- [frontend/src/components/navigation/PublicHeader.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/navigation/PublicHeader.jsx)
- [frontend/src/components/layouts/PublicLayout.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/layouts/PublicLayout.jsx)

## Cải tiến chính
- **Floating Ocean Glass Navbar:** Bo `40px`, `max-width: 1320px`, `rgba(255,255,255,0.84)`, `backdrop-filter: blur(22px)`, thu gọn nhẹ khi cuộn (`navScrolled`), active pill nền `#E6F7F7` chữ `#006D69`. Dropdown tài khoản có `Vào Workspace` và `Vào trang Admin` (khi `role === 'ADMIN'`).
- **Hero Section Vịnh Hạ Long:** `min-height: clamp(560px, 78dvh, 720px)`, bo `32px`, scrim trắng–xanh sương bên trái giữ nguyên cảnh vịnh xanh ngọc nổi bật bên phải.
- **Typography Plus Jakarta Sans:** Eyebrow `TRỢ LÝ DU LỊCH THÔNG MINH`, tiêu đề 2 dòng `Khám phá Việt Nam.` (`#0B253B`) / `Theo cách của riêng bạn.` (`#007F7B`), loại bỏ hoàn toàn font serif nghiêng cũ.
- **CTA & Slideshow:** Nút chính gradient xanh ngọc (`Lập lịch trình cùng AI`), nút phụ kính mờ (`Khám phá điểm đến ↗`). Slideshow 5 địa danh Việt Nam thật kèm Play/Pause, Next/Prev và Glass Location Badge.
- **Nền toàn trang:** Thay `#F8F7F3` bằng `#F5FAFB` (Ocean Mist) đồng bộ hoàn toàn với Workspace và Admin.
