# BÁO CÁO KẾT QUẢ – TRIPMATE AI PHASE 02: DETAILED PERSONALIZED ITINERARY GENERATION

- **Ngày hoàn thành:** 14/12/2026
- **Phạm vi:** `AI-T011` → `AI-T020` (Tạo lịch trình chi tiết từng ngày, từng khung giờ, kiểm chứng nghiệp vụ bằng Java, dự toán ngân sách 9 hạng mục VND, tích hợp bản đồ/fallback và lưu Database)
- **Kiến trúc:** Monorepo · Modular Monolith (Package by Feature) · Next.js 16 App Router (JavaScript/JSX thuần, Tailwind CSS v3.4) + Spring Boot 4.1.2 (Java 21, Maven, Spring Security Session Cookie + CSRF, JPA, Flyway)

---

## 1. Tổng quan Phase 02
Phase 02 mở rộng trực tiếp trên nền tảng Authentication & AI Travel Planner Core (Phase 01), cho phép người dùng chọn **1 phương án** trong 3 phương án tổng quan đã tạo, xác nhận sử dụng **2 AI Credits**, gọi LLM 1 lần duy nhất để sinh **lịch trình chi tiết theo từng ngày & khung giờ**, được **ItineraryValidationService** kiểm chứng ngày/giờ/trùng lịch/ràng buộc sở thích và tổng hợp **dự toán 9 hạng mục VND bằng số nguyên Java**, sau đó lưu an toàn vào Database để xem lại miễn phí (`0 Credit`) kể cả sau khi tải lại trang.

---

## 2. Kết quả kiểm tra Phase 01 (`AI-T011`)
| Hạng mục Phase 01 | Trạng thái | Ghi chú thực tế |
| :--- | :---: | :--- |
| Authentication Core (`register`, `login`, `logout`, `me`, CSRF, `AuthContext`) | **DONE** | Hoạt động qua Same-Origin Proxy `/api/*`, không lộ `passwordHash`. |
| Khảo sát 9 bước & API tạo 3 phương án (`POST /api/ai/options`) | **DONE** | 6/6 test `AiOptionPlannerTest` tiếp tục PASS. |
| Giao diện 216 màn hình & Shared Layouts (`UserSidebar`, `WorkspaceTopbar`) | **DONE** | `check:routes`: `216 màn hình · 246 file JSX · 0 lỗi`. |
| LLM Adapter (`HttpLlmClient`) & Live Gemini Key | **BLOCKED (Live Key)** | Key `AQ...` trong `.env` bị Google Vertex AI trả `HTTP 403 SERVICE_DISABLED` (`aiplatform.googleapis.com` chưa bật trên project `786188871280`). |
| PostgreSQL 17 Container | **BLOCKED (Docker tắt)** | Docker Desktop trên máy đang tắt; Flyway V1/V2/V3 đã kiểm chứng chạy thực tế trên H2 (`MODE=PostgreSQL` trong test và local). |

---

