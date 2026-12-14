# BÁO CÁO TRIỂN KHAI PHASE 06A – EXPLORE, GOOGLE MAPS AND ACCOMMODATION INTEGRATION

> **Dự án:** TripMate AI (`TripMate`)  
> **Giai đoạn:** Phase 06A (`T051` → `T060`) – Explore, Google Maps, Favorites, External Accommodation & AI Destination Grounding  
> **Ngày báo cáo:** 2026-12-14  
> **Công nghệ:** Next.js 16.5.1 App Router (pure JavaScript/JSX, Tailwind CSS v3.4) + Spring Boot 4.1.2 (Java 21, Maven, Flyway, Spring Data JPA, Spring Security)

---

## 1. Tổng quan Phase 06A

Phase 06A bổ sung lớp dữ liệu địa điểm du lịch thực tế (Curated Destination Database) cho TripMate AI và kết nối trực tiếp vào 4 trải nghiệm cốt lõi:

1. **Khám phá & Tìm kiếm địa điểm (`/explore`, `/explore/[slug]`):** 35 địa điểm du lịch chọn lọc thuộc 10 tỉnh/thành phố trọng điểm Việt Nam, hỗ trợ tìm kiếm tiếng Việt có dấu và không dấu, lọc theo danh mục, tỉnh/thành, vùng miền, mức ngân sách, sở thích và phân trang phía Backend.
2. **Bản đồ du lịch (`/map`):** Tích hợp **Google Maps Embed API** miễn phí (khi có `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY`) kết hợp liên kết mở trực tiếp Google Maps và chỉ đường (`google.com/maps/search`, `google.com/maps/dir`), tuyệt đối không gọi các API trả phí như Places / Routes / Distance Matrix.
3. **Địa điểm yêu thích (`/favorites`) & Chỗ ở ngoài nền tảng (`/stays`):** Quản lý địa điểm yêu thích lưu thật trong DB (đồng bộ với 35 địa điểm mới), tìm kiếm chỗ ở qua liên kết ngoài (Booking.com, Agoda, Traveloka) kèm tuyên bố miễn trừ trách nhiệm rõ ràng, và lưu thông tin chỗ ở (kèm mã đặt phòng, chi phí dự kiến, kiểm tra ngày nằm ngoài chuyến đi) vào chuyến đi thực tế.
4. **AI Destination Grounding (`T059`):** Tự động truy vấn tối đa 8 địa điểm phù hợp từ Database và đưa vào prompt hệ thống của cả `AiOptionPlannerService` (Phase 01) và `AiDetailedItineraryService` (Phase 02) với **0 AI Credit phụ trội**, giúp AI ưu tiên địa điểm có thật, không bịa tọa độ/địa chỉ/giá vé và gắn cờ `UNVERIFIED` với các địa điểm ngoài danh mục.

---

## 2. Kết quả Audit Phase 01–05 (`T051`)

