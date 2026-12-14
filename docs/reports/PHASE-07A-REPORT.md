# BÁO CÁO TRIỂN KHAI PHASE 07A – ADMIN MANAGEMENT, AI MONITORING AND SYSTEM ADMINISTRATION

> **Dự án:** TripMate AI (`TripMate`)  
> **Giai đoạn:** Phase 07A (`T081` → `T090`) – Quản trị hệ thống, Giám sát AI, Quản lý Credits/Token, Kiểm duyệt & Audit Log  
> **Ngày báo cáo:** 2026-12-14  
> **Công nghệ:** Next.js 16.5.1 App Router (pure JavaScript/JSX, Tailwind CSS v3.4, `AdminLayout`) + Spring Boot 4.1.2 (Java 21, Maven, Flyway, Spring Data JPA, Spring Security)

---

## 1. Tổng quan Phase 07A

Phase 07A hoàn thiện toàn bộ hệ thống quản trị (Admin Console) của TripMate AI bằng **dữ liệu thật 100%** và cơ chế bảo vệ đa tầng (`Spring Security hasRole("ADMIN")` + Frontend RBAC Guard):

1. **Admin Authentication, Authorization & Safe Bootstrap (`T082`):** Bảo vệ toàn bộ `/api/admin/**` tại Backend, chặn đăng nhập tài khoản bị khóa (`SUSPENDED`/`DISABLED`), và khởi tạo tài khoản Admin an toàn qua biến môi trường (`ADMIN_BOOTSTRAP_EMAIL` / `ADMIN_BOOTSTRAP_PASSWORD >= 12 ký tự`, không hardcode).
2. **Admin Dashboard & Quản lý dữ liệu (`T083`–`T086`):** Thống kê thật từ DB (Users, Trips, Destinations, AI Requests/Tokens/Credits, Community Posts/Reports), quản lý tài khoản (khóa/mở khóa, bảo vệ Admin cuối cùng), quản lý địa điểm & 14 danh mục (mặc định `UNVERIFIED`, yêu cầu `sourceUrl` để `VERIFIED`), và kiểm duyệt báo cáo cộng đồng (ẩn danh người báo cáo).
3. **Quản trị AI, Emergency Disable, Credit Ledger & Audit Log (`T087`–`T089`):** Cấu hình runtime an toàn, **AI Emergency Disable** chặn toàn bộ request AI mới trước khi trừ Credit, điều chỉnh AI Credit có `idempotencyKey` + `PESSIMISTIC_WRITE` lock + sổ cái bất biến (`AiCreditTransaction`), theo dõi sức khỏe hệ thống (Backend, DB, JVM, AI Provider State) và **Immutable Audit Log**.

---

## 2. Kết quả Audit các Phase trước (`T081`)

| Hạng mục | Trạng thái | Ghi chú thực tế |
|---|---|---|
| Phase 01–04 (Auth, AI Planner, Trip, Collaboration) | **DONE** | Hoạt động ổn định, không bị phá vỡ. |
| Phase 05 (Preferences, History, Credit Ledger, Monitoring) | **DONE** | Tái sử dụng trực tiếp `AiUserQuota`, `AiCreditTransaction`, `AiUsageLog` (không tạo hệ thống Credit thứ hai). |
| Phase 06A (Explore, Maps, Accommodations) | **DONE** | 35 địa điểm thật + `DestinationService` kết nối với Admin Destination Management. |
| Phase 06B (Finance, Splitting, Settlements) | **DONE** | Dữ liệu tài chính cá nhân/nhóm được tách biệt, Admin không đọc trộm dữ liệu riêng tư. |
| Phase 06C (Checklist, Tasks, Notes, Notifications, Community) | **DONE** | `CommunityPostReport` được mở rộng không phá hủy trong `V10` cho Community Moderation. |
| Ánh xạ màn hình nhóm ADM (`adm-01`..`adm-26`) | **DONE (MVP)** | Tập trung các chức năng P0/P1 dữ liệu thật vào `/admin` sử dụng `AdminLayout`, `AdminSidebar`, `AdminTopbar` chính thức; giữ nguyên các màn hình thiết kế trong `/screens/adm-*`. |
| Docker PostgreSQL & Chrome DevTools | **BLOCKED** | Docker Desktop và Chrome Remote Debugging hiện đang tắt trên máy host. |

