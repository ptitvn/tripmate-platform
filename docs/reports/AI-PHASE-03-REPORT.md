# BÁO CÁO KẾT QUẢ – TRIPMATE AI PHASE 03: AI ITINERARY OPTIMIZATION & SMART CUSTOMIZATION

- **Ngày hoàn thành:** 14/12/2026
- **Phạm vi:** `AI-T021` → `AI-T030` (Tùy chỉnh lịch trình thủ công 0 Credit, AI thay thế hoạt động, AI tạo lại 1 ngày, Điều chỉnh bằng ngôn ngữ tự nhiên tiếng Việt, Kéo thả & Sắp xếp lại, Mix & Match giữa các phương án, Kiểm tra xung đột & Tính lại ngân sách VND, Version History / Undo / Redo, Bảo mật & Kiểm thử)
- **Kiến trúc:** Monorepo · Modular Monolith (Package by Feature) · Next.js 16 App Router (JavaScript/JSX thuần, Tailwind CSS v3.4) + Spring Boot 4.1.2 (Java 21, Maven, Spring Security Session Cookie + CSRF, JPA, Flyway V1→V4)

---

## 1. Tổng quan Phase 03
Phase 03 biến AI Travel Planner từ công cụ sinh lịch trình tĩnh thành **trình lập & tối ưu lịch trình tương tác thông minh**: người dùng chỉnh sửa thủ công, kéo thả, khóa hoạt động, kết hợp gợi ý giữa các phương án và hoàn tác/khôi phục phiên bản hoàn toàn miễn phí (**0 AI Credit**), đồng thời có thể yêu cầu AI thay thế 1 hoạt động, tạo lại riêng 1 ngày hoặc điều chỉnh có phạm vi bằng tiếng Việt (**1 AI Credit** để tạo bản xem trước, **0 Credit** khi áp dụng) với cơ chế chống ghi đè xung đột phiên bản (`409 VERSION_CONFLICT`).

---

## 2. Kết quả kiểm tra Phase 02 (`AI-T021`)
| Hạng mục Phase 01 & 02 | Trạng thái | Ghi chú thực tế |
| :--- | :---: | :--- |
| Authentication Core (`register`, `login`, `logout`, `me`, CSRF, Same-Origin Proxy) | **DONE** | Tiếp tục hoạt động ổn định. |
| Phase 01 (3 phương án AI, so sánh, lưu chọn) | **DONE** | `AiOptionPlannerTest`: **6/6 PASS**. |
| Phase 02 (Lịch trình chi tiết từng ngày, 9 hạng mục VND, bản đồ/fallback) | **DONE** | `AiDetailedItineraryTest`: **6/6 PASS**. |
| 216 màn hình Stitch & Shared Layouts (`UserSidebar`, `WorkspaceTopbar`) | **DONE** | `check:routes`: `216 màn hình · 250 file JSX · 0 lỗi`. |
| Live Gemini AI & PostgreSQL Container | **BLOCKED (Môi trường)** | Giữ nguyên trạng thái trung thực: key `AQ...` cần bật `aiplatform.googleapis.com` trên project `786188871280`; Docker Desktop trên máy đang tắt. |

---

