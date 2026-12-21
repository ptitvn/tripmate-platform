# Smoke test (chạy sau khi tải dependency)

- [ ] `npm ci`, `npm test`, `npm run check:routes`, `npm run lint`, `npm run build` (dự án dùng pure JSX, không có `typecheck`).
- [ ] `mvn -B clean test`, `mvn spring-boot:run`.
- [ ] `GET /api/health`, `/api/health/liveness`, `/api/health/readiness` → 200, status `UP`.
- [ ] Trang `/privacy` & `/terms` hiển thị đầy đủ disclaimer bản nháp kỹ thuật; `/verify-email` hiển thị form gửi lại xác minh.
- [ ] Đăng ký với mật khẩu `< 10` ký tự bị chặn phía client & server; mật khẩu phổ biến bị server từ chối.
- [ ] Đăng nhập sai 5 lần liên tiếp bị khóa tạm 15 phút; trả về thông báo lỗi chung không dò được email.
- [ ] Analytics (GA4 & Vercel) mặc định tắt cho tới khi người dùng chủ động bật trong Cài đặt → Thông báo & Riêng tư.
- [ ] `GET /api/users/me/export` xuất JSON không chứa `passwordHash`/token; `POST /api/users/me/delete` ẩn danh hóa tài khoản solo và trả `409` nếu còn làm chủ chuyến đi chung.
- [ ] Mở http://localhost:3000 → landing page; Explore truy cập không login.
- [ ] Tìm “da lat”, lọc danh mục, mở địa điểm → thông tin mẫu, ảnh minh họa, link map.
- [ ] Truy cập /dashboard khi chưa login → chuyển /login; GET /api/trips trực tiếp → 401.
- [ ] Đăng ký A, email sai hoặc trùng bị từ chối, mật khẩu xác nhận sai không gửi.
- [ ] Login A → dashboard trống, tạo chuyến; ngày kết thúc trước ngày đi bị từ chối.
- [ ] Sửa chuyến rồi load lại; xóa chuyến có xác nhận. Kiểm tra dữ liệu sau restart backend.
- [ ] Lưu/bỏ địa điểm yêu thích và kiểm tra dashboard.
- [ ] Logout → landing page; mở URL dashboard cũ → login.
- [ ] Đăng ký B; không thấy chuyến của A; GET/PUT/DELETE chuyến của A bằng session B trả 404 (PUT/DELETE cần CSRF hợp lệ).
- [ ] POST không có CSRF token bị 403; mật khẩu không đúng 401.
- [ ] Responsive 375px/768px/1440px, keyboard focus, menu mobile và trường form.
- [ ] Placeholder hiển thị trạng thái chưa triển khai, không thanh toán/AI thật.

Các mục trên là kế hoạch kiểm thử, chưa phải kết quả kiểm thử đã chạy.

### Google Maps (tuần 6–7)
- Chưa có key: map hiện trạng thái cấu hình, nhập điểm đến và lưu chuyến đi vẫn được.
- Có key giới hạn HTTP referrer: chọn gợi ý hoặc nhập tên → Xem bản đồ → Hiển thị bản đồ; kiểm tra vị trí đúng và iframe hiển thị.
- Nhập điểm xuất phát, chọn phương tiện, Xem đường đi; kiểm tra tuyến đường trong iframe.
- Trang /map: chọn điểm đến → dùng điểm đến → tiếp tục tạo chuyến đi; kiểm tra form tự điền và lưu qua API.
- Trang Explore chi tiết: xem map, tạo chuyến đi; khách chưa login chuyển tới đăng nhập và quay lại form.
- Màn hình nhỏ: map không tràn; kiểm tra thông báo lỗi key trực tiếp trong iframe, không đánh dấu hoàn thành nếu chưa chạy thật.

## Stay Finder (chưa chạy E2E)
- [ ] /stays công khai: ngày sai, số khách/phòng sai bị từ chối; Booking.com mở đúng tiêu chí, Agoda/Traveloka mở đúng trang; kiểm tra lại tham số trên trang thật.
- [ ] Đăng nhập, tạo chuyến, tab Chỗ ở: lưu/sửa/xóa ghi chú; reload vẫn còn dữ liệu; tổng dự kiến và tổng đã đặt tự khai đúng.
- [ ] Tài khoản B gọi API stays của tài khoản A trả 404; chưa login trả 401; write thiếu CSRF bị chặn.
- [ ] Xóa chuyến có chỗ ở không lỗi FK; xóa ghi chú không hủy phòng bên ngoài.
