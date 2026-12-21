# BÁO CÁO PHASE 14B.2 – PREMIUM LANDING PAGE & AUTHENTICATION REDESIGN

**Ngày thực hiện:** 20/12/2026  
**Phạm vi:** Landing Page (`/`), Public Header/Footer, Login (`/login`), Register (`/register`), Forgot Password (`/forgot-password`), Reset Password (`/reset-password`).  
**Ràng buộc tuân thủ:** React JSX thuần (`0` file `.ts`/`.tsx`), giữ nguyên Design System Phase 14B.1, giữ nguyên Google OAuth/CSRF/Spring Security/AI Credits/Admin UI/`.env`, **không push Git / không deploy**.

---

## 1. Kết quả kiểm tra (Audit) trước khi chỉnh sửa

- **Landing Page (`frontend/src/components/home/HomePage.jsx`):** Đã có sẵn Hero toàn màn hình với ảnh thật Hẻm Tu Sản – Hà Giang (Wikimedia Commons), thanh tìm kiếm nổi lưu `tripmate_home_prefill` qua luồng `/login?next=...`, bento điểm đến, AI preview và CTA nhất quán. **Thiếu sót nhỏ:** Người dùng chưa có nút điều khiển truy cập (`Prev` / `Next` / `Pause–Resume`) để dừng hoặc chuyển tay slideshow.
- **Auth Pages (`/login`, `/register`, `/forgot-password`):** Bố cục split-screen với ảnh thật Việt Nam (Hẻm Tu Sản – Hà Giang, Tam Cốc – Tràng An), nút hiện/ẩn mật khẩu, Google OAuth button trạng thái rõ ràng khi backend chưa kết nối, không còn liên kết debug hay placeholder. **Thiếu sót nhỏ:** Thông báo ở `/forgot-password` còn chứa thuật ngữ kỹ thuật `(SMTP)`.

---

## 2. Các thay đổi đã thực hiện

1. **[HomePage.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/home/HomePage.jsx):**
   - Bổ sung state `heroPaused` và cụm nút điều khiển slideshow **Trước / Sau / Tạm dừng–Tiếp tục** cạnh dải slide dots.
   - Gắn đầy đủ thuộc tính trợ năng `aria-label` và `aria-pressed` cho người dùng bàn phím & trình đọc màn hình.
2. **[forgot-password/page.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/app/forgot-password/page.jsx):**
   - Loại bỏ thuật ngữ kỹ thuật `(SMTP)` khỏi thông báo trạng thái khi hệ thống gửi email chưa cấu hình.

---

## 3. Kết quả kiểm thử & xác minh thực tế

| Hạng mục | Kết quả | Chi tiết |
| --- | --- | --- |
| ESLint (4 file Landing & Auth) | **PASS** | `0 errors`, 6 warnings `<img>` sẵn có |
| Route & Link Integrity (`npm run check:routes`) | **PASS** | `216` màn hình · `320` file JSX · `833` liên kết nội bộ tĩnh · `0` lỗi |
| Production Build (`npm run build`) | **PASS** | `46/46` trang tĩnh PASS (Next.js 16.5.1 Turbopack) |
| Responsive Overflow (8 viewport × 4 trang) | **32/32 PASS** | `360×800`, `390×844`, `430×932`, `768×1024`, `1024×768`, `1280×800`, `1440×900`, `1920×1080` đều `scrollWidth <= innerWidth` |
| Hero Slideshow Pause/Resume | **PASS** | `aria-pressed`: `false -> true` |
| Hero Slideshow Prev/Next Buttons | **FOUND** | Tìm thấy cả 2 nút điều hướng; visual control hiển thị đúng trên desktop & mobile |
| Floating Search Bar → Prefill | **PASS** | Nhập `Đà Lạt` → điều hướng `/login?next=%2Fapp%2Fai-planner%3Fdestination%3D...` và lưu `tripmate_home_prefill` chính xác |
| Forgot Password Copy Check | **PASS** | Không còn chuỗi `(SMTP)` trên giao diện |
| Runtime Console / Page Errors | **PASS** | `0` page errors, `0` console errors (đã lọc các request proxy backend `:8080` khi chạy frontend độc lập) |
| Ảnh chụp màn hình (7 ảnh) | **7/7 PASS** | Đã kiểm tra trực quan desktop & mobile |

### Danh sách ảnh chụp màn hình

- `phase14b2-landing-1440.png` (`/` – 1440×900)
- `phase14b2-landing-390.png` (`/` – 390×844)
- `phase14b2-login-1440.png` (`/login` – 1440×900)
- `phase14b2-login-390.png` (`/login` – 390×844)
- `phase14b2-register-1440.png` (`/register` – 1440×900)
- `phase14b2-register-390.png` (`/register` – 390×844)
- `phase14b2-forgot-1440.png` (`/forgot-password` – 1440×900)

---

## 4. Hạng mục còn tồn tại (trung thực & ngoài phạm vi Phase 14B.2)

- **Google OAuth trên Vercel (`https://tripmate-platform-nine.vercel.app/login`):** Hiển thị trạng thái chưa khả dụng do các biến môi trường `GOOGLE_OAUTH_ENABLED`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, `FRONTEND_URL` chưa được cấu hình trên Render Backend (không thuộc phạm vi sửa code Frontend).
- **Gửi email đặt lại mật khẩu:** Cần cấu hình máy chủ email (SMTP) trên môi trường triển khai để gửi link reset thật.
- **Tối ưu thẻ `<img>`:** Còn 6 cảnh báo ESLint về `<img>` (có thể cân nhắc chuyển dần sang `next/image` ở giai đoạn tối ưu hiệu năng nếu cần).
