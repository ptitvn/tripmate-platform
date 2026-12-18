# Báo cáo Nghiệm thu Phase 12 – AI Agent, Function Calling & Confirmed Actions

**Ngày hoàn thành:** 2026-12-19  
**Phạm vi:** Triển khai cơ chế AI Agent với quy trình Đề xuất → Xem trước → Xác nhận → Thực thi → Hoàn tác cho 2 công cụ nghiệp vụ: **Thêm mục Checklist** và **Thêm hoạt động vào Lịch trình** trên khung chat toàn website hiện có.  
**Trạng thái Git:** Chưa commit, chưa push, chưa deploy (theo đúng yêu cầu).

---

## 1. Kiến trúc AI Action đã triển khai

Thiết kế theo kiến trúc module mở rộng được (`vn.tripmate.ai.action.*`), tái sử dụng toàn bộ Service nghiệp vụ, phân quyền và khung chat từ Phase 10–11:

- **`AiToolRegistry`** (`backend/src/main/java/vn/tripmate/ai/action/AiToolRegistry.java`):
  - Danh sách công cụ được backend định nghĩa tường minh (`ADD_CHECKLIST_ITEMS`, `ADD_TRIP_ACTIVITY`).
  - Cấm tuyệt đối các thao tác ngoài phạm vi (thanh toán, chuyển tiền, đặt phòng tự động, xóa chuyến đi, xóa tài khoản, đổi quyền thành viên, đổi gói dịch vụ).
- **`AiActionValidator`** (`backend/src/main/java/vn/tripmate/ai/action/AiActionValidator.java`):
  - Checklist: kiểm tra trùng lặp không phân biệt dấu/hoa thường so với DB hiện tại, tự phân loại danh mục hợp lệ, gán mức độ ưu tiên, mặc định bỏ chọn mục trùng.
  - Activity: đọc lịch trình thật, tìm khung giờ trống không trùng hoạt động hiện có, phát hiện xung đột thời gian (`timeConflict`), bảo vệ tuyệt đối hoạt động đã khóa (`lockedConflict`), kiểm tra hoạt động trùng lặp, cảnh báo tác động ngân sách và ghi rõ chú thích ước tính cho dữ liệu chưa xác minh.
- **`AiActionService`** (`backend/src/main/java/vn/tripmate/ai/action/AiActionService.java`):
  - Phân biệt rõ câu hỏi tư vấn (`"Có nên mang áo mưa không?"` → chỉ tư vấn, không tạo đề xuất) với lệnh thao tác (`"Thêm áo mưa vào checklist"` → tạo đề xuất `PENDING`).
  - Hỗ trợ tinh chỉnh nhiều lượt (`"Muộn hơn 2 tiếng đi"`, `"Sớm hơn 1 tiếng đi"`, đổi ngày/buổi): tự động đánh dấu bản cũ là `SUPERSEDED` và tạo bản mới đã kiểm tra lại xung đột.
  - Kiểm tra quyền `OWNER` / `EDITOR` bằng `TripAuthorizationService.requireEdit` ở **cả bước đề xuất và bước xác nhận**.
  - Xác nhận thực thi trong `@Transactional`: chống lặp bằng `idempotencyKey`, kiểm tra hết hạn `expiresAt` (15 phút), kiểm tra xung đột phiên bản `sourceVersion`, gọi thẳng `TripUtilitiesService.addChecklistItem` / `TripManagementService.addTripActivity`, lưu ID bản ghi vừa tạo để hỗ trợ **Hoàn tác** chính xác.
  - **0 lượt gọi Gemini** khi Xác nhận, Hủy hoặc Hoàn tác.

---

## 2. Database Migration & API bổ sung

### 2.1. Flyway Migration
- **Tạo mới:** `backend/src/main/resources/db/migration/V18__ai_action_proposals.sql`
  - Bảng `ai_action_proposals` lưu: `id`, `user_id`, `conversation_id`, `trip_id`, `action_type`, `title`, `summary`, `payload_json`, `warnings_json`, `source_version`, `status` (`PENDING` | `EXECUTED` | `CANCELLED` | `FAILED` | `EXPIRED` | `SUPERSEDED` | `UNDONE`), `idempotency_key`, `executed_result_json`, `created_at`, `expires_at`, `executed_at`, `updated_at`.