---

## 3. Trạng thái từng Task (`T081`–`T090`)

| Mã Task | Mô tả | Trạng thái | Ghi chú |
|---|---|---|---|
| `T081` | Audit dự án hiện tại | **DONE** | Kiểm tra `SecurityConfig`, `UserAccount`, `AiProperties`, `AdminLayout`, các bảng DB. |
| `T082` | Admin Authentication, Authorization & Bootstrap | **DONE** | `hasRole("ADMIN")`, chặn login tài khoản bị khóa, `AdminBootstrapInitializer` qua env var. |
| `T083` | Real Admin Dashboard | **DONE** | Aggregation phía Backend theo 7/30 ngày, 0 số liệu giả. |
| `T084` | User Management | **DONE** | Danh sách phân trang, tìm kiếm, khóa/mở khóa, bảo vệ Admin cuối cùng, không lộ `passwordHash`. |
| `T085` | Destination & Category Management | **DONE** | CRUD địa điểm (mặc định `UNVERIFIED`), xác minh cần `sourceUrl`, 14 danh mục chuẩn. |
| `T086` | Community Moderation | **DONE** | Danh sách báo cáo ẩn danh người tố cáo, xử lý `REVIEWING`/`RESOLVED`/`DISMISSED` + ẩn/khôi phục bài. |
| `T087` | AI Provider, Model, Prompt & Emergency Disable | **DONE** | Chỉ hiện `CONFIGURED`/`NOT_CONFIGURED`, 8 phiên bản Prompt, Emergency Disable chặn 503 + 0 Credit. |
| `T088` | AI Credits, Token Usage & Cost Monitoring | **DONE** | Điều chỉnh Credit idempotent + `PESSIMISTIC_WRITE` + chặn số dư âm + Ledger bất biến. |
| `T089` | System Config, Health Monitoring & Audit Log | **DONE** | Allowlist runtime config, DB/JVM/AI health state (không ping LLM), Immutable Audit Log. |
| `T090` | Testing, Security & Production Build | **DONE** (Unit/Integration/Security/Build) / **BLOCKED** (Docker PG & Chrome) | `46/46` Backend tests PASS, `check:routes` 0 lỗi, `eslint` 0 lỗi, `next build` PASS. |

---

## 4. Danh sách File đã tạo

### Backend
- `TripMate/backend/src/main/resources/db/migration/V10__phase07a_admin_audit_and_config.sql`
- `TripMate/backend/src/main/java/vn/tripmate/admin/AdminBootstrapInitializer.java`
- `TripMate/backend/src/main/java/vn/tripmate/admin/entity/AdminAuditLog.java`
- `TripMate/backend/src/main/java/vn/tripmate/admin/entity/SystemRuntimeConfig.java`
- `TripMate/backend/src/main/java/vn/tripmate/admin/entity/DestinationCategory.java`
- `TripMate/backend/src/main/java/vn/tripmate/admin/repository/AdminAuditLogRepository.java`
- `TripMate/backend/src/main/java/vn/tripmate/admin/repository/SystemRuntimeConfigRepository.java`
- `TripMate/backend/src/main/java/vn/tripmate/admin/repository/DestinationCategoryRepository.java`
- `TripMate/backend/src/main/java/vn/tripmate/admin/dto/Phase07aAdminDtos.java`
- `TripMate/backend/src/main/java/vn/tripmate/admin/service/AdminManagementService.java`
- `TripMate/backend/src/main/java/vn/tripmate/admin/AdminManagementController.java`
- `TripMate/backend/src/test/java/vn/tripmate/admin/Phase07aAdminSecurityAndIntegrationTest.java`

### Frontend
- `TripMate/frontend/src/services/admin.service.js`
- `TripMate/frontend/src/app/admin/page.jsx`

### Tài liệu
- `TripMate/docs/reports/PHASE-07A-REPORT.md`

---

## 5. Danh sách File đã chỉnh sửa

