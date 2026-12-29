# PHASE 17.1E – DASHBOARD, ANALYTICS VÀ GIÁM SÁT AI

- **Ngày thực hiện:** 2026-12-23
- **Nhánh hiện tại:** `hardening/production-readiness` (chưa commit / chưa push / chưa deploy theo quy định)
- **Môi trường xác minh:** Spring Boot 4.1.2 (Java 21 target / JDK 23 runtime) + PostgreSQL 17.12 (`tripmate-postgres-1`, Flyway `v22`) + Next.js 16.5.1 (App Router, thuần React JSX — **0 file `.ts`/`.tsx`**)

---

## 1. Bảng đối soát chỉ số → Định nghĩa → API → Phạm vi thời gian

| Trang / Module | Chỉ số | Định nghĩa & Nguồn DB thật | API | Phạm vi thời gian | Cách đối soát |
|---|---|---|---|---|---|
| **Dashboard** (`/admin`) | Tổng người dùng / Mới / Khóa | Đếm trực tiếp từ `app_users` (`totalUsers`, `createdAt >= startVn`, `!active`) | `GET /api/admin/dashboard/summary?days=` | Tổng: toàn thời gian; Mới: `days` (7/30/90) theo `Asia/Ho_Chi_Minh` | Khớp với `Tổng tài khoản` ở `/admin/analytics` |
| **Dashboard** (`/admin`) | Chuyến đi / Địa điểm / Lịch trình AI | `tripRepo.count()`, `destRepo.count()`, `itineraryRepo.count()` | `GET /api/admin/dashboard/summary?days=` | Toàn thời gian | Khớp với `Tổng Chuyến đi` & `Lịch trình AI` ở `/admin/analytics` |
| **Dashboard** (`/admin`) | Yêu cầu AI & Token | Tổng bản ghi `ai_usage_logs` (`SUCCEEDED`/`SUCCESS` vs lỗi), `creditConsumed`, `inputTokens + outputTokens` | `GET /api/admin/dashboard/summary?days=` | Toàn thời gian | Khớp với `ai_usage_logs` và trang AI Monitoring |
| **Dashboard** (`/admin`) | Chờ kiểm duyệt cộng đồng | Báo cáo ở trạng thái `OPEN`, `REVIEWING` hoặc `PENDING` (khớp Phase 17.1C) | `GET /api/admin/dashboard/summary?days=` | Hiện tại | Khớp với `/admin?tab=moderation` |
| **Analytics** (`/admin/analytics`) | Hoạt động 5 phút / DAU / WAU / MAU | Tài khoản đăng nhập duy nhất (`app_users.last_active_at`), cửa sổ heartbeat 5 phút, throttle ghi `60s/user` (không đếm trùng nhiều tab) | `GET /api/admin/analytics/active-users` | 5 phút / Hôm nay (VN) / 7 ngày / 30 ngày | Tách biệt hoàn toàn với `anonymousSessions` (`sessionKey`) |
| **Analytics** (`/admin/analytics`) | Phiên khách ẩn danh | `analytics_events` có `user_id IS NULL`, đếm distinct `session_key` | `GET /api/admin/analytics/overview?days=` | `1 / 7 / 30 / 90` ngày (`Asia/Ho_Chi_Minh`) | Không gom chung vào DAU/WAU/MAU |
| **Analytics** (`/admin/analytics`) | Người dùng duy nhất theo bước độc lập | Đếm distinct `user_id` độc lập ở mỗi bước (`sign_up`, `ai_questionnaire_started`, `ai_questionnaire_completed`, `ai_options_generated`, `ai_itinerary_generated`, `trip_saved`) | `GET /api/admin/analytics/conversion-funnel?days=` | Khoảng ngày `from -> to` (`Asia/Ho_Chi_Minh`) | Hiển thị rõ mẫu số `stepCount / prevStepCount` (hoặc `Chưa có mẫu số` khi `prev = 0`) |
| **AI Monitoring** (`/admin?tab=ai`) | Provider / Model / Key / Trạng thái | Từ `AiProperties` + `system_runtime_configs` (`AI_ENABLED`), không gọi Gemini định kỳ | `GET /api/admin/ai/configuration` | Trạng thái hiện tại | Chỉ hiển thị `CONFIGURED` / `NOT_CONFIGURED`, không lộ khóa bí mật |
| **AI Monitoring** (`/admin?tab=ai`) | Yêu cầu AI, Độ trễ TB, Credit, Token | Tổng hợp từ `ai_usage_logs` trong kỳ `7/30/90` ngày (`Asia/Ho_Chi_Minh`); khi `0` request hiển thị `Chưa có dữ liệu` | `GET /api/admin/ai/usage/summary?days=` | `7 / 30 / 90` ngày | Khớp `1` request, `1.031` tokens với Dashboard & Analytics |
| **AI Monitoring** (`/admin?tab=ai`) | Free Tier Guard vs Quota Google | Bộ đếm nội bộ `AiCostGuardService` (`globalDailyUsed/Limit`, `globalRpmUsed/Limit`, `privateCacheHits`, `provider429Count`, reset `America/Los_Angeles`) | `GET /api/admin/ai/usage/summary?days=` | Ngày hiện tại (Pacific Time) | Phân biệt rõ hạn mức nội bộ với quota Google Cloud bên ngoài |

