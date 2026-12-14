# BÁO CÁO TRIỂN KHAI PHASE 06C – TRAVEL UTILITIES, SMART CHECKLIST AND TRIP COLLABORATION

> **Dự án:** TripMate AI (`TripMate`)  
> **Giai đoạn:** Phase 06C (`T071` → `T080`) – Checklist hành lý, AI Smart Checklist, Công việc nhóm, Ghi chú, Thông báo & Nhắc nhở, Chia sẻ/Xuất lịch trình & Cộng đồng MVP  
> **Ngày báo cáo:** 2026-12-14  
> **Công nghệ:** Next.js 16.5.1 App Router (pure JavaScript/JSX, Tailwind CSS v3.4) + Spring Boot 4.1.2 (Java 21, Maven, Flyway, Spring Data JPA, Spring Security, Spring Scheduling)

---

## 1. Tổng quan Phase 06C

Phase 06C hoàn thiện bộ tiện ích đồng hành trước – trong – sau chuyến đi của TripMate AI mà không làm phát sinh chi phí hạ tầng/dịch vụ ngoài:

1. **Checklist hành lý & AI Smart Checklist (`/checklist`):** 12 danh mục chuẩn, tiến độ chuẩn bị an toàn (không chia cho 0), phân tách quyền `PERSONAL` và `SHARED`, sao chép từ chuyến đi trước (0 Credit), và AI đề xuất hành lý cá nhân hóa (1 Credit, xem trước chọn lọc, áp dụng 0 Credit, tự loại trùng, không bịa dự báo thời tiết).
2. **Công việc chuẩn bị nhóm & Ghi chú (`/checklist`):** Phân công thành viên hợp lệ trong chuyến đi (tự sinh thông báo `TASK_ASSIGNED`), ghi chú `PERSONAL` (bảo vệ tuyệt đối trước người khác) và `SHARED` (plain text chống XSS).
3. **Thông báo & Nhắc nhở (`/notifications`):** Notification Center dữ liệu thật, cấu hình theo từng nhóm thông báo và múi giờ `Asia/Ho_Chi_Minh`, bộ quét nhắc nhở theo lịch (`@Scheduled`) chống trùng bằng `dedupe_key`.
4. **Chia sẻ & Xuất/In lịch trình (`/checklist` tab Xuất / In):** Kế thừa cơ chế Share read-only Phase 04 và bổ sung Export Preview lọc sạch dữ liệu riêng tư (ẩn mã đặt phòng, email, công nợ, ghi chú cá nhân, checklist cá nhân), hỗ trợ In / Lưu PDF trực tiếp từ trình duyệt (0 Credit).
5. **Cộng đồng chia sẻ lịch trình MVP (`/community`):** Xuất bản bản chụp (`CommunityItinerarySnapshot`) đã lọc riêng tư, tìm kiếm theo điểm đến, lưu bài viết, báo cáo bài viết (tự ẩn khi đủ 3 báo cáo) và **Sao chép thành chuyến đi riêng tư mới (0 Credit)**.

---

## 2. Kết quả Audit các Phase trước (`T071`)

| Hạng mục | Trạng thái | Ghi chú thực tế |
|---|---|---|
| Phase 01 – Auth & AI 3 Options (`V2`) | **DONE** | Hoạt động ổn định. |
| Phase 02 – Detailed Itinerary & VND Budget (`V3`) | **DONE** | Hoạt động ổn định. |
| Phase 03 – Interactive Customization (`V4`) | **DONE** | Hoạt động ổn định. |
| Phase 04 – AI→Trip, Collaboration & Share (`V5`) | **DONE** | Tái sử dụng trực tiếp `TripAuthorizationService` và giữ nguyên Trip Sharing read-only. |
| Phase 05 – Preferences, History & Credits (`V6`) | **DONE** | Tái sử dụng `AiUsageService` (`reserveCreditOrThrow` / `refundCredit`) cho AI Smart Checklist. |
| Phase 06A – Explore, Maps & Accommodations (`V7`) | **DONE** | Export Preview chỉ đọc tên/địa chỉ/ngày lưu trú, tuyệt đối ẩn mã đặt phòng. |
| Phase 06B – Finance, Splitting & Settlements (`V8`) | **DONE** | Hoàn toàn độc lập, không bị ảnh hưởng; dữ liệu tài chính/công nợ không rò rỉ ra Export hay Community. |
| Legacy `TripController` Checklist | **DONE** | Giữ nguyên tương thích ngược; Phase 06C mở rộng bảng `trip_checklist_items` không phá hủy và thêm `/checklist/items/**`, `/checklist/ai-suggestions`, `/checklist/apply-suggestions`. |
| Docker PostgreSQL & Chrome DevTools | **BLOCKED** | Docker Desktop và Chrome Remote Debugging hiện đang tắt trên máy host. |

