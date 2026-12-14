# TRIPMATE AI – WEB ANALYTICS, USER BEHAVIOR TRACKING & ADMIN ANALYTICS REPORT

- **Ngày hoàn tất:** 2026-12-14
- **Nhánh Git:** `main` (`https://github.com/ptitvn/tripmate-platform.git`)
- **Trạng thái tổng thể:** **PASS (Vercel Analytics + GA4 Ready + Internal Product Analytics + Active User Heartbeat + Admin Analytics Dashboard)**

---

## 1. Các thành phần đã triển khai thực tế (`ANA-01` → `ANA-10`)

1. **Vercel Web Analytics (`@vercel/analytics` — `ANA-02`):**
   - Đã cài đặt `@vercel/analytics` và tích hợp `<Analytics />` thông qua `AnalyticsProvider.jsx` trong `frontend/src/app/layout.jsx`.
   - Tương thích hoàn toàn với gói Hobby miễn phí của Vercel (`tripmate-platform`), không gây ảnh hưởng đến localhost hoặc Docker.

2. **Google Analytics 4 (`ANA-03`):**
   - Tích hợp chính thức với `next/script` (`afterInteractive`), điều khiển bằng 2 biến môi trường trong `frontend/.env.example`:
     - `NEXT_PUBLIC_GA_MEASUREMENT_ID=`
     - `NEXT_PUBLIC_GA_ENABLED=false`
   - Chặn tuyệt đối dữ liệu từ `localhost`, `127.0.0.1` và `navigator.webdriver` (automated tests); tắt `send_page_view` mặc định để tránh ghi nhận trùng SPA Page View; không gửi PII.

3. **Product Analytics & Real-Time Active User Tracking (`ANA-04`, `ANA-05`, `ANA-08`):**
   - Flyway `V14__analytics_and_active_users.sql`: thêm `app_users.last_active_at` và bảng `analytics_events` (có index, không lưu IP/email/token/request body, tự động dọn dẹp dữ liệu > 180 ngày bằng `@Scheduled`).
   - Cho phép 21 sự kiện nghiệp vụ allowlist (`page_view`, `sign_up`, `login`, `explore_search`, `destination_view`, `destination_favorite`, `map_search`, `ai_questionnaire_started`, `ai_questionnaire_completed`, `ai_options_generated`, `ai_option_selected`, `ai_itinerary_generated`, `ai_itinerary_customized`, `ai_trip_saved`, `trip_created`, `trip_shared`, `accommodation_saved`, `expense_created`, `settlement_confirmed`, `checklist_completed`, `community_post_created`) kèm chống trùng lặp trong cửa sổ 3 giây.
   - Heartbeat có kiểm soát (`POST /api/analytics/heartbeat`, chu kỳ 120 giây, tự tạm dừng khi tab bị ẩn, Backend throttle ghi DB tối thiểu 60 giây/lần).
   - Phân tách rõ tài khoản đăng nhập hoạt động (5 phút / DAU / WAU / MAU) và phiên khách ẩn danh (`sessionKey`).

4. **Admin Analytics Dashboard (`/admin/analytics` — `ANA-06`, `ANA-07`):**
   - Tích hợp mục **Phân tích & Thống kê** vào `ADMIN_SIDEBAR_ITEMS`, bảo vệ bằng `ProtectedRoute(requiredRole="ADMIN")` và Spring Security `.hasRole("ADMIN")` cho toàn bộ 6 endpoint `/api/admin/analytics/*`.
   - Hiển thị 100% số liệu thật từ PostgreSQL: KPI Online 5 phút, DAU/WAU/MAU, Tài khoản mới, Chuyến đi, AI Success/Failed, Credits & Tokens, biểu đồ theo ngày (lọc 1 / 7 / 30 / 90 ngày), Top chức năng, Top địa điểm và **Conversion Funnel 6 bước** (đếm theo `distinct userId`).
   - Cung cấp liên kết trực tiếp tới Vercel Web Analytics và Google Analytics 4 cho dữ liệu thiết bị/quốc gia/nguồn truy cập (không giả lập).

5. **Privacy Policy (`ANA-09`):**
   - Đã cập nhật mục 3 trong `frontend/src/screens/pub/pub-privacy.jsx` công bố minh bạch việc sử dụng Analytics và cam kết không gửi PII.

## 2. Những phần cần người dùng cấu hình (nếu muốn bật thêm GA4)

- **Vercel Web Analytics:** Vào **Vercel Dashboard → Project `tripmate-platform` → tab Analytics → Enable** (miễn phí gói Hobby).
- **Google Analytics 4 (tùy chọn):** Tạo Property GA4 để lấy mã `G-XXXXXXXXXX`, sau đó thêm 2 biến môi trường trên Vercel:
  - `NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX`
  - `NEXT_PUBLIC_GA_ENABLED=true`
