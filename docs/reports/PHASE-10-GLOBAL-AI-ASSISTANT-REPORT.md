# Báo cáo Nghiệm thu Phase 10 – Global AI Assistant (Một khung chat xuyên suốt website)

**Ngày hoàn thành:** 2026-12-18  
**Phạm vi:** Chỉ triển khai **Phase 10** theo `TripMate-AI-Phase-10-12.md` (chưa làm Phase 11 và Phase 12).  
**Trạng thái Git:** Chưa commit, chưa push (theo quy tắc không tự push/deploy).

---

## 1. Kế thừa & Kiến trúc thống nhất (Không tạo chatbot trùng lặp)

Trước Phase 10, TripMate AI đã có sẵn luồng **Hỏi AI** cho 3 phương án du lịch (`TripMateChat.jsx`, `AiOptionChatController`, `AiOptionChatService`, Flyway `V16`).

Trong Phase 10, hệ thống được mở rộng thành **một khung chat duy nhất xuyên suốt toàn bộ website**:
- Gắn duy nhất một `<GlobalAiAssistantProvider>` trong `frontend/src/app/layout.jsx` (bên trong `<AuthProvider>`).
- Gỡ bỏ hoàn toàn `<TripMateChat />` và nút nổi cục bộ trong `AiPlannerApp.jsx`; thay vào đó `AiPlannerApp.jsx` đăng ký ngữ cảnh 3 phương án vào `useGlobalAiAssistant()`.
- Nút nổi **"Hỏi TripMate"** hiển thị ở góc dưới bên phải trên các trang người dùng (`bottom-20 lg:bottom-6 right-5 z-40`), mặc định thu gọn, tự động ẩn trên `/admin*` và các trang xác thực (`/login`, `/register`, `/forgot-password`, `/reset-password`).
- Khi đăng xuất hoặc đổi tài khoản, `GlobalAiAssistantProvider` tăng `sessionEpoch`, xóa sạch trạng thái chat phía client và bỏ qua các phản hồi trả chậm từ phiên cũ.

---

## 2. Các file đã tạo / chỉnh sửa

### 2.1. Database Migration (Flyway V17)
- `backend/src/main/resources/db/migration/V17__global_ai_assistant_conversations.sql`
  - Bảng `ai_assistant_conversations` (`id`, `user_id`, `scope_type` = `GENERAL` | `TRIP`, `scope_id`, `title`, `summary_text`, `constraints_json`, `last_page_path`, `deleted_by_user`, `created_at`, `updated_at`).
  - Bảng `ai_assistant_messages` (`id`, `conversation_id`, `user_id`, `role`, `source_type` = `GUIDE` | `GEMINI` | `SYSTEM`, `content`, `suggestions_json`, `nav_actions_json`, `request_id`, `used_llm`, `credits_charged`, `input_tokens`, `output_tokens`, `latency_ms`, ràng buộc `UNIQUE (conversation_id, role, request_id)`).

### 2.2. Backend (Java 21 + Spring Boot + Gemini AI)
- **Tạo mới:**
  - `backend/src/main/java/vn/tripmate/ai/entity/AiAssistantConversation.java`
  - `backend/src/main/java/vn/tripmate/ai/entity/AiAssistantMessage.java`
  - `backend/src/main/java/vn/tripmate/ai/repository/AiAssistantConversationRepository.java`
  - `backend/src/main/java/vn/tripmate/ai/repository/AiAssistantMessageRepository.java`
  - `backend/src/main/java/vn/tripmate/ai/dto/GlobalAiAssistantDtos.java`
  - `backend/src/main/java/vn/tripmate/ai/service/TripMateGuideCatalog.java` (danh mục hướng dẫn thao tác đã xác minh theo đúng chức năng/đường dẫn thật trong repo, 0 LLM call, 0 Credit, không chứa `/admin`).
  - `backend/src/main/java/vn/tripmate/ai/service/GlobalAiAssistantService.java` (đầu mối điều phối: tra cứu guide nội bộ miễn phí trước, gọi Gemini thật qua `LlmClient` cho trò chuyện tự do/dịch thuật/lên ý tưởng, ghi nhớ ràng buộc nhiều lượt, lọc whitelist `navActions`, kiểm tra quyền sở hữu, idempotency, rate limit dùng chung và hoàn credit khi lỗi).
  - `backend/src/main/java/vn/tripmate/ai/GlobalAiAssistantController.java` (`/api/ai/assistant/public-guide`, `/public-guide/ask`, `/conversations`, `/messages`).
  - `backend/src/test/java/vn/tripmate/ai/GlobalAiAssistantTest.java`
- **Cập nhật:**
  - `backend/src/main/java/vn/tripmate/ai/prompt/PromptBuilder.java` — thêm `GLOBAL_CHAT_PROMPT_VERSION`, `buildGlobalAssistantSystemInstructions()`, `buildGlobalAssistantUserPrompt(...)`.
  - `backend/src/main/java/vn/tripmate/config/SecurityConfig.java` — mở quyền công khai (`permitAll`) **chỉ** cho `GET /api/ai/assistant/public-guide` và `POST /api/ai/assistant/public-guide/ask`; toàn bộ endpoint hội thoại người dùng giữ nguyên Session + CSRF.

