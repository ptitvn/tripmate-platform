# Báo cáo Nghiệm thu Phase 11 – Context-Aware AI Assistant & Real User Data Integration

**Ngày hoàn thành:** 2026-12-18  
**Phạm vi:** Chỉ triển khai **Phase 11** (ĐỌC & PHÂN TÍCH dữ liệu thực tế của người dùng qua trợ lý dùng chung — chưa triển khai Phase 12 ghi/sửa/xóa qua chatbot và chưa push Git).  
**Migration mới:** Không cần thêm migration DB mới (tái sử dụng hoàn toàn schema hiện có đến Flyway `V17`).

---

## 1. Những gì đã triển khai

### 1.1. Backend Read-Only Data Tool & Phân quyền thực tế
- **Tạo mới:** `backend/src/main/java/vn/tripmate/ai/service/AiAssistantDataToolService.java`
  - **100% chỉ đọc, tái sử dụng Service nghiệp vụ hiện có** (`TripManagementService`, `TripAuthorizationService`, `TripFinanceService`, `TripUtilitiesService`, `StayRepository`, `FavoriteRepository`, `AiPhase05Service`, `AiUsageService`) — tuyệt đối không cho AI tự chạy SQL, không vượt qua kiểm tra quyền.
  - **10 nhóm dữ liệu thật được tích hợp:**
    1. Danh sách chuyến đi được phép truy cập (kèm vai trò `OWNER` / `EDITOR` / `VIEWER`).
    2. Lịch trình từng ngày (hỗ trợ `"hôm nay"`, `"ngày mai"`, `"ngày X"`, ngày đang xem trong Trip Workspace; luôn quy đổi ngày cụ thể `dd/MM/yyyy` theo múi giờ chuyến đi `Asia/Ho_Chi_Minh`).
    3. Ngân sách & chi tiêu thực tế (tính toán chính xác 100% tại Backend: phân biệt dự toán AI vs chi thực tế, tổng nhóm vs phần cá nhân, không cộng trùng khoản thanh toán nợ; báo rõ nếu chuyến chưa đặt ngân sách).
    4. Công nợ & chia tiền nhóm (tối giản giao dịch chuyển khoản).
    5. Checklist hành lý (chỉ trả mục `SHARED` + mục `PERSONAL` của chính người hỏi — không lộ mục riêng của người khác).
    6. Thành viên chuyến đi (giữ quyền riêng tư email nếu không phải `OWNER`).
    7. Chỗ ở đã lưu của chuyến đi.
    8. Địa điểm yêu thích đã lưu.
    9. Sở thích du lịch cá nhân.
    10. Số dư AI Credits & lượt sử dụng.
  - **Tối ưu chi phí (0 Gemini call cho tra cứu DB):** toàn bộ câu hỏi tra cứu trực tiếp (`Còn bao nhiêu tiền?`, `Ngày mai có lịch gì?`, `Checklist còn thiếu gì?`, `Ai nợ ai?`, `Còn bao nhiêu Credit?`, …) được Backend trả lời trực tiếp với `sourceType = "DATA"` và thẻ dữ liệu có cấu trúc (`DataCardDto`) + nút điều hướng (`NavActionDto`), **0 lượt gọi Gemini**, **không cache số liệu cũ** nên phản ánh ngay mọi thay đổi vừa lưu.
  - **Phân tích & tư vấn bằng Gemini (`gemini-3.5-flash-lite`):** các câu hỏi phân tích (`Phân tích chi tiêu chuyến này`, `Lịch trình có quá dày không?`, `Gợi ý điều chỉnh`) được Backend tính sẵn số liệu chính xác, bọc dữ liệu người dùng trong thẻ `<untrusted_trip_data>` (chống prompt injection), gửi ngữ cảnh tối thiểu sang Gemini và đính kèm `DataCardDto` số liệu thật.
  - **Chặn lệnh ghi dữ liệu ở Phase 11:** các yêu cầu thêm/sửa/xóa (`Thêm áo mưa vào checklist`, `Xóa khoản chi`, …) được phản hồi rõ ràng rằng trợ lý chưa thay đổi dữ liệu và gắn nút mở đúng màn hình thao tác.
  - **Kiểm tra quyền ở từng lượt:** nếu người dùng bị thu hồi quyền khỏi chuyến đi hoặc dùng `tripId` của người khác, hệ thống dừng trả ngữ cảnh chuyến ngay lập tức.
