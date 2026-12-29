# Phase 17.1I – Báo cáo Redesign Giao diện Global AI Assistant (`PHASE-17.1I-AI-ASSISTANT-REDESIGN.md`)

**Ngày hoàn tất:** 2026-12-23  
**Nhánh làm việc:** `hardening/production-readiness`  
**Trạng thái:** **PASS**

---

## 1. Chức năng đã kế thừa
- Toàn bộ kiến trúc Global AI Assistant duy nhất (`GlobalAiAssistantContext.jsx` + `TripMateChat.jsx`) không tạo chatbot thứ hai, không thay đổi nhà cung cấp Gemini (`gemini-3.5-flash-lite`) và không thay đổi giá Credit.
- Tích hợp 3 phương án từ AI Planner (`AiResultsView.jsx` -> `openPlannerChat(optionId)` / `openPlannerChat('all')`), `ProposalPreview` (`Áp dụng`, `Hủy`, `Hoàn tác`), `AiActionCard`, `DataCardView`, `tripChoices` và `navActions`.
- Cơ chế idempotency (`requestId`), hoàn Credit khi lỗi, kiểm soát quyền sở hữu cuộc trò chuyện và reset sạch state khi chuyển/đăng xuất tài khoản.

## 2. Chức năng đã nâng cấp & bổ sung
- **Floating Chat Panel & React Portal ([TripMateChat.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/ai/TripMateChat.jsx), [TripMateChat.css](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/ai/TripMateChat.css)):**
  - Render qua `createPortal(..., document.body)` + `useSyncExternalStore` an toàn SSR.
  - Desktop Compact (`460px`, tối đa `min(740px, calc(100dvh - 48px))`, góc phải dưới `24px`, bo góc `24px`, không phủ nền tối phía sau), Expanded Mode (`max-width: 1000px`, `85dvh` ở giữa màn hình), Mobile Fullscreen (`100dvh`, hỗ trợ `safe-area-inset-*`).
  - Layout 3 vùng flex column (`Header` cố định, `Message Body` cuộn độc lập `min-height: 0; overflow-y: auto; overscroll-behavior: contain` + nút `Xuống tin nhắn mới`, `Composer` cố định).
- **Header & Welcome Screen & Context-Aware Suggestions ([assistant-context.js](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/lib/assistant-context.js)):**
  - Header gồm logo tròn xanh ngọc + Sparkles, tiêu đề `Trợ lý TripMate AI`, mô tả `Đồng hành cùng bạn trên mọi hành trình`, và 4 nút chức năng (`Lịch sử trò chuyện`, `Cuộc trò chuyện mới`, `Phóng to`/`Thu nhỏ`, `Đóng`) kèm tooltip tiếng Việt.
  - Welcome Screen chào theo tên người dùng (hoặc khách) + `Gợi ý dành cho bạn` gồm 3–4 card cá nhân hóa theo route (`Dashboard`, `AI Planner`, `AI Results`, `Trip Details`, `Explore`, `Map`, `Stays`, `Finance`, `Checklist`, `Community`, `Profile/Settings`); nhấn card chỉ điền vào ô nhập, không tự gửi và không trừ Credit.
- **Safe Markdown & Thao tác dưới câu trả lời ([AssistantMarkdown.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/ai/AssistantMarkdown.jsx)):**
  - Render an toàn tiêu đề, danh sách, bảng so sánh, in đậm/nghiêng, mã code, định dạng VND (`tabular-nums`) và link nội bộ hợp lệ (không dùng `dangerouslySetInnerHTML`).
  - Nút `Sao chép`, `Tạo lại` (có xác nhận trước nếu `chatCreditCost > 0`) và `Thử lại` khi lỗi.
- **Lịch sử & Đổi tên cuộc trò chuyện ([AssistantHistoryPanel.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/ai/AssistantHistoryPanel.jsx)):**
  - Tìm kiếm, nhóm theo `Hôm nay`, `Hôm qua`, `7 ngày qua`, `Trước đó`, hiển thị `previewText`, đổi tên (`PATCH /api/ai/assistant/conversations/{conversationId}`) và xóa có xác nhận.
  - Nút `+` tạo phiên nháp tại chỗ mà không sinh bản ghi rỗng trong database.