- `TripMate/backend/src/main/java/vn/tripmate/account/UserAccount.java` — bổ sung `createAdmin(...)`, `changeStatus(...)`, `changeRole(...)`, `isActive()`.
- `TripMate/backend/src/main/java/vn/tripmate/config/SecurityConfig.java` — cập nhật `userDetailsService` để thực thi `disabled(!u.isActive())` và `accountLocked("SUSPENDED")`.
- `TripMate/backend/src/main/java/vn/tripmate/ai/config/AiProperties.java` — cho phép cập nhật runtime an toàn (`volatile`) cho các ngưỡng cho phép (`enabled`, `maxOutputTokens`, `dailyRequestLimit`, `globalDailyLimit`, `maxTripDays`), tuyệt đối không cho phép thay đổi API Key hay Provider URL.
- `TripMate/backend/src/main/java/vn/tripmate/ai/service/AiUsageService.java` — kiểm tra `props.isEnabled()` ngay đầu `reserveCreditOrThrow` để thực thi AI Emergency Disable (trả `503`, không trừ Credit).
- `TripMate/backend/src/main/java/vn/tripmate/ai/entity/AiUserQuota.java` — thêm `adjustCredits(int delta)` kèm guard chống số dư âm.
- `TripMate/backend/src/main/java/vn/tripmate/destination/entity/Destination.java` & `DestinationRepository.java` — bổ sung constructor & phương thức cập nhật/xác minh/đổi trạng thái và `findBySlugIgnoreCase`.
- `TripMate/backend/src/main/java/vn/tripmate/community/entity/CommunityPostReport.java` — bổ sung trường quản trị kiểm duyệt (`status`, `reviewedByUserId`, `reviewedAt`, `resolution`).

---

## 6. Database Schema

- **`admin_audit_logs`:** `id`, `actor_user_id`, `action_type`, `resource_type`, `resource_id`, `result`, `reason`, `request_id`, `metadata_json`, `created_at` (chỉ chèn, không sửa/xóa qua API).
- **`system_runtime_config`:** `config_key` (PK, allowlist), `config_value`, `updated_by_user_id`, `updated_at`.
- **`destination_categories`:** `id`, `name` (UNIQUE), `display_order`, `active`, `created_at`, `updated_at` (seed sẵn 14 danh mục chuẩn).
- **`community_post_reports` (mở rộng):** bổ sung `status`, `reviewed_by_user_id`, `reviewed_at`, `resolution`.

---

## 7. Database Migration (`V10`)

- File: `TripMate/backend/src/main/resources/db/migration/V10__phase07a_admin_audit_and_config.sql`
- Hoàn toàn không phá hủy (`CREATE TABLE/INDEX IF NOT EXISTS`, `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`), tương thích PostgreSQL 15–17 và H2 (`MODE=PostgreSQL`).
- Chuỗi Flyway `V1` → `V10` chạy sạch 100% trong toàn bộ `46/46` tests.

---

## 8. Admin API Endpoints (Tất cả yêu cầu `ROLE_ADMIN`)

- **Dashboard:** `GET /api/admin/dashboard/summary`, `/user-growth`, `/ai-usage`
- **Users:** `GET /api/admin/users`, `GET /api/admin/users/{userId}`, `PATCH /api/admin/users/{userId}/status`, `GET /api/admin/users/{userId}/credit-transactions`
- **Destinations & Categories:** `GET/POST /api/admin/destinations`, `PATCH /api/admin/destinations/{id}`, `PATCH .../status`, `PATCH .../verification`, `GET/POST/PATCH /api/admin/categories/**`
- **Moderation:** `GET /api/admin/community/reports`, `PATCH /api/admin/community/reports/{reportId}`
- **AI & Credits:** `GET/PATCH /api/admin/ai/configuration`, `GET /api/admin/ai/usage/summary`, `GET /api/admin/ai/usage`, `POST /api/admin/ai/credits/adjustments`
- **System & Audit:** `GET /api/admin/system/health`, `GET /api/admin/audit-logs`

---

## 9. Admin Authentication

- Sử dụng cùng cơ chế Session Cookie + BCrypt (`strength 12`) + CSRF protection của hệ thống.
- `AdminBootstrapInitializer` chỉ tạo tài khoản Admin nếu `ADMIN_BOOTSTRAP_EMAIL` và `ADMIN_BOOTSTRAP_PASSWORD` (`>= 12` ký tự) được cấu hình qua biến môi trường và tài khoản chưa tồn tại; không bao giờ hardcode hay ghi log mật khẩu.

