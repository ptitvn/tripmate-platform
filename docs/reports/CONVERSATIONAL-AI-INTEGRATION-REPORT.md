# Báo cáo Tích hợp Trợ lý Hội thoại Hỏi AI — TripMate AI

**Ngày hoàn thành:** 2026-12-18  
**Phạm vi:** Tích hợp trực tiếp Trợ lý Hội thoại Hỏi AI nhiều lượt bằng tiếng Việt vào luồng 3 phương án du lịch của AI Travel Planner (Frontend JSX + Backend Spring Boot + Flyway V16 + Gemini AI).  
**Trạng thái Git:** Chưa commit, chưa push (bảo toàn nguyên vẹn toàn bộ thay đổi chưa commit của Stage 01–10 + Google OAuth Fix).

---

## 1. Kiến trúc & Các file đã tạo / chỉnh sửa

### 1.1. Database Migration (Flyway V16 — tương thích PostgreSQL 17 & H2 PostgreSQL mode)
- **Tạo mới:** `backend/src/main/resources/db/migration/V16__ai_conversational_assistant.sql`
  - Mở rộng `ai_option_generations`: thêm `options_version` (optimistic concurrency), `original_result_json` (snapshot bất biến 3 bản gốc để khôi phục), `custom_options_json` (lưu bản tùy chỉnh/ghép từ phạm vi `"all"` mà không sửa 3 bản gốc), `option_constraints_json` (lưu các ràng buộc đã chốt cho từng phương án).
  - Mở rộng `ai_itineraries`: thêm `option_version` để khóa cache lịch trình chi tiết phân biệt phiên bản phương án đã chỉnh vs bản chưa chỉnh.
  - Tạo mới 3 bảng:
    - `ai_chat_threads` (ràng buộc `UNIQUE (user_id, generation_id, scope)`, lưu summary, active constraints, `pending_proposal_id`, snapshot & `last_undo_token` để hoàn tác, cờ `deleted_by_user` theo quyền riêng tư).
    - `ai_chat_messages` (ràng buộc `UNIQUE (thread_id, role, request_id)` chống gửi trùng / thu trùng, lưu `response_type`, `suggestions_json`, `used_llm`, `credits_charged`, `input_tokens`, `output_tokens`, `latency_ms`).
    - `ai_chat_proposals` (lưu bản xem trước trước/sau, dự toán VND tính lại ở backend, `delta_vnd`, `preserved_json`, `warnings_json`, `proposed_option_json`, `base_options_version`, `apply_idempotency_key`).

### 1.2. Backend (Java 21 + Spring Boot 4.1.2 + Spring Security + Gemini AI)
- **Tạo mới:**
  - `backend/src/main/java/vn/tripmate/ai/entity/AiChatThread.java`
  - `backend/src/main/java/vn/tripmate/ai/entity/AiChatMessage.java`
  - `backend/src/main/java/vn/tripmate/ai/entity/AiChatProposal.java`
  - `backend/src/main/java/vn/tripmate/ai/repository/AiChatThreadRepository.java`
  - `backend/src/main/java/vn/tripmate/ai/repository/AiChatMessageRepository.java`
  - `backend/src/main/java/vn/tripmate/ai/repository/AiChatProposalRepository.java`
  - `backend/src/main/java/vn/tripmate/ai/dto/AiOptionChatDtos.java`
  - `backend/src/main/java/vn/tripmate/ai/service/AiOptionChatService.java`
  - `backend/src/main/java/vn/tripmate/ai/AiOptionChatController.java`
  - `backend/src/test/java/vn/tripmate/ai/AiOptionChatTest.java`