### 2.3. Frontend (100% React JSX — 0 file TS/TSX)
- **Tạo mới:**
  - `frontend/src/context/GlobalAiAssistantContext.jsx`
- **Cập nhật:**
  - `frontend/src/app/layout.jsx` — bọc `<GlobalAiAssistantProvider>` trong `<AuthProvider>`.
  - `frontend/src/components/ai/TripMateChat.jsx` & `TripMateChat.css` — nâng cấp thành khung chat thống nhất hỗ trợ cả chế độ **Hỏi chung / Chuyến đi / Hướng dẫn công khai (khách)** và chế độ **3 Phương án (AI Planner)**; có nút mở rộng/thu gọn khung chat trên desktop (`410px` ↔ `560px`), nút quay lại trên mobile toàn màn hình, ngăn lịch sử trò chuyện (tạo mới / xem lại / xóa), gợi ý theo trang đang xem, nút điều hướng nội bộ (`navActions`), nút mời đăng nhập quay lại đúng trang cho khách chưa đăng nhập.
  - `frontend/src/components/ai/AiPlannerApp.jsx` — kết nối vào `useGlobalAiAssistant()`, loại bỏ khung chat và nút nổi trùng lặp.
  - `frontend/src/services/ai-planner.service.js` — bổ sung 7 hàm gọi API `/api/ai/assistant/*`.

---

## 3. Kết quả kiểm thử (Tách rõ Mock/Unit vs Chạy thật)

### 3.1. Kiểm thử tự động (Automated Tests & Build — PASS 100%)
| Lệnh đã chạy | Kết quả | Chi tiết |
|---|---|---|
| `mvn test` (Backend) | **PASS (67/67)** | `0` failures, `0` errors, `0` skipped — gồm 3 test mới trong `GlobalAiAssistantTest`, 5 test `AiOptionChatTest`, và toàn bộ 59 test hồi quy (tạo 3 phương án → chọn → lịch trình chi tiết → chuyển thành chuyến đi, auth, finance, utilities, admin) |
| `npm run check:routes` | **PASS** | `216` màn hình · `318` file JSX · `830` liên kết nội bộ tĩnh · `0` lỗi |
| `npm run lint` | **PASS** | `0` errors (`218` warnings có sẵn, không phát sinh warning mới) |
| `npm run build` | **PASS** | `✓ Compiled successfully in 2.8s`, `46/46` static pages |

### 3.2. Kiểm thử chạy thật (Live Runtime — CHƯA XÁC MINH DO MÔI TRƯỜNG ĐANG TẮT)
- Hiện Docker Desktop / PostgreSQL 17 (`:5432`), Backend (`:8080`) và Frontend (`:3000`) đang tắt.
- Các bước cần chạy khi bật môi trường live:
  1. Bật PostgreSQL (`docker compose up -d postgres`), chạy `.\start-backend.bat` (chạy Flyway `V17` trên PostgreSQL 17 + nạp Gemini key từ `.env`) và `cd frontend && npm run dev`.
  2. Trên trình duyệt desktop & mobile:
     - Chưa đăng nhập: mở **Hỏi TripMate**, hỏi `"Mời bạn vào nhóm ở đâu?"` (nhận hướng dẫn + nút mở `/app/trips`), thử hỏi `"Dịch câu cảm ơn sang tiếng Nhật"` (nhận thông báo mời đăng nhập quay lại đúng trang).
     - Đã đăng nhập: nhắn `"Mình muốn đi chơi cuối tuần, thích chỗ yên tĩnh"` ở Dashboard → chuyển sang `/app/map` → nhắn `"Chỉ đi trong ngày thôi"` → kiểm tra trợ lý nhớ cả hai ưu tiên và mạch hội thoại không mất; thử dịch tiếng Nhật, kiến thức phổ thông, tạo/xóa cuộc trò chuyện.
     - Vào `/app/ai-planner`: mở **Hỏi AI** trên thẻ 2, yêu cầu chỉnh, chuyển sang thẻ 1 rồi quay lại thẻ 2 → kiểm tra vẫn còn đúng bản nháp và chỉ có duy nhất một khung chat.

---

## 4. Cách bật / tắt tính năng
- Đặt `AI_CHAT_ENABLED=false` trong `.env` và khởi động lại Backend để tắt hoàn toàn Trợ lý AI (cả Global Chat và Planner Chat trả HTTP `503 AI_CHAT_DISABLED` và tự động ẩn nút **Hỏi TripMate** trên giao diện). Toàn bộ chức năng thủ công và luồng tạo 3 phương án → lịch trình → chuyến đi vẫn hoạt động bình thường.
- Đặt `AI_CHAT_ENABLED=true` (mặc định) để bật lại.
