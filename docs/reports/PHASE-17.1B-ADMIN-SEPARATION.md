# PHASE 17.1B — ADMIN NAVIGATION & MODULE SEPARATION REPORT

- **Ngày thực hiện:** 2026-12-22
- **Nhánh hiện tại:** `hardening/production-readiness` (giữ nguyên toàn bộ thay đổi chưa commit trước đó, không tự push/deploy)
- **Công nghệ:** Next.js 16.5.1 (App Router, pure React JSX — `0` file `.ts/.tsx`) + Spring Boot 4.1.2 (Java 21) + PostgreSQL 17.12

---

## 1. Nguyên nhân gốc đã xác định

1. **Ánh xạ gộp tab trong `frontend/src/app/admin/page.jsx` (cũ):**
   ```js
   if (urlTab === 'credits') return 'users';
   if (urlTab === 'audit') return 'system';
   ```
   Khiến `/admin?tab=credits` render chung giao diện với `/admin?tab=users`, và `/admin?tab=audit` render chung giao diện với `/admin?tab=system`. `SECTION_META` cũ cũng thiếu metadata riêng cho `credits` và `audit`.
2. **Gọi thừa toàn bộ 11 API Admin mỗi khi mở trang / đổi kỳ (`refreshAdminData` cũ):**
   Mỗi lần mở bất kỳ tab nào trên `/admin`, `Promise.allSettled` gọi đồng loạt cả 11 API (`summary`, `userGrowth`, `aiTrend`, `users`, `destinations`, `categories`, `reports`, `aiConfig`, `aiUsage`, `health`, `audit`).
3. **Lỗi `valueKey` trên biểu đồ Dashboard Overview:**
   `MiniBarChart` truyền `valueKey="newUsers"` và `valueKey="totalRequests"` trong khi DTO `DailyMetricPoint` từ Backend trả về trường `count`, làm cột biểu đồ không hiển thị đúng chiều cao dữ liệu thật.
4. **Menu Admin trên Mobile/Tablet bị thiếu 7/10 mục (`MobileNavigation.jsx` & `navigation.js`):**
   `AdminSidebar.jsx` trên Desktop có đủ 10 mục chia 6 nhóm, nhưng `MobileNavigation.jsx` (`variant="admin"`) lại đọc `ADMIN_SIDEBAR_ITEMS` chỉ có 3 mục (`Dashboard`, `Analytics`, `Quản lý hình ảnh`), khiến quản trị viên trên Mobile/Tablet không thể mở 7 phân hệ còn lại từ ngăn kéo menu.

---

## 2. Bảng rà soát toàn bộ 10 mục Admin Sidebar (Mục 07)