| Hạng mục | Trạng thái | Ghi chú thực tế |
|---|---|---|
| Phase 01 – Auth Core & AI 3 Options (`V2`) | **DONE** | Session cookie + BCrypt + 3 phương án AI hoạt động ổn định. |
| Phase 02 – Detailed Itinerary & VND Budget (`V3`) | **DONE** | Lịch trình chi tiết + Java Budget Engine 9 nhóm chi phí VND. |
| Phase 03 – Interactive Customization (`V4`) | **DONE** | Chỉnh sửa thủ công 0 Cr, DnD, Lock, AI Replace/Day Regen/NL Adjust, Versioning. |
| Phase 04 – AI→Trip & Collaboration (`V5`) | **DONE** | Chuyển AI thành Trip, RBAC (`OWNER/EDITOR/VIEWER`), Invite SHA-256, Share read-only. |
| Phase 05 – Preferences, History & Credits (`V6`) | **DONE** | `/preferences`, `/ai-history`, `/ai-credits`, Credit Ledger, Admin Monitoring, Feedback. |
| Destination Database & Explore API | **MISSING → DONE** | Trước Phase 06A chỉ có danh sách tĩnh ở `FavoriteController`; đã thay bằng bảng `destinations` + 35 địa điểm. |
| Trip Accommodation (`trip_stays`) | **PARTIAL → DONE** | Đã có bảng `trip_stays` và `StayValidationTest`; đã mở rộng an toàn (`ALTER TABLE`) và bổ sung `/api/trips/{tripId}/accommodations` với RBAC & URL validation. |
| Google Maps Embed & External Links | **PARTIAL → DONE** | Đã có `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY` trong `frontend/.env.local`; đã xây trang `/map` và liên kết Google Maps trên mọi trang Explore/Detail. |
| Live LLM Provider (Gemini/Vertex) | **BLOCKED** | Vertex AI trả HTTP `403 SERVICE_DISABLED` trên project GCP `786188871280` (chưa bật `aiplatform.googleapis.com`). |
| PostgreSQL Docker Container | **BLOCKED** | Docker Desktop đang tắt trên máy host; test chạy trên H2 Flyway `test` profile. |

---

## 3. Trạng thái từng Task (`T051`–`T060`)

| Mã Task | Mô tả | Trạng thái | Ghi chú |
|---|---|---|---|
| `T051` | Audit dự án hiện tại | **DONE** | Xác định chính xác phần tái sử dụng (`trip_stays`, `favorites`, `AiOptionPlannerService`, `AiDetailedItineraryService`). |
| `T052` | Destination Database & Domain Model (`V7` + 35 địa điểm) | **DONE** | Bảng `destinations` + 35 địa điểm thuộc 10 tỉnh thành trọng điểm + `ALTER TABLE trip_stays` an toàn. |
| `T053` | Explore & Destination Search/Filter/Pagination | **DONE** | `GET /api/destinations`, `/api/destinations/{idOrSlug}`, `/api/destination-categories`, `/api/regions`, `/api/provinces` + `/explore`. |
| `T054` | Destination Detail Page & Related Destinations | **DONE** | `/explore/[slug]` hiển thị mô tả, chi phí tham khảo, trạng thái xác minh, địa điểm liên quan, nút yêu thích & tạo lịch trình AI. |
| `T055` | Google Maps Integration (Embed + External Links) | **DONE** | `/map` tích hợp Google Maps Embed API + link mở Google Maps / chỉ đường, không dùng API trả phí. |
| `T056` | Favorite Places Management | **DONE** | Nâng cấp `FavoriteController` dùng DB thật + `POST /api/favorites/{idOrSlug}`, `GET /api/favorites/details` + trang `/favorites`. |
| `T057` | External Accommodation Search (Booking/Agoda/Traveloka) | **DONE** | Allowlist HTTPS URL builder + disclaimer rõ ràng trên `/stays`, không làm Booking Engine. |
| `T058` | Trip Accommodation Management | **DONE** | `/api/trips/{tripId}/accommodations` (GET/POST/PATCH/DELETE), RBAC `OWNER/EDITOR/VIEWER`, chặn `javascript:` URL, cảnh báo lệch ngày chuyến đi. |
| `T059` | AI Destination Grounding & Prompt Context Optimization | **DONE** | `DestinationService.buildGroundingPromptBlock()` tích hợp vào `AiOptionPlannerService` & `AiDetailedItineraryService` (tối đa 8 địa điểm, 0 Credit phụ trội). |
| `T060` | Testing, Verification & Production Build | **DONE** (Unit/Integration/Build) / **BLOCKED** (Chrome & Docker PG) | `35/35` Backend tests PASS, `check:routes` 0 lỗi, `eslint` 0 lỗi, `next build` PASS. |

---

## 4. Danh sách File đã tạo