## 3. Trạng thái các task AI-T011 → AI-T020
| Mã Task | Tên nhiệm vụ | Trạng thái | Ghi chú |
| :--- | :--- | :---: | :--- |
| **AI-T011** | Audit AI Phase 01 | **DONE** | Đối chiếu đầy đủ Phase 01 trước khi mở rộng, bảo toàn 100% API Contract cũ. |
| **AI-T012** | Detailed Itinerary Data Model & Migration V3 | **DONE** | Entity `AiItinerary`, `AiItineraryRepository`, 6 DTO chuyên biệt, Flyway `V3__ai_phase02_detailed_itineraries.sql`. |
| **AI-T013** | Detailed Itinerary Prompt Engineering | **DONE** | Tách riêng `v2.0-detailed-itinerary` trong `PromptBuilder`, giữ nguyên đặc điểm phương án đã chọn, cấm bịa giá/giờ/tọa độ, bắt buộc cảnh báo dị ứng. |
| **AI-T014** | Generate & Read Detailed Itinerary API | **DONE** | `POST /api/ai/itineraries`, `GET /api/ai/itineraries`, `GET /api/ai/itineraries/{id}`, `GET /api/ai/generations/{id}/itineraries`. Tái sử dụng lịch trình đã lưu với `0 Credit`. |
| **AI-T015** | Itinerary Validation Engine | **DONE** | `ItineraryValidationService`: kiểm tra số ngày, thứ tự ngày, khung giờ, phát hiện trùng giờ (`TIME_OVERLAP`), kiểm tra điểm bắt buộc/cần tránh, nhịp độ, trẻ em/dị ứng/di chuyển, loại bỏ tọa độ giả. |
| **AI-T016** | Detailed Budget Calculation | **DONE** | Tính 100% bằng số nguyên `long` VND trong Java, 9 nhóm chi phí, chống tính trùng lưu trú/di chuyển/dự phòng, tính chênh lệch & giải thích so với phương án tổng quan Phase 01. |
| **AI-T017** | Detailed Itinerary Frontend | **DONE** | `AiItineraryView.jsx` (Header KPI, Day Tabs, Timeline theo giờ, Activity Detail Panel, Budget Panel 9 hạng mục + biểu đồ cột theo ngày, cảnh báo, lịch sử lưu 0 Credit, URL `?itineraryId=`). |
| **AI-T018** | Map & Destination Integration | **DONE** | `AiItineraryMap.jsx` dùng `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY` + fallback an toàn kèm link mở Google Maps, không tạo tọa độ giả hay ảnh minh họa giả. |
| **AI-T019** | Persistence & AI Credit Management | **DONE** | Mở rộng `AiUsageService`: Tạo lịch trình chi tiết = `2 Credits`, xem/refresh/tái sử dụng = `0 Credit`, khóa bi quan `PESSIMISTIC_WRITE`, idempotency, tự hoàn 2 Credits khi LLM lỗi. |
| **AI-T020** | Testing, Security & QA | **PARTIAL (3 BLOCKED môi trường)** | **24/24** Backend tests PASS (đủ 6 AI Quality Cases + concurrency + security); `check:routes`, `eslint`, `next build` PASS; Flyway V3 boot & `401` proxy PASS. Live Gemini (403 `SERVICE_DISABLED`), PostgreSQL container (Docker tắt) và Chrome DevTools (`DevToolsActivePort` tắt) đánh dấu **BLOCKED**. |

---

## 4. File đã tạo
### Backend (`TripMate/backend`)
- `src/main/resources/db/migration/V3__ai_phase02_detailed_itineraries.sql`
- `src/main/java/vn/tripmate/ai/entity/AiItinerary.java`
- `src/main/java/vn/tripmate/ai/repository/AiItineraryRepository.java`
- `src/main/java/vn/tripmate/ai/dto/GenerateItineraryRequest.java`
- `src/main/java/vn/tripmate/ai/dto/AiItineraryWarningDto.java`
- `src/main/java/vn/tripmate/ai/dto/AiItineraryActivityDto.java`
- `src/main/java/vn/tripmate/ai/dto/AiItineraryDayDto.java`
- `src/main/java/vn/tripmate/ai/dto/AiItineraryBudgetDto.java`
- `src/main/java/vn/tripmate/ai/dto/AiItineraryResponse.java`
- `src/main/java/vn/tripmate/ai/validation/ItineraryValidationService.java`
- `src/main/java/vn/tripmate/ai/service/AiDetailedItineraryService.java`
- `src/test/java/vn/tripmate/ai/AiDetailedItineraryTest.java`

### Frontend (`TripMate/frontend`)
- `src/components/ai/AiItineraryMap.jsx`
- `src/components/ai/AiItineraryView.jsx`

---

## 5. File đã chỉnh sửa
- `TripMate/backend/src/main/java/vn/tripmate/ai/prompt/PromptBuilder.java` (thêm `v2.0-detailed-itinerary`)
- `TripMate/backend/src/main/java/vn/tripmate/ai/service/AiUsageService.java` (hỗ trợ trừ/hoàn linh hoạt `2 Credits` và gộp đếm lượt ngày cả `ai_itineraries`)
- `TripMate/backend/src/main/java/vn/tripmate/ai/AiPlannerController.java` (bổ sung 4 endpoint Phase 02)
- `TripMate/frontend/src/services/ai-planner.service.js` (thêm hàm gọi 4 API Phase 02)
- `TripMate/frontend/src/components/ai/AiResultsView.jsx` (thêm nút xác nhận tạo lịch trình chi tiết `2 Credits` hoặc mở lại `0 Credit`)
- `TripMate/frontend/src/components/ai/AiPlannerApp.jsx` (thêm chế độ `itinerary_loading` 4 pha trung thực, `itinerary`, lưu URL `?itineraryId=` và danh sách lịch trình đã lưu)

---