- **Cập nhật:**
  - `backend/src/main/java/vn/tripmate/ai/dto/GlobalAiAssistantDtos.java` — bổ sung `DataMetricDto`, `DataCardDto`, `TripChoiceDto`, `activeDayNumber` trên `SendGlobalMessageRequest`.
  - `backend/src/main/java/vn/tripmate/ai/service/GlobalAiAssistantService.java`, `GlobalAiAssistantController.java` (`GET /api/ai/assistant/context-trips`), `PromptBuilder.java`.

### 1.2. Frontend Ngữ cảnh trang/chuyến/ngày & Thẻ dữ liệu thông minh
- **Cập nhật:**
  - `frontend/src/context/GlobalAiAssistantContext.jsx` — thêm `tripContext` (`tripId`, `title`, `destination`, `activeDayNumber`).
  - `frontend/src/app/trips/[tripId]/page.jsx` — tự động đồng bộ chuyến đi và ngày đang xem (`selectedDay`) vào trợ lý dùng chung.
  - `frontend/src/components/ai/TripMateChat.jsx` & `TripMateChat.css` — hiển thị tên chuyến đi thật & ngày đang xem trong bộ chọn phạm vi (cho phép chuyển tự do giữa `Hỏi chung` và các chuyến đi được phép xem), hiển thị thẻ dữ liệu cấu trúc (`DataCardView` với `.tm-num` và màu cảnh báo vượt ngân sách), nút chọn nhanh chuyến đi (`TripChoice`) khi chưa rõ chuyến, gợi ý câu hỏi theo ngữ cảnh chuyến.
  - `frontend/src/services/ai-planner.service.js` — thêm `listAssistantContextTrips()`.

---

## 2. Kết quả kiểm thử (Tách rõ Tự động vs Chạy thật)

### 2.1. Kiểm thử tự động (Automated Tests & Build — PASS 100%)
| Lệnh đã chạy | Kết quả | Chi tiết bằng chứng |
|---|---|---|
| `mvn test` (Backend) | **PASS (73/73)** | `0` failures, `0` errors, `0` skipped — gồm 2 test mới trong `Phase11ContextAwareAssistantTest` (đối chiếu chính xác `4.000.000 - 1.250.000 = 2.750.000 ₫`, thêm khoản chi `100.000 ₫` → `2.650.000 ₫`, thêm khoản trả nợ đã xác nhận `500.000 ₫` vẫn `2.650.000 ₫`; 3 tài khoản `OWNER`/`VIEWER`/`OUTSIDER`: cô lập checklist `PERSONAL`, chặn truy cập chéo, thu hồi quyền tức thì; chuyến chưa đặt ngân sách; ngày trống; chặn lệnh ghi Phase 11; phân tích Gemini bọc `<untrusted_trip_data>`) + toàn bộ 71 test hồi quy (Phase 01–10 + Cost Guard) |
| `npm run check:routes` | **PASS** | `216` màn hình · `318` file JSX · `830` liên kết nội bộ tĩnh · `0` lỗi |
| `npm run lint` | **PASS** | `0` errors (`218` warnings có sẵn) |
| `npm run build` | **PASS** | `✓ Compiled successfully in 3.0s`, `46/46` static pages |

### 2.2. Kiểm thử chạy thật (Live Runtime — CHƯA XÁC MINH DO MÔI TRƯỜNG ĐANG TẮT)
- Docker PostgreSQL 17 (`:5432`), Backend (`:8080`) và Frontend (`:3000`) hiện đang tắt trên máy.
- Cách kiểm tra trực tiếp trên trình duyệt khi bật lại môi trường:
  1. Bật PostgreSQL (`docker compose up -d postgres`), chạy `.\start-backend.bat` và `cd frontend && npm run dev`.
  2. Mở một chuyến đi tại `/app/trips/{id}` có ngân sách `4.000.000 ₫` và chi `1.250.000 ₫` → mở **Hỏi TripMate** → hỏi `"Còn bao nhiêu tiền?"` (kiểm tra thẻ dữ liệu trả đúng `2.750.000 ₫`), thêm khoản chi `100.000 ₫` ở tab Ngân sách rồi hỏi lại (`2.650.000 ₫`), hỏi `"Ngày mai có lịch gì?"`, `"Checklist còn thiếu gì?"`, `"Phân tích chi tiêu chuyến này"`.
  3. Đăng nhập tài khoản thứ 2 có quyền `VIEWER` trên cùng chuyến → đối chiếu không thấy mục checklist `PERSONAL` của chủ chuyến; thu hồi quyền rồi hỏi lại → xác nhận dừng trả dữ liệu chuyến ngay lập tức.

---

## 3. Cách bật / tắt tính năng
- Đặt `AI_CHAT_ENABLED=false` trong `.env` và khởi động lại Backend để tắt toàn bộ Trợ lý AI mà không ảnh hưởng các chức năng thủ công.
