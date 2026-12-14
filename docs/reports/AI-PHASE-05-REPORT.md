# BÁO CÁO KẾT QUẢ – TRIPMATE AI PHASE 05: AI USAGE, CREDITS, PERSONALIZATION & COST OPTIMIZATION

- **Ngày hoàn thành:** 14/12/2026
- **Phạm vi:** `AI-T041` → `AI-T050` (Hồ sơ sở thích du lịch cá nhân, Tích hợp cá nhân hóa vào AI Planner, Lịch sử sử dụng AI hợp nhất, Ví AI Credits & Sổ giao dịch đối soát, Chính sách Credit tập trung, Gói dịch vụ MVP, Theo dõi Token & Chi phí ước tính, Admin Monitoring, Tối ưu chi phí & Phản hồi chất lượng AI)
- **Kiến trúc:** Monorepo · Modular Monolith (Package by Feature) · Next.js 16 App Router (JavaScript/JSX thuần, Tailwind CSS v3.4) + Spring Boot 4.1.2 (Java 21, Maven, Spring Security Session Cookie + CSRF, JPA, Flyway V1→V6)

---

## 1. Tổng quan Phase 05
Phase 05 hoàn thiện nền tảng vận hành và cá nhân hóa MVP cho TripMate AI: người dùng lưu được **Hồ sơ sở thích du lịch cá nhân** để điền nhanh cho các chuyến đi sau (vẫn ưu tiên lựa chọn riêng của chuyến đi hiện tại), xem **Lịch sử sử dụng AI hợp nhất** kèm liên kết thẳng tới Trip thực tế, theo dõi **Ví AI Credits & Sổ giao dịch đối soát bất biến (`GRANT / CONSUME / REFUND`)**, xem **Chính sách Credit đồng bộ từ Backend**, **Gói dịch vụ dự kiến (Free / Trip Pass / Premium)** mà không giả lập thanh toán, **Thống kê Token & Chi phí ước tính**, **Admin AI Monitoring** bảo vệ bằng `ROLE_ADMIN`, và **Phản hồi chất lượng AI** không chặn luồng sử dụng.

---

## 2. Kết quả Audit Phase 01–04 (`AI-T041`)
| Hạng mục | Trạng thái | Ghi chú thực tế |
| :--- | :---: | :--- |
| Authentication Core & Same-Origin Proxy | **DONE** | Hoạt động ổn định, không lộ `passwordHash` hay API key. |
| Phase 01 (`AiOptionPlannerTest`) | **DONE** | **6/6 PASS**. |
| Phase 02 (`AiDetailedItineraryTest`) | **DONE** | **6/6 PASS**. |
| Phase 03 (`AiItineraryCustomizationTest`) | **DONE** | **4/4 PASS**. |
| Phase 04 (`Phase04AiToTripIntegrationTest`) | **DONE** | **2/2 PASS**. |
| Legacy Trip / Stay / Settlement / Health Tests | **DONE** | **12/12 PASS**. |
| 216 màn hình Stitch & Shared Layouts | **DONE** | `check:routes`: `216 màn hình · 259 file JSX · 779 liên kết · 0 lỗi`. |
| Live Gemini AI & PostgreSQL Container | **BLOCKED (Môi trường)** | Key Vertex AI cần bật `aiplatform.googleapis.com` trên project `786188871280`; Docker Desktop trên máy đang tắt. |

---

