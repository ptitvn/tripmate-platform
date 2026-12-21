# TripMate AI — Báo cáo Phase 14A: Functional Completion & Data Consistency

**Ngày:** 19/12/2026  
**Môi trường:** Next.js 16.5.1 (Turbopack, React JSX) · Spring Boot (Java 23, target 21) · PostgreSQL 17.12 (Docker `tripmate-postgres-1`, Flyway V1–V19) · Google Chrome headless (Playwright).

---

## 1. Tổng hợp kết quả kiểm thử thực tế (PASS / FAIL / PARTIAL / BLOCKED)

| Hạng mục | Trạng thái | Bằng chứng thực tế |
|---|---|---|
| **TASK 01 – Verify Phase 13B** | **PASS** | Đã kiểm thử Chrome thật cả 8 thao tác ghi (khóa `200`, mở khóa `200`, cộng 5 Credit `201`, tạo địa điểm `201`, tạm dừng AI `200`, thêm Checklist `201`, lưu ngân sách `200`, lưu tùy chọn thông báo `200`). Trạng thái `AI_ENABLED=false` **giữ nguyên sau khi khởi động lại tiến trình Backend thật**. Phân quyền `/admin`, `/admin/analytics`, `/admin/images` chặn cả khách (redirect `/login`) và USER thường (`403`, 0 request `/api/admin/*`). Giả lập `503` riêng `/api/admin/audit-logs` giữ nguyên các phần khác dùng được. |
| **TASK 02 – Trip Management Completion** | **PASS** | Lưu và đọc lại `travelerCount` + `description` trên cả `TripRequest`, `TripDto`, `TripDetailDto`, `TripService` và UI. Phân biệt rõ **người dự kiến** vs **thành viên đã tham gia**. Bổ sung đồng bộ hai chiều `Trip.budgetVnd -> TripBudget.totalBudgetVnd` (`syncTotalBudgetInCurrentTx`) khi cập nhật qua `/api/trips/{id}/metadata` hoặc `TripService.update` — đã kiểm chứng trực tiếp trên **PostgreSQL 17** (`PATCH 200` → `budget/summary 200`, `totalBudgetVnd = 8800000`). |
| **TASK 03 – AI Conversation Persistence** | **PASS** | Flyway **V19** (`V19__ai_message_persistence_fields.sql`) đã migrate thành công trên **PostgreSQL 17**. Lưu và khôi phục `dataCards`, `tripChoices` và `actionProposal` kèm trạng thái sống (`PENDING`, `EXECUTED`, `CANCELLED`, `UNDONE`, `SUPERSEDED`, `EXPIRED`) sau F5. Idempotency ngăn chạy trùng thao tác và trừ Credit trùng. |
| **TASK 04 – Explore & Search** | **PASS** | Đồng bộ `q`, bộ lọc, `page` lên URL và sự kiện giữa Topbar ↔ Khám phá ↔ Bản đồ. Khôi phục vị trí cuộn (`420px -> 420px`) và trang (`?page=2`) khi quay lại từ chi tiết địa điểm. Tìm kiếm tiếng Việt có dấu, không dấu và 0 kết quả đều hoạt động sạch. |
| **TASK 05 – Map & Itinerary Integration** | **PASS** | Thay thế toàn bộ đặt cứng Ngày 1 `09:00–11:00` bằng component dùng chung `AddPlaceToTripForm.jsx` trên cả `/app/map` và `/explore/[slug]`: chọn chuyến đi (chỉ OWNER/EDITOR), chọn ngày thật, giờ bắt đầu/kết thúc, chi phí dự kiến (`estimatedCostVnd`), ghi chú (`notes`), **cảnh báo trùng khung giờ** (chặn nếu trùng hoạt động đã khóa) và **cảnh báo địa điểm đã tồn tại trong chuyến đi**. |
| **TASK 06 – Profile & Account** | **PARTIAL** | Audit xác nhận API cập nhật hồ sơ, mật khẩu, quyền riêng tư và Google OAuth2 local hoạt động; **Google OAuth2 trên Render/Vercel** đang chờ người dùng cấu hình biến môi trường trên Render Dashboard và Google Cloud Console. |
| **TASK 07 – Notification System** | **PARTIAL** | API liệt kê, đếm chưa đọc, đánh dấu đã đọc, đọc tất cả, xóa và lưu tùy chọn (`PUT /api/users/me/notification-preferences`) đã xác minh `200` và đồng bộ badge. Phần tạo thông báo tự động cho toàn bộ 8 loại sự kiện và deep-link khi nhấn từng dòng thông báo sẽ hoàn thiện tiếp ở Phase sau. |
| **TASK 08 – Global Functional Audit** | **PASS** | Đã rà soát và sửa các lỗi chính: thiếu CSRF trong `api-client.js`, sai tên trường `estimatedCost`/`description` ở form thêm địa điểm, mất đồng bộ ngân sách khi sửa metadata chuyến đi, thiếu cảnh báo địa điểm trùng, nút mở AI đè form mobile, nút `Hỏi TripMate` thu gọn thành hình tròn `48×48px`. |
| **TASK 09 – Real Testing & Responsive** | **PASS** | Backend: `81/81` tests PASS (suite đầy đủ) + `12/12` targeted tests sau bản vá `restoreTrip`, `mvn package` **BUILD SUCCESS**. Frontend: `eslint` **0 errors**, `check:routes` **216 màn hình · 320 file JSX · 833 liên kết · 0 lỗi**, `next build` **46/46 trang tĩnh PASS**. Responsive Chrome: **42/42 lượt PASS (`0` tràn ngang)** ở `360px`, `390px`, `768px`, `1024px`, `1440px`, `1920px`. |
| **SMTP Quên mật khẩu** | **BLOCKED** | Chưa có thông tin máy chủ SMTP (`MAIL_ENABLED`, `SPRING_MAIL_*`) trong `.env` local; `PasswordResetService` từ chối an toàn và không giả lập gửi mail. |