| # | Menu Sidebar | URL | Component hiển thị | API gọi khi mở trang/tab | Chức năng nghiệp vụ | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Dashboard | `/admin` (`/admin?tab=dashboard`) | `AdminConsolePage` (`tab === 'dashboard'`) | `GET /api/admin/dashboard/summary`, `/user-growth`, `/ai-usage` | KPI tổng hợp toàn hệ thống & 2 biểu đồ tăng trưởng thực (`valueKey="count"`) | ĐÃ SỬA & TỐI ƯU API |
| 2 | Analytics | `/admin/analytics` | `frontend/src/app/admin/analytics/page.jsx` | `GET /api/admin/analytics/overview`, `/active-users`, `/user-growth`, `/conversion-funnel` | Phân tích lưu lượng sản phẩm, DAU/WAU/MAU & phễu chuyển đổi | ĐỘC LẬP, HOẠT ĐỘNG TỐT |
| 3 | Danh sách người dùng | `/admin?tab=users` | `AdminUserManagement.jsx` | `GET /api/admin/users` (`PATCH /api/admin/users/{id}/status` khi khóa/mở) | Thống kê user, tìm kiếm, lọc trạng thái/vai trò/phương thức đăng nhập, xem Drawer chi tiết, khóa/mở khóa, chuyển sang `/admin?tab=credits&userId={id}` | ĐÃ TÁCH ĐỘC LẬP |
| 4 | Địa điểm & Danh mục | `/admin?tab=destinations` | `AdminConsolePage` (`tab === 'destinations'`) | `GET /api/admin/destinations`, `GET /api/admin/categories` | Thêm địa điểm mới (`UNVERIFIED`), tìm kiếm & phân trang danh sách địa điểm | ĐÃ TỐI ƯU API THEO TAB |
| 5 | Quản lý hình ảnh | `/admin/images` | `frontend/src/app/admin/images/page.jsx` | `GET /api/admin/destinations/images/overview` (+ upload/replace/Wikimedia) | Quản lý 35+ ảnh địa điểm, tải ảnh thật, Wikimedia & lịch sử khôi phục (Phase 17.1) | ĐỘC LẬP, KHÔNG ẢNH HƯỞNG |
| 6 | Kiểm duyệt & Báo cáo | `/admin?tab=moderation` | `AdminConsolePage` (`tab === 'moderation'`) | `GET /api/admin/community/reports` | Duyệt báo cáo bài viết cộng đồng (ẩn danh người báo cáo, ghi Audit Log) | ĐÃ TỐI ƯU API THEO TAB |
| 7 | AI Monitoring & Usage | `/admin?tab=ai` | `AdminConsolePage` (`tab === 'ai'`) | `GET /api/admin/ai/configuration`, `GET /api/admin/ai/usage/summary` | Cấu hình model Gemini, thống kê token/độ trễ, công tắc tạm dừng khẩn cấp AI | ĐÃ TỐI ƯU API THEO TAB |
| 8 | Credit Management | `/admin?tab=credits` (hỗ trợ `&userId={id}`) | `AdminCreditManagement.jsx` | `GET /api/admin/ai/credits/overview`, `GET /api/admin/users`, `GET /api/admin/ai/credits/transactions` (+ `GET /api/admin/users/{id}` khi deep-link, `POST /api/admin/ai/credits/adjustments`) | 4 KPI tổng Credit cấp/dùng/hoàn/số dư, bảng số dư người dùng, sổ cái giao dịch phân trang, form cộng/trừ Credit có preview trước-sau & chống số dư âm | ĐÃ TÁCH ĐỘC LẬP |
| 9 | System Health | `/admin?tab=system` | `AdminSystemHealth.jsx` | Chỉ `GET /api/admin/system/health` | Giám sát Backend, PostgreSQL ping, Gemini state (không gọi tốn phí), JVM Heap, CPU, ổ đĩa, uptime, cảnh báo sự cố, polling 30s tự dừng khi ẩn tab | ĐÃ TÁCH ĐỘC LẬP |
| 10 | Audit Log | `/admin?tab=audit` | `AdminAuditLog.jsx` | Chỉ `GET /api/admin/audit-logs/page` | Tìm kiếm & lọc theo Admin, hành động, tài nguyên, kết quả, khoảng ngày; phân trang server; Việt hóa mã hành động; giờ `Asia/Ho_Chi_Minh`; Drawer xem chi tiết chỉ đọc | ĐÃ TÁCH ĐỘC LẬP |

---

## 3. Danh sách file thay đổi & tạo mới

### Frontend (React JSX)
- **Tạo mới:**
  - `frontend/src/lib/admin-navigation.js` — nguồn cấu hình duy nhất cho 10 menu Admin, `resolveAdminTabFromUrl` (1-1 không gộp tab), `getRequiredAdminApisForTab`, định dạng giờ `Asia/Ho_Chi_Minh` (`dd/MM/yyyy HH:mm:ss`) và từ điển Việt hóa mã Audit Log.
  - `frontend/src/components/admin/AdminSystemHealth.jsx` — giao diện giám sát hệ thống chuyên biệt (không chứa bảng Audit Log).
  - `frontend/src/components/admin/AdminAuditLog.jsx` — giao diện tra cứu nhật ký quản trị bất biến kèm Drawer chi tiết (không chứa chỉ số JVM/CPU/RAM).
  - `frontend/src/components/admin/AdminUserManagement.jsx` — giao diện quản lý người dùng kèm Drawer hồ sơ & liên kết `/admin?tab=credits&userId={id}` (đã gỡ form điều chỉnh Credit).
  - `frontend/src/components/admin/AdminCreditManagement.jsx` — giao diện quản lý ví & sổ cái AI Credit độc lập, hỗ trợ tự động chọn người dùng từ deep-link `userId`.
  - `frontend/tests/admin-separation.test.mjs` — 6 bài unit/regression test tự động kiểm tra tách tab, active menu, phân tách API, định dạng giờ VN và ranh giới mã nguồn giữa 4 module.
- **Cập nhật:**
  - `frontend/src/app/admin/page.jsx` — gỡ bỏ ánh xạ trùng, chỉ tải API theo đúng tab đang mở, nhúng 4 component độc lập và sửa `valueKey="count"` cho `MiniBarChart`.
  - `frontend/src/services/admin.service.js` — bổ sung `getUser`, `getUserCreditTransactions`, `getCreditOverview`, `listCreditTransactions`, `listAuditLogsPage`.
  - `frontend/src/components/navigation/AdminSidebar.jsx` — đồng bộ dùng `ADMIN_GROUPS` & `isAdminNavItemActive` từ `admin-navigation.js`.
  - `frontend/src/components/navigation/MobileNavigation.jsx` — đồng bộ ngăn kéo menu Admin trên Mobile/Tablet hiển thị đủ 10 mục theo 6 nhóm và đánh dấu active chính xác theo `?tab=`.
  - `frontend/src/config/navigation.js` — đồng bộ nhãn `ADMIN_SIDEBAR_ITEMS` cho Breadcrumb.