## 3. Trạng thái AI-T041 → AI-T050
| Mã Task | Tên nhiệm vụ | Ưu tiên | Trạng thái | Ghi chú |
| :--- | :--- | :---: | :---: | :--- |
| **AI-T041** | Audit Phase 01–04 | P0 | **DONE** | Mở rộng trực tiếp `AiUsageService` hiện có, không tạo Credit Service song song. |
| **AI-T042** | Personal Travel Preference Profile | P0 | **DONE** | Bảng `user_travel_preferences`, API `GET/PUT/DELETE /api/users/me/travel-preferences`, trang `/preferences`. |
| **AI-T043** | Personalized AI Preference Integration | P0 | **DONE** | Tự tải hồ sơ trong `/ai-planner`, nút "Điền sẵn từ hồ sơ", ưu tiên lựa chọn chuyến hiện tại, không gửi PII/Email/Secret sang LLM. |
| **AI-T044** | AI Generation History | P0 | **DONE** | `GET /api/ai/history`, `DELETE /api/ai/history/{id}` (soft-hide hiển thị, giữ nguyên Trip và Credit Ledger), trang `/ai-history`. |
| **AI-T045** | AI Credit Management System | P0 | **DONE** | Mở rộng `AiUserQuota` (`reserved_credits`, `plan_code`, `@Version`) + sổ cái `ai_credit_transactions`, API `/api/ai/credits`, `/transactions`, `/policy`, trang `/ai-credits`. |
| **AI-T046** | Service Plans & Usage Limits | P1 | **DONE** | `GET /api/ai/plans` (`FREE`, `TRIP_PASS`, `PREMIUM`), cấp dùng thử 1 lần duy nhất, hiển thị rõ "Chưa mở thanh toán (MVP)". |
| **AI-T047** | Token Usage Tracking & Cost Monitoring | P0 | **DONE** | Bảng `ai_usage_logs`, tính chi phí tham khảo theo từng model (trả `null` nếu model chưa có bảng giá), `GET /api/ai/usage/me`, `GET /api/admin/ai/monitoring` (`ROLE_ADMIN`). |
| **AI-T048** | AI Performance & Cost Optimization | P0 | **DONE** | Tái sử dụng dữ liệu DB (`0 Credit`), idempotency, prompt chuyên biệt tối thiểu context, rate limit user + global, không giữ DB lock khi chờ LLM. |
| **AI-T049** | AI Feedback & Quality Improvement | P1 | **DONE** | Bảng `ai_feedbacks`, `POST/GET /api/ai/feedback` kiểm tra quyền sở hữu, widget `AiFeedbackBox` tùy chọn trên trang kết quả & lịch trình. |
| **AI-T050** | Testing, Security & Final Verification | P0 | **PARTIAL (3 BLOCKED môi trường)** | **32/32** Backend tests PASS; `check:routes` + `eslint` (`0 errors`) + `next build` PASS. Live Gemini, PostgreSQL container và Chrome DevTools vẫn `BLOCKED` do môi trường host. |

---

## 4. File đã tạo
### Backend (`TripMate/backend`)
- `src/main/resources/db/migration/V6__ai_phase05_preferences_ledger_feedback.sql`
- `src/main/java/vn/tripmate/ai/entity/UserTravelPreference.java`
- `src/main/java/vn/tripmate/ai/entity/AiCreditTransaction.java`
- `src/main/java/vn/tripmate/ai/entity/AiUsageLog.java`
- `src/main/java/vn/tripmate/ai/entity/AiFeedback.java`
- `src/main/java/vn/tripmate/ai/repository/UserTravelPreferenceRepository.java`
- `src/main/java/vn/tripmate/ai/repository/AiCreditTransactionRepository.java`
- `src/main/java/vn/tripmate/ai/repository/AiUsageLogRepository.java`
- `src/main/java/vn/tripmate/ai/repository/AiFeedbackRepository.java`
- `src/main/java/vn/tripmate/ai/dto/Phase05AiDtos.java`
- `src/main/java/vn/tripmate/ai/service/AiPhase05Service.java`
- `src/main/java/vn/tripmate/ai/AiPhase05Controller.java`
- `src/test/java/vn/tripmate/ai/Phase05PersonalizationAndCreditsTest.java`

### Frontend (`TripMate/frontend`)
- `src/services/ai-phase05.service.js`
- `src/components/ai/AiFeedbackBox.jsx`
- `src/app/preferences/page.jsx`
- `src/app/ai-credits/page.jsx`
- `src/app/ai-history/page.jsx`

---

## 5. File đã chỉnh sửa
- `TripMate/backend/src/main/java/vn/tripmate/ai/entity/AiUserQuota.java` (thêm `reservedCredits`, `planCode`, `@Version versionNumber`)
- `TripMate/backend/src/main/java/vn/tripmate/ai/entity/AiOptionGeneration.java` (thêm `deletedByUser` soft-delete hiển thị)
- `TripMate/backend/src/main/java/vn/tripmate/ai/service/AiUsageService.java` (ghi sổ giao dịch `GRANT / CONSUME / REFUND`, `recordUsageLog`, `getWallet`, `listTransactions`, `getCreditPolicy`, `estimateModelCostUsd`)
- `TripMate/frontend/src/components/ai/AiPlannerApp.jsx` (tải & điền sẵn từ Hồ sơ sở thích cá nhân + gắn `AiFeedbackBox`)
- `TripMate/frontend/scripts/check-routes.mjs` (tự nhận diện các trang App Router thật `src/app/*/page.jsx`)