---

## 10. Admin Authorization

- Spring Security bắt buộc `.requestMatchers("/api/admin/**", "/api/v1/admin/**").hasRole("ADMIN")`.
- Người chưa đăng nhập nhận `401 Unauthorized`; người dùng `USER` gọi trực tiếp API nhận `403 Forbidden`.
- Trang `/admin` không render bất kỳ nội dung quản trị nào cho đến khi API Backend xác nhận quyền `ADMIN`.

---

## 11. User Management (`T084`)

- Trả về `AdminUserSummaryDto` (không chứa `passwordHash` hay token xác thực).
- Hỗ trợ tìm kiếm, lọc theo role/trạng thái, khóa (`SUSPENDED`/`DISABLED`) và mở khóa (`ACTIVE`) có thực thi ngay ở `UserDetailsService`.
- **Bảo vệ Admin cuối cùng:** Chặn Admin tự khóa chính mình và chặn khóa Admin hoạt động cuối cùng (`400`/`409`).

---

## 12. Destination Management (`T085`)

- Hỗ trợ tạo mới, cập nhật, đổi trạng thái (`ACTIVE`/`HIDDEN`/`ARCHIVED`) và xác minh (`VERIFIED`/`CURATED_REFERENCE`/`UNVERIFIED`).
- Địa điểm mới luôn bắt đầu ở trạng thái `UNVERIFIED`; muốn chuyển sang `VERIFIED` bắt buộc có `sourceUrl` hợp lệ (`https://`/`http://`).

---

## 13. Category Management (`T085`)

- Seed sẵn 14 danh mục chuẩn, hỗ trợ thêm mới, đổi tên, sắp xếp `displayOrder`, ẩn/hiện (`active`) kèm đếm số lượng địa điểm thuộc từng danh mục. Không cho xóa cứng danh mục đang sử dụng.

---

## 14. Community Moderation (`T086`)

- Cho phép xem danh sách báo cáo nội dung cộng đồng (ẩn hoàn toàn danh tính người báo cáo), quyết định `REVIEWING`/`RESOLVED`/`DISMISSED` kèm ẩn/khôi phục bài viết (`HIDDEN`/`PUBLISHED`/`REMOVED`) và ghi Audit Log.

---

## 15. AI Configuration & Emergency Disable (`T087`)

- Chỉ hiển thị `apiKeyStatus` (`CONFIGURED` / `NOT_CONFIGURED`), tuyệt đối không trả API Key thật và không cho phép sửa Provider URL (chống SSRF).
- Hỗ trợ **AI Emergency Disable** (`aiEnabled = false`): chặn ngay lập tức mọi request tạo AI mới với HTTP `503` mà **không trừ AI Credit**, trong khi lịch trình đã lưu, quản lý chuyến đi và tài chính vẫn hoạt động bình thường.

---

## 16. Prompt Version Management (`T087`)

- Quản lý tập trung 8 loại Prompt (`GENERATE_TRAVEL_OPTIONS`, `GENERATE_DETAILED_ITINERARY`, `REPLACE_ACTIVITY`, `REGENERATE_DAY`, `ADJUST_ITINERARY`, `ACTIVE_TRIP_OPTIMIZATION`, `SMART_PACKING_CHECKLIST`, `DESTINATION_GROUNDING`) theo source control và hiển thị đầy đủ phiên bản/trạng thái trên Admin Console.

---

## 17. AI Usage Monitoring (`T088`)

- Tổng hợp thực tế từ `AiUsageLog`: tổng request, thành công/thất bại, tỷ lệ lỗi %, tổng Input/Output/Total Tokens, độ trễ trung bình (ms), Credits tiêu thụ và phân nhóm theo `operationType`. Không hiển thị raw prompt/response chứa dữ liệu riêng tư.

---

## 18. AI Credit Management (`T088`)

- Điều chỉnh Credit qua `POST /api/admin/ai/credits/adjustments` bắt buộc có `userId`, `adjustmentAmount != 0`, `adjustmentType` (`GRANT`/`ADJUSTMENT`/`REFUND`), `reason` và `idempotencyKey`.
- Sử dụng `PESSIMISTIC_WRITE` lock, chặn làm số dư âm (`400`), ghi sổ cái bất biến `AiCreditTransaction` và ghi `AdminAuditLog`.

