# PHASE 17.1C – COMPLETE COMMUNITY MODERATION MANAGEMENT

- **Ngày thực hiện:** 2026-12-23
- **Nhánh hiện tại:** `hardening/production-readiness` (chưa push / chưa deploy theo quy định)
- **Môi trường xác minh:** Spring Boot 4.1.2 (Java 21 target / JDK 23 runtime) + PostgreSQL 17.12 (`tripmate-postgres-1`, Flyway `v22`) + Next.js 16.5.1 (App Router, thuần React JSX — **0 file `.ts`/`.tsx`**)

---

## 1. Các chức năng đã kế thừa

- **Admin Layout & Navigation (Phase 14C & 17.1B):** Kế thừa hoàn toàn `AdminLayout`, `AdminSidebar`, `AdminTopbar`, Breadcrumb, Design System 2.0 (`#087F73` / `#142D29`) và cơ chế tải API độc lập theo từng tab (lazy-load chỉ khi mở `/admin?tab=moderation`).
- **Hệ thống Cộng đồng (`CommunityPost`, `CommunityPostReport`, `CommunityService`):** Kế thừa các trạng thái bài viết (`PUBLISHED`, `HIDDEN`, `REMOVED`), trạng thái báo cáo (`OPEN`, `REVIEWING`, `RESOLVED`, `DISMISSED`), snapshot lịch trình chia sẻ (`sharedSnapshotJson`) và endpoint legacy `POST /api/admin/reports/{reportId}/resolve` để không phá vỡ tương thích ngược.
- **Thông báo & Nhật ký quản trị (`NotificationService`, `AdminAuditLog`):** Kế thừa luồng thông báo in-app của người dùng và bảng `admin_audit_logs` (mở rộng tích hợp với `AdminAuditLog.jsx` của Phase 17.1B).
- **Bảo toàn các thay đổi chưa commit trước đó:** Giữ nguyên toàn bộ cải tiến giao diện Auth (`/login`, `/register`, `.tm-auth-*`) và toàn bộ 4 module tách biệt của Phase 17.1B (`AdminSystemHealth`, `AdminAuditLog`, `AdminUserManagement`, `AdminCreditManagement`). Không chỉnh sửa `.env` hay bất kỳ migration cũ `V1–V21` nào.

---

## 2. Các chức năng mới đã bổ sung

### 2.1. Dashboard Kiểm duyệt Cộng đồng (`AdminCommunityModeration.jsx`)
- **6 thẻ KPI dữ liệu thật từ PostgreSQL (`COUNT` trực tiếp ở DB):**
  1. Tổng báo cáo (`totalReports`)
  2. Chờ xử lý (`pendingPostGroups` / `openReports`)
  3. Đang xem xét (`reviewingPostGroups` / `reviewingReports`)
  4. Đã xử lý (`resolvedReports`)
  5. Đã bác bỏ (`dismissedReports`)
  6. Bài viết đang bị ẩn (`hiddenPosts`)
- **7 tab nghiệp vụ:** `Tất cả báo cáo`, `Chờ xử lý`, `Đang xem xét`, `Đã xử lý`, `Đã bác bỏ`, `Bài viết đã ẩn`, `Tất cả bài viết`.
- **8 bộ lọc & sắp xếp server-side:** Tìm theo tiêu đề, mã bài viết (`#ID`), tác giả (tên/email), trạng thái bài viết, danh mục vi phạm (8 nhóm chuẩn), từ ngày, đến ngày, sắp xếp theo ngày báo cáo mới nhất / cũ nhất hoặc số lượt báo cáo cao nhất.
- **Gom nhóm theo bài viết (Post-grouped Queue):** Mỗi bài viết hiển thị 1 dòng duy nhất kèm tổng số lượt báo cáo đang mở & tổng lịch sử báo cáo, không lặp nhiều dòng rời rạc cho cùng một bài viết. Hỗ trợ bảng Desktop và thẻ Mobile/Tablet responsive kèm `<TravelImage>`.