### Backend
- `TripMate/backend/src/main/resources/db/migration/V7__phase06a_destinations_and_accommodations.sql`
- `TripMate/backend/src/main/java/vn/tripmate/destination/entity/Destination.java`
- `TripMate/backend/src/main/java/vn/tripmate/destination/repository/DestinationRepository.java`
- `TripMate/backend/src/main/java/vn/tripmate/destination/dto/Phase06aDtos.java`
- `TripMate/backend/src/main/java/vn/tripmate/destination/service/DestinationService.java`
- `TripMate/backend/src/main/java/vn/tripmate/destination/DestinationController.java`
- `TripMate/backend/src/main/java/vn/tripmate/stay/TripAccommodationController.java`
- `TripMate/backend/src/test/java/vn/tripmate/destination/Phase06aExploreAndGroundingTest.java`

### Frontend
- `TripMate/frontend/src/services/explore.service.js`
- `TripMate/frontend/src/app/explore/page.jsx`
- `TripMate/frontend/src/app/explore/[slug]/page.jsx`
- `TripMate/frontend/src/app/map/page.jsx`
- `TripMate/frontend/src/app/favorites/page.jsx`
- `TripMate/frontend/src/app/stays/page.jsx`

### Tài liệu
- `TripMate/docs/reports/PHASE-06A-REPORT.md`

---

## 5. Danh sách File đã chỉnh sửa

- `TripMate/backend/src/main/java/vn/tripmate/stay/Stay.java` — mở rộng các trường Phase 06A (`provider`, `bookingReference`, `estimatedTotalCost`, `currency`, `notes`, `status`, `address`, `updatedAt`) hoàn toàn tương thích ngược với `StayValidationTest` và `/api/trips/{tripId}/stays`.
- `TripMate/backend/src/main/java/vn/tripmate/config/SecurityConfig.java` — mở quyền đọc công khai (`permitAll`) cho `GET /api/destinations/**`, `/api/destination-categories`, `/api/regions`, `/api/provinces`.
- `TripMate/backend/src/main/java/vn/tripmate/favorite/FavoriteController.java` — kết nối trực tiếp tới `DestinationService` (35 địa điểm thực tế), bổ sung `POST /api/favorites/{idOrSlug}` và `GET /api/favorites/details`.
- `TripMate/backend/src/main/java/vn/tripmate/ai/service/AiOptionPlannerService.java` — tích hợp `DestinationService` AI Grounding block vào prompt tạo 3 phương án.
- `TripMate/backend/src/main/java/vn/tripmate/ai/service/AiDetailedItineraryService.java` — tích hợp `DestinationService` AI Grounding block vào prompt tạo lịch trình chi tiết.
- `TripMate/frontend/src/components/ai/AiPlannerApp.jsx` — hỗ trợ tự động điền điểm đến khi điều hướng từ `/explore` hoặc `/explore/[slug]` qua query `?destination=...`.

---

## 6. Thiết kế Database Schema

### Bảng `destinations` (mới trong `V7`)
- **Khóa chính & Định danh:** `id` (UUID/VARCHAR), `slug` (UNIQUE), `name`, `search_text` (không dấu chuẩn hóa).
- **Phân loại & Địa lý:** `province`, `region`, `category`, `tags_json` (JSON danh sách thẻ nhận định).
- **Mô tả & Chi phí tham khảo:** `short_description`, `description`, `estimated_min_cost` (BIGINT VND), `estimated_max_cost` (BIGINT VND), `currency` (`VND`), `suggested_duration_minutes`, `cost_note`.
- **Vị trí & Xác minh:** `address` (nullable nếu chưa xác minh), `latitude` (DOUBLE PRECISION, nullable), `longitude` (DOUBLE PRECISION, nullable), `cover_image_url`, `website_url`, `source_url`, `verification_status` (`CURATED_REFERENCE`, `VERIFIED`, `UNVERIFIED`), `last_verified_at`, `status` (`ACTIVE`).
- **Index:** `idx_destinations_province`, `idx_destinations_region`, `idx_destinations_category`, `idx_destinations_status`.