- **Cập nhật:**
  - `backend/src/main/java/vn/tripmate/ai/config/AiProperties.java` — thêm cấu hình `AI_CHAT_ENABLED` (mặc định `true`), `AI_CHAT_CREDIT_COST` (mặc định `0` — không tự đặt giá bán khi chưa chốt biểu phí), `AI_CHAT_DAILY_LIMIT` (mặc định `25` lượt LLM/ngày/user).
  - `backend/src/main/java/vn/tripmate/ai/entity/AiOptionGeneration.java` & `AiOptionsResponse.java` & `AiOptionPlannerService.java` — quản lý `optionsVersion`, `customOptions`, `modifiedOptions`, `optionConstraints`, cho phép chọn cả bản riêng (`custom-*`) và khôi phục bản gốc (`POST /api/ai/options/{generationId}/options/{optionId}/restore-original`, 0 Credit).
  - `backend/src/main/java/vn/tripmate/ai/entity/AiItinerary.java`, `AiItineraryRepository.java`, `AiItineraryResponse.java`, `AiDetailedItineraryService.java`, `PromptBuilder.java` — khi tạo lịch trình chi tiết sẽ nạp đúng phiên bản phương án đã chỉnh (hoặc bản riêng `custom-*`), truyền khối `<confirmed_chat_constraints>` vào prompt Gemini và phân biệt khóa cache theo `optionVersion`.
  - `.env.example` — bổ sung biến môi trường `AI_CHAT_ENABLED`, `AI_CHAT_CREDIT_COST`, `AI_CHAT_DAILY_LIMIT`.

### 1.3. Frontend (Next.js App Router + React 19 JSX + Tailwind CSS — 0 file TS/TSX)
- **Tạo mới:**
  - `frontend/src/components/ai/TripMateChat.jsx` — khung chat dùng chung ở cạnh phải (410px trên desktop, ngăn trượt/toàn màn hình trên mobile), đồng bộ Design System Forest Green (`#103D35`, `#087F73`, `.tm-num`), quản lý focus, `Esc`, `Enter` gửi / `Shift+Enter` xuống dòng, hỗ trợ bộ gõ tiếng Việt (`isComposing`), `prefers-reduced-motion`, lưu trạng thái độc lập theo từng phạm vi (`all`, `opt-1`, `opt-2`, `opt-3`, `custom-*`), an toàn khi chuyển thẻ trong lúc đang chờ phản hồi, xác nhận rõ khi `chatCreditCost > 0`, hiển thị bản xem trước trước/sau + dự toán + chênh lệch VND + nút Áp dụng / Lưu bản riêng / Bỏ bản nháp / Hoàn tác.
  - `frontend/src/components/ai/TripMateChat.css`
- **Cập nhật:**
  - `frontend/src/services/ai-planner.service.js` — bổ sung các hàm gọi API `/api/ai/options/{id}/chat/*` và `/restore-original`.
  - `frontend/src/components/ai/AiResultsView.jsx` — mặc định thu gọn chat; bổ sung nút phụ **"Hỏi AI"** trên từng thẻ; đánh dấu rõ thẻ **"Đang hỏi AI"** khác biệt với thẻ **"✓ Đã chọn"**; hiển thị badge **"Đã chỉnh qua AI"** + nút **"Khôi phục bản gốc (0 Credit)"**; mục **"Phương án riêng bạn đã lưu"** giữ nguyên 3 thẻ gốc; khu vực **"Chưa ưng cả ba? Nhờ AI gợi ý khác"** bên dưới 3 thẻ.
  - `frontend/src/components/ai/AiPlannerApp.jsx` — tích hợp `TripMateChat` (mount theo `key="${user.id}:${generation.generationId}"` chống lẫn dữ liệu giữa tài khoản / lần tạo), nút nổi **"Hỏi TripMate"** đặt gọn phía trên thanh điều hướng mobile, đối chiếu `optionVersion` khi kiểm tra lịch trình chi tiết đã lưu.

---

## 2. Kết quả kiểm thử (Tách rõ Mock/Unit vs Chạy thật)