### Backend (Spring Boot / Java 21 — Không sửa Flyway migration cũ)
- **Cập nhật:**
  - `backend/src/main/java/vn/tripmate/admin/dto/Phase07aAdminDtos.java` — bổ sung `AdminUserStatsDto`, trường `emailVerified`/`authProvider`/`tripCount` cho `AdminUserSummaryDto`, `AdminCreditOverviewDto`, `AdminCreditTransactionRowDto`, `AdminCreditTransactionPageDto`, mở rộng `AdminSystemHealthDto` (`dbLatencyMs`, `jvmTotalMemoryMb`, `cpuLoadPercent`, `availableProcessors`, `diskUsableMb`, `diskTotalMb`, `javaVersion`, `checkedAt`), và `AdminAuditLogPageDto` / `AdminAuditLogItemDto` / `AdminActorOptionDto`.
  - `backend/src/main/java/vn/tripmate/admin/service/AdminManagementService.java` — triển khai lọc & phân trang Audit Log phía server kèm tự động che khóa nhạy cảm (`[REDACTED]`), tổng hợp ví & sổ cái Credit thực tế, đo độ trễ DB/CPU/Disk thật, lọc người dùng theo phương thức đăng nhập.
  - `backend/src/main/java/vn/tripmate/admin/AdminManagementController.java` — mở thêm `GET /api/admin/audit-logs/page`, `GET /api/admin/ai/credits/overview`, `GET /api/admin/ai/credits/transactions` và tham số `authProvider` trên `GET /api/admin/users` (tất cả bảo vệ bởi `hasRole("ADMIN")`).
- **Tạo mới:**
  - `backend/src/test/java/vn/tripmate/admin/Phase171bAdminSeparationTest.java` — kiểm thử tích hợp HTTP thật xác minh RBAC (`403` với `USER`, `200` với `ADMIN`), lọc/phân trang Audit Log, che khóa bí mật trong `metadataJson`, lọc `authProvider`, và đối khớp số liệu Credit Overview / Transactions.

---

## 4. Kết quả kiểm thử tự động & Build

| Lệnh kiểm chứng | Kết quả thực tế | Trạng thái |
| --- | --- | --- |
| `cd backend && mvn -B clean test` | `Tests run: 104, Failures: 0, Errors: 0, Skipped: 0 — BUILD SUCCESS (02:41 min)` | **PASS** |
| `cd frontend && npm test` | `tests 10, pass 10, fail 0 (108.3ms)` (bao gồm 6 bài test `admin-separation.test.mjs`) | **PASS** |
| `cd frontend && npm run check:routes` | `216 màn hình · 331 file JSX · 841 liên kết nội bộ tĩnh đã kiểm tra · 0 lỗi` | **PASS** |
| `cd frontend && npm run lint` | `0 errors, 229 warnings` (chỉ còn cảnh báo `<img>`/font cũ, 0 lỗi mới) | **PASS** |
| `cd frontend && npm run build` | `Compiled successfully in 6.1s · Generating static pages (51/51)` | **PASS** |
| Kiểm tra không có TypeScript/TSX | `0` file `.ts`/`.tsx` trong `frontend/src` | **PASS** |

---

## 5. Đối chiếu 14 hạng mục nghiệm thu (Mục 08) & Ảnh chụp màn hình

> **Ghi chú trung thực về kết nối trình duyệt Chrome DevTools:**  
> Cả PostgreSQL 17 (`127.0.0.1:5432`), Backend Spring Boot (`http://localhost:8080`) và Frontend Next.js (`http://localhost:3000`) đều đang chạy live. Tuy nhiên, khi kết nối công cụ chụp ảnh trình duyệt qua Chrome DevTools MCP, phiên Chrome trên máy hiện chưa bật cờ `chrome://inspect/#remote-debugging` (`Could not find DevToolsActivePort`). Tuân thủ nghiêm ngặt nguyên tắc **"Không báo PASS khi chưa kiểm thử"**, các mục đã được chứng minh bằng unit/integration/HTTP test & kiểm tra mã nguồn được ghi rõ bên dưới, còn phần chụp ảnh trực quan trên Chrome thực tế được đánh dấu **`PENDING CHROME REMOTE DEBUGGING`** để không giả lập kết quả.