### Bảng `trip_stays` (mở rộng không phá hủy trong `V7`)
- Bổ sung an toàn bằng `ALTER TABLE trip_stays ADD COLUMN IF NOT EXISTS`: `provider`, `booking_reference`, `estimated_total_cost`, `currency`, `notes`, `status`, `address`, `updated_at`.
- Giữ nguyên toàn bộ cột hiện có (`id`, `trip_id`, `name`, `check_in`, `check_out`, `booking_url`, `nightly_price`, `created_at`) và khóa ngoại tới `trips`.

---

## 7. Database Migration (`V7`)

- File: `TripMate/backend/src/main/resources/db/migration/V7__phase06a_destinations_and_accommodations.sql`
- Chiến lược an toàn:
  - Sử dụng `CREATE TABLE IF NOT EXISTS`, `CREATE INDEX IF NOT EXISTS`, `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`.
  - Seed dữ liệu dùng `INSERT INTO destinations ...` chuẩn SQL tương thích cả H2 (PostgreSQL mode) và PostgreSQL 17.
  - Tuyệt đối không dùng `DROP TABLE`, `TRUNCATE` hay `create-drop`, đảm bảo bảo toàn dữ liệu hiện có.
- Đã kiểm chứng thực thi Flyway `V1` → `V7` thành công 100% trong toàn bộ test suite (`35/35`).

---

## 8. Số lượng địa điểm thực tế đã seed

Tổng cộng **35 địa điểm du lịch chọn lọc** phủ đều **10 tỉnh/thành phố trọng điểm Việt Nam**:

| STT | Tỉnh / Thành phố | Vùng miền | Số lượng địa điểm |
|---:|---|---|---:|
| 1 | Hà Nội | Miền Bắc | 4 |
| 2 | Đà Lạt | Tây Nguyên | 4 |
| 3 | Đà Nẵng | Miền Trung | 4 |
| 4 | Hội An | Miền Trung | 4 |
| 5 | Nha Trang | Miền Trung | 3 |
| 6 | Phú Quốc | Miền Nam | 4 |
| 7 | Sa Pa | Miền Bắc | 3 |
| 8 | Hà Giang | Miền Bắc | 3 |
| 9 | Huế | Miền Trung | 3 |
| 10 | Hạ Long | Miền Bắc | 3 |
| **Tổng** | **10 tỉnh/thành** | **4 vùng** | **35 địa điểm** |

---

## 9. Nguồn dữ liệu địa điểm

- Dữ liệu địa điểm được biên soạn thủ công (curated editorial reference) cho 35 địa danh du lịch nổi tiếng của Việt Nam.
- Chi phí tham khảo được ghi nhận theo mức phổ biến (VND) kèm ghi chú `cost_note` rõ ràng là **chi phí tham khảo, không phải giá vé thời gian thực**.
- Không cào dữ liệu (scraping) từ nền tảng bên thứ ba, không sao chép đánh giá người dùng hay dữ liệu bản quyền.

---

## 10. Explore APIs

| Method | Endpoint | Auth | Chức năng |
|---|---|---|---|
| `GET` | `/api/destinations` | Public | Danh sách địa điểm có phân trang (`page`, `size`), tìm kiếm (`q`), lọc (`category`, `province`, `region`, `minCost`, `maxCost`, `interest`, `verificationStatus`), sắp xếp (`sort`). |
| `GET` | `/api/destinations/{idOrSlug}` | Public | Chi tiết địa điểm + danh sách địa điểm liên quan (`related`). |
| `GET` | `/api/destination-categories` | Public | Danh sách danh mục kèm số lượng địa điểm. |
| `GET` | `/api/regions` | Public | Danh sách vùng miền kèm số lượng. |
| `GET` | `/api/provinces` | Public | Danh sách tỉnh/thành kèm số lượng. |

---

## 11. Search & Filter