## 6. Database Migration
File `V3__ai_phase02_detailed_itineraries.sql` (non-destructive, `CREATE TABLE IF NOT EXISTS ai_itineraries`):
- Khóa chính `id VARCHAR(36)`, khóa ngoại `generation_id` → `ai_option_generations(id)` và `user_id` → `app_users(id)`.
- Ràng buộc duy nhất `uk_ai_itin_user_idem (user_id, idempotency_key)` chống tạo trùng.
- Index `idx_ai_itin_user_created`, `idx_ai_itin_gen_option`, `idx_ai_itin_created_status`.
- Lưu đầy đủ `estimated_total_cost_vnd`, `estimated_cost_per_person_vnd`, `option_estimated_cost_vnd`, `budget_difference_vnd`, `itinerary_payload_json`, `warnings_json`, `input_tokens`, `output_tokens`, `latency_ms`, `credit_cost`.

---

## 7. API Endpoints Phase 02
| Method | Endpoint | Xác thực | Credit | Mô tả |
| :--- | :--- | :---: | :---: | :--- |
| `POST` | `/api/ai/itineraries` | Session + CSRF | `2` (hoặc `0` nếu tái sử dụng) | Tạo lịch trình chi tiết từ `generationId` + `optionId` đã lưu trong DB |
| `GET` | `/api/ai/itineraries` | Session | `0` | Danh sách lịch trình chi tiết đã lưu của tài khoản hiện tại |
| `GET` | `/api/ai/itineraries/{itineraryId}` | Session | `0` | Đọc chi tiết 1 lịch trình (chặn user khác bằng `404`) |
| `GET` | `/api/ai/generations/{generationId}/itineraries` | Session | `0` | Đọc các lịch trình chi tiết thuộc 1 phiên phương án (kiểm tra quyền sở hữu) |

---

## 8. Cấu trúc JSON lịch trình
`AiItineraryResponse` trả về JSON có cấu trúc gồm:
- Metadata: `itineraryId`, `generationId`, `selectedOptionId`, `userId`, `title`, `description`, `departureLocation`, `destination`, `startDate`, `endDate`, `durationDays`, `travelerCount`, `currency ("VND")`, `pace`, `travelStyle`, `status`, `promptVersion`, `provider`, `model`, `inputTokens`, `outputTokens`, `latencyMs`, `creditsRemaining`, `reusedExisting`.
- `budgetBreakdown`: 9 nhóm chi phí (`accommodation`, `outboundTransport`, `localTransport`, `food`, `attractions`, `entertainment`, `shopping`, `other`, `reserve`), `dailyTotals`, `categoryBreakdown`, `remainingBudget`, `budgetUsagePercent`, `overBudget`, `budgetDifferenceFromOption`, `budgetDifferenceExplanation`, `costBasisNotes`.
- `days[]`: `dayNumber`, `date`, `title`, `description`, `estimatedDailyCost`, `accommodationSuggestion`, `transportationSummary`, `activities[]` (`activityId`, `title`, `category` trong 10 danh mục chuẩn, `placeName`, `address`, `latitude`/`longitude` null nếu chưa xác minh, `startTime`, `endTime`, `durationMinutes`, `estimatedCost`, `costBasis`, `transportationSuggestion`, `travelTimeMinutes`, `recommendationReason`, `preparationNotes`, `verificationStatus`, `alternativeSuggestions`), `warnings[]`.
- `warnings[]`: mảng cảnh báo phân loại `ERROR | WARNING | INFO` kèm `code`, `dayNumber`, `activityId`, `message`, `suggestion`.

---

## 9. Prompt Version & 10. AI Model
- **Prompt Version:** `v2.0-detailed-itinerary` (tách biệt hoàn toàn với `v1.0-3options` của Phase 01).
- **AI Provider & Model cấu hình:** `gemini` / `gemini-2.5-flash` (đọc từ biến môi trường / `.env`, không hardcode secret).

---

## 11. Kết quả kiểm tra lịch trình & 12. Tính toán ngân sách & 13. AI Credits
- **Date & Time Validation:** Khớp chính xác số ngày chuyến đi, phát hiện trùng khung giờ (`TIME_OVERLAP`), chặn thời gian di chuyển âm, kiểm tra mật độ hoạt động với nhịp độ thư giãn.
- **Budget Calculation:** Tổng hợp 100% bằng `long` VND trong Java; xác minh chống tính trùng chi phí lưu trú khi đã khai báo ở cấp chuyến đi; tính chính xác `estimatedCostPerPerson`, `remainingBudget`, `budgetUsagePercent` và cảnh báo `OVER_BUDGET` khi vượt ngân sách.
- **AI Credits & Concurrency:**
  - Trừ đúng `2 Credits` cho lần tạo mới, `0 Credit` khi tái sử dụng hoặc xem lại.
  - Hoàn đủ `2 Credits` khi LLM trả JSON hỏng sau tối đa 1 lần repair.
  - Test 3 luồng đồng thời với tài khoản có `4 Credits` → chỉ đúng `2` luồng thành công, `creditsRemaining = 0`, không âm credit.

