# TripMate AI — Luồng nghiệp vụ AI Planner (Survey → Active Trip)

Cập nhật: Phase 18 (2026-12-29)

## 1. Sơ đồ luồng (Mermaid)

```mermaid
flowchart TD
    A[Trang chủ / /app/ai-planner] --> B[Khảo sát sở thích & Nhập thông tin chuyến đi]
    B --> C{Kiểm tra đăng nhập & xác minh email}
    C -- Chưa xác minh --> C1[403 EMAIL_NOT_VERIFIED + Hướng dẫn xác minh]
    C -- Đã xác minh --> D[Kiểm tra AI Credit & Quota ngày]
    D -- Không đủ --> D1[402/429 Thông báo nạp Credit hoặc chờ reset]
    D -- Đủ --> E[Atomic reserveCreditWithRecord: khóa ví + PENDING + CONSUME]
    E --> F[Gemini tạo 3 phương án khác biệt]
    F -- Lỗi / timeout --> F1[Đánh dấu FAILED + Hoàn Credit idempotent theo referenceId]
    F -- Thành công --> G[Hiển thị & So sánh 3 phương án]
    G --> H[Hỏi AI điều chỉnh qua Option Chat]
    H --> I[Chọn 1 phương án -> Tạo lịch trình chi tiết từng ngày]
    I --> J[Chỉnh sửa thủ công / Tạo lại 1 ngày / Khôi phục phiên bản]
    J --> K[POST /api/ai/itineraries/{id}/apply - 0 Credit, idempotent]
    K --> L[Chuyến đi thực tế: Dashboard & /app/trips/{tripId}]
```

## 2. API, dữ liệu & chi phí Credit từng bước

| Bước | API | Đầu vào chính | Đầu ra | Chi phí Credit | Chống trùng / Bảo vệ |
| --- | --- | --- | --- | :---: | --- |
| Khảo sát sở thích | `GET/PUT /api/ai/preferences` | Phong cách, nhịp độ, sở thích | `UserTravelPreferenceDto` | `0` | Lưu PostgreSQL theo user |
| Xem Credit & hạn mức | `GET /api/ai/quota` | Session | Số dư, đã dùng hôm nay, giới hạn ngày | `0` | Không trừ credit |
| Tạo 3 phương án | `POST /api/ai/options/generate` | Điểm đến, ngày đi/về, số người, ngân sách, sở thích, `idempotencyKey` | `AiOptionGenerationDto` (3 phương án) | `1` (hoàn khi lỗi) | `PESSIMISTIC_WRITE` khóa ví trước khi đếm daily limit; `409 AI_REQUEST_IN_PROGRESS` nếu đang `PENDING`; reset nếu `FAILED`; refund idempotent theo `referenceId` |
| Hỏi điều chỉnh phương án | `POST /api/ai/options/{id}/chat` | `message`, `requestId` | Phản hồi AI + đề xuất | `1` | `chargeRef = optchat:{threadId}:{requestId}` |
| Tạo lịch trình chi tiết | `POST /api/ai/itineraries/generate` | `generationId`, `optionIndex`, `idempotencyKey` | `AiItineraryDto` (ngày, giờ, địa điểm, chi phí dự kiến) | `1` (hoàn khi lỗi) | Atomic `reserveCreditWithRecord` + retry safe |
| Tạo lại 1 ngày / đổi hoạt động | `POST /api/ai/itineraries/{id}/customize/*` | Ngày/hoạt động, yêu cầu tự nhiên | `AiItineraryProposalDto` + version history | `1` (hoàn khi lỗi) | Preview trước khi apply, có phiên bản khôi phục |
| Lưu thành chuyến đi thực tế | `POST /api/ai/itineraries/{id}/apply` | `title`, `idempotencyKey` | `ApplyAiItineraryResponse` (`tripId`, `idempotentReplay`) | **`0`** | Không tạo 2 chuyến đi khi gửi lặp cùng `idempotencyKey` |

## 3. Hành vi an toàn khi tải lại trang / lỗi mạng
- Không tự động gọi lại Gemini khi F5 — dữ liệu phương án và lịch trình đã lưu trong `ai_option_generations` và `ai_itineraries`.
- Nếu Gemini lỗi/timeout hoặc JSON không hợp lệ: không tạo dữ liệu giả, đánh dấu `FAILED`, hoàn Credit tự động (idempotent theo `referenceId`) và hiển thị nút thử lại.
- Tái tạo từ cùng `idempotencyKey` khi bản ghi trước đó `FAILED` sẽ reset bản ghi an toàn thay vì gặp `DataIntegrityViolationException`.