- **Tìm kiếm tiếng Việt không dấu & có dấu:** Sử dụng hàm chuẩn hóa bỏ dấu tiếng Việt (`Normalizer.Form.NFD` + thay `đ/Đ → d/D`) trên cả query và trường `search_text`, `name`, `province`, `category`, `tags`. Ví dụ tìm `"da lat"` trả đúng các địa điểm ở `"Đà Lạt"`.
- **Lọc đa chiều phía Backend:** Hỗ trợ kết hợp đồng thời `q`, `category`, `province`, `region`, `minCost`, `maxCost`, `interest`, `verificationStatus`.
- **Phân trang & Sắp xếp:** Hỗ trợ `page`, `size` (giới hạn tối đa 50/trang), `sort` (`name`, `cost_asc`, `cost_desc`, `duration_asc`). Không tải toàn bộ DB về Frontend để lọc và không gọi LLM Provider.

---

## 12. Google Maps Integration

- **Trang `/map`:**
  - Hiển thị danh sách địa điểm từ `/api/destinations` kèm ô tìm kiếm và lọc theo tỉnh/thành.
  - Khi `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY` được cấu hình (hiện đã có trong `TripMate/frontend/.env.local`), hiển thị bản đồ nhúng qua `https://www.google.com/maps/embed/v1/place?key=...&q=...` (Google Maps Embed API – miễn phí theo chính sách Google Maps Platform cho embed cơ bản).
  - Nếu thiếu key hoặc người dùng muốn mở rộng, cung cấp nút **Mở trên Google Maps** (`https://www.google.com/maps/search/?api=1&query=...`) và **Chỉ đường** (`https://www.google.com/maps/dir/?api=1&destination=...`).
- **Trên `/explore` và `/explore/[slug]`:** Mỗi địa điểm đều có liên kết mở trực tiếp Google Maps theo tên + tỉnh/thành.

---

## 13. Giới hạn Maps API (Maps API Limitations)

- **Không kích hoạt / không gọi** Google Places API, Geocoding API, Routes API, Distance Matrix API để tránh phát sinh chi phí.
- Không hiển thị khoảng cách hoặc thời gian di chuyển theo thời gian thực khi chưa có nguồn xác minh.
- Không sử dụng bản đồ tương tác đa điểm tùy chỉnh (Maps JS SDK) trong Phase 06A để giữ chi phí bằng `0`.

---

## 14. Favorite Management

- **Backend (`FavoriteController`):**
  - `GET /api/favorites` — danh sách ID địa điểm yêu thích của user hiện tại.
  - `GET /api/favorites/details` — danh sách đầy đủ thông tin địa điểm yêu thích (lấy từ `DestinationService`).
  - `POST /api/favorites/{idOrSlug}` — thêm/bật yêu thích (tự động resolve cả UUID lẫn `slug`).
  - `DELETE /api/favorites/{idOrSlug}` — bỏ yêu thích.
- **Frontend (`/favorites`):**
  - Sử dụng `WorkspaceLayout`, yêu cầu đăng nhập, hiển thị lưới địa điểm đã lưu, cho phép bỏ lưu, mở chi tiết `/explore/[slug]`, mở bản đồ hoặc chuyển sang `/ai-planner?destination=...`.

---

## 15. External Booking Integration

- **Trang `/stays` (`explore.service.js`):**
  - Cho phép nhập điểm đến, ngày nhận phòng, ngày trả phòng, số khách và mở liên kết tìm kiếm trực tiếp tới **Booking.com**, **Agoda**, **Traveloka** (allowlist domain cố định, chỉ tạo URL `https://`).
  - Hiển thị rõ **Tuyên bố miễn trừ trách nhiệm (Disclaimer):** TripMate không trực tiếp bán phòng, không giữ phòng, không thu tiền và không tuyên bố quan hệ đối tác chính thức với các nền tảng ngoài.

---

## 16. Trip Accommodation Management