## 3. Trạng thái AI-T021 → AI-T030
| Mã Task | Tên nhiệm vụ | Mức ưu tiên | Trạng thái | Ghi chú |
| :--- | :--- | :---: | :---: | :--- |
| **AI-T021** | Audit Phase 02 | P0 | **DONE** | Đã kiểm chứng toàn bộ Phase 01 & 02 không hồi quy. |
| **AI-T022** | Manual Itinerary Customization (0 Credit) | P0 | **DONE** | Thêm/Sửa/Sao chép/Xóa hoạt động, địa điểm tùy chỉnh, đổi ngày, giữ form khi lỗi, bảo vệ hoạt động khóa. |
| **AI-T023** | AI Activity Replacement (1 Cr propose / 0 Cr apply) | P0 | **DONE** | Đề xuất tối đa 3 phương án kèm chênh lệch chi phí & thời lượng, xem trước rồi mới áp dụng. |
| **AI-T024** | AI Regenerate Single Day (1 Cr propose / 0 Cr apply) | P0 | **DONE** | Tạo lại duy nhất 1 ngày, giữ nguyên các ngày khác, bảo toàn 100% hoạt động đã khóa, so sánh cũ/mới trước khi áp dụng. |
| **AI-T025** | Natural Language Scoped Adjustment (1 Cr / 0 Cr) | P1 | **DONE** | Phân tích yêu cầu tiếng Việt trong phạm vi ngày chọn thành tối đa 6 thao tác thuộc whitelist 8 operation, bỏ qua hoạt động khóa, xem trước trước khi áp dụng. |
| **AI-T026** | Drag & Drop Itinerary Editor (0 Credit) | P1 | **DONE** | Hỗ trợ kéo thả HTML5 + nút ↑/↓ hỗ trợ bàn phím & Mobile, khóa/mở khóa hoạt động, cấm di chuyển hoạt động khóa sang ngày khác. |
| **AI-T027** | Mix & Match Travel Options (0 Credit) | P1 | **DONE** | Kết hợp gợi ý có sẵn từ các phương án Phase 01, tạo `activityId` mới độc lập, kiểm tra quyền sở hữu nguồn, không ghi đè phương án gốc. |
| **AI-T028** | Conflict Detection & Budget Recalculation (0 Credit) | P0 | **DONE** | Phát hiện trùng giờ, giờ không hợp lệ, trùng địa điểm, điểm bắt buộc bị thiếu, điểm cần tránh, mật độ thư giãn, tính lại 9 hạng mục VND bằng `long` Java. |
| **AI-T029** | Itinerary Versioning, Undo & Redo (0 Credit) | P1 | **DONE** | Snapshot tối đa 25 phiên bản/lịch trình, optimistic version check (`409 VERSION_CONFLICT`), hoàn tác nhanh & khôi phục bất kỳ phiên bản nào. |
| **AI-T030** | AI Cost Control, Security & Testing | P0 | **PARTIAL (3 BLOCKED môi trường)** | **28/28** Backend tests PASS, `check:routes` + `eslint` (`0 errors`) + `next build` PASS. Live Gemini, PostgreSQL container và Chrome DevTools vẫn `BLOCKED` do môi trường host. |

---

## 4. File đã tạo
### Backend (`TripMate/backend`)
- `src/main/resources/db/migration/V4__ai_phase03_customization_and_versioning.sql`
- `src/main/java/vn/tripmate/ai/entity/AiItineraryVersion.java`
- `src/main/java/vn/tripmate/ai/entity/AiItineraryProposal.java`
- `src/main/java/vn/tripmate/ai/repository/AiItineraryVersionRepository.java`
- `src/main/java/vn/tripmate/ai/repository/AiItineraryProposalRepository.java`
- `src/main/java/vn/tripmate/ai/dto/Phase03CustomizationDtos.java`
- `src/main/java/vn/tripmate/ai/service/AiItineraryCustomizationService.java`
- `src/main/java/vn/tripmate/ai/AiItineraryCustomizationController.java`
- `src/test/java/vn/tripmate/ai/AiItineraryCustomizationTest.java`

### Frontend (`TripMate/frontend`)
- `src/components/ai/ActivityEditorModal.jsx`
- `src/components/ai/AiCustomizationDialogs.jsx`
- `src/components/ai/MixAndMatchModal.jsx`
- `src/components/ai/VersionHistoryDrawer.jsx`

---