---

## 2. Lỗi thực tế đã phát hiện & sửa chữa

1. **Sửa lỗi đếm ngược `SUCCEEDED` thành `aiFailedCount` trong `AnalyticsService.getOverview`:**
   - Trước đó `AnalyticsService.java` lọc `"SUCCESS".equalsIgnoreCase(l.getStatus())`, trong khi `AiUsageLog` lưu `"SUCCEEDED"`, khiến mọi request AI thành công bị tính thành **Thất bại** trên `/admin/analytics`. Đã sửa chấp nhận cả `"SUCCEEDED"` và `"SUCCESS"` (đối soát khớp `1 / 0` trên cả 3 trang).
2. **Sửa lỗi đếm thiếu báo cáo chờ kiểm duyệt ở Dashboard (`AdminManagementService.getDashboardSummary`):**
   - Trước đó chỉ lọc `"PENDING"`, bỏ sót `"OPEN"` và `"REVIEWING"` của Phase 17.1C. Đã sửa đếm đủ `OPEN` + `REVIEWING` + `PENDING`.
3. **Đồng bộ mốc ngày `Asia/Ho_Chi_Minh` và điền đủ ngày trống (`0`) trên biểu đồ:**
   - `AdminManagementService.getUserGrowth` và `getAiUsageTrend` trước đó nhóm theo `ZoneOffset.UTC` và bỏ qua ngày không có dữ liệu. Đã chuyển sang `Asia/Ho_Chi_Minh` và trả đủ `N` ngày liên tiếp (ngày trống có giá trị `0`), đồng thời chuẩn hóa `rangeStart` theo đầu ngày `Asia/Ho_Chi_Minh` trong `AnalyticsService.getOverview` và `getConversionFunnel`.
4. **Chống ghi đè phản hồi cũ & cô lập lỗi từng API trên Frontend:**
   - Thay `Promise.all` bằng `Promise.allSettled` + `requestSeqRef` trong cả [page.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/app/admin/page.jsx) và [page.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/app/admin/analytics/page.jsx). Khi đổi kỳ nhanh hoặc khi 1 API trả lỗi 500, các thẻ/biểu đồ còn lại vẫn hiển thị dữ liệu thật kèm nút **Thử lại**.
5. **Làm rõ mục đích 3 trang & bổ sung thông tin còn thiếu:**
   - Dashboard gắn liên kết nhanh sang `/admin/analytics`, `/admin?tab=users`, `/admin?tab=destinations`, `/admin?tab=ai`, `/admin?tab=moderation`.
   - Analytics hiển thị rõ cửa sổ heartbeat 5 phút, ghi rõ trạng thái GA4 (`Chưa cấu hình (NEXT_PUBLIC_GA_ENABLED=false)` hoặc đã cấu hình), giải thích bước độc lập và mẫu số phễu.
   - AI Monitoring hiển thị đầy đủ thẻ KPI, trạng thái `Chưa có dữ liệu` khi rỗng, khối `Free Tier Guard`, phân bổ theo `operationType`, và bắt buộc nhập **lý do + xác nhận** khi bấm **Tạm dừng khẩn cấp AI / Kích hoạt lại AI**, sau đó gọi lại API để đọc trạng thái mới nhất từ PostgreSQL.

---

## 3. Thay đổi theo từng file