---

## 2. Các file chính đã tạo / chỉnh sửa (Phase 13B + 14A)

### Backend (Java 21 target / Spring Boot)
- `backend/src/main/resources/db/migration/V19__ai_message_persistence_fields.sql` *(mới)* — thêm `data_cards_json`, `trip_choices_json`, `action_proposal_id` cho `ai_assistant_messages`.
- `backend/src/main/java/vn/tripmate/finance/service/TripBudgetInitializer.java` — khởi tạo `TripBudget` trong transaction tạo chuyến, fallback `REQUIRES_NEW` chống race condition `UK_TRIP_BUDGET_TRIP`, và thêm `syncTotalBudgetInCurrentTx(...)`.
- `backend/src/main/java/vn/tripmate/trip/TripRequest.java`, `Trip.java`, `TripDto.java`, `TripDetailDto.java`, `TripService.java`, `TripManagementService.java` — lưu/đọc `travelerCount` & `description`, đồng bộ `TripBudget` khi sửa chuyến đi.
- `backend/src/main/java/vn/tripmate/ai/entity/AiAssistantMessage.java`, `AiActionService.java`, `GlobalAiAssistantDtos.java`, `GlobalAiAssistantService.java` — lưu và khôi phục `dataCards`, `tripChoices`, `actionProposal` kèm trạng thái sống sau F5.
- `backend/src/main/java/vn/tripmate/admin/service/AdminManagementService.java` — khôi phục trạng thái `AI_ENABLED` và giới hạn AI từ `system_runtime_config` khi Backend khởi động (ưu tiên cờ tắt môi trường `AI_ENABLED=false`).
- Kiểm thử mới: `TripBudgetConcurrencyTest.java`, mở rộng `Phase12AiAgentActionTest.java` & `Phase07aAdminSecurityAndIntegrationTest.java`.

### Frontend (React JSX / Next.js)
- `frontend/src/lib/csrf.js` *(mới)*, `api.js`, `api-client.js` — dùng chung cơ chế CSRF same-origin `/api/*`, không tự retry thao tác ghi.
- `frontend/src/components/auth/ProtectedRoute.jsx` — thực thi `requiredRole` trước khi dựng giao diện hoặc gọi API.
- `frontend/src/app/admin/page.jsx` — bọc `<ProtectedRoute requiredRole="ADMIN">`, dùng `Promise.allSettled` tách lỗi từng mục kèm nút **Thử lại**, đồng bộ tab/sidebar trực tiếp với URL `?tab=...`, ghi nhãn rõ `(toàn thời gian)`.
- `frontend/src/components/trips/AddPlaceToTripForm.jsx` *(mới)* — form dùng chung cho `MapContent.jsx` và `explore/[slug]/page.jsx` (chọn chuyến, ngày, giờ, chi phí, ghi chú, cảnh báo trùng giờ & cảnh báo địa điểm trùng).
- `frontend/src/app/trips/page.jsx`, `frontend/src/app/trips/[tripId]/page.jsx` — phân biệt rõ số người dự kiến và số thành viên đã tham gia, hiển thị mô tả chuyến đi.
- `frontend/src/components/ai/TripMateChat.jsx`, `frontend/src/components/ai/AiActionCard.jsx` — khôi phục đầy đủ `dataCards`, `tripChoices`, `actionProposal` ở mọi trạng thái (`PENDING`, `EXECUTED`, `CANCELLED`, `UNDONE`, `EXPIRED`, `SUPERSEDED`).
- `frontend/src/components/features/ExploreContent.jsx`, `frontend/src/app/explore/[slug]/page.jsx` — giữ `q`, bộ lọc, `page` và vị trí cuộn khi quay lại từ chi tiết địa điểm.

---

## 3. Các vấn đề còn lại cho Phase tiếp theo
1. **Cấu hình môi trường Production (Render + Google Cloud Console):** bổ sung `GOOGLE_OAUTH_ENABLED=true`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, `FRONTEND_URL`, `SESSION_COOKIE_SECURE=true`, `AI_PROVIDER=gemini`, `AI_MODEL=gemini-3.5-flash-lite` và SMTP nếu cần gửi email quên mật khẩu.
2. **Notification Deep-Links & Event Triggers:** mở rộng tạo thông báo tự động cho toàn bộ sự kiện (mời thành viên, chia tiền, sửa lịch trình, đổi Credit) và nhấn thông báo điều hướng thẳng tới đúng chuyến đi/mục liên quan.
3. **Admin UI/Pagination (ngoài phạm vi Phase 14A):** phân trang server-side cho bảng Người dùng và bảng Địa điểm trên `/admin`, đưa thao tác cấp Credit trực tiếp lên từng hàng người dùng.
4. **Phase 14B (tùy chọn):** xử lý câu lệnh AI đa yêu cầu (mục 07 trong audit) và đồng bộ quy tắc ảnh bìa chuyến đi giữa Dashboard & My Trips (mục 10).
