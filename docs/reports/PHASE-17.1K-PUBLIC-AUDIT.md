# Phase 17.1K – Public & Auth Audit (`PHASE-17.1K-PUBLIC-AUDIT.md`)

**Ngày kiểm tra:** 2026-12-24

## 1. Các vấn đề chính trước khi nâng cấp
1. **Homepage Hero vẫn dùng phong cách Sunrise cam/kem:**
   - `frontend/src/components/home/Sunrise.module.css` dùng scrim kem ấm (`#fff4e4ed`), font serif nghiêng (`Georgia`), đổ bóng nâu ấm.
   - Slide đầu tiên trong `HomePage.jsx` là `/images/auth/sunrise.webp` (ảnh minh họa núi hoàng hôn màu cam), chưa đúng định hướng Ocean Glass.
2. **Public Header chưa theo kiểu Floating Ocean Glass:**
   - Mục đang active dùng đường gạch chân thay vì pill xanh mint nhẹ (`#E6F7F7`).
   - Dropdown tài khoản chưa có liên kết trực tiếp `Vào trang Admin` cho tài khoản `ADMIN`.
3. **Authentication còn tối và dùng chung ảnh cam/tối:**
   - `frontend/src/components/auth/Sunrise.module.css` dùng ảnh nền `/images/auth/sunrise.webp` và card kính tối (`#302e3b85` → `#0d252adb`).
   - `forgot-password/page.jsx` và `reset-password/page.jsx` chưa dùng chế độ `immersive`, tạo khác biệt bố cục so với `/login` và `/register`.

## 2. Hình ảnh WebP thật cục bộ được tái sử dụng (0 chi phí API)
| Vị trí | File ảnh cục bộ | Địa danh |
|---|---|---|
| Homepage Slide 1 | `/images/destinations/ha-long/vinh-ha-long.webp` | Vịnh Hạ Long, Quảng Ninh |
| Homepage Slide 2 | `/images/destinations/sa-pa/thung-lung-muong-hoa.webp` | Thung lũng Mường Hoa, Sa Pa |
| Homepage Slide 3 | `/images/destinations/phu-quoc/bai-sao-phu-quoc.webp` | Bãi Sao, Phú Quốc |
| Homepage Slide 4 | `/images/destinations/hoi-an/hoi-an.webp` | Phố cổ Hội An, Quảng Nam |
| Homepage Slide 5 | `/images/destinations/ha-giang/song-nho-que-hem-tu-san.webp` | Hẻm Tu Sản – Sông Nho Quế, Hà Giang |
| Login | `/images/destinations/phu-quoc/bai-sao-phu-quoc.webp` | Bãi Sao, Phú Quốc |
| Register | `/images/destinations/sa-pa/thung-lung-muong-hoa.webp` | Thung lũng Mường Hoa, Sa Pa |
| Forgot Password | `/images/destinations/da-lat/ho-tuyen-lam.webp` | Hồ Tuyền Lâm, Đà Lạt |
| Reset Password | `/images/destinations/sa-pa/dinh-fansipan.webp` | Đỉnh Fansipan, Sa Pa |
| Verify Email | `/images/destinations/da-nang/my-khe.webp` | Biển Mỹ Khê, Đà Nẵng |