### 2.2. Drawer Kiểm tra Chi tiết & Quy trình Xử lý 4 Phần (Sections A–D)
- **Khu vực A – Nội dung bài viết:** Ảnh bìa, tiêu đề, điểm đến, thời lượng, ngân sách tham khảo, nhãn chia sẻ, toàn bộ nội dung bài viết và **snapshot lịch trình đã chia sẻ công khai** (tuyệt đối không đọc bảng `trips` riêng tư của người dùng).
- **Khu vực B – Thông tin tác giả:** Họ tên, email, trạng thái tài khoản, tổng số bài đăng cộng đồng, **số lần vi phạm đã xác nhận**, lịch sử kiểm duyệt gần đây của tác giả và nút mở trực tiếp hồ sơ người dùng `/admin?tab=users&userId={authorId}` (tự động mở Drawer chi tiết người dùng).
- **Khu vực C – Danh sách báo cáo ẩn danh:** Hiển thị danh mục vi phạm, mô tả chi tiết, thời điểm gửi và trạng thái từng báo cáo với nhãn ẩn danh (`Người báo cáo ẩn danh #1, #2...`) — ẩn hoàn toàn `reporterUserId`, tên và email người báo cáo để tránh lộ danh tính.
- **Khu vực D – Form quyết định kiểm duyệt chuẩn hóa:**
  - 6 hành động nghiệp vụ:
    1. `MARK_REVIEWING` — Đánh dấu đang xem xét
    2. `DISMISS_REPORTS` — Bác bỏ báo cáo (tự khôi phục bài bị hệ thống tạm ẩn tự động)
    3. `WARN_AUTHOR` — Cảnh báo tác giả (xác nhận vi phạm, giữ bài hiển thị hoặc yêu cầu lưu ý)
    4. `HIDE_POST` — Ẩn bài viết khỏi cộng đồng
    5. `REMOVE_POST` — Gỡ bài viết vi phạm nghiêm trọng (**soft-remove**, có bước xác nhận lần 2 tránh thao tác nhầm)
    6. `RESTORE_POST` — Khôi phục bài viết từng bị Admin/Hệ thống ẩn hoặc gỡ
  - Tách biệt rõ **`publicReason` (Lý do gửi tới tác giả, bắt buộc >= 5 ký tự)** và **`internalNote` (Ghi chú nội bộ chỉ Admin xem, không bao giờ gửi cho user)**.
  - Hiển thị đầy đủ **Timeline lịch sử kiểm duyệt của bài viết** ở cuối Drawer.

### 2.3. Nâng cấp Form Báo cáo Cộng đồng phía Người dùng (`CommunityContent.jsx`)
- Bổ sung bộ chọn **8 danh mục vi phạm chuẩn** (`ViolationCategory`):
  - `SPAM_ADS` (Spam / Quảng cáo trái phép)
  - `SCAM_FRAUD` (Lừa đảo / Chèo kéo đặt dịch vụ không minh bạch)
  - `MISLEADING_INFO` (Thông tin sai lệch về địa điểm / chi phí)
  - `OFFENSIVE_LANGUAGE` (Ngôn từ xúc phạm / Công kích cá nhân)
  - `INAPPROPRIATE_CONTENT` (Nội dung phản cảm / Không phù hợp)
  - `PRIVACY_VIOLATION` (Tiết lộ thông tin cá nhân trái phép)
  - `COPYRIGHT_VIOLATION` (Vi phạm bản quyền hình ảnh / bài viết)
  - `OTHER` (Vi phạm khác)
- Cho phép nhập mô tả chi tiết kèm thông báo phản hồi trung thực khi bài viết đạt ngưỡng tự động tạm ẩn chờ Admin kiểm tra.