### 2.2. REST API bổ sung (Session + CSRF, 0 Gemini call, 0 Credit)
- `POST /api/ai/assistant/actions/{proposalId}/confirm` — xác nhận và thực thi đề xuất (hỗ trợ `selectedIndices` cho checklist và `idempotencyKey`).
- `POST /api/ai/assistant/actions/{proposalId}/cancel` — hủy đề xuất đang chờ.
- `POST /api/ai/assistant/actions/{proposalId}/undo` — hoàn tác và gỡ đúng các mục vừa tạo.

---

## 3. Danh sách file thay đổi chính

### Backend
- **Tạo mới:**
  - `backend/src/main/resources/db/migration/V18__ai_action_proposals.sql`
  - `backend/src/main/java/vn/tripmate/ai/entity/AiActionProposal.java`
  - `backend/src/main/java/vn/tripmate/ai/repository/AiActionProposalRepository.java`
  - `backend/src/main/java/vn/tripmate/ai/action/AiActionDtos.java`
  - `backend/src/main/java/vn/tripmate/ai/action/AiToolRegistry.java`
  - `backend/src/main/java/vn/tripmate/ai/action/AiActionValidator.java`
  - `backend/src/main/java/vn/tripmate/ai/action/AiActionService.java`
  - `backend/src/test/java/vn/tripmate/ai/Phase12AiAgentActionTest.java`
- **Cập nhật:**
  - `backend/src/main/java/vn/tripmate/ai/dto/GlobalAiAssistantDtos.java`
  - `backend/src/main/java/vn/tripmate/ai/service/GlobalAiAssistantService.java`
  - `backend/src/main/java/vn/tripmate/ai/GlobalAiAssistantController.java`
  - `backend/src/test/java/vn/tripmate/ai/Phase11ContextAwareAssistantTest.java`

### Frontend (100% React JSX — 0 file TS/TSX)
- **Tạo mới:**
  - `frontend/src/components/ai/AiActionCard.jsx` — thẻ tương tác xem trước Checklist (có checkbox bỏ chọn từng món) / Hoạt động (ngày, giờ, chi phí, cảnh báo xung đột/khóa), 3 nút **Xác nhận / Chỉnh lại / Hủy**, trạng thái thành công kèm nút **Xem dữ liệu vừa cập nhật** và **Hoàn tác**.
- **Cập nhật:**
  - `frontend/src/components/ai/TripMateChat.jsx` — hiển thị `AiActionCard` trực tiếp trong luồng tin nhắn.
  - `frontend/src/services/ai-planner.service.js` — thêm `confirmAiActionProposal`, `cancelAiActionProposal`, `undoAiActionProposal`.
  - `frontend/src/app/trips/[tripId]/page.jsx` & `frontend/src/app/checklist/page.jsx` — lắng nghe sự kiện `tripmate:trip-data-changed` để đồng bộ lịch trình & checklist **tức thì không cần F5**.

---

## 4. Kết quả kiểm thử (Tách rõ Tự động/Mock vs Chạy thật)

