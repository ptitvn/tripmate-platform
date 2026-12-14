# BÁO CÁO LỖI & BẢO MẬT CUỐI CÙNG — TRIPMATE AI (Phase 08: T106/T109)

> **Ngày cập nhật:** 2026-12-14

## 1. Các lỗi P0 / P1 đã phát hiện và sửa triệt để trong Phase 07B–08
1. **[P0 - Security] Active Session Revocation khi Admin khóa tài khoản:** Đã thêm `ActiveAccountStatusFilter` thu hồi ngay session `JSESSIONID` và trả `403 ACCOUNT_SUSPENDED` (đã xác minh bằng integration test).
2. **[P1 - AI Integration] Định tuyến khóa Google AI Studio (`AIza...`) và chẩn đoán `403 SERVICE_DISABLED`:** Đã nâng cấp `HttpLlmClient.java` hỗ trợ trực tiếp native Gemini Developer API (`generativelanguage.googleapis.com/v1beta/models/{model}:generateContent`) cho khóa `AIza...` và trả thông báo chẩn đoán rõ ràng khi gặp `403 SERVICE_DISABLED` (không log API Key).
3. **[P1 - Security Headers] Thiếu HTTP Security Headers:** Đã bổ sung `X-Content-Type-Options`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy` trên cả Spring Security, Next.js và Nginx.

## 2. Kết quả kiểm tra lỗ hổng & Secret Scan (`T109`)
- **`npm audit --prefix TripMate/frontend --omit=dev --audit-level=moderate`:** **`found 0 vulnerabilities`** (Exit code `0`).
- **Secret Scan (`src/**`, `.env.example`, toàn bộ `git log --all -S`):** **`0` secret bị lộ**.

## 3. Lỗi còn tồn tại / Blocker môi trường
- **P0 Blocker (External Account):** Live Gemini API trả `403 SERVICE_DISABLED` cho khóa Vertex Express hiện tại (cần bật `aiplatform.googleapis.com` hoặc thay bằng Google AI Studio Key `AIza...` trong `.env`).
- **P1 Blocker (Host Environment):** Docker Desktop đang tắt (chưa chạy kiểm thử trực tiếp container PostgreSQL 17 & Backup/Restore).
- **P3 (Low, giữ nguyên theo quy tắc bảo toàn):** 203 cảnh báo ESLint `@next/next/no-img-element` trên bộ 216 màn hình Stitch gốc (`0 errors`).