### 2.4. Cơ chế Tự động Bảo vệ Cộng đồng & Chống Lạm dụng Báo cáo (`CommunityService.java`)
- **Giới hạn chống spam báo cáo:** Tối đa `COMMUNITY_MAX_REPORTS_PER_USER_HOUR` (mặc định `10` báo cáo/người/giờ, cấu hình qua biến môi trường).
- **Chống báo cáo trùng trong cùng đợt kiểm duyệt:** Mỗi user chỉ gửi được 1 báo cáo cho 1 bài viết trong cùng `moderationCycle` (khóa bi quan `PESSIMISTIC_WRITE` chống race condition).
- **Tự động tạm ẩn an toàn:** Khi số báo cáo hợp lệ trong đợt hiện tại đạt `COMMUNITY_AUTO_HIDE_REPORT_THRESHOLD` (mặc định `3`), hệ thống tự động chuyển bài sang `HIDDEN` với `hiddenSource = "AUTO_REPORT"`, `moderationState = "PENDING"` và thông báo cho tác giả (không bao giờ tự động xóa cứng hoặc `REMOVED` khi chưa có Admin xét duyệt). Các báo cáo cũ đã `DISMISSED` ở đợt trước không bị cộng dồn sai vào đợt mới.

---

## 3. Các lỗi & lỗ hổng nghiệp vụ đã sửa

1. **Loại bỏ hoàn toàn `findAll()` lọc trong bộ nhớ:** Toàn bộ thống kê (`getStats`) và danh sách hàng đợi (`listQueue`) chuyển sang truy vấn `COUNT` / `JpaSpecificationExecutor<CommunityPost>` + `Pageable` trực tiếp tại PostgreSQL.
2. **Vá lỗ hổng tác giả tự sửa / tự bật lại bài đang bị kiểm duyệt (`POST_MODERATION_LOCKED`):** Trước đây tác giả có thể gọi API cập nhật bài viết để đổi trạng thái về `PUBLISHED` dù bài đang bị Admin ẩn/gỡ. Hiện tại `CommunityService` chặn `HTTP 403 POST_MODERATION_LOCKED` khi bài ở trạng thái `REMOVED`, `REVIEWING`, hoặc `HIDDEN` bởi `ADMIN` / `AUTO_REPORT`.
3. **Bảo vệ quyền riêng tư bài viết do chính tác giả tự ẩn/xóa:** Phân biệt rõ `hiddenSource` / `removedSource` (`AUTHOR` vs `ADMIN` vs `AUTO_REPORT`). Admin **không thể dùng `RESTORE_POST`** để ép công khai lại bài viết mà chính tác giả đã tự ẩn hoặc tự xóa (`CANNOT_RESTORE_AUTHOR_REMOVED_POST` / `CANNOT_RESTORE_AUTHOR_HIDDEN_POST`).
4. **Xóa bỏ lý do giả lập cứng `"Xử lý từ Admin Console:"`:** Server kiểm tra bắt buộc `publicReason` thực tế (`>= 5` ký tự) và từ chối chuỗi hardcode cũ.
5. **Thay thế ràng buộc Unique toàn cục gây kẹt báo cáo các đợt sau:** Migration `V22` thay `uk_comm_report_post_user (post_id, reporter_user_id)` bằng `uk_comm_report_post_user_cycle (post_id, reporter_user_id, moderation_cycle)` để sau khi một đợt báo cáo được xử lý/bác bỏ và tăng `moderation_cycle`, người dùng vẫn có thể báo cáo nếu bài viết tái phạm sau đó.
6. **Chống ghi đè đồng thời giữa nhiều Admin:** Áp dụng `@Version` (`expectedVersion` -> `HTTP 409 MODERATION_CONFLICT`) kết hợp `idempotencyKey` (`uk_comm_mod_action_idem`) chống bấm đúp.

---

## 4. Thay đổi Database (`V22__phase17_1c_community_moderation.sql`)