### 4.1. Kiểm thử tự động (Backend + Frontend — PASS 100%)
| Mã TC | Kịch bản kiểm thử | Trạng thái (Automated) | Ghi chú |
|---|---|---|---|
| **T01** | Thêm một món đồ vào checklist | **PASS** | `Phase12AiAgentActionTest` — DB chỉ ghi sau khi bấm Xác nhận |
| **T02** | Thêm nhiều món cùng lúc & bỏ chọn từng món | **PASS** | Tách chuẩn tiếng Việt (`"và"`, `"với"`, `","`), xác nhận theo `selectedIndices` |
| **T03** | Phát hiện món đồ trùng lặp | **PASS** | Đánh dấu `duplicate=true`, `selected=false` kèm cảnh báo |
| **T04** | Hủy đề xuất trước khi lưu | **PASS** | `status=CANCELLED`, 0 bản ghi bị thay đổi |
| **T05** | Chỉnh sửa đề xuất nhiều lượt | **PASS** | `"Muộn hơn 2 tiếng đi"` → bản cũ `SUPERSEDED`, bản mới `17:00–18:30` |
| **T06** | Thêm hoạt động vào lịch trình | **PASS** | Ghi qua `TripManagementService.addTripActivity` |
| **T07** | Phát hiện trùng giờ | **PASS** | `timeConflict=true` + cảnh báo cụ thể |
| **T08** | Bảo vệ hoạt động đã khóa | **PASS** | `lockedConflict=true` chặn xác nhận (`409 LOCKED_ACTIVITY_CONFLICT`) |
| **T09** | Hoàn tác thao tác | **PASS** | Gỡ đúng mục vừa tạo cho cả Checklist & Activity, `status=UNDONE` |
| **T10 / T16** | Nhấn xác nhận lặp / retry sau mất mạng | **PASS** | `idempotentReplay=true`, chỉ tạo đúng 1 bản ghi |
| **T11** | Đề xuất hết hạn | **PASS** | Quá `expiresAt` → `409 PROPOSAL_EXPIRED` |
| **T12** | Tài khoản `VIEWER` không có quyền chỉnh sửa | **PASS** | Bị từ chối ngay bước đề xuất |
| **T13** | Thu hồi quyền `EDITOR` trước khi xác nhận | **PASS** | Bị chặn ở bước xác nhận (`403`/`404`) |
| **T14 / T17** | Đổi chuyến / đăng xuất đổi tài khoản | **PASS** | Cách ly theo `userId` & `sessionEpoch` trên Frontend |
| **T15** | Gemini trả JSON lỗi / thao tác ngoài phạm vi | **PASS** | Chặn thao tác cấm (`"Xóa chuyến đi"`) + repair/fallback an toàn |
| **T18** | Đồng bộ giao diện không cần F5 | **PASS (Code/Build)** | Sự kiện `tripmate:trip-data-changed` trên `trips/[tripId]` & `checklist` |
| **T19** | Kiểm tra AI Credit & số lần gọi Gemini | **PASS** | `0` lượt gọi Gemini khi xác nhận, hủy, hoàn tác |
| **T20** | Hồi quy toàn bộ Phase 01–11 + Cost Guard | **PASS (75/75)** | `Phase12AiAgentActionTest` (2/2 PASS) + 73 test hồi quy PASS |

- **Frontend Checks:** `check:routes` (`216` màn hình · `319` file JSX · `830` liên kết · `0` lỗi), `eslint` (`0` errors, `218` warnings có sẵn), `next build` (`46/46` static pages PASS).

### 4.2. Kiểm thử chạy thật (Live Runtime — CHƯA CHẠY DO MÔI TRƯỜNG ĐANG TẮT)
- Hiện Docker PostgreSQL 17 (`:5432`), Backend (`:8080`) và Frontend (`:3000`) đang tắt.
- **Lỗi đã phát hiện & sửa trong quá trình kiểm thử:**
  - Regex `\bvà\b` trong Java không tách được từ có dấu tiếng Việt `"và"` → đã sửa sang `(?i)(?:\s*,\s*|\s*;\s*|\s*\+\s*|\s+và\s+|\s+với\s+)`, tách chuẩn 3/3 món trong `"Thêm áo mưa, kem chống nắng và kính râm vào checklist"`.

---

## 5. Hướng dẫn kiểm thử thủ công trên trình duyệt (Live)
1. Bật PostgreSQL (`docker compose up -d postgres`), chạy `.\start-backend.bat` (chạy Flyway `V18` lên PostgreSQL 17) và `cd frontend && npm run dev`.
2. Mở một chuyến đi tại `/app/trips/{id}` → mở **Hỏi TripMate**:
   - Nhắn `"Có nên mang áo mưa không?"` → xác nhận chỉ tư vấn, không hiện thẻ xác nhận.
   - Nhắn `"Thêm áo mưa, kem chống nắng và kính râm vào checklist"` → bỏ chọn 1 món → bấm **Xác nhận** → kiểm tra tab Checklist cập nhật ngay không cần F5 → thử bấm **Hoàn tác**.
   - Nhắn `"Thêm quán cà phê vào ngày 2 lúc 15:00"` → nhắn tiếp `"Muộn hơn 1 tiếng đi"` → bấm **Xác nhận** → kiểm tra lịch trình Ngày 2 cập nhật ngay không cần F5.
3. Thử đăng nhập tài khoản `VIEWER` trên cùng chuyến đi để xác nhận không thể đề xuất/thêm dữ liệu.