---

## 3. Trạng thái từng Task (`T071`–`T080`)

| Mã Task | Mô tả | Trạng thái | Ghi chú |
|---|---|---|---|
| `T071` | Audit dự án hiện tại | **DONE** | Xác định chính xác route Sidebar (`/checklist`, `/notifications`, `/community`) và tránh đụng độ `TripController`. |
| `T072` | Travel Utilities Domain & Migration `V9` | **DONE** | Mở rộng `trip_checklist_items` + tạo 7 bảng mới (`trip_tasks`, `trip_notes`, `notifications`, `notification_preferences`, `community_posts`, `community_post_saves`, `community_post_reports`). |
| `T073` | Trip Packing Checklist CRUD & Progress | **DONE** | 12 danh mục, `PERSONAL`/`SHARED`, toggle, lọc, sao chép từ chuyến đi trước (0 Credit). |
| `T074` | AI Smart Packing Checklist | **DONE** | 1 Credit (hoàn khi lỗi), weather disclaimer, xem trước + chọn lọc + chống trùng, áp dụng 0 Credit. |
| `T075` | Trip Task Management & Collaboration | **DONE** | CRUD, ưu tiên, deadline, trạng thái, kiểm tra thành viên hợp lệ, tự tạo `TASK_ASSIGNED` notification. |
| `T076` | Trip Notes Management | **DONE** | Plain text chống XSS, phân tách tuyệt đối `PERSONAL` vs `SHARED`. |
| `T077` | Notification & Reminder System | **DONE** | Notification Center, Preferences (`Asia/Ho_Chi_Minh`), `@Scheduled` reminder sweep chống trùng bằng `dedupe_key`. |
| `T078` | Trip Sharing & Itinerary Export | **DONE** | Kế thừa Share Phase 04 + Export Preview lọc dữ liệu riêng tư + Print/Save PDF (0 Credit). |
| `T079` | Basic Travel Community MVP | **DONE** | Public Snapshot đã lọc riêng tư, tìm kiếm, lưu bài, báo cáo, Copy Trip (0 Credit, 0 dữ liệu riêng tư). |
| `T080` | Testing, Security & Production Build | **DONE** (Unit/Integration/Security/Build) / **BLOCKED** (Docker PG & Chrome) | `44/44` Backend tests PASS, `check:routes` 0 lỗi, `eslint` 0 lỗi, `next build` PASS. |

---

## 4. Danh sách File đã tạo

### Backend
- `TripMate/backend/src/main/resources/db/migration/V9__phase06c_utilities_notifications_community.sql`
- `TripMate/backend/src/main/java/vn/tripmate/utilities/entity/TripTask.java`
- `TripMate/backend/src/main/java/vn/tripmate/utilities/entity/TripNote.java`
- `TripMate/backend/src/main/java/vn/tripmate/utilities/entity/UserNotification.java`
- `TripMate/backend/src/main/java/vn/tripmate/utilities/entity/NotificationPreference.java`
- `TripMate/backend/src/main/java/vn/tripmate/utilities/repository/TripTaskRepository.java`
- `TripMate/backend/src/main/java/vn/tripmate/utilities/repository/TripNoteRepository.java`
- `TripMate/backend/src/main/java/vn/tripmate/utilities/repository/UserNotificationRepository.java`
- `TripMate/backend/src/main/java/vn/tripmate/utilities/repository/NotificationPreferenceRepository.java`
- `TripMate/backend/src/main/java/vn/tripmate/utilities/dto/Phase06cDtos.java`
- `TripMate/backend/src/main/java/vn/tripmate/utilities/service/NotificationService.java`
- `TripMate/backend/src/main/java/vn/tripmate/utilities/service/TripUtilitiesService.java`
- `TripMate/backend/src/main/java/vn/tripmate/utilities/TripUtilitiesController.java`
- `TripMate/backend/src/main/java/vn/tripmate/utilities/NotificationController.java`
- `TripMate/backend/src/main/java/vn/tripmate/community/entity/CommunityPost.java`
- `TripMate/backend/src/main/java/vn/tripmate/community/entity/CommunityPostSave.java`
- `TripMate/backend/src/main/java/vn/tripmate/community/entity/CommunityPostReport.java`
- `TripMate/backend/src/main/java/vn/tripmate/community/repository/CommunityPostRepository.java`
- `TripMate/backend/src/main/java/vn/tripmate/community/repository/CommunityPostSaveRepository.java`
- `TripMate/backend/src/main/java/vn/tripmate/community/repository/CommunityPostReportRepository.java`
- `TripMate/backend/src/main/java/vn/tripmate/community/service/CommunityService.java`
- `TripMate/backend/src/main/java/vn/tripmate/community/CommunityController.java`
- `TripMate/backend/src/test/java/vn/tripmate/utilities/Phase06cUtilitiesAndCommunityTest.java`