Đã áp dụng thành công lên **PostgreSQL 17.12** (`flyway_schema_history` version `22`, thời gian chạy `0.125s`, không sửa `V1–V21`):

- **Bảng `community_posts`:** Bổ sung `hidden_source VARCHAR(20)`, `removed_source VARCHAR(20)`, `moderation_state VARCHAR(20) NOT NULL DEFAULT 'CLEAN'`, `moderation_cycle INT NOT NULL DEFAULT 1`, `active_report_count INT NOT NULL DEFAULT 0`, `last_reported_at TIMESTAMPTZ`, `last_violation_category VARCHAR(40)`, `version BIGINT NOT NULL DEFAULT 0`, cùng các index phục vụ lọc/sắp xếp hàng đợi (`idx_comm_posts_mod_queue`, `idx_comm_posts_last_reported`). Backfill đầy đủ dữ liệu hiện có.
- **Bảng `community_post_reports`:** Bổ sung `violation_category VARCHAR(40) NOT NULL DEFAULT 'OTHER'`, `moderation_cycle INT NOT NULL DEFAULT 1`; thay constraint `uk_comm_report_post_user` bằng `uk_comm_report_post_user_cycle (post_id, reporter_user_id, moderation_cycle)` và index `idx_comm_reports_post_status`, `idx_comm_reports_category_status`.
- **Bảng mới `community_moderation_actions`:** Lưu lịch sử hành động kiểm duyệt cấp bài viết & tác giả (`post_id`, `author_user_id`, `admin_user_id`, `action_type`, `violation_category`, `previous_post_status`, `new_post_status`, `previous_report_status`, `new_report_status`, `affected_report_ids`, `public_reason`, `internal_note`, `violation_confirmed`, `idempotency_key`, `created_at`).

---

## 5. Thay đổi API

| Method & Endpoint | Quyền | Mô tả |
|---|---|---|
| `GET /api/admin/community/moderation/stats` | `ADMIN` | Thống kê 6 chỉ số KPI kiểm duyệt bằng truy vấn `COUNT` trực tiếp từ DB |
| `GET /api/admin/community/moderation/queue` | `ADMIN` | Danh sách hàng đợi kiểm duyệt gom theo bài viết, hỗ trợ 7 `tab`, 8 bộ lọc/sắp xếp và phân trang `page`, `size` tại DB |
| `GET /api/admin/community/moderation/posts/{postId}` | `ADMIN` | Chi tiết bài viết, snapshot chia sẻ công khai, thống kê vi phạm của tác giả, danh sách báo cáo ẩn danh và lịch sử kiểm duyệt |
| `POST /api/admin/community/moderation/posts/{postId}/actions` | `ADMIN` (+ CSRF) | Thực thi quyết định kiểm duyệt (`MARK_REVIEWING`, `DISMISS_REPORTS`, `WARN_AUTHOR`, `HIDE_POST`, `REMOVE_POST`, `RESTORE_POST`) kèm kiểm tra `expectedVersion`, `idempotencyKey`, gửi thông báo cho tác giả và ghi `AdminAuditLog` |
| `POST /api/community/posts/{postId}/report` | Authenticated User (+ CSRF) | Mở rộng nhận thêm `category` (`ViolationCategory`), áp dụng rate limit theo giờ, khóa theo `moderationCycle` và tự động tạm ẩn khi chạm ngưỡng |

---

## 6. Kết quả Kiểm thử `TEST 01` – `TEST 20` và Build/Lint

### 6.1. Lệnh Build & Test Thực tế
- **Backend Automated Tests (`mvn -B clean test`):**
  - `Tests run: 105, Failures: 0, Errors: 0, Skipped: 0 — BUILD SUCCESS` (bao gồm `Phase171cCommunityModerationTest` kiểm thử tích hợp end-to-end toàn bộ luồng kiểm duyệt).
