# BÁO CÁO PHASE 14B.4 – PREMIUM AI PLANNER & AI ASSISTANT EXPERIENCE

**Ngày thực hiện:** 20/12/2026  
**Phạm vi:** AI Planner Entry (`AiPlannerApp.jsx`), AI Options & Comparison (`AiResultsView.jsx`), Global AI Assistant (`TripMateChat.jsx`, `GlobalAiAssistantContext.jsx`), AI History (`ai-history/page.jsx`).  
**Ràng buộc tuân thủ:** React JSX thuần (`0` file `.ts`/`.tsx`), giữ nguyên Next.js, Spring Boot, PostgreSQL, Gemini thật, không tạo chatbot / AI Planner / hệ thống Credit thứ hai, không chạm `.env`/API keys/thanh toán/Admin UI/Landing Page, **không push Git / không deploy**.

---

## 1. Kết quả kiểm tra (Audit) trước khi chỉnh sửa

- **Đã hoạt động tốt:**
  - Khảo sát cá nhân hóa 9 bước (`AiQuestionnaire.jsx`) có lưu bản nháp theo tài khoản (`tripmate_ai_draft_u_{id}`) và điền sẵn từ hồ sơ sở thích.
  - 3 phương án AI + bảng so sánh (`AiResultsView.jsx`), lịch trình chi tiết + bản đồ (`AiItineraryView.jsx`, `AiItineraryMap.jsx`), trộn phương án (`MixAndMatchModal.jsx`), áp dụng vào chuyến đi (`ApplyToTripModal.jsx`).
  - Trợ lý AI dùng chung duy nhất (`TripMateChat.jsx` + `GlobalAiAssistantContext.jsx`) hỗ trợ ngữ cảnh trang/chuyến đi, `AiActionCard` (`PENDING`/`EXECUTED`/`CANCELLED`/`UNDONE`/`EXPIRED`/`SUPERSEDED`), `dataCards`, `tripChoices`, `navActions`, hiển thị chi phí Credit, chống gửi trùng.
  - Lịch sử AI hợp nhất (`ai-history/page.jsx`) lọc theo loại, tìm kiếm, mở lại miễn phí (0 Credit), ẩn bản ghi có xác nhận.
- **Điểm cần nâng cấp / sửa lỗi nhỏ:**
  - `TripOverviewTab.jsx` gọi `openAssistant?.()` trong khi `GlobalAiAssistantContext` chỉ export `openGeneralChat`.
  - Trang bắt đầu AI Planner chưa có ô nhập hội thoại tự nhiên + 7 gợi ý nhanh kết nối thẳng vào Trợ lý AI dùng chung.
  - Bảng so sánh trong `AiResultsView.jsx` chưa có nút chuyển đổi so sánh **2 phương án vs 3 phương án** và chưa có CTA **"Hỏi AI nên chọn phương án nào?"** ngay trên header bảng.
  - `TripMateChat.jsx` luôn tự cuộn xuống cuối dù người dùng đang đọc tin cũ, chưa có nút **Sao chép** câu trả lời AI và chưa có bộ đếm ký tự (`0/1200`).
  - Banner lỗi AI trong `AiPlannerApp.jsx` chưa có lối tắt nhanh **Sửa yêu cầu** / **Xem lịch sử**.

---

## 2. Danh sách file đã chỉnh sửa

1. **[GlobalAiAssistantContext.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/context/GlobalAiAssistantContext.jsx)**
   - Bổ sung `prefillPrompt` / `consumePrefillPrompt` và hỗ trợ `openGeneralChat(initialText)` để điền sẵn câu hỏi vào khung chat mà **không tự gửi / không tự trừ Credit**.
   - Bổ sung alias `openAssistant: openGeneralChat` để đồng bộ với nút **Hỏi AI** trên `TripOverviewTab.jsx`.