| # | Hạng mục kiểm thử | Bằng chứng đã xác minh | Trạng thái |
| --- | --- | --- | --- |
| 1 | System Health không chứa bảng Audit Log | `admin-separation.test.mjs` kiểm tra `AdminSystemHealth.jsx` không gọi `listAuditLogs` và không chứa bảng nhật ký | **PASS (Automated)** / Chờ chụp ảnh Chrome |
| 2 | Audit Log không chứa System Health | `admin-separation.test.mjs` kiểm tra `AdminAuditLog.jsx` không gọi `getSystemHealth` và không chứa JVM/CPU/RAM | **PASS (Automated)** / Chờ chụp ảnh Chrome |
| 3 | Users không chứa form điều chỉnh Credit | `AdminUserManagement.jsx` không gọi `adjustCredits`, chỉ có liên kết `Quản lý Credit` | **PASS (Automated)** / Chờ chụp ảnh Chrome |
| 4 | Credit Management có giao diện riêng | `AdminCreditManagement.jsx` có 4 KPI, bảng số dư, sổ cái phân trang và form cộng/trừ riêng | **PASS (Automated)** / Chờ chụp ảnh Chrome |
| 5 | Chuyển tab đúng nội dung | `resolveAdminTabFromUrl` ánh xạ 1-1 cả 8 tab (`dashboard`, `users`, `destinations`, `moderation`, `ai`, `credits`, `system`, `audit`) | **PASS (Automated)** |
| 6 | F5 giữ nguyên tab | Trạng thái tab đọc trực tiếp từ URL `useSearchParams().get('tab')` | **PASS (Code + Route Test)** / Chờ xác nhận trình duyệt |
| 7 | Browser Back và Forward hoạt động đúng | Điều hướng bằng `<Link href="/admin?tab=...">` chuẩn Next.js App Router | **PENDING LIVE BROWSER CHECK** |
| 8 | Deep link `userId` hoạt động đúng | `/admin?tab=credits&userId={id}` tự gọi `adminService.getUser(userId)` và lọc sổ cái theo `userId` | **PASS (Code + API Test)** / Chờ xác nhận trình duyệt |
| 9 | Loading, empty và error riêng từng tab | Cả 4 component đều có skeleton loading, empty state và khối `role="alert"` + nút `Thử lại` độc lập | **PASS (Code Verified)** |
| 10 | Responsive desktop, tablet, mobile | Bảng dữ liệu chuyển sang thẻ trên Mobile (`md:hidden`), `MobileNavigation` đã đồng bộ đủ 10 mục Admin | **PENDING LIVE BROWSER SCREENSHOT** |
| 11 | Quyền ADMIN truy cập hợp lệ | `Phase171bAdminSeparationTest` xác nhận HTTP `200 OK` cho `ROLE_ADMIN` trên cả 5 API tách mới | **PASS (HTTP Integration Test)** |
| 12 | Người dùng thường (`USER`) bị chặn | `Phase171bAdminSeparationTest` & `Phase07aAdminSecurityAndIntegrationTest` xác nhận HTTP `403 Forbidden` | **PASS (HTTP Integration Test)** |
| 13 | API không gọi thừa khi đổi tab | `loadActiveTabData` chỉ gọi đúng nhóm API của tab đang mở; 4 module tách rời tự quản lý API riêng | **PASS (Automated)** |
| 14 | Không ảnh hưởng quản lý ảnh Phase 17.1 | `Phase171MediaManagementTest` PASS hoàn toàn trong bộ 104 bài test Backend | **PASS (Automated)** |

### Hướng dẫn chụp bổ sung 4 ảnh thực tế (nếu cần đính kèm ngay vào báo cáo)
1. Mở tab mới trên Google Chrome và truy cập `chrome://inspect/#remote-debugging`, bật tùy chọn cho phép gỡ lỗi từ xa (Remote Debugging), rồi nhắn tôi **"chụp ảnh 4 trang admin"** để Agent tự động chụp đủ 4 màn hình; **hoặc**
2. Kiểm tra trực tiếp ngay trên trình duyệt đang mở (server đã chạy sẵn):
   - System Health: http://localhost:3000/admin?tab=system
   - Audit Log: http://localhost:3000/admin?tab=audit
   - Danh sách người dùng: http://localhost:3000/admin?tab=users
   - Credit Management: http://localhost:3000/admin?tab=credits

---

## 6. Lỗi còn tồn tại
- **P0 / P1:** `0` lỗi chức năng hoặc bảo mật.
- **Điểm chờ xác nhận trực quan:** Chụp 4 ảnh màn hình sau khi bật `chrome://inspect/#remote-debugging` trên Chrome máy local.