- **Frontend Unit & Boundary Tests (`npm test`):**
  - `tests 13, pass 13, fail 0` (bao gồm `frontend/tests/community-moderation.test.mjs`).
- **Frontend Route Integrity (`npm run check:routes`):**
  - `216 màn hình · 332 file JSX · 841 liên kết nội bộ tĩnh đã kiểm tra · 0 lỗi`.
- **Frontend Lint (`npm run lint`):**
  - `0 errors` (229 warnings cũ, 0 lỗi/warning mới).
- **Frontend Production Build (`npm run build`):**
  - `Compiled successfully in 4.5s · Generating static pages (51/51)`.
- **Kiểm tra `.ts` / `.tsx`:**
  - `0` file TypeScript/TSX trong `frontend/src`.
- **Xác minh PostgreSQL 17.12 thực tế:**
  - Flyway áp dụng sạch `V22__phase17_1c_community_moderation.sql` (`version 22`, `success = true`), `/api/health` trả `{"status":"UP","database":"UP","databaseProduct":"PostgreSQL"}`, `/api/admin/community/moderation/stats` qua proxy trả `HTTP 401` đúng chuẩn khi chưa đăng nhập.

### 6.2. Bảng Trạng thái Chi tiết `TEST 01` – `TEST 20`

| Mã Test | Nội dung kiểm thử | Trạng thái | Bằng chứng xác minh |
|---|---|---|---|
| **TEST 01** | User báo cáo bài viết cộng đồng kèm danh mục vi phạm & mô tả | **PASS** | `Phase171cCommunityModerationTest` (bước 1) |
| **TEST 02** | Chặn 1 user gửi báo cáo trùng cho cùng bài viết trong cùng đợt kiểm duyệt (`409`) | **PASS** | `Phase171cCommunityModerationTest` (bước 2) + constraint `uk_comm_report_post_user_cycle` |
| **TEST 03** | Nhiều user báo cáo chạm ngưỡng (`>= 3`) tự động tạm ẩn (`AUTO_REPORT`) & thông báo tác giả | **PASS** | `Phase171cCommunityModerationTest` (bước 3) |
| **TEST 04** | Thống kê KPI Moderation hiển thị đúng số liệu thật từ DB | **PASS** | `Phase171cCommunityModerationTest` (bước 4) |
| **TEST 05** | Tìm kiếm, lọc theo tab/danh mục/trạng thái/tác giả & phân trang server-side | **PASS** | `Phase171cCommunityModerationTest` (bước 5) |
| **TEST 06** | Admin mở chi tiết kiểm duyệt: có snapshot công khai, thống kê tác giả, ẩn danh hoàn toàn người báo cáo | **PASS** | `Phase171cCommunityModerationTest` (bước 6) + `community-moderation.test.mjs` |
| **TEST 07** | Admin chuyển trạng thái `MARK_REVIEWING` | **PASS** | `Phase171cCommunityModerationTest` (bước 7) |
| **TEST 08** | Admin bác bỏ báo cáo (`DISMISS_REPORTS`) -> tự khôi phục bài bị auto-hide & không cộng dồn báo cáo cũ sang đợt mới | **PASS** | `Phase171cCommunityModerationTest` (bước 8) |
| **TEST 09** | Admin cảnh báo tác giả (`WARN_AUTHOR`) -> tăng số lần vi phạm xác nhận & gửi thông báo | **PASS** | `Phase171cCommunityModerationTest` (bước 9) |
| **TEST 10** | Admin ẩn bài viết (`HIDE_POST`) -> bài biến mất khỏi feed công khai | **PASS** | `Phase171cCommunityModerationTest` (bước 10) |
| **TEST 11** | Tác giả không thể tự sửa hoặc tự bật lại bài viết đang bị Admin ẩn/kiểm duyệt (`403 POST_MODERATION_LOCKED`) | **PASS** | `Phase171cCommunityModerationTest` (bước 11) |
| **TEST 12** | Admin khôi phục bài viết (`RESTORE_POST`) & chặn khôi phục bài do chính tác giả tự xóa/ẩn | **PASS** | `Phase171cCommunityModerationTest` (bước 12 & 12b) |
| **TEST 13** | Admin gỡ bài viết (`REMOVE_POST` soft-remove) & lưu lịch sử | **PASS** | `Phase171cCommunityModerationTest` (bước 13) |
| **TEST 14** | Hệ thống thông báo cho tác giả có `publicReason`, tuyệt đối không rò rỉ `internalNote` hay danh tính người báo cáo | **PASS** | `Phase171cCommunityModerationTest` (bước 14) |
| **TEST 15** | Ghi đầy đủ `AdminAuditLog` cho mọi quyết định kiểm duyệt | **PASS** | `Phase171cCommunityModerationTest` (bước 15) |
| **TEST 16** | User thường bị chặn `HTTP 403` trên toàn bộ `/api/admin/community/moderation/**` | **PASS** | `Phase171cCommunityModerationTest` (bước 16) |
| **TEST 17** | Bắt buộc CSRF token trên `POST` thực thi kiểm duyệt (`403` khi thiếu CSRF) | **PASS** | `Phase171cCommunityModerationTest` (bước 17) |
| **TEST 18** | Xử lý đồng thời 2 Admin (`expectedVersion` stale -> `HTTP 409 MODERATION_CONFLICT`) & `idempotencyKey` | **PASS** | `Phase171cCommunityModerationTest` (bước 18) |
| **TEST 19** | Kiểm thử hiển thị trực quan trên trình duyệt Desktop / Tablet / Mobile | **PENDING CHROME REMOTE DEBUGGING** | Code responsive (bảng Desktop + thẻ Mobile + Drawer `max-w-3xl` cuộn độc lập) đã kiểm tra qua `npm run build` & unit test; Chrome local của máy hiện chưa bật `chrome://inspect/#remote-debugging` (`Could not find DevToolsActivePort`) nên không đánh dấu PASS giả |
| **TEST 20** | Tải lại trang (F5) trên trình duyệt thật giữ đúng dữ liệu từ PostgreSQL | **PENDING CHROME REMOTE DEBUGGING** | Dữ liệu lưu thật trong PostgreSQL 17.12 (`flyway v22`) và URL `/admin?tab=moderation` đã trả `HTTP 200`, nhưng bước bấm F5 chụp ảnh trực tiếp trên Chrome chờ bật `chrome://inspect/#remote-debugging` |