### Frontend
- `TripMate/frontend/src/services/utilities.service.js`
- `TripMate/frontend/src/app/checklist/page.jsx`
- `TripMate/frontend/src/app/notifications/page.jsx`
- `TripMate/frontend/src/app/community/page.jsx`

### Tài liệu
- `TripMate/docs/reports/PHASE-06C-REPORT.md`

---

## 5. Danh sách File đã chỉnh sửa

- `TripMate/backend/src/main/java/vn/tripmate/checklist/ChecklistItem.java` — mở rộng các trường Phase 06C (`description`, `category`, `quantity`, `priority`, `assignedMemberId`, `visibility`, `sourceType`, `displayOrder`, `createdByUserId`, `createdAt`, `updatedAt`) tương thích ngược 100% với `TripService`.
- `TripMate/backend/src/main/java/vn/tripmate/config/SecurityConfig.java` — cho phép khách vãng lai xem công khai `GET /api/community/posts` và `GET /api/community/posts/*`.
- `TripMate/backend/src/main/java/vn/tripmate/TripMateApplication.java` — bật `@EnableScheduling` cho bộ quét nhắc nhở theo lịch.

---

## 6. Database Schema

- **`trip_checklist_items` (mở rộng):** bổ sung 11 cột không phá hủy (`description`, `category`, `quantity`, `priority`, `assigned_member_id`, `visibility`, `source_type`, `display_order`, `created_by_user_id`, `created_at`, `updated_at`).
- **`trip_tasks`:** `id`, `trip_id` (FK → `trips`), `title`, `description`, `assigned_member_id`, `priority`, `status`, `due_date`, `completed_at`, `created_by_user_id`, `version`, `created_at`, `updated_at`.
- **`trip_notes`:** `id`, `trip_id` (FK → `trips`), `title`, `content`, `visibility`, `pinned`, `created_by_user_id`, `version`, `created_at`, `updated_at`.
- **`notifications`:** `id`, `user_id` (FK → `app_users`), `type`, `title`, `message`, `reference_type`, `reference_id`, `dedupe_key` (`UNIQUE(user_id, dedupe_key)`), `read_at`, `created_at`.
- **`notification_preferences`:** `id`, `user_id` (UNIQUE FK → `app_users`), 6 cờ bật/tắt nhóm thông báo, `timezone` (`Asia/Ho_Chi_Minh`), `updated_at`.
- **`community_posts`:** `id`, `author_id`, `source_trip_id`, `title`, `description`, `destination`, `itinerary_snapshot_json`, `cover_image_url`, `visibility`, `allow_copy`, `ai_assisted`, `status`, `report_count`, `created_at`, `updated_at`.
- **`community_post_saves` & `community_post_reports`:** ràng buộc `UNIQUE(post_id, user_id)` / `UNIQUE(post_id, reporter_user_id)` chống lưu trùng và báo cáo trùng.

---

## 7. Database Migration (`V9`)

- File: `TripMate/backend/src/main/resources/db/migration/V9__phase06c_utilities_notifications_community.sql`
- Hoàn toàn không phá hủy (`ALTER TABLE ... ADD COLUMN IF NOT EXISTS`, `CREATE TABLE/INDEX IF NOT EXISTS`), tương thích PostgreSQL 15–17 và H2 (`MODE=PostgreSQL`).
- Chuỗi Flyway `V1` → `V9` chạy thành công 100% trong toàn bộ `44/44` tests.

---

## 8. API Endpoints

