# TRIPMATE AI – FINAL REMAINING ISSUES & DEFERRED ITEMS

- **Ngày cập nhật:** 2026-12-21 (Sau đợt Production-Readiness Hardening trên nhánh `hardening/production-readiness`)

## 1. Lỗi P0 / P1 còn tồn tại
- **P0 (Blocker):** `0` lỗi.
- **P1 (Critical):** `0` lỗi.

## 2. Việc cần chủ sở hữu tự thực hiện trước khi phát hành thật (Owner Actions)
1. **Rà soát pháp lý `/privacy` và `/terms`:** Hai trang hiện là bản nháp kỹ thuật phản ánh trung thực luồng dữ liệu, không phải tư vấn pháp lý.
2. **Cấu hình SMTP thật cho Production:** Đặt `MAIL_ENABLED=true`, `MAIL_FROM`, thông tin SMTP để gửi email xác minh tài khoản & đặt lại mật khẩu.
3. **Tự xác minh tên model Gemini:** Kiểm tra tài liệu chính thức Google Gemini Developer API cho `gemini-3.5-flash-lite` trước khi vận hành lâu dài.
4. **Cấu hình Sentry DSN (tùy chọn):** Điền `NEXT_PUBLIC_SENTRY_DSN` và cài Sentry SDK nếu cần theo dõi lỗi tập trung.
5. **Cài đặt Playwright & chạy E2E trên CI/môi trường staging:** File mẫu đã sẵn sàng tại `frontend/e2e/auth-hardening.spec.mjs`.
6. **Bật Gitleaks & Dependabot trên GitHub:** Đã tạo `.github/dependabot.yml` và job `secret-scan` trong `.github/workflows/ci-cd.yml`; xác nhận kết quả khi push nhánh.
7. **Thanh toán tiền thật & VPS/HTTPS:** Vẫn giữ `tripmate.payment.sandbox-enabled=false` và `CD deploy-production` ở chế độ manual gate.

## 3. Hạng mục kỹ thuật mức độ thấp (P3 — Không chặn phát hành)
1. **ESLint `@next/next/no-img-element` warnings:** Chủ yếu nằm trong `frontend/src/screens/` (216 màn hình gốc) và 26 thẻ `<img>` cục bộ ngoài `screens/` (xem `docs/reports/SCREENS-AUDIT.md`).
2. **Không xóa file cũ trong `src/screens/`:** Giữ nguyên toàn bộ để tránh làm gãy liên kết cũ; có thể thu gọn kèm redirect 308 sau kỳ demo/thi.