## 5. File đã chỉnh sửa
- `TripMate/backend/src/main/java/vn/tripmate/ai/entity/AiItinerary.java` (thêm `versionNumber` & `applyCustomization`)
- `TripMate/backend/src/main/java/vn/tripmate/ai/dto/AiItineraryActivityDto.java` (thêm trường `locked` tương thích ngược)
- `TripMate/backend/src/main/java/vn/tripmate/ai/dto/AiItineraryResponse.java` (thêm trường `version` tương thích ngược)
- `TripMate/backend/src/main/java/vn/tripmate/ai/service/AiDetailedItineraryService.java` (trả `versionNumber` thật)
- `TripMate/backend/src/main/java/vn/tripmate/ai/prompt/PromptBuilder.java` (thêm 3 prompt chuyên biệt `v3.0-activity-replace`, `v3.0-day-regenerate`, `v3.0-nl-adjust`)
- `TripMate/backend/src/main/java/vn/tripmate/ai/validation/ItineraryValidationService.java` (thêm `revalidateEditedItinerary` & 3 parser Phase 03)
- `TripMate/backend/src/main/java/vn/tripmate/ai/service/AiUsageService.java` (thêm `CUSTOMIZATION_AI_CREDIT_COST = 1` & gộp đếm lượt `ai_itinerary_proposals`)
- `TripMate/frontend/src/services/ai-planner.service.js` (thêm 13 hàm API Phase 03)
- `TripMate/frontend/src/components/ai/AiItineraryView.jsx` (nâng cấp thành trình chỉnh sửa tương tác hoàn chỉnh: DnD, ↑/↓, Lock, CRUD, AI Dialogs, Mix & Match, Undo & Version History)
- `TripMate/frontend/src/components/ai/AiPlannerApp.jsx` (đồng bộ state `itinerary` và refresh `quota` sau mỗi thao tác)

---

## 6. Database Migration
File `V4__ai_phase03_customization_and_versioning.sql` (non-destructive):
- `ALTER TABLE ai_itineraries ADD COLUMN IF NOT EXISTS version_number INT NOT NULL DEFAULT 1;`
- `CREATE TABLE IF NOT EXISTS ai_itinerary_versions` (unique `(itinerary_id, version_number)`, index `idx_ai_itin_ver_lookup`).
- `CREATE TABLE IF NOT EXISTS ai_itinerary_proposals` (unique `(user_id, idempotency_key)`, index `idx_ai_prop_itin`, `idx_ai_prop_created_status`).

---