| Nhóm | Method | Endpoint | Quyền |
|---|---|---|---|
| Checklist | `GET` | `/api/trips/{tripId}/checklist` | View (lọc `PERSONAL`) |
| Checklist CRUD | `POST` / `PATCH` / `DELETE` / `POST .../toggle` | `/api/trips/{tripId}/checklist/items/**` | Edit (`SHARED`) / Owner (`PERSONAL`) |
| Checklist Copy | `POST` | `/api/trips/{tripId}/checklist/copy-from/{sourceTripId}` | Edit target + View source (0 Credit) |
| AI Checklist | `POST` | `/api/trips/{tripId}/checklist/ai-suggestions` | Edit (1 Credit) |
| AI Apply | `POST` | `/api/trips/{tripId}/checklist/apply-suggestions` | Edit (0 Credit) |
| Trip Tasks | `GET` / `POST` / `PATCH` / `DELETE` | `/api/trips/{tripId}/tasks/**` | View / Edit |
| Trip Notes | `GET` / `POST` / `PATCH` / `DELETE` | `/api/trips/{tripId}/notes/**` | View (lọc `PERSONAL`) / Edit |
| Export Preview | `GET` | `/api/trips/{tripId}/export/preview` | View (0 Credit) |
| Notifications | `GET` / `PATCH .../read` / `POST /read-all` / `DELETE` | `/api/notifications/**` | Authenticated (chỉ của mình) |
| Notification Prefs | `GET` / `PUT` | `/api/users/me/notification-preferences` | Authenticated |
| Community | `GET` / `POST` / `PATCH` / `DELETE` / `POST /save` / `POST /copy-trip` / `POST /report` | `/api/community/posts/**` | Public GET / Auth write (0 Credit) |

---

## 9. Checklist Management (`T073`)

- Hỗ trợ đủ 12 danh mục hành lý tiếng Việt, số lượng, mức ưu tiên (`ESSENTIAL`/`RECOMMENDED`/`OPTIONAL`), chế độ hiển thị (`SHARED`/`PERSONAL`).
- Tính toán tiến độ an toàn (`total == 0` → `0%`, không bao giờ chia cho 0), đếm riêng `essentialRemainingItems`.
- Hỗ trợ sao chép checklist từ chuyến đi trước kèm tự động lọc trùng theo tên.

---

## 10. AI Smart Checklist (`T074`)

- Tận dụng `LlmClient` và `AiUsageService` hiện có; nhận ngữ cảnh điểm đến, số ngày, số người, phong cách, hoạt động thực tế và các mục đã có.
- Trả về Structured JSON (tối đa 25 mục), validate danh mục/số lượng/ưu tiên, gắn cờ `alreadyInChecklist` và luôn trả `weatherDisclaimer` (không bịa dự báo thời tiết, không kê đơn thuốc).
- Không tự chèn vào DB; người dùng xem trước, chọn lọc và bấm áp dụng (`apply-suggestions`).

---

## 11. AI Credit Usage

- CRUD Checklist, Toggle, Copy Checklist, Tasks, Notes, Notifications, Export Preview, Copy Community Trip: **0 Credit**.
- AI Smart Checklist (`ai-suggestions`): **1 Credit** (tự động hoàn lại qua `aiUsageService.refundCredit` nếu LLM lỗi hoặc trả JSON rỗng).
- Áp dụng gợi ý AI (`apply-suggestions`): **0 Credit**.

---

## 12. Trip Task Management (`T075`)

- Hỗ trợ ưu tiên (`LOW`/`MEDIUM`/`HIGH`), trạng thái (`TODO`/`IN_PROGRESS`/`DONE`), hạn chót (`dueDate`) và phân công cho thành viên hợp lệ của chuyến đi.
- Từ chối phân công người ngoài chuyến đi (`400 Bad Request`). Khi phân công thành viên có liên kết `userId`, tự động tạo thông báo `TASK_ASSIGNED`.

---

## 13. Trip Notes (`T076`)

- Lưu plain text (không render raw HTML chống XSS), hỗ trợ ghim (`pinned`), tìm kiếm và hai chế độ `SHARED` / `PERSONAL`.
- Ghi chú `PERSONAL` chỉ hiển thị và chỉnh sửa bởi chính `createdByUserId` (ngay cả Owner/Editor khác trong chuyến đi cũng không thấy).

---

## 14. Notification System (`T077`)

