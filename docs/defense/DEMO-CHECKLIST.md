# Checklist Chuẩn bị Demo Bảo vệ Đồ án

## 1. Hạ tầng & Dịch vụ
- [ ] Docker Desktop đang chạy, container `tripmate-postgres-1` (`PostgreSQL 17`) trạng thái `healthy`.
- [ ] Flyway đã migrate tới phiên bản mới nhất (`v22`), không có lỗi schema.
- [ ] Backend Spring Boot chạy trên `http://localhost:8080`, `/api/health/readiness` trả về `200 OK`.
- [ ] Frontend Next.js chạy trên `http://localhost:3000`, `0` lỗi runtime trên console.

## 2. Dữ liệu & Tài khoản mẫu
- [ ] Tài khoản User đã xác minh email và có sẵn ít nhất `5` AI Credits.
- [ ] Tài khoản Admin đăng nhập được vào `/admin`.
- [ ] Đã có ít nhất 1 chuyến đi mẫu Huế 2 ngày (4.000.000 VND) để dự phòng nếu mạng/Gemini bị chậm hoặc hết quota.
- [ ] Các địa điểm khám phá (`/explore`) hiển thị ảnh thật đầy đủ.

## 3. Kiểm thử trước giờ trình bày
- [ ] `cd backend && mvn -B clean test` PASS.
- [ ] `cd frontend && npm test && npm run check:routes && npm run lint && npm run build` PASS.
- [ ] Trình duyệt đã tắt các extension gây nhiễu, kiểm tra ở độ phân giải `1440x900` và `390x844` (mobile).