- **Backend:**
  - [AnalyticsService.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/analytics/service/AnalyticsService.java)
  - [AdminManagementService.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/admin/service/AdminManagementService.java)
  - [Phase171eDashboardAnalyticsAiTest.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/test/java/vn/tripmate/admin/Phase171eDashboardAnalyticsAiTest.java) (test tích hợp mới)
- **Frontend:**
  - [page.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/app/admin/page.jsx)
  - [page.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/app/admin/analytics/page.jsx)
  - [dashboard-analytics-ai.test.mjs](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/tests/dashboard-analytics-ai.test.mjs) (test unit mới)
- **Migration & `.env`:** Không cần migration mới; không sửa `.env`.

---

## 4. Kết quả kiểm thử thực tế

| Hạng mục kiểm thử | Lệnh thực chạy | Exit code | Kết quả |
|---|---|---|---|
| **Backend Full Suite** (`mvn -B clean test`) | `mvn.cmd -B clean test` | `0` | **PASS** — `Tests run: 107, Failures: 0, Errors: 0, Skipped: 0` (bao gồm `Phase171eDashboardAnalyticsAiTest`) |
| **Frontend Unit & Boundary Tests** | `npm test` | `0` | **PASS** — `tests 19, pass 19, fail 0` (bao gồm `dashboard-analytics-ai.test.mjs`) |
| **Frontend Route Integrity** | `npm run check:routes` | `0` | **PASS** — `216 màn hình · 333 file JSX · 842 liên kết nội bộ tĩnh đã kiểm tra · 0 lỗi` |
| **Frontend ESLint** | `npm run lint` | `0` | **PASS** — `0 errors, 229 warnings` |
| **Frontend Production Build** | `npm run build` | `0` | **PASS** — `Compiled successfully in 5.7s · Generating static pages (51/51)` |
| **Browser E2E (Playwright + Chrome Headless)** | `node scratch/e2e-171e.mjs` | `0` | **PASS** — Kiểm tra user thường bị chặn `403`, đổi kỳ nhanh trên Dashboard, chuyển sang Analytics, giả lập lỗi 1 API (`conversion-funnel` 500) vẫn giữ nguyên các thẻ khác, F5, responsive `1440px`/`768px`/`390px`, tắt/bật khẩn cấp AI kèm lý do & F5 xác minh lưu DB (đã khôi phục AI bật lại và dọn sạch tài khoản E2E). |

### Bằng chứng ảnh chụp thực tế
- [phase17-1e-dashboard-1440.png](file:///C:/Users/LE%20DONG/.gemini/antigravity/brain/0afdd045-6797-44da-b400-dd202baa2c9a/phase17-1e-dashboard-1440.png)
- [phase17-1e-analytics-1440.png](file:///C:/Users/LE%20DONG/.gemini/antigravity/brain/0afdd045-6797-44da-b400-dd202baa2c9a/phase17-1e-analytics-1440.png)
- [phase17-1e-ai-monitoring-1440.png](file:///C:/Users/LE%20DONG/.gemini/antigravity/brain/0afdd045-6797-44da-b400-dd202baa2c9a/phase17-1e-ai-monitoring-1440.png)
- [phase17-1e-analytics-390.png](file:///C:/Users/LE%20DONG/.gemini/antigravity/brain/0afdd045-6797-44da-b400-dd202baa2c9a/phase17-1e-analytics-390.png)

---

## 5. Kết luận: Dữ liệu Admin có giúp biết được đã có người dùng thật hay chưa?

**Có — nhưng ở mức phân biệt đáng tin cậy giữa tài khoản đăng nhập thật và phiên khách nội bộ:**
1. Dữ liệu trên `/admin` và `/admin/analytics` đều truy vấn trực tiếp từ PostgreSQL (`app_users`, `trips`, `ai_usage_logs`, `analytics_events`), tách riêng **tài khoản đã đăng nhập** (`last_active_at` với heartbeat throttle 60s không đếm trùng tab) với **phiên khách ẩn danh** (`sessionKey`).
2. Tuy nhiên, số liệu nội bộ chưa tự lọc được tài khoản test/dev trong cùng DB (hiện có `23` tài khoản, `5` DAU hôm nay trên môi trường local). Khi lên production thật, kết hợp dữ liệu PostgreSQL nội bộ với **Vercel Web Analytics** / **GA4** (chặn localhost) sẽ cho biết chính xác lưu lượng người dùng thật từ Internet.