- Cung cấp đầy đủ danh sách thông báo, đếm chưa đọc, đánh dấu đã đọc từng mục / tất cả, xóa thông báo và tùy chỉnh 6 nhóm thông báo + múi giờ `Asia/Ho_Chi_Minh`.
- Chỉ tạo thông báo từ sự kiện thật; kiểm tra quyền sở hữu chặt chẽ (`findByIdAndUserId`).

---

## 15. Reminder Scheduling (`T077`)

- `NotificationService.runReminderSweep()` chạy định kỳ mỗi giờ theo múi giờ `Asia/Ho_Chi_Minh`, kiểm tra: chuyến đi khởi hành trong 2 ngày tới (`TRIP_DEPARTURE_REMINDER`), checklist còn mục chưa xong (`CHECKLIST_REMINDER`), và công việc sắp đến hạn (`TASK_DUE_SOON`).
- Cơ chế chống trùng bằng `UNIQUE(user_id, dedupe_key)` đảm bảo chạy lặp lại không bao giờ gửi trùng thông báo.

---

## 16. Trip Sharing (`T078`)

- Giữ nguyên cơ chế Read-Only Share Link SHA-256 của Phase 04 (không xây dựng hệ thống thứ hai).
- Đảm bảo không công khai email thành viên, mã đặt phòng, công nợ, ghi chú cá nhân hay checklist cá nhân.

---

## 17. Itinerary Export (`T078`)

- `GET /api/trips/{tripId}/export/preview` trả về bản xem trước lịch trình an toàn để in hoặc lưu PDF ngay trên trình duyệt (`window.print()`, 0 Credit, hỗ trợ đầy đủ tiếng Việt).
- Tự động loại bỏ `PERSONAL` notes, `PERSONAL` checklists, mã đặt phòng và công nợ tài chính; hiển thị rõ tuyên bố phân biệt chi phí dự kiến vs chi phí thực tế.

---

## 18. Community Features (`T079`)

- Chỉ Owner của chuyến đi mới được xuất bản bài chia sẻ; hệ thống tạo `CommunityItinerarySnapshot` riêng biệt, tách hẳn khỏi Private Trip Entity.
- Hỗ trợ hiển thị nhãn **"Hỗ trợ bởi AI"** nếu chuyến đi có nguồn AI, tìm kiếm theo điểm đến, lưu bài viết, báo cáo bài viết (tự ẩn khi đủ 3 báo cáo), và sao chép thành chuyến đi riêng tư mới (0 Credit).

---

## 19. Privacy Protection

- **Personal Checklist & Personal Notes:** Ẩn hoàn toàn khỏi mọi thành viên khác trong cùng chuyến đi và bị chặn sửa/xóa (`403`).
- **Notifications:** Người dùng chỉ truy cập được thông báo của chính mình (`findByIdAndUserId`).
- **Export Preview & Community Snapshot:** Tuyệt đối không chứa email thành viên, mã đặt phòng, chi tiêu thực tế, công nợ hay dữ liệu riêng tư.
- **Copy Community Trip:** Chỉ sao chép điểm đến, số ngày và danh sách hoạt động công khai vào một Trip mới hoàn toàn độc lập của người sao chép.

---

## 20. Kết quả Unit Test

- Toàn bộ Unit Test các Phase trước (`ExpenseSplitEngineTest`, `SettlementCalculatorTest`, `StayValidationTest`, `TripServiceTest`, `GlobalExceptionHandlerTest`) tiếp tục PASS 100%.

---

## 21. Kết quả Integration Test

- Lệnh thực thi: `mvn.cmd -f TripMate\backend\pom.xml clean test package`
- Kết quả thực tế: **`Tests run: 44, Failures: 0, Errors: 0, Skipped: 0`** (`BUILD SUCCESS`, `38.198 s`).
- `Phase06cUtilitiesAndCommunityTest` (`2/2` PASS): kiểm chứng toàn bộ Checklist CRUD/Progress (gồm empty 0%), AI Smart Checklist (mock `LlmClient`, 1 Credit, weather disclaimer, apply 0 Credit + chống trùng), Trip Tasks + `TASK_ASSIGNED` notification, Deduplicated Reminder Sweep (lần 2 tạo `0` bản ghi trùng), Trip Notes privacy, Export Preview privacy, Community Snapshot publish, Save và Copy Trip (0 Credit).

---

## 22. Kết quả Security Test