- **API (`/api/trips/{tripId}/accommodations`):**
  - `GET` — danh sách chỗ ở đã lưu của chuyến đi (`OWNER`, `EDITOR`, `VIEWER` được xem).
  - `POST` — thêm chỗ ở (`OWNER`, `EDITOR`). Validate tên, ngày `checkOut >= checkIn`, chi phí `>= 0`, và URL chỉ chấp nhận `https://` hoặc `http://` (chặn `javascript:`, `data:`, v.v.). Tự động gắn cờ `outsideTripDatesWarning` nếu ngày lưu trú nằm ngoài khoảng ngày chuyến đi.
  - `PATCH /api/trips/{tripId}/accommodations/{stayId}` — cập nhật chỗ ở (`OWNER`, `EDITOR`).
  - `DELETE /api/trips/{tripId}/accommodations/{stayId}` — xóa chỗ ở (`OWNER`, `EDITOR`).
  - Cross-user không thuộc chuyến đi nhận `404` / `403` (RBAC qua `TripAccessService`).
- **Frontend (`/stays`):**
  - Cho phép chọn một chuyến đi hiện có của người dùng, lưu thông tin chỗ ở (tên, nền tảng, mã đặt phòng, ngày nhận/trả phòng, tổng chi phí VND, link đặt phòng, ghi chú), xem danh sách đã lưu và xóa.

---

## 17. AI Destination Grounding (`T059`)

- Triển khai tại `DestinationService`:
  - `findGroundedCandidates(String destination, List<String> interests, int limit)` — tìm và xếp hạng tối đa **8 địa điểm** phù hợp từ bảng `destinations` (khớp tỉnh/thành, từ khóa, sở thích).
  - `buildGroundingPromptBlock(...)` — sinh khối `<database_destinations>` gọn nhẹ đưa trực tiếp vào prompt của `AiOptionPlannerService` và `AiDetailedItineraryService`.
  - `validateDestinationReference(String placeName, String province)` — đối chiếu địa điểm AI trả về với DB để gắn trạng thái xác minh.
- **Chi phí Credit:** `0` AI Credit phát sinh thêm.
- **Xử lý điểm đến chưa có trong DB:** Không chặn người dùng; trả khối thông báo rõ cho LLM biết chưa có dữ liệu xác minh trong DB để LLM gắn trạng thái `UNVERIFIED` và không bịa thông tin.

---

## 18. AI Prompt Context Optimization

- Chỉ gửi tối đa **8 địa điểm** liên quan nhất (thay vì toàn bộ bảng `destinations`).
- Mỗi địa điểm trong `<database_destinations>` chỉ gồm các trường tối giản: tên, danh mục, chi phí tham khảo (VND), thời lượng gợi ý, thẻ đặc trưng, trạng thái xác minh — giúp tiết kiệm token đầu vào và giảm nhiễu cho LLM.

---

## 19. Các dữ liệu chưa được xác minh (Unverified Data Policy)

- Giờ mở cửa theo thời gian thực: **Không lưu cứng / không bịa**.
- Giá vé cập nhật theo ngày lễ / mùa cao điểm: Chỉ hiển thị **khoảng chi phí tham khảo** kèm nhãn `CURATED_REFERENCE` và ghi chú kiểm tra lại tại điểm đến.
- Tình trạng phòng trống và giá phòng khách sạn: **Không lưu / không giả lập**, người dùng kiểm tra trực tiếp trên Booking.com / Agoda / Traveloka.
- Các thẻ nhận định (`Yên tĩnh`, `Đông vui`, `Phù hợp gia đình`...): Được phân tách trong `tags` như gợi ý tham khảo, không khẳng định tuyệt đối.

---

## 20. Kết quả Unit Test

- Toàn bộ Unit Test hiện có tiếp tục PASS (`StayValidationTest`, `TripServiceTest`, `SettlementCalculatorTest`, `GlobalExceptionHandlerTest`, v.v.).
- Trong `Phase06aExploreAndGroundingTest`:
  - Kiểm tra `DestinationService.findGroundedCandidates` trả đúng ứng viên cho Đà Lạt và trả rỗng an toàn cho điểm đến chưa có trong DB.
  - Kiểm tra `validateDestinationReference` khớp địa điểm có thật và đánh dấu `UNVERIFIED` cho địa điểm không tồn tại.