### 2.1. Kiểm thử tự động (Automated Tests & Build — PASS 100%)
| Hạng mục | Kết quả | Chi tiết bằng chứng |
|---|---|---|
| **Backend `mvn test`** | **PASS (64/64)** | 0 failures, 0 errors, 0 skipped (59 test cũ + 5 test mới trong `AiOptionChatTest`) |
| **Kịch bản `AiOptionChatTest`** | **PASS (5/5)** | (1) So sánh chi phí cục bộ 0 LLM call; (2) Hội thoại nhiều lượt thẻ 2 (`CLARIFY` → `PROPOSAL` `< 3 triệu` → giữ đồng thời ràng buộc `Ngày 2 sau 9:00` → Áp dụng → Tải lại → Hoàn tác, 2 thẻ kia giữ nguyên); (3) Phạm vi `all` lưu bản riêng `custom-1`, giữ nguyên 3 bản gốc, chọn & tạo lịch trình chi tiết được; (4) Cache lịch trình chi tiết phân biệt `optionVersion` & nạp `<confirmed_chat_constraints>`; (5) Quyền chéo tài khoản 404, xung đột phiên bản 409 `VERSION_CONFLICT`, gửi/áp dụng trùng idempotent, hoàn credit khi lỗi 503/JSON lỗi, bật/tắt `AI_CHAT_ENABLED=false` |
| **Frontend `check:routes`** | **PASS** | `216` màn hình · `317` file JSX · `830` liên kết nội bộ tĩnh · `0` lỗi |
| **Frontend `npm run lint`** | **PASS** | `0` errors (`218` warnings có sẵn, không phát sinh warning mới) |
| **Frontend `npm run build`** | **PASS** | `✓ Compiled successfully in 2.3s`, `46/46` static pages |
| **Kiểm tra công nghệ & bảo mật** | **PASS** | `0` file `.ts`/`.tsx` · `.env` không bị Git track · Không hardcode khóa API |

### 2.2. Kiểm thử chạy thật (Live Runtime — CHƯA CHẠY DO MÔI TRƯỜNG ĐANG TẮT)
Tại thời điểm nghiệm thu tự động:
- PostgreSQL 17 (`127.0.0.1:5432`): **OFFLINE** (`PG_5432=False`)
- Backend Spring Boot (`:8080`): **OFFLINE** (`BE_8080=False`)
- Frontend Next.js (`:3000`): **OFFLINE** (`FE_3000=False`)

Do đó các hạng mục sau **chưa chạy live** và cần bật Docker Desktop + Backend + Frontend để nghiệm thu thực tế:
1. Chạy Flyway `V16` trực tiếp trên PostgreSQL 17 container.
2. Gọi Gemini thật (`gemini-3.5-flash-lite`) qua các lượt hỏi/chỉnh trên trình duyệt desktop & mobile.
3. Kiểm tra trực quan UI responsive & hành vi chuyển thẻ khi đang chờ trên trình duyệt thật.

---

## 3. Hướng dẫn chạy kiểm thử thực tế & Cách tắt tính năng

### 3.1. Cách chạy kiểm thử trực tiếp trên máy
1. Khởi động **Docker Desktop** và bật PostgreSQL:
   ```powershell
   docker compose up -d postgres
   ```
2. Khởi động Backend (sẽ tự động chạy Flyway `V16` lên PostgreSQL 17 và nạp Gemini API key từ `.env`):
   ```powershell
   .\start-backend.bat
   ```
3. Khởi động Frontend ở terminal khác:
   ```powershell
   cd frontend
   npm run dev
   ```
4. Mở `http://localhost:3000/ai-planner`, tạo 3 phương án và kiểm thử nút **Hỏi AI** trên từng thẻ, nút **Chưa ưng cả ba? Nhờ AI gợi ý khác**, nút nổi **Hỏi TripMate**, Áp dụng / Bỏ bản nháp / Hoàn tác và tạo lịch trình chi tiết từ bản đã chỉnh.

### 3.2. Cách tắt nhanh tính năng (quay về luồng cũ không mất dữ liệu)
Thêm hoặc chỉnh dòng sau trong file `.env` rồi khởi động lại Backend:
```dotenv
AI_CHAT_ENABLED=false
```
Khi `AI_CHAT_ENABLED=false`:
- Toàn bộ endpoint `/api/ai/options/{id}/chat/messages` trả HTTP `503` (`AI_CHAT_DISABLED`).
- Khung chat trên giao diện tự động ẩn đi.
- Toàn bộ luồng tạo 3 phương án, chọn phương án, tạo lịch trình chi tiết và chuyển thành chuyến đi hoạt động bình thường như trước.