- Đã xác minh trong `Phase06cUtilitiesAndCommunityTest`:
  - Editor không thấy và không thể toggle `PERSONAL` checklist của Owner (`403`).
  - Editor không thấy `PERSONAL` note của Owner; Export Preview không rò rỉ `PERSONAL` note.
  - Phân công công việc cho member ngoài chuyến đi bị chặn (`400`).
  - Owner không thể đánh dấu đã đọc thông báo của Editor (`404`).
  - Người không phải tác giả không thể xóa bài viết cộng đồng (`403`).

---

## 23. Kết quả Browser Test

- **Trạng thái:** **BLOCKED**
- **Nguyên nhân:** Chrome Remote Debugging (`DevToolsActivePort`) chưa bật trên máy host nên không thể chạy kiểm thử trình duyệt tự động trên các viewport `390px / 768px / 1280px / 1440px`.
- **Kiểm tra tĩnh Frontend đã PASS:** `check:routes` (`216 màn hình · 269 file JSX · 793 liên kết nội bộ tĩnh · 0 lỗi`), `eslint .` (`0 errors`), `next build` (`Compiled successfully`).

---

## 24. Kết quả Production Build

- **Backend (`mvn clean test package`):** **PASS** — Đóng gói `TripMate/backend/target/tripmate-api-0.1.0-SNAPSHOT.jar` (`44/44` test PASS).
- **Frontend (`npm run build`):** **PASS** — Next.js 16.5.1 (Turbopack) biên dịch thành công trong `3.4s`, tạo đầy đủ route `/checklist`, `/notifications`, `/community` cùng toàn bộ route các Phase trước.

---

## 25. Các lỗi đã sửa trong Phase 06C

1. Đồng bộ Jackson 3 (`tools.jackson.databind.ObjectMapper` / `JsonNode`) theo chuẩn Spring Boot 4.1.2 trong `TripUtilitiesService` và `CommunityService`.
2. Sử dụng đúng phương thức `TripActivity.configureExtended(...)`, `LlmCompletionResult.rawContent()` và `AiUsageService.refundCredit(userId, cost)`.

---

## 26. Các chức năng chưa hoàn thành / thuộc phạm vi P1–P2

- **Xuất lịch trình sang `.ics` (Calendar) & CSV lịch trình:** Thuộc tùy chọn mở rộng; Phase 06C ưu tiên Export Preview + Print/Save PDF (đã hoàn thiện).
- **Badge số thông báo chưa đọc polling trên `WorkspaceTopbar`:** Notification Center `/notifications` đã hoạt động đầy đủ; có thể nối thêm badge polling nhẹ ở Phase tiếp theo nếu cần.
- **Chat nhóm, WebSocket, Email/Push Notification, Weather API, Admin Moderation nâng cao:** Thuộc phạm vi không triển khai / Phase 07A.

---

## 27. Các Blocker hiện tại

| Blocker | Ảnh hưởng | Hướng xử lý phía người dùng |
|---|---|---|
| **Docker Desktop đang tắt** | Chưa chạy được kiểm thử trực tiếp trên container PostgreSQL 17 (đã xác minh chuỗi Flyway `V1`–`V9` trên H2 `MODE=PostgreSQL`) | Khởi động Docker Desktop và chạy `docker compose up -d postgres`. |
| **Chrome DevTools chưa bật** | Chưa chạy được Browser Smoke Test tự động | Kiểm thử trực tiếp trên `http://localhost:3000/checklist`, `/notifications`, `/community`. |
| **Vertex AI trả `403 SERVICE_DISABLED`** | Chưa chạy được 1 request Live AI Checklist thật (đã kiểm chứng đầy đủ bằng Mock `LlmClient`) | Bật `aiplatform.googleapis.com` hoặc cập nhật `TRIPMATE_AI_KEY` trong `TripMate/.env`. |

---

## 28. Điều kiện bắt đầu Phase 07A

Phase 06C đã đạt toàn bộ tiêu chí MVP trên mã nguồn, Migration `V9`, Backend Tests (`44/44`) và Frontend Production Build. Trước khi sang **Phase 07A (Admin & Moderation / Hardening)**:

1. Khởi động Docker Desktop để xác minh toàn bộ chuỗi Flyway `V1` → `V9` trên PostgreSQL 17 thực tế.
2. Kiểm tra nhanh giao diện `/checklist` (4 tab), `/notifications` và `/community` trên trình duyệt.