---

## 21. Kết quả Integration Test

- Lệnh thực thi:
  `mvn.cmd -f TripMate\backend\pom.xml clean test package`
- Kết quả thực tế: **`Tests run: 35, Failures: 0, Errors: 0, Skipped: 0`** (`BUILD SUCCESS`, thời gian `54.492 s`).
- `Phase06aExploreAndGroundingTest` (`3/3` PASS):
  1. Kiểm tra Flyway `V7` seed đủ 35 địa điểm, tìm kiếm không dấu `"da lat"`, lọc tỉnh/danh mục, phân trang, chi tiết theo `slug` + địa điểm liên quan.
  2. Kiểm tra AI Destination Grounding (khối `<database_destinations>`, điểm đến ngoài DB, `validateDestinationReference`).
  3. Kiểm tra Trip Accommodations CRUD (`/api/trips/{tripId}/accommodations`), kiểm tra `outsideTripDatesWarning`, và kiểm tra quyền truy cập.

---

## 22. Kết quả Security Test

- Chặn URL độc hại (`javascript:alert(1)`) trong `bookingUrl` của `TripAccommodationController` → trả `400 Bad Request` (đã xác minh trong `Phase06aExploreAndGroundingTest`).
- Chặn ngày trả phòng trước ngày nhận phòng → trả `400 Bad Request`.
- Cross-user không phải thành viên chuyến đi gọi `GET/POST/DELETE /api/trips/{tripId}/accommodations` → trả `404` / `403` (đã xác minh trong `Phase06aExploreAndGroundingTest`).
- Public Explore endpoints chỉ mở `GET`, không lộ dữ liệu riêng tư hay API Key.

---

## 23. Kết quả Browser Test

- **Trạng thái:** **BLOCKED**
- **Nguyên nhân:** Trình duyệt Chrome trên máy host chưa bật Remote Debugging (`DevToolsActivePort` không khả dụng), nên không thể chạy kiểm thử giao diện tự động trên trình duyệt thật trong phiên này.
- **Các kiểm tra tĩnh thay thế đã chạy PASS:** `check:routes` (`216 màn hình · 264 file JSX · 784 liên kết nội bộ tĩnh · 0 lỗi`), `eslint .` (`0 errors`), `next build` (`Compiled successfully`).

---

## 24. Kết quả Production Build

- **Backend (`mvn clean test package`):** **PASS** — Đóng gói thành công `TripMate/backend/target/tripmate-api-0.1.0-SNAPSHOT.jar`.
- **Frontend (`npm run build`):** **PASS** — Next.js 16.5.1 (Turbopack) biên dịch thành công trong `3.3s`, tạo đủ toàn bộ route mới:
  - `/explore` (Static)
  - `/explore/[slug]` (Dynamic)
  - `/map` (Static)
  - `/favorites` (Static)
  - `/stays` (Static)
  - Cùng toàn bộ các route Phase 01–05 (`/dashboard`, `/ai-planner`, `/ai-history`, `/ai-credits`, `/preferences`, `/trips`, `/trips/[tripId]`, `/share/[token]`, `/[[...slug]]`).

---

## 25. Các lỗi đã sửa trong Phase 06A

1. Nâng cấp `FavoriteController` từ danh sách địa điểm tĩnh sang kết nối trực tiếp `DestinationService` (35 địa điểm trong DB) và hỗ trợ cả `id` lẫn `slug`.
2. Đảm bảo `Stay.java` mở rộng các cột Phase 06A nhưng vẫn giữ nguyên hành vi tương thích ngược cho `StayValidationTest` và legacy endpoint `/api/trips/{tripId}/stays`.
3. Đảm bảo toàn bộ trang mới (`/explore`, `/explore/[slug]`, `/map`, `/favorites`, `/stays`) tuân thủ React 19 ESLint rules (không gọi `setState` đồng bộ trong `useEffect`, không dùng `"` chưa escape trong JSX) và giữ 0 lỗi `check:routes`.