---

## 7. Trạng thái Ảnh chụp Trình duyệt (Screenshots)

- **Trạng thái trung thực:** Chưa chụp được ảnh trình duyệt trực tiếp trong phiên này vì Chrome trên máy chưa bật cổng gỡ lỗi từ xa (`Could not connect to Chrome... Cause: Could not find DevToolsActivePort for chrome at C:\Users\LE DONG\AppData\Local\Google\Chrome\User Data\DevToolsActivePort`).
- **Cách kiểm tra ngay:** Cả Backend (`http://127.0.0.1:8080`, PostgreSQL 17.12) và Frontend (`http://localhost:3000`) hiện đang chạy sẵn. Bạn có thể mở trực tiếp `http://localhost:3000/admin?tab=moderation` bằng tài khoản Admin để trải nghiệm đầy đủ, hoặc bật `chrome://inspect/#remote-debugging` nếu muốn chụp bộ ảnh tự động.

---

## 8. Những vấn đề còn tồn tại

- Không còn lỗi build, lint, migration hay logic kiểm duyệt Backend/Frontend.
- Duy nhất bước chụp ảnh trình duyệt tự động (`TEST 19`, `TEST 20`) đang chờ quyền kết nối `chrome://inspect/#remote-debugging` trên trình duyệt Chrome của máy local.