2. **[AiPlannerApp.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/ai/AiPlannerApp.jsx)**
   - Cập nhật tiêu đề hero: **"Bạn muốn đi đâu tiếp theo?"** và mô tả đồng hành.
   - Bổ sung khu vực **2 phương thức bắt đầu**:
     1. **Lên kế hoạch bằng hội thoại**: ô nhập tự nhiên + 7 chip gợi ý (*Du lịch cuối tuần*, *Chuyến đi tiết kiệm*, *Nghỉ dưỡng cho cặp đôi*, *Khám phá ẩm thực*, *Du lịch cùng gia đình*, *Đi một mình*, *Chưa biết nên đi đâu*) → điền sẵn vào Trợ lý AI hiện có.
     2. **Lên kế hoạch từng bước**: giữ nguyên khảo sát 9 bước, hiển thị bước hiện tại.
   - Bổ sung nút **Sửa yêu cầu** và **Xem lịch sử** trong banner lỗi AI.
3. **[AiResultsView.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/ai/AiResultsView.jsx)**
   - Bổ sung bộ chọn so sánh **Cả 3 / PA 1 & 2 / PA 1 & 3 / PA 2 & 3** (đồng bộ tất cả các hàng dữ liệu trong bảng so sánh).
   - Bổ sung CTA **"Hỏi AI nên chọn phương án nào?"** trên header bảng so sánh, mở đúng Trợ lý AI hiện có với context `all`.
4. **[TripMateChat.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/ai/TripMateChat.jsx)**
   - Nhận và điền `prefillPrompt` vào ô nhập mà không tự động gửi (0 Credit).
   - Bổ sung **nút Sao chép** (`content_copy` → `check`) trên từng câu trả lời AI.
   - Bổ sung **smart auto-scroll guard** (`nearBottomRef`): chỉ tự cuộn xuống khi người dùng đang ở gần cuối khung chat.
   - Bổ sung **bộ đếm ký tự** (`length/1200`) trong khu vực nhập.

---

## 3. Kết quả kiểm thử

| Hạng mục | Kết quả | Chi tiết |
| --- | --- | --- |
| ESLint (4 file đã sửa) | **PASS** | `0 errors`, `1 warning` `<img>` sẵn có |
| Route & Link Integrity (`npm run check:routes`) | **PASS** | `216` màn hình · `321` file JSX · `834` liên kết nội bộ tĩnh · `0` lỗi |
| Production Build (`npm run build`) | **PASS** | `46/46` trang tĩnh PASS (Next.js 16.5.1 Turbopack) |
| Kiểm tra không trùng chatbot | **PASS** | `FAB_COUNT: 1` (1 nút mở duy nhất trên desktop) |
| Bộ đếm ký tự `0/1200` trong khung chat | **PASS** | `CHAR_COUNTER_VISIBLE: true` |
| Responsive Overflow (8 viewport khi mở chat) | **8/8 PASS** | `360px` → `1920px` đều không tràn ngang, `0` page errors |
| Ảnh chụp màn hình | **2/2 PASS** | `phase14b4-assistant-1440.png`, `phase14b4-assistant-390.png` |
| **Số request Gemini thật đã sử dụng** | **0** | Không tiêu hao hạn mức miễn phí Gemini / **0 Credit** bị trừ |

---

## 4. Hạng mục còn thiếu / đề xuất cho Phase 15

- **Streaming phản hồi thật (SSE):** Hiện backend trả JSON trọn gói nên frontend giữ chỉ báo đang trả lời trung thực (không giả lập streaming).
- **Trích xuất tự động thông tin từ hội thoại sang khảo sát 9 bước:** Hiện ô hội thoại chuyển prompt sang Trợ lý AI; việc tự parse ngân sách/số ngày/sở thích ngược vào form khảo sát cần API bóc tách cấu trúc phía backend.
- **Kiểm thử LIVE toàn bộ 15 kịch bản có đăng nhập + Gemini thật:** Cần thực hiện chọn lọc khi nghiệm thu tích hợp để tránh vượt quota miễn phí 450 req/ngày.
