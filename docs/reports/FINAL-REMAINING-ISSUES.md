# TRIPMATE AI – FINAL REMAINING ISSUES & DEFERRED ITEMS

- **Ngày cập nhật:** 2026-12-18

## 1. Lỗi P0 / P1 còn tồn tại
- **P0 (Blocker):** `0` lỗi.
- **P1 (Critical):** `0` lỗi.

## 2. Cảnh báo kỹ thuật mức độ thấp (P3 — Không chặn phát hành)
1. **ESLint `@next/next/no-img-element` warnings (~218 warnings, 0 errors):** Các file màn hình cũ trong `src/screens/` và một số thẻ ảnh cục bộ đang dùng `<img>` chuẩn với `loading="lazy"` và `decoding="async"` cho file WebP đã tối ưu sẵn. Không ảnh hưởng chức năng hoặc Production Build.
2. **Backend live server lúc chạy Maven Test:** Khi chạy toàn bộ `mvn test`, tiến trình Backend local ở cổng `8080` đang tạm dừng. Để sử dụng local full-stack, chỉ cần chạy `.\start-backend.bat` (hoặc Run `TripMateApplication` trong IntelliJ IDEA) và `npm run dev` trong `frontend/`.

## 3. Các hạng mục tạm hoãn có chủ đích (`DEFERRED`)
1. **Commit & Push GitHub + Xác minh Vercel Deployment mới nhất (`UI-1012`, `UI-1013`):** Đang chờ người dùng xem trực tiếp giao diện Stage 01–10 trên `localhost:3000` và cho phép commit/push lên `origin main`.
2. **Thanh toán tiền thật (VNPay / MoMo / Stripe) & Mở bán gói Credits chính thức:** Tạm hoãn theo thống nhất sản phẩm; hiện giữ nguyên chế độ giá thử nghiệm và Sandbox.
3. **Triển khai VPS, Domain, Nginx & HTTPS:** Tạm hoãn cho tới sau kỳ thi.
4. **Tính năng tự xóa tài khoản (Self-service Account Deletion):** Tạm khóa an toàn để bảo vệ tính toàn vẹn dữ liệu công nợ nhóm & chuyến đi cộng tác, đã hiển thị trạng thái trung thực trong Danger Zone.
5. **SMTP Email Provider thật cho Quên mật khẩu & Google Places API trả phí:** Tạm hoãn để tránh phát sinh chi phí vận hành; hệ thống đã có thông báo trạng thái rõ ràng và cơ chế fallback Google Maps Search hợp lệ.
