# Phase 17.1H – Báo cáo Kiểm thử Tự động & E2E (`PHASE-17.1H-NOTIFICATION-E2E.md`)

**Ngày kiểm thử:** 2026-12-23  
**Môi trường:**
- Backend: Spring Boot 4 (`:8080`, profile `postgres`, PostgreSQL 17 `tripmate-postgres-1`, Flyway `V24`) và profile `test` (H2 PostgreSQL-compatible cho JUnit).
- Frontend: Next.js 16.5.1 (`:3000`, React JSX).
- Trình duyệt: Playwright Chromium Headless (`phase171h-e2e.mjs`).

---

## 1. Kiểm thử Tự động Backend & Frontend (Sau lần chỉnh sửa cuối)

| Hạng mục | Lệnh chạy | Kết quả |
|---|---|---|
| Backend Full Suite | `mvn -B clean test` | **Tests run: 124, Failures: 0, Errors: 0, Skipped: 0** (`BUILD SUCCESS`) |
| Phase 17.1H Integration Test | `Phase171hNotificationSystemTest` (trong `mvn -B clean test`) | **1/1 PASS** (lời mời chuyến đi, IDOR guard, preferences, hoàn Credit, Admin campaign) |
| Frontend Unit Tests | `npm test` (`node --test tests/*.test.mjs`) | **30/30 PASS** (gồm `notifications.test.mjs` và `admin-separation.test.mjs`) |
| Frontend Route Integrity | `npm run check:routes` | **216 màn hình · 339 file JSX · 844 liên kết nội bộ tĩnh · 0 lỗi** |
| Frontend ESLint | `npm run lint` | **0 errors** |
| Frontend Production Build | `npm run build` | **PASS** (`51/51` pages) |

## 2. Kiểm thử Trình duyệt Thực tế (`phase171h-e2e.mjs`)

- **Kết quả:** `PHASE_171H_E2E_ALL_PASSED { campTitle: 'Thông báo E2E 784851' }`
- **Luồng đã xác minh trên trình duyệt thật & PostgreSQL 17:**
  1. Đăng nhập Admin (`admin@tripmate.vn`) -> mở `/admin?tab=notifications` -> soạn và gửi thông báo tới ID user mới đăng ký -> xác nhận hiển thị trong lịch sử chiến dịch.
  2. Đăng nhập User mới (`User A 171H`) -> xác nhận `/api/dashboard/summary` tải thành công (0 lỗi HTTP 500) -> kiểm tra `NotificationBell` hiển thị badge `1` và Popover chứa `Thông báo E2E 784851`.
  3. Mở `/notifications` -> xác minh danh sách theo nhóm `HÔM NAY`, đánh dấu đã đọc -> đồng bộ đa tab (`BroadcastChannel`) cập nhật số chưa đọc về `0`.
  4. Mở `/settings?tab=notifications` -> kiểm tra 8 nhóm tùy chọn, giờ yên lặng, thời gian nhắc trước và ghi chú SMTP.
  5. Kiểm tra responsive trên các viewport `360px`, `390px`, `768px`, `1280px`, `1440px`, `1920px`: **0 pageError**, **0 horizontal overflow**.

## 3. Ảnh chụp Màn hình Nghiệm thu
- `phase17-1h-admin-campaigns-1440.png` (Admin Control Center – Quản lý thông báo hệ thống)
- `phase17-1h-bell-popover-1440.png` (Dashboard & Notification Bell Popover)
- `phase17-1h-center-1440.png` (Trung tâm thông báo `/notifications` – Desktop 1440px)
- `phase17-1h-settings-1440.png` (Cài đặt thông báo `/settings?tab=notifications` – Desktop 1440px)
- `phase17-1h-mobile-390.png` (Trung tâm thông báo – Mobile 390px)