- **Composer & Xử lý lỗi:**
  - Textarea tự giãn tối đa 5 dòng (`border-radius: 18px`), nút gửi mũi tên lên, hỗ trợ `Enter` / `Shift+Enter` và IME tiếng Việt (`isComposing`), hiển thị Credit & lượt hỏi thực tế bên trái.
  - Phân loại lỗi rõ ràng (`401`, `402`, `403`, `404`, `409`, `429`, `502/503/504`, mất mạng) và đảm bảo hiển thị cả khi lỗi xảy ra ở tin nhắn đầu tiên.

## 3. Danh sách file đã sửa / tạo mới
- **Backend:**
  - `backend/src/main/java/vn/tripmate/ai/repository/AiAssistantMessageRepository.java`
  - `backend/src/main/java/vn/tripmate/ai/dto/GlobalAiAssistantDtos.java`
  - `backend/src/main/java/vn/tripmate/ai/service/GlobalAiAssistantService.java`
  - `backend/src/main/java/vn/tripmate/ai/GlobalAiAssistantController.java`
  - `backend/src/test/java/vn/tripmate/ai/GlobalAiAssistantTest.java`
- **Frontend:**
  - `frontend/src/services/ai-planner.service.js`
  - `frontend/src/lib/assistant-context.js`
  - `frontend/src/components/ai/AssistantMarkdown.jsx`
  - `frontend/src/components/ai/AssistantHistoryPanel.jsx`
  - `frontend/src/components/ai/TripMateChat.jsx`
  - `frontend/src/components/ai/TripMateChat.css`
  - `frontend/tests/assistant-ui.test.mjs`

## 4. Kết quả kiểm thử thực tế (cập nhật Phase 17.1I.1 Visual Correction)
- **Backend (`mvn -B clean test`):** `Tests run: 124, Failures: 0, Errors: 0, Skipped: 0` (`BUILD SUCCESS`).
- **Frontend Unit Tests (`npm test`):** `35/35 PASS` (gồm 5 test mới cho Phase 17.1I).
- **Route Integrity (`npm run check:routes`):** `216 màn hình · 341 file JSX · 844 liên kết nội bộ tĩnh · 0 lỗi`.
- **ESLint (`npm run lint`) & Build (`npm run build`):** `0 errors`, `51/51` trang build thành công với CSS Module độc lập `GlobalAiAssistant.module.css` (đã gỡ bỏ `TripMateChat.css`).
- **Playwright Visual & Geometry Verification (`phase171i1-verify.mjs` trên `:8080` + `:3000`):** `PHASE_171I1_VERIFY_PASSED`:
  - `1440x900`: Panel `550x780px`, `top=96px`, cách phải `20px`, cách đáy `24px`, `border-radius=28px`, Header trắng `80px`, 3 suggestion card (`min-height=62px`, `border=1px`, `chevronAlignmentSpread=0`), `footerBottomGap=1px`, textarea `outlineStyle=none` & `boxShadow=none`, `metaOverlap=false`, không tự chọn chuyến đi tại `/app/notifications`.
  - Đã kiểm tra cuộn trang giữ nguyên vị trí panel, chuyển SPA qua `/app/dashboard`, `/app/ai-planner`, `/app/budget`, `/app/community`, `/app/settings` và responsive `360x800`, `390x844`, `768x1024`, `1366x768`, `1440x900`, `1920x1080` (0 overflow, 0 `pageerror`, 0 HTTP 500).

## 5. Ảnh chụp màn hình nghiệm thu
- `phase17-1i-welcome-1440.png` (Welcome Screen & Gợi ý theo route)
- `phase17-1i-chat-1440.png` (Hội thoại & Markdown & Thao tác)
- `phase17-1i-history-1440.png` (History Panel nhóm theo ngày & Đổi tên)
- `phase17-1i-expanded-1440.png` (Expanded Mode 1000px / 85dvh)
- `phase17-1i-mobile-390.png` (Mobile 390px Fullscreen + Error State)
- `phase17-1i-error-1440.png` (Desktop Error State 503)

## 6. Ghi chú minh bạch
- Kiểm thử luồng E2E sử dụng nhánh hướng dẫn nội bộ (`0 LLM call`, `0 Credit`) và mô phỏng HTTP `503` cho trạng thái lỗi để tránh tiêu tốn hạn mức Gemini thật trong kiểm thử tự động.
- Không push Git, không deploy, không thay đổi `.env`.