---

## 6. Database Schema & 7. Database Migration (`V6`)
- Mở rộng non-destructive: `ai_user_quotas` (`reserved_credits`, `plan_code`, `version_number`), `ai_option_generations` (`deleted_by_user`).
- Tạo mới 4 bảng: `user_travel_preferences`, `ai_credit_transactions`, `ai_usage_logs`, `ai_feedbacks` kèm đầy đủ khóa ngoại và index truy vấn theo `(user_id, created_at DESC)`.

---

## 8. API Endpoints Phase 05
| Method | Endpoint | Quyền | Mô tả |
| :--- | :--- | :---: | :--- |
| `GET / PUT / DELETE` | `/api/users/me/travel-preferences` | Auth (`Principal`) | Xem, lưu, xóa/khôi phục mặc định hồ sơ sở thích cá nhân |
| `GET` | `/api/ai/history?type=&status=&q=` | Auth | Lịch sử AI hợp nhất (3 phương án, lịch trình, proposal, link Trip) |
| `DELETE` | `/api/ai/history/{generationId}` | Auth (Owner) | Ẩn bản ghi lịch sử hiển thị (giữ nguyên Trip & Credit Ledger) |
| `GET` | `/api/ai/credits` | Auth | Số dư ví AI Credits & hạn mức ngày |
| `GET` | `/api/ai/credits/transactions` | Auth | Sổ giao dịch AI Credits bất biến (50 giao dịch gần nhất) |
| `GET` | `/api/ai/credits/policy` | Auth | Chính sách Credit đồng bộ từ Backend |
| `GET` | `/api/ai/plans` | Auth | Thông tin gói dịch vụ MVP (không giả lập thanh toán) |
| `GET` | `/api/ai/usage/me` | Auth | Thống kê Token & chi phí ước tính cá nhân |
| `GET` | `/api/admin/ai/monitoring` | `ROLE_ADMIN` | Giám sát request, tỷ lệ lỗi, token & chi phí toàn hệ thống |
| `POST / GET` | `/api/ai/feedback` | Auth (Owner) | Gửi & xem phản hồi chất lượng AI |

---

## 9–20. Tóm tắt kiến trúc & vận hành
- **9–10. Travel Preference Profile & Personalization:** Lưu theo `Principal` (không nhận `userId` từ Client); chỉ điền sẵn khi người dùng nhấn xác nhận, luôn ưu tiên ràng buộc & lựa chọn của chuyến đi hiện tại; không gửi email/password/token sang LLM.
- **11. AI History:** Tổng hợp thật từ `ai_option_generations`, `ai_itineraries`, `ai_itinerary_proposals` và liên kết `linkedTripId`; xóa lịch sử chỉ ẩn hiển thị, không phá vỡ Trip hoặc sổ Credit.
- **12–14. Credit Management, Ledger & Reservation:** Mở rộng duy nhất `AiUsageService`; trừ Credit trong transaction ngắn `REQUIRES_NEW` có `PESSIMISTIC_WRITE` + `@Version`, giải phóng DB lock trước khi gọi HTTP LLM, hoàn Credit tự động khi LLM lỗi và ghi đầy đủ bút toán `GRANT / CONSUME / REFUND`. Không có API công khai cho phép user tự cộng Credit.
- **15. Rate Limiting:** Giới hạn theo user/24h (`AI_DAILY_REQUEST_LIMIT`) và toàn hệ thống/24h (`AI_GLOBAL_DAILY_LIMIT`) đếm trên DB (an toàn ngay cả khi chạy nhiều instance cùng DB).
- **16–17. Token Usage & Cost Estimation:** Lưu `input_tokens`, `output_tokens`, `total_tokens`, `duration_ms`; chỉ ước tính `estimated_cost_usd` cho model có bảng giá công khai (`gemini-2.5-flash`, `gemini-2.0-flash`, `gpt-4o-mini`), trả `null` nếu model chưa có giá; ghi rõ chỉ là số liệu tham khảo kỹ thuật.
- **18–19. Prompt & Cache Optimization:** Mỗi nghiệp vụ dùng prompt riêng (`v1.0-3options`, `v2.0-detailed-itinerary`, `v3.0-*`), tải lại lịch trình từ PostgreSQL bằng `0 Credit`, idempotency chống double-click.
- **20. Feedback System:** Kiểm tra quyền sở hữu `generationId`/`itineraryId`, validate whitelist `feedbackType`, không tự ý thay đổi hồ sơ người dùng và không gửi feedback chứa PII sang LLM.