---

## 19. Token Usage (`T088`)

- Hiển thị Input Tokens, Output Tokens và Total Tokens thực tế từ `AiUsageLog` (xử lý an toàn khi giá trị `null`).

---

## 20. Provider Cost Estimation (`T088`)

- Hiển thị `estimatedProviderCostUsd` tổng hợp từ `AiUsageLog` kèm tuyên bố rõ ràng: đây là ước tính nội bộ dựa trên Token Usage, không thay thế hóa đơn chính thức từ nhà cung cấp LLM.

---

## 21. System Health (`T089`)

- `GET /api/admin/system/health` kiểm tra thực tế kết nối Database (`UP`/`DOWN`), Uptime (giây), JVM Memory Used/Max (MB), trạng thái khóa AI (`CONFIGURED`/`NOT_CONFIGURED`) và trạng thái gần nhất của AI Provider (`HEALTHY_RECENT`/`ERROR_RECENT`/`CONFIGURED_NOT_TESTED`) mà không ping tốn phí LLM.

---

## 22. Audit Log (`T089`)

- Lưu toàn bộ thao tác quản trị quan trọng (`ACCOUNT_SUSPENDED`, `ACCOUNT_ACTIVATED`, `DESTINATION_CREATED`, `DESTINATION_UPDATED`, `DESTINATION_VERIFIED`, `DESTINATION_STATUS_CHANGED`, `CATEGORY_CREATED`, `CATEGORY_UPDATED`, `COMMUNITY_MODERATION`, `AI_DISABLED`, `AI_ENABLED`, `SYSTEM_CONFIG_UPDATED`, `CREDIT_ADJUSTMENT`).
- Bất biến qua API (không có endpoint sửa/xóa) và không lưu mật khẩu/token/API Key.

---

## 23. Kết quả Security Test

- Đã xác minh trong `Phase07aAdminSecurityAndIntegrationTest`:
  - Guest gọi `/api/admin/dashboard/summary` → **`401 Unauthorized`**.
  - User thường (`ROLE_USER`) gọi `/api/admin/dashboard/summary` → **`403 Forbidden`**.
  - Admin (`ROLE_ADMIN`) đăng nhập kèm CSRF token → **`200 OK`**.
  - Admin tự khóa chính mình → bị chặn **`400 Bad Request`**.
  - Tài khoản bị `SUSPENDED` → `UserDetails.isEnabled() == false` & `isAccountNonLocked() == false`.
  - Xác minh địa điểm thiếu `sourceUrl` → bị chặn **`400 Bad Request`**.
  - Điều chỉnh Credit âm quá số dư → bị chặn **`400 Bad Request`**.

---

## 24. Kết quả Unit Test

- Toàn bộ Unit Test các Phase trước (`ExpenseSplitEngineTest`, `SettlementCalculatorTest`, `StayValidationTest`, `TripServiceTest`, `GlobalExceptionHandlerTest`) tiếp tục PASS 100%.

---

## 25. Kết quả Integration Test

- Lệnh thực thi: `mvn.cmd -f TripMate\backend\pom.xml clean test package`
- Kết quả thực tế: **`Tests run: 46, Failures: 0, Errors: 0, Skipped: 0`** (`BUILD SUCCESS`, `35.315 s`).
- `Phase07aAdminSecurityAndIntegrationTest` (`2/2` PASS): kiểm chứng đầy đủ HTTP RBAC (`401`/`403`/`200`), khóa/mở khóa user, bảo vệ Admin cuối cùng, tạo/xác minh/archive địa điểm, điều chỉnh Credit idempotent + chặn số dư âm, AI Emergency Disable (503 + 0 Credit) + khôi phục, System Health và Audit Log.

---

## 26. Kết quả Browser Test

- **Trạng thái:** **BLOCKED**
- **Nguyên nhân:** Chrome Remote Debugging (`DevToolsActivePort`) chưa bật trên máy host nên không thể chạy kiểm thử trình duyệt tự động trên các viewport `390px / 768px / 1280px / 1440px`.
- **Kiểm tra tĩnh Frontend đã PASS:** `check:routes` (`216 màn hình · 270 file JSX · 795 liên kết nội bộ tĩnh · 0 lỗi`), `eslint .` (`0 errors`), `next build` (`Compiled successfully`).