---

## 26. Các chức năng chưa hoàn thành / thuộc phạm vi sau (P1/P2)

- **Admin CRUD cho Destinations:** Hiện địa điểm được quản lý qua Flyway migration `V7`; trang quản trị thêm/sửa/duyệt địa điểm thuộc giai đoạn Admin tiếp theo.
- **Đánh giá & Ảnh người dùng tải lên cho địa điểm:** Chưa triển khai upload ảnh / review cộng đồng (thuộc Phase Cộng đồng).
- **Bản đồ đa điểm (Multi-pin Itinerary Map):** Chưa kích hoạt Google Maps JS SDK để tránh phát sinh chi phí API.

---

## 27. Chi phí dịch vụ bên ngoài

- **Tổng chi phí phát sinh trong Phase 06A:** **`0 VND / $0`**.
- Không kích hoạt Google Places API, Routes API, Distance Matrix API hay bất kỳ dịch vụ trả phí nào.
- Google Maps Embed API cơ bản và Google Maps External Links đều miễn phí.

---

## 28. Các Blocker hiện tại

| Blocker | Ảnh hưởng | Cách khắc phục phía người dùng |
|---|---|---|
| **Vertex AI / Gemini trả `HTTP 403 SERVICE_DISABLED`** | Không thể gọi Live AI thật cho đến khi bật API trên GCP project `786188871280` hoặc thay bằng Google AI Studio API key (`AIza...`) | Bật `aiplatform.googleapis.com` trên Google Cloud Console hoặc cập nhật `TRIPMATE_AI_KEY` trong `TripMate/.env`. |
| **Docker Desktop đang tắt** | Chưa khởi động được container PostgreSQL 17 để chạy smoke test trực tiếp trên Postgres | Mở Docker Desktop và chạy `docker compose up -d postgres`. |
| **Chrome DevTools chưa bật** | Chưa chạy được Browser QA tự động trên các viewport `390px / 768px / 1280px / 1440px` | Mở Chrome với remote debugging hoặc kiểm thử trực tiếp trên `http://localhost:3000`. |

---

## 29. Hướng dẫn cấu hình Google Maps

1. Tạo hoặc sử dụng Google Maps API Key chỉ bật **Maps Embed API** (miễn phí, không bật Places/Routes/Distance Matrix).
2. Giới hạn HTTP Referrer cho key (ví dụ `http://localhost:3000/*` và domain production của bạn).
3. Khai báo trong `TripMate/frontend/.env.local` (không commit file này lên Git):
   ```env
   NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY=your_embed_api_key_here
   ```
4. Khởi động lại Next.js dev server (`npm run dev`). Trang `/map` sẽ tự động hiển thị bản đồ nhúng; nếu bỏ trống biến này, hệ thống vẫn hoạt động bình thường với nút mở Google Maps & chỉ đường.

---

## 30. Điều kiện bắt đầu Phase 06B

Phase 06A đã hoàn tất toàn bộ phần mã nguồn, migration `V7`, API, AI Grounding, Frontend pages, `35/35` Backend tests và Production Build. Để sẵn sàng cho **Phase 06B** (hoặc kiểm thử end-to-end đầy đủ):

1. Khởi động Docker Desktop để xác minh Flyway `V1` → `V7` trên PostgreSQL 17 thực tế.
2. Cung cấp hoặc kích hoạt API Key Gemini hợp lệ nếu muốn kiểm thử luồng Live AI với `<database_destinations>` grounding.
3. Kiểm tra nhanh trên trình duyệt các trang `/explore`, `/explore/ho-hoan-kiem`, `/map`, `/favorites`, `/stays` và luồng chuyển từ Explore → `/ai-planner?destination=...`.