---

## 14. Token Usage
- **Trong kiểm thử tự động (Mock `LlmClient`):** Ghi nhận và lưu đầy đủ `inputTokens` / `outputTokens` vào `ai_itineraries`.
- **Live Provider:** `N/A — BLOCKED` do Google Vertex AI trả `HTTP 403 SERVICE_DISABLED` (`aiplatform.googleapis.com` chưa được bật trên project `786188871280`).

---

## 15. Unit Test & 16. Integration Test
- Lệnh: `mvn.cmd -f TripMate\backend\pom.xml test package`
- Kết quả: **PASS — `Tests run: 24, Failures: 0, Errors: 0, Skipped: 0`** (`BUILD SUCCESS` trong `23.5s`).
  - `AiDetailedItineraryTest`: **6/6 PASS** (đủ 6 AI Quality Cases: Đà Lạt yên tĩnh + reuse 0 credit + anti double-counting; Đà Nẵng nhóm 4 bạn 4N3Đ; Nha Trang gia đình có trẻ em + dị ứng + phát hiện trùng giờ; Ngân sách không khả thi `OVER_BUDGET`; JSON lỗi tối đa 1 repair + hoàn 2 credits; Cross-user 404 + invalid optionId 400 + insufficient credits 402 + concurrency 3 luồng).
  - `AiOptionPlannerTest`: **6/6 PASS** (không hồi quy Phase 01).
  - Các test nền tảng khác (`HealthV1IntegrationTest`, `GlobalExceptionHandlerTest`, `SettlementCalculatorTest`, `StayValidationTest`, `TripServiceTest`): **12/12 PASS**.

---

## 17. Browser Test
- **Trạng thái:** **BLOCKED** (host chưa bật Chrome Remote Debugging / `DevToolsActivePort`).
- Đã xác minh trực tiếp qua HTTP: Flyway V3 khởi động thành công (`FLYWAY_V3_BOOT=PASS`), `GET /api/ai/itineraries` chưa đăng nhập trả `401` qua Next.js Same-Origin Proxy.

---

## 18. Production Build
- `npm.cmd run check:routes`: **PASS** (`216 màn hình · 246 file JSX · 765 liên kết nội bộ tĩnh · 0 lỗi`).
- `npm.cmd run lint`: **PASS** (`0 errors`).
- `npm.cmd run build`: **PASS** (Next.js 16.5.1 biên dịch trong `4.2s`).
- `mvn.cmd test package`: **PASS** (`tripmate-api-0.1.0-SNAPSHOT.jar` đóng gói thành công).

---

## 19. Các lỗi đã sửa
1. Khớp getter `getPreferencesJson()` / `getResultJson()` của `AiOptionGeneration` và giải mã `StoredOptionsPayload` tương thích 100% dữ liệu Phase 01.
2. Khớp constructor `RegisterRequest` trong `AiDetailedItineraryTest`.

---

## 20. Các vấn đề còn tồn tại (`BLOCKED` do môi trường)
1. **Live Gemini AI:** Cần bật `aiplatform.googleapis.com` trên Google Cloud Project `786188871280` hoặc thay `AI_API_KEY` mới từ Google AI Studio (`https://aistudio.google.com/apikey`) để nghiệm thu 1 lượt live `POST /api/ai/options` + `POST /api/ai/itineraries`.
2. **PostgreSQL 17 Container:** Docker Desktop đang tắt nên chưa chạy live V2/V3 trên container PostgreSQL 17 (đã xác nhận chạy tốt trên H2 `MODE=PostgreSQL`).
3. **Browser Visual / Responsive QA:** Cần kiểm tra trực quan thủ công trên trình duyệt tại `http://localhost:3000/ai-planner` trên các viewport `390px`, `768px`, `1280px`, `1440px`.

---

## 21. Điều kiện bắt đầu Phase 03
1. Hoàn tất 1 lượt smoke test live với LLM Provider thật sau khi bật Vertex AI API hoặc cập nhật `AI_API_KEY`.
2. Bật Docker Desktop và chạy Backend profile `postgres` để áp dụng Flyway V2 & V3 lên PostgreSQL 17.
3. Kiểm tra giao diện `AiItineraryView` trên trình duyệt, sau đó triển khai Phase 03 (Tạo lại từng ngày, thay thế hoạt động thông minh và Áp dụng lịch trình AI thành Trip thật trong Workspace).