---

## 21–25. Kết quả Kiểm thử & Production Build
| Hạng mục | Lệnh chạy | Kết quả | Chi tiết |
| :--- | :--- | :---: | :--- |
| **21–23. Unit, Integration & Security Tests** | `mvn.cmd -f TripMate\backend\pom.xml clean test package` | **PASS** | **`Tests run: 32, Failures: 0, Errors: 0, Skipped: 0`** (`BUILD SUCCESS` trong `28.5s`). Gồm `Phase05PersonalizationAndCreditsTest` (Preference CRUD & isolation, Wallet GRANT + CONSUME ledger, Policy & no-payment Plans, Unified History + linkedTripId + Safe Soft-Delete preserving Trip & Ledger, Token Usage & Model Cost null-safety, Admin Monitoring, Feedback Ownership `404`). |
| **24. Browser Test** | Chrome DevTools | **BLOCKED** | Host chưa bật Chrome Remote Debugging (`DevToolsActivePort`). |
| **25. Production Build** | `check:routes` + `lint` + `build` + `mvn package` | **PASS** | `check:routes`: `216 màn hình · 259 file JSX · 779 liên kết · 0 lỗi`; `eslint`: `0 errors`; `next build`: `2.9s` (`/ai-credits`, `/ai-history`, `/ai-planner`, `/dashboard`, `/preferences`, `/share/[token]`, `/trips`, `/trips/[tripId]`, `/[[...slug]]`); JAR đóng gói thành công. |

---

## 26. Các lỗi đã sửa
- Cập nhật `frontend/scripts/check-routes.mjs` để tự nhận diện các route App Router thật (`src/app/*/page.jsx`), giải quyết 3 cảnh báo đường dẫn mới (`/preferences`, `/ai-credits`, `/ai-history`) về `0 lỗi`.

---

## 27. Các chức năng chưa hoàn thành (P2 sau MVP)
- Thanh toán thật / VietQR / mua Credit thật, Subscription tự động gia hạn, Fine-tuning & Recommendation Engine theo hành vi (thuộc P2 sau MVP).

---

## 28. Blocker (môi trường)
1. **Live Gemini AI:** Cần bật `aiplatform.googleapis.com` trên Google Cloud Project `786188871280` hoặc thay `AI_API_KEY` mới từ Google AI Studio.
2. **PostgreSQL 17 Container:** Docker Desktop trên máy đang tắt nên chưa chạy live V2→V6 trên PostgreSQL 17 (đã xác minh chạy sạch trên H2 `MODE=PostgreSQL`).
3. **Browser Automation:** Host chưa bật Chrome Remote Debugging (`DevToolsActivePort`).

---

## 29. Hướng dẫn cấu hình AI Provider
Cập nhật trong `TripMate/.env` (không commit lên Git):
```env
AI_PROVIDER=gemini
AI_API_KEY=<API_KEY_CUA_BAN>
AI_MODEL=gemini-2.5-flash
AI_URL=https://generativelanguage.googleapis.com/v1beta/openai/chat/completions
AI_ENABLED=true
AI_DAILY_REQUEST_LIMIT=10
AI_GLOBAL_DAILY_LIMIT=200
AI_DEFAULT_CREDITS=10
```

---

## 30. Điều kiện bắt đầu Phase 06A
1. Bật Vertex AI API (hoặc cập nhật `AI_API_KEY` Google AI Studio) và chạy 1 lượt live E2E kiểm chứng `POST /api/ai/options` → `POST /api/ai/itineraries` → `POST /api/ai/itineraries/{id}/apply`.
2. Bật Docker Desktop và chạy Backend profile `postgres` để áp dụng Flyway V2→V6 lên PostgreSQL 17.
3. Chuyển sang **Phase 06A**: Mở rộng các module hỗ trợ du lịch (Chi tiêu thực tế, Chia tiền nhóm, Checklist thông minh, Khám phá điểm đến & Chỗ ở).