---

## 27. Kết quả Production Build

- **Backend (`mvn clean test package`):** **PASS** — Đóng gói `TripMate/backend/target/tripmate-api-0.1.0-SNAPSHOT.jar` (`46/46` test PASS).
- **Frontend (`npm run build`):** **PASS** — Next.js 16.5.1 (Turbopack) biên dịch thành công trong `4.9s`, tạo đầy đủ route `/admin` cùng toàn bộ route các Phase trước.

---

## 28. Các lỗi đã sửa trong Phase 07A

1. Sửa `UserDetailsService` để thực sự chặn đăng nhập khi tài khoản có trạng thái `SUSPENDED`/`DISABLED`.
2. Đồng bộ tên getter `AiUsageLog` (`getCreditConsumed()`, `getDurationMs()`) và xử lý null-safe cho `inputTokens`/`outputTokens`.
3. Dọn dẹp địa điểm test trong `Phase07aAdminSecurityAndIntegrationTest` (archive sau kiểm thử) để đảm bảo tính độc lập với `Phase06aExploreAndGroundingTest`.

---

## 29. Các chức năng chưa hoàn thành / thuộc phạm vi P1–P2

- **Hủy phiên (Session Invalidation) tức thì cho phiên đang đăng nhập của user vừa bị khóa:** Hiện chặn ngay ở lần đăng nhập mới (`UserDetailsService`); việc thu hồi session đang mở sẽ hoàn thiện cùng cấu hình Session Registry / Redis ở Phase 07B.
- **Chỉnh sửa Prompt trực tiếp qua UI (Draft/Test/Publish/Rollback):** Theo khuyến nghị MVP, Prompt hiện được quản lý an toàn qua source control và hiển thị phiên bản tại Admin Console.
- **Đa cấp Admin, Prometheus/Grafana, Payment Gateway / Subscription tự động:** Thuộc P2 / ngoài phạm vi Phase 07A.

---

## 30. Các Blocker hiện tại

| Blocker | Ảnh hưởng | Hướng xử lý phía người dùng |
|---|---|---|
| **Docker Desktop đang tắt** | Chưa chạy được kiểm thử chuỗi Flyway `V1`–`V10` trực tiếp trên container PostgreSQL 17 | Khởi động Docker Desktop và chạy `docker compose up -d postgres`. |
| **Chrome DevTools chưa bật** | Chưa chạy được Browser Smoke Test tự động trên `/admin` | Mở trình duyệt kiểm tra trực tiếp `http://localhost:3000/admin`. |
| **Vertex AI trả `403 SERVICE_DISABLED`** | Chưa kiểm thử Live AI thật trên môi trường host | Bật `aiplatform.googleapis.com` hoặc cập nhật `TRIPMATE_AI_KEY` trong `TripMate/.env`. |

---

## 31. Các rủi ro bảo mật còn tồn tại cần lưu ý cho Phase 07B

- **Active Session Revocation:** Khi Admin khóa một tài khoản đang giữ cookie `JSESSIONID` hợp lệ, cần bổ sung `SessionRegistry` hoặc filter kiểm tra trạng thái user trên mỗi request ở Phase 07B Production Hardening.
- **Actuator Exposure:** Cần rà soát `management.endpoints.web.exposure.include` trong profile `prod` ở Phase 07B để đảm bảo chỉ mở `health`/`info` công khai.
- **HTTPS & Cookie Flags:** Ở Phase 07B Production Deployment (Nginx + TLS), cần bật `server.servlet.session.cookie.secure=true` và `SameSite=Lax`.

---

## 32. Điều kiện bắt đầu Phase 07B (Production Deployment & Release)

Phase 07A đã hoàn tất toàn bộ tính năng quản trị MVP, Migration `V10`, `46/46` Backend tests và Frontend Production Build. Hệ thống đã sẵn sàng chuyển sang **Phase 07B – Production Deployment, Docker Compose Production, Nginx/HTTPS, CI/CD & Final Hardening**.