## 7. API Endpoints Phase 03
| Method | Endpoint | Credit | Mô tả |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/ai/itineraries/{id}/activities` | `0` | Thêm hoạt động thủ công / tùy chỉnh |
| `PATCH` | `/api/ai/itineraries/{id}/activities/{actId}` | `0` | Cập nhật hoạt động, chuyển ngày, khóa/mở khóa |
| `DELETE` | `/api/ai/itineraries/{id}/activities/{actId}` | `0` | Xóa hoạt động (chặn xóa nếu đang khóa) |
| `POST` | `/api/ai/itineraries/{id}/reorder` | `0` | Kéo thả / sắp xếp thứ tự trong ngày hoặc sang ngày khác |
| `POST` | `/api/ai/itineraries/{id}/mix-match` | `0` | Kết hợp gợi ý có sẵn từ phương án khác (tạo ID mới) |
| `POST` | `/api/ai/itineraries/{id}/activities/{actId}/suggestions` | `1` | AI đề xuất tối đa 3 hoạt động thay thế (proposal) |
| `POST` | `/api/ai/itineraries/{id}/activities/{actId}/apply-suggestion` | `0` | Áp dụng 1 đề xuất đã chọn (kiểm tra `VERSION_CONFLICT`) |
| `POST` | `/api/ai/itineraries/{id}/days/{dayNumber}/regenerate` | `1` | AI tạo lại 1 ngày (giữ nguyên hoạt động khóa & ngày khác) |
| `POST` | `/api/ai/itineraries/{id}/days/{dayNumber}/apply-regeneration` | `0` | Áp dụng bản xem trước ngày mới |
| `POST` | `/api/ai/itineraries/{id}/adjustments` | `1` | Phân tích yêu cầu tiếng Việt thành tối đa 6 thao tác có cấu trúc |
| `POST` | `/api/ai/itineraries/{id}/adjustments/{proposalId}/apply` | `0` | Áp dụng thao tác đã kiểm chứng bằng Java |
| `GET` | `/api/ai/itineraries/{id}/versions` | `0` | Danh sách lịch sử phiên bản |
| `POST` | `/api/ai/itineraries/{id}/versions/{versionNumber}/restore` | `0` | Undo / Redo / Khôi phục phiên bản cũ |

---

## 8–13. Cơ chế nghiệp vụ cốt lõi
- **8. Chỉnh sửa thủ công:** Gọi trực tiếp Java Service, validate toàn bộ input, cập nhật snapshot v1 trước khi sửa lần đầu, tăng `versionNumber`, tính lại ngân sách & cảnh báo, không gọi LLM, `0 Credit`.
- **9. AI thay thế hoạt động (`v3.0-activity-replace`):** Chỉ gửi bối cảnh tối thiểu (điểm đến, ngày, hoạt động cần thay, hoạt động trước/sau, ngân sách còn lại, lý do). Trả 2–3 phương án kèm chênh lệch chi phí/thời lượng để người dùng chọn áp dụng.
- **10. AI tạo lại 1 ngày (`v3.0-day-regenerate`):** Chỉ gửi dữ liệu 1 ngày + danh sách `<locked_activities>`. Ngay cả khi LLM bỏ sót hoạt động khóa, `ItineraryValidationService.parseSingleDayProposal` vẫn ép giữ nguyên 100% hoạt động đã khóa.
- **11. Điều chỉnh ngôn ngữ tự nhiên (`v3.0-nl-adjust`):** Giới hạn phạm vi theo ngày đang chọn, chỉ chấp nhận 8 operation trong whitelist (`ADD_ACTIVITY`, `UPDATE_ACTIVITY`, `REMOVE_ACTIVITY`, `MOVE_ACTIVITY`, `REPLACE_ACTIVITY`, `UPDATE_TIME`, `UPDATE_COST`, `ADD_WARNING`), tuyệt đối không sinh SQL/code, tự bỏ qua hoạt động đã khóa kèm cảnh báo xem trước.
- **12. Kiểm tra xung đột:** Tự động chạy trên Java sau mọi thay đổi (`TIME_OVERLAP`, `INVALID_TIME_RANGE`, `DUPLICATE_PLACE`, `MUST_VISIT_MISSING`, `AVOID_PLACE_DETECTED`, `HIGH_ACTIVITY_DENSITY`, `OVER_BUDGET`).
- **13. Tính lại ngân sách:** 100% số nguyên `long` VND cho 9 hạng mục, bảo toàn chi phí cố định cấp chuyến đi (`accommodation`, `outboundTransport`, `localTransport`, `reserve`) để không tính trùng hay hụt tổng.

---

## 14. AI Credit Management & 15. Token Usage
- Chính sách áp dụng nhất quán: 3 phương án = `1 Cr`, Lịch trình chi tiết = `2 Cr`, AI Thay thế / Tạo lại ngày / Điều chỉnh ngôn ngữ = `1 Cr`, toàn bộ thao tác thủ công / kéo thả / Mix & Match / Áp dụng Proposal / Undo / Redo = `0 Cr`.
- Hỗ trợ `idempotencyKey`, khóa bi quan `PESSIMISTIC_WRITE`, hoàn lại đúng số Credit đã trừ khi LLM lỗi/JSON hỏng.
- **Token Usage:** Ghi nhận đầy đủ `inputTokens`, `outputTokens`, `latencyMs` trong `ai_itinerary_proposals`. Live token usage: `N/A — BLOCKED` do key Vertex AI trả `HTTP 403 SERVICE_DISABLED`.

---

## 16. Version History
- Mỗi thay đổi quan trọng tự lưu snapshot vào `ai_itinerary_versions` kèm `changeType` (`MANUAL_EDIT`, `ACTIVITY_REPLACEMENT`, `DAY_REGENERATION`, `AI_ADJUSTMENT`, `ACTIVITY_REORDER`, `OPTION_COMBINATION`, `RESTORE_VERSION`), `aiGenerated`, `estimatedTotalCostVnd`, `createdAt`.
- Tự động giới hạn tối đa `25` phiên bản/lịch trình. Kiểm tra `baseVersion` khi áp dụng AI Proposal, trả `409 VERSION_CONFLICT` thay vì ghi đè âm thầm. Khôi phục phiên bản cũ không hoàn lại Credit của các lượt AI đã chạy thành công trước đó.

---

## 17–20. Kết quả Kiểm thử & Production Build
| Hạng mục | Lệnh chạy | Kết quả | Chi tiết |
| :--- | :--- | :---: | :--- |
| **17–18. Unit & Integration Test** | `mvn.cmd -f TripMate\backend\pom.xml clean test package` | **PASS** | **`Tests run: 28, Failures: 0, Errors: 0, Skipped: 0`** (`BUILD SUCCESS` trong `26.8s`). Gồm 4 suite test toàn diện trong `AiItineraryCustomizationTest` + 6 test Phase 02 + 6 test Phase 01 + 12 test nền tảng. |
| **19. Browser Test** | Chrome DevTools | **BLOCKED** | Host chưa bật Chrome Remote Debugging (`DevToolsActivePort`). |
| **20. Production Build** | `check:routes` + `lint` + `build` + `mvn package` | **PASS** | `check:routes`: `216 màn hình · 250 file JSX · 0 lỗi`; `eslint`: `0 errors`; `next build`: `3.4s`; JAR đóng gói thành công. |

---

## 21. Các lỗi đã sửa
1. **Bảo toàn `localTransport` cấp chuyến đi khi tính lại ngân sách Phase 03:** Test `manualCustomizationReorderMixMatchConflictsAndUndoRedo_costZeroCredits` phát hiện `revalidateEditedItinerary` chưa giữ `previousBudget.localTransport()` khi không có hoạt động danh mục `Di chuyển` → đã sửa bằng `Math.max(localTransportTotal, previousLocalTransport)` giúp tổng tiền khớp 100% với Phase 02.
2. **React 19 Compiler ESLint (`react-hooks/preserve-manual-memoization`):** Loại bỏ `useMemo` thừa trong `AiItineraryView.jsx`, đưa `eslint .` về `0 errors`.

---

## 22. Các tính năng P1 chưa hoàn thành
- Không có tính năng P1 nào bị bỏ qua trong phạm vi MVP Phase 03: cả **Điều chỉnh bằng ngôn ngữ tự nhiên**, **Kéo thả + ↑/↓**, **Mix & Match** và **Version History + Undo/Redo** đều đã được triển khai và kiểm thử bằng Integration Test.
- Lưu ý: kéo thả giữa 2 tab ngày khác nhau được thực hiện qua thao tác chọn ngày trong `ActivityEditorModal` (đổi `dayNumber`) hoặc gọi API `/reorder` (an toàn hơn trên Mobile/Tablet).

---

## 23. Các vấn đề còn tồn tại (`BLOCKED` môi trường)
1. **Live AI Provider:** Cần bật `aiplatform.googleapis.com` trên Google Cloud Project `786188871280` hoặc thay `AI_API_KEY` mới từ Google AI Studio.
2. **PostgreSQL 17 Container:** Docker Desktop đang tắt nên chưa chạy live V2/V3/V4 trên container PostgreSQL 17 (đã xác minh chạy thành công trên H2 `MODE=PostgreSQL`).
3. **Browser Visual / Responsive QA:** Cần kiểm tra thủ công trên trình duyệt tại `http://localhost:3000/ai-planner` trên các viewport `390px`, `768px`, `1280px`, `1440px`.

---

## 24. Điều kiện bắt đầu Phase 04
1. Hoàn tất 1 lượt smoke test live end-to-end với LLM Provider thật sau khi kích hoạt API Key.
2. Bật Docker Desktop và chạy Backend profile `postgres` để Flyway áp dụng V2, V3, V4 lên PostgreSQL 17.
3. Chuyển sang **Phase 04**: Áp dụng lịch trình AI đã hoàn thiện thành Chuyến đi nghiệp vụ (`Trip` + `TripActivities` + `Budget`) trong Trip Workspace.
