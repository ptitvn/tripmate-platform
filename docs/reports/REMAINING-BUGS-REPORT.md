# TRIPMATE AI – REMAINING BUGS, BLOCKERS & DEFERRED ITEMS (PHASE 11)

- **Ngày cập nhật:** 2026-12-14

## 1. Lỗi P0/P1 còn tồn tại
- **0 lỗi P0/P1** trên các chức năng MVP đã cam kết. Toàn bộ các lỗi người dùng báo cáo (mock `"Nguyễn Minh Anh"` ở Profile/Settings, lỗi không lưu hồ sơ, lỗi ràng buộc Database trên `/notifications`, mất Sidebar khi chuyển sang Tìm chỗ ở/Bản đồ, ảnh trùng/sai địa danh) đều đã được khắc phục và xác minh bằng UAT thực tế.

## 2. Hạng mục BLOCKED (cần cấu hình dịch vụ ngoài)
1. **Quên mật khẩu qua Email (`/forgot-password`):** `BLOCKED` do chưa cấu hình Email Provider (SMTP/Resend/SendGrid) để gửi email thật. Hệ thống hiển thị rõ trạng thái, không giả lập gửi email thành công.
2. **Google Places API (New) trả phí:** `OPTIONAL / BLOCKED` khi chưa có `GOOGLE_PLACES_API_KEY`. Hệ thống đã có phương án miễn phí thay thế bằng PostgreSQL + OpenStreetMap Nominatim + Google Maps Embed cập nhật trực tiếp theo từ khóa.

## 3. Hạng mục DEFERRED (tạm hoãn theo quyết định người dùng)
1. **Thanh toán tiền thật, cổng ngân hàng thương mại & Premium Auto-Renewal:** Đã giữ cổng Sandbox ở môi trường dev/test và tắt mặc định trong `application-prod.yml`.
2. **Xóa tài khoản tự động:** Tạm vô hiệu hóa nút xóa để bảo vệ toàn vẹn công nợ và lịch sử chia tiền nhóm của các thành viên khác.
3. **Triển khai VPS, Custom Domain & HTTPS:** Giữ sẵn `compose.prod.yml`, `deploy/nginx/`, `docs/DEPLOYMENT.md` cho thời điểm triển khai trước kỳ thi.

## 4. Lưu ý vận hành tại Localhost
- Khi chạy Backend trên máy cá nhân, sử dụng `start-backend.bat` (đã mặc định kích hoạt `SPRING_PROFILES_ACTIVE=postgres` kết nối Docker PostgreSQL 17) sau khi tắt tiến trình Backend cũ (nếu có) để tránh chạy nhầm profile H2 cũ.
