# Phase 17.1J.1 – Ocean Glass Visual Consistency Fix

**Ngày hoàn thành:** 2026-12-24  
**Nhánh hiện tại:** `hardening/production-readiness`  
**Phạm vi:** Frontend Next.js (thuần React JSX, `0` TS/TSX). Không thay đổi backend, database, `.env`, API key; không push Git/deploy.

---

## 1. Kết quả kiểm tra màu xanh rêu/vàng kim cũ (Stitch)
- **Trước khi sửa:** `1,141` matches trên `60` file trong `frontend/src/` (bao gồm `#103D35`, `#142D29`, `#145248`, `#16483D`, `#064E3B`, `#065F46`, `#C5A46D`, `#E5C992`, `#087F73`, `#DCEDE5`...).
- **Sau khi sửa:** `REMAINING_OLD_COLORS=0` trên toàn bộ mã nguồn đang sử dụng (`src/app`, `src/components`, `src/context`). Chỉ giữ nguyên các thư mục snapshot lịch sử `src/screens/`.
- **Tổng số thay thế:** `1,923` thay thế trên `61` file (giữ nguyên màu trạng thái nghiệp vụ đỏ/hồng/vàng cảnh báo/xanh lá thành công).

## 2. Design Tokens & Component dùng chung đã chuẩn hóa
- **Design Tokens:** [globals.css](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/app/globals.css)
  - Đầy đủ `--ocean-navy`, `--ocean-deep`, `--ocean-primary`, `--ocean-teal`, `--ocean-turquoise`, `--ocean-mint`, `--ocean-light`, `--ocean-background`, `--ocean-text`, `--ocean-muted`, `--ocean-border`, `--ocean-glass`.
  - Bổ sung bộ class chuẩn: `.ocean-btn-primary`, `.ocean-btn-secondary`, `.ocean-btn-glass`, `.ocean-btn-white`, `.ocean-btn-ai`, `.ocean-tab`, `.ocean-tab-active` (hover nâng tối đa `-2px`, transition `180–200ms`).
- **Component dùng chung mới:** [OceanPageHeader.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/ui/OceanPageHeader.jsx)
  - Gradient `linear-gradient(115deg, #07525F 0%, #007D7A 55%, #07877F 100%)`, bo góc `24px`, viền kính mờ, họa tiết SVG đường đồng mức / đường bay / máy bay nét mảnh (opacity `11%`, `pointer-events-none`).
  - Typography thống nhất Plus Jakarta Sans: eyebrow mint `#A7F3E8`, tiêu đề trắng `24–34px`, mô tả ngắn rõ nét.

## 3. Các trang & module đã đồng bộ
- **Trang chủ đạo `/app/trips`:** [app/trips/page.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/app/trips/page.jsx)
  - Dùng `OceanPageHeader` với 3 nút đúng chuẩn: `Nhập mã mời` (Glass), `Tạo chuyến đi` (White), `Lập lịch trình AI` (Navy + Sparkles mint).
  - Tất cả 6 tab lọc (`Tất cả`, `Sắp tới`, `Đang thực hiện`, `Đã hoàn thành`, `Bản nháp`, `Lưu trữ`) hiển thị đầy đủ không cắt chữ trên `1440px`.
  - Nâng cấp Trip Card: bo góc `24px`, kính mờ `bg-white/85`, tiêu đề `line-clamp-2` (không cắt dòng 1), icon thông tin ngày/người/hoạt động/ngân sách nổi bật xanh ngọc, hover zoom ảnh tối đa `1.04`.
- **7 banner phẳng Workspace khác đã nâng lên gradient Ocean Glass:** `app/budget/page.jsx`, `app/checklist/page.jsx`, `app/split/page.jsx`, `app/notifications/page.jsx`, `app/favorites/page.jsx`, `components/features/CommunityContent.jsx`, `components/features/AccommodationContent.jsx`, cùng 2 banner kết quả trong `components/ai/AiPlannerApp.jsx`.
- **Đồng bộ Admin & Global AI Assistant:** `AdminSidebar.jsx`, `AdminTopbar.jsx`, `AdminUserManagement.jsx`, `AdminCreditManagement.jsx`, `AdminDestinationsManager.jsx`, `AdminCommunityModeration.jsx`, `AdminAuditLog.jsx`, `AdminSystemHealth.jsx`, `AdminNotificationManagement.jsx`, `GlobalAiAssistantContext.jsx`, `GlobalAiAssistant.module.css` (nút nổi `Hỏi TripMate AI` đổi sang Ocean Navy + Sparkles mint).
- **Sửa lỗi tương phản nút hậu kiểm màu vàng cũ:** Đã phát hiện và sửa 6 vị trí `bg-[#007F7B] text-[#0B253B]` còn sót sau khi thay `#C5A46D` trên `app/budget/page.jsx`, `app/dashboard/page.jsx`, `components/home/HomePage.jsx` sang nút trắng chữ navy/badge xanh ngọc chữ trắng.

## 4. Trang còn lưu ý / ngoài phạm vi chỉnh sửa sâu
- Các trang con rất ít banner hoặc đã tối ưu không gian (`map`, trình chỉnh sửa lịch trình chi tiết `/app/trips/[tripId]`) chỉ đồng bộ token màu, không thêm banner lớn để bảo toàn diện tích thao tác.
- Bộ snapshot lịch sử `src/screens/` giữ nguyên không chỉnh sửa.

## 5. Kết quả kiểm thử thực tế
- **Playwright Chromium (`ocean-171j1-after.mjs`):**
  - `J1_AFTER_ALL_PASSED { viewports: 8, pageErrors: 0, serverErrors: 0, oldGreen: 0 }`
  - Viewports: `360x800`, `390x844`, `430x932`, `768x1024`, `1024x768`, `1366x768`, `1440x900`, `1920x1080` (0 tràn ngang).
  - `GOOGLE_LOGIN_VISIBLE=true`
  - `AI_FAB_VISIBLE=true`
  - `OLD_GREEN_COMPUTED_COUNT=0`
- **Frontend `npm test`:** `35/35 PASS`
- **Frontend `npm run check:routes`:** `216 màn hình · 342 file JSX · 845 liên kết nội bộ tĩnh đã kiểm tra · 0 lỗi`
- **Frontend `npm run lint`:** `0 errors`, `229 warnings` (sẵn có ở `src/screens/`)
- **Frontend `npm run build`:** Chạy sạch trước đó (`51/51` static pages); không chạy đè `.next` trong lúc dev server `:3000` đang hoạt động (kiểm thử trực quan & route/lint/test đều PASS).

## 6. Ảnh chụp BEFORE / AFTER
- **BEFORE:** `j1-before-trips-1440.png`, `j1-before-trips-390.png`, `j1-before-explore-1440.png`, `j1-before-budget-1440.png`, `j1-before-checklist-1440.png`, `j1-before-ai-planner-1440.png`, `j1-before-community-1440.png`.
- **AFTER:** `j1-after-trips-1440.png`, `j1-after-trips-390.png`, `j1-after-explore-1440.png`, `j1-after-budget-1440.png`, `j1-after-budget-fixed-1440.png`, `j1-after-checklist-1440.png`, `j1-after-ai-planner-1440.png`, `j1-after-community-1440.png`, `j1-after-dashboard-1440.png`.
