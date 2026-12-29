# Phase 17.1K – Authentication Redesign (`PHASE-17.1K-AUTH-REDESIGN.md`)

**Ngày hoàn thành:** 2026-12-24

## File đã chỉnh sửa
- [frontend/src/components/auth/Sunrise.module.css](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/auth/Sunrise.module.css)
- [frontend/src/components/auth/AuthSplitShell.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/auth/AuthSplitShell.jsx)
- [frontend/src/app/forgot-password/page.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/app/forgot-password/page.jsx)
- [frontend/src/app/reset-password/page.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/app/reset-password/page.jsx)

## Cải tiến chính
- **Light Ocean Glass Card:** Nền kính sáng `rgba(255, 255, 255, 0.88)`, `backdrop-filter: blur(24px) saturate(140%)`, bo `30px`, viền trắng mảnh, đổ bóng Ocean Navy mềm, độ tương phản chữ cao (`#0B253B`, `#102F43`, `#526D7E`).
- **Mỗi trang Auth một phong cảnh Việt Nam riêng:** Phú Quốc (Login), Sa Pa Mường Hoa (Register), Hồ Tuyền Lâm Đà Lạt (Forgot Password), Đỉnh Fansipan (Reset Password), Biển Mỹ Khê (Verify Email), kèm badge tên địa điểm góc dưới trái.
- **Top row thống nhất:** Logo TripMate AI (badge gradient Navy→Teal) và nút pill `← Trang chủ`.
- **Inputs & CTA:** Input trắng sáng bo `16px`, focus ring `#14B8A6`, nút submit gradient xanh ngọc `50px`, nút Google trắng sắc nét. Giữ nguyên 100% Google OAuth, CSRF, Session, Rate Limit và chính sách mật khẩu.
- **Mobile:** `font-size: 16px` cho input trên `<=520px`, tránh auto-zoom iOS; hỗ trợ `100dvh` và fallback khi trình duyệt không hỗ trợ `backdrop-filter`.
