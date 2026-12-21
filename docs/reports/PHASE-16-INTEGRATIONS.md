# TripMate AI — Phase 16 Report: Kiểm chứng và hoàn thiện tích hợp bên ngoài

**Ngày thực hiện:** 2026-12-21  
**Nhánh / Working tree:** `main` (chưa commit / chưa push sau `23175d3`, giữ nguyên toàn bộ thay đổi Phases 13B–15 và Phase 16 cục bộ)  
**Tài liệu yêu cầu:** `TripMate-Prompts-14B6-17/07-Phase-16.md`  
**Bảo mật:** Không chỉnh sửa `.env` hay `frontend/.env.local`; **không** in, lưu log hoặc tiết lộ bất kỳ giá trị khóa bí mật, Client Secret, mật khẩu DB, token OAuth hay cookie nào. Chỉ thực hiện Phase 16.

---

## 1. Bảng kiểm kê cấu hình (Không tiết lộ secret)

| Dịch vụ | Biến môi trường cần thiết | Nơi đọc | Trạng thái local (`.env` / `.env.local`) | Môi trường áp dụng | Giới hạn / Phương án dự phòng |
| --- | --- | --- | --- | --- | --- |
| **PostgreSQL 17** | `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `FLYWAY_ENABLED` | `application.yml`, `application-prod.yml`, `compose.yml`, `compose.prod.yml` | `DB_PASSWORD` **SET** (len=26); `DB_URL`/`DB_USERNAME` dùng mặc định local `127.0.0.1:5432/tripmate` | Backend runtime (`postgres` / `prod`) | Không chạy H2 thay PG khi chạy thật; `ddl-auto: validate`, Flyway tự áp dụng. |
| **Gemini AI** | `AI_PROVIDER`, `AI_API_KEY` (hoặc `TRIPMATE_AI_KEY`), `AI_MODEL` (hoặc `TRIPMATE_AI_MODEL`), `AI_URL` (hoặc `TRIPMATE_AI_URL`), `AI_ENABLED` | `AiProperties.java`, `HttpLlmClient.java`, `compose*.yml`, `render.yaml` | `AI_API_KEY` **SET** (len=53), `TRIPMATE_AI_KEY` **SET** (len=53), `AI_MODEL=gemini-3.5-flash-lite`, `TRIPMATE_AI_URL` = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent` | Backend runtime | Free-tier guard: `450` req/ngày, `12` rpm (`AiCostGuardService`), cooldown khi gặp `429`, tối đa `3` lần thử với `503` (model dự phòng miễn phí `gemini-3-flash-preview` khi dùng URL mặc định Gemini Developer API). Không tự bật Billing. |
| **Google OAuth2 / OIDC** | `GOOGLE_OAUTH_ENABLED`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, `FRONTEND_URL` | `GoogleOAuthProperties.java`, `GoogleOAuthAccountService.java`, `application.yml`, `next.config.mjs` | `GOOGLE_OAUTH_ENABLED=true`, `GOOGLE_CLIENT_ID` **SET** (len=72), `GOOGLE_CLIENT_SECRET` **SET** (len=35), `GOOGLE_REDIRECT_URI=http://localhost:8080/login/oauth2/code/google`, `FRONTEND_URL=http://localhost:3000` | Backend runtime + Next.js rewrite (`/oauth2/*`, `/login/oauth2/*`) | Tra cứu strictly theo `(provider, issuer, subject)` — không tự gộp tài khoản trùng email (trả `REQUIRES_LINKING`). Trên Vercel preview khi chưa có `BACKEND_URL` công khai, OAuth không hoạt động. |
| **Email / SMTP (Quên mật khẩu)** | `MAIL_ENABLED`, `MAIL_FROM`, `SPRING_MAIL_HOST`, `SPRING_MAIL_PORT`, `SPRING_MAIL_USERNAME`, `SPRING_MAIL_PASSWORD` | `PasswordResetService.java`, `application.yml`, `compose.prod.yml`, `render.yaml` | **CHƯA CẤU HÌNH** (mặc định `MAIL_ENABLED=false`) | Backend runtime | Không giả lập gửi email; trả rõ `mailConfigured: false`. Khi bật SMTP: TTL 15 phút, mã SHA-256 dùng 1 lần, tối đa 3 lần/giờ/user, phản hồi chung không tiết lộ email tồn tại. |
| **Google Maps / Places / OSM** | `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY` (Frontend build-time), `GOOGLE_PLACES_API_KEY` (Backend runtime, tùy chọn) | `frontend/.env.local`, `compose*.yml`, `PlaceSearchService.java`, `MapContent.jsx` | `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY` **SET** (len=39) trong `frontend/.env.local`; `GOOGLE_PLACES_API_KEY` chưa đặt → dùng **OpenStreetMap Nominatim** | Frontend build-time + Backend runtime | Nominatim miễn phí kèm `User-Agent`, cache 5 phút, ghi nguồn `© OpenStreetMap contributors`; chỉ tìm khi submit/chọn chip (không autocomplete từng ký tự). Dự phòng cuối: `MAPS_QUERY_FALLBACK` → liên kết `google.com/maps/search`. |
| **Booking / Lưu trú (Liên kết ngoài)** | Không yêu cầu khóa bí mật | `explore.service.js`, `AccommodationContent.jsx`, `TripAccommodationController.java` | Hoạt động qua 4 tên miền cho phép (`www.booking.com`, `www.agoda.com`, `www.traveloka.com`, `www.expedia.com`) | Frontend + Backend CRUD | Chỉ mở tab mới HTTPS; Backend `sanitizeExternalUrl` chặn scheme không phải `https`. Không tự đặt phòng/thanh toán. |
| **Hình ảnh địa điểm** | Không yêu cầu khóa bí mật | `frontend/src/lib/travel-images.js`, `destination-images-manifest.json`, `WikimediaImageSearchService.java` | **35/35** file `.webp` khớp `35` mục manifest cục bộ | Frontend static assets + Admin curation | Không thay ảnh sai địa danh; fallback SVG trung tính `"Chưa có ảnh địa điểm xác minh"` nếu thiếu ảnh. |
| **Analytics (Internal + Vercel + GA4)** | `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_GA_ENABLED` (build-time) | `AnalyticsProvider.jsx`, `lib/analytics.js`, `AnalyticsService.java` | `NEXT_PUBLIC_GA_*` **CHƯA ĐẶT** (mặc định `false`); Backend Analytics & Vercel Analytics tích hợp sẵn | Frontend build-time + Backend PostgreSQL | Allowlist `ALLOWED_EVENTS`, khử trùng 3 giây, không ghi nội dung chat/email/token/mã đặt chỗ/tọa độ chính xác. GA4 tự tắt trên `localhost`, `127.0.0.1`, `navigator.webdriver`. |
| **Admin Bootstrap** | `ADMIN_BOOTSTRAP_EMAIL`, `ADMIN_BOOTSTRAP_PASSWORD`, `ADMIN_BOOTSTRAP_NAME` | `AdminBootstrapInitializer` | **SET** đầy đủ trong `.env` (không in giá trị) | Backend startup | Tạo tài khoản admin nếu chưa tồn tại. |

### Thứ tự ưu tiên cấu hình
- **Frontend build-time** (`NEXT_PUBLIC_*`): được đóng gói vào bundle lúc `next build` / `docker build --build-arg` — đổi biến cần rebuild Frontend.
- **Backend runtime** (`AI_*`, `GOOGLE_*`, `MAIL_*`, `DB_*`): nạp qua biến môi trường hệ thống → Docker/Render env → `application.yml` (`optional:file:.env[.properties]`). `AiProperties.resolve()` ưu tiên property Spring, sau đó `System.getenv(...)`, sau đó `.env` trên đĩa.
- **Chính sách model:** Chưa xác minh trực tiếp biểu phí thương mại/hạn mức Google AI Studio trực tuyến trong phiên này (`NOT RUN` — không gọi live Gemini); mọi thông số hạn mức dựa trên cấu hình bảo vệ nội bộ hiện có (`450/ngày`, `12/phút`, model `gemini-3.5-flash-lite`).

---

## 2. Các lỗi lệch cấu hình & cải tiến đã sửa trong Phase 16

1. **[.env.example](file:///d:/Pictures/Downloads/TripMate-source/TripMate/.env.example)**
   - Cập nhật mẫu đã lỗi thời `gemini-2.5-flash` và endpoint Vertex AI `aiplatform.googleapis.com` → `gemini-3.5-flash-lite` và `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent` (đồng bộ cả `AI_*` và `TRIPMATE_AI_*`).
2. **[render.yaml](file:///d:/Pictures/Downloads/TripMate-source/TripMate/render.yaml)**
   - Sửa `TRIPMATE_AI_MODEL` từ `gemini-2.5-flash` (deprecated) → `gemini-3.5-flash-lite`.
   - Khai báo đầy đủ các khóa môi trường `sync: false` còn thiếu: `AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL`, `AI_URL`, `FRONTEND_URL`, `CORS_ALLOWED_ORIGINS`, `GOOGLE_OAUTH_ENABLED`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, `MAIL_ENABLED`, `MAIL_FROM`, `SPRING_MAIL_*`.
3. **[compose.prod.yml](file:///d:/Pictures/Downloads/TripMate-source/TripMate/compose.prod.yml)**
   - Bổ sung truyền `AI_URL`, `FRONTEND_URL`, `GOOGLE_OAUTH_*`, `MAIL_ENABLED`, `MAIL_FROM`, `SPRING_MAIL_*` vào service `backend`, và `NEXT_PUBLIC_GA_MEASUREMENT_ID` / `NEXT_PUBLIC_GA_ENABLED` vào build `args` của `frontend`.
4. **[AnalyticsProvider.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/analytics/AnalyticsProvider.jsx)**
   - Loại bỏ truy cập `typeof window !== 'undefined'` khi render (nguy cơ cảnh báo hydration mismatch khi bật `GA_ENABLED=true`), thay bằng `useSyncExternalStore` chuẩn React 19 (server snapshot `false`).
5. **[AccommodationContent.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/features/AccommodationContent.jsx)**
   - Bổ sung ghi chú minh bạch ngay trên lưới 4 nền tảng (`Booking.com`, `Agoda`, `Traveloka`, `Expedia`): mở tab mới trên tên miền được phép, một số trường (ngày/số phòng) có thể cần chọn lại trên trang đích, và mở liên kết không đồng nghĩa với đã giữ phòng hoặc thanh toán.

---

## 3. Kết quả kiểm thử thực tế

### 3.1. Backend Integration Tests (H2 PostgreSQL mode · Mock/Deterministic · 0 gọi dịch vụ trả phí)

Lệnh đã chạy:
```powershell
& $mvn test "-Dtest=AuthOAuthAndResetIntegrationTest,GoogleOAuthEnabledRegressionTest,AnalyticsIntegrationTest,Phase06aExploreAndGroundingTest,Phase10PaymentAndPlaceSearchTest,AiCostGuardTest,StayValidationTest"
```

| Test Suite | Kết quả | Thời gian | Nội dung xác minh |
| --- | --- | ---: | --- |
| `AuthOAuthAndResetIntegrationTest` | **PASS (6/6)** | 27.43 s | OAuth identity lookup, `REQUIRES_LINKING` khi trùng email, token reset 15 phút/1 lần/không lộ email tồn tại |
| `GoogleOAuthEnabledRegressionTest` | **PASS (2/2)** | 5.90 s | Khởi động đúng khi `GOOGLE_OAUTH_ENABLED=true` với `redirectUri=http://localhost:8080/login/oauth2/code/google` |
| `AiCostGuardTest` | **PASS (4/4)** | 0.05 s | Chặn hạn mức 450/ngày, 12/phút, cooldown HTTP 429 |
| `AnalyticsIntegrationTest` | **PASS (1/1)** | 5.28 s | Ghi nhận event allowlist, khử trùng, không lưu PII |
| `Phase10PaymentAndPlaceSearchTest` | **PASS (2/2)** | 4.81 s | Place search DB + fallback an toàn |
| `Phase06aExploreAndGroundingTest` | **PASS (3/3)** | 1.21 s | Tìm kiếm có dấu/không dấu, grounding địa điểm |
| `StayValidationTest` | **PASS (2/2)** | 0.01 s | Validate ngày nhận/trả phòng và dữ liệu lưu trú |
| **Tổng cộng** | **PASS (20/20)** | **47.55 s** | **H2 PostgreSQL mode** (không phải live PG17 / live Gemini / live SMTP) |

### 3.2. Kiểm tra URL liên kết đặt phòng (Đà Lạt, 4 khách, 2 phòng, 3 đêm: `2027-02-10` → `2027-02-13`)

Chạy bằng Node (kiểm tra `https:` và hostname thuộc allowlist):
- `Booking.com`: **ALLOWLIST_OK** — `www.booking.com` `?ss=%C4%90%C3%A0+L%E1%BA%A1t&group_adults=4&no_rooms=2&checkin=2027-02-10&checkout=2027-02-13`
- `Agoda`: **ALLOWLIST_OK** — `www.agoda.com` `?textToSearch=%C4%90%C3%A0%20L%E1%BA%A1t&adults=4&rooms=2&checkIn=2027-02-10&checkOut=2027-02-13`
- `Traveloka`: **ALLOWLIST_OK** — `www.traveloka.com` `?spec=2027-02-10.2027-02-13.2.4.%C4%90%C3%A0%20L%E1%BA%A1t`
- `Expedia`: **ALLOWLIST_OK** — `www.expedia.com` `?destination=%C4%90%C3%A0%20L%E1%BA%A1t&adults=4&rooms=2&startDate=2027-02-10&endDate=2027-02-13`

*(Chưa kiểm tra tải trang đích live của 4 website OTA trong trình duyệt — `NOT RUN` — do chính sách chống bot/phụ thuộc phiên ngoài.)*

### 3.3. Frontend Static Checks & Build

| Lệnh | Kết quả | Ghi chú |
| --- | --- | --- |
| `npx eslint src/components/analytics/AnalyticsProvider.jsx src/components/features/AccommodationContent.jsx` | **PASS** | 0 errors, 0 warnings (lần 1 bắt được khai báo trùng `shouldLoadGa` khi chuyển sang `useState`, đã sửa bằng `useSyncExternalStore`) |
| `npm run check:routes` | **PASS** | `216 màn hình · 321 file JSX · 830 liên kết nội bộ tĩnh đã kiểm tra · 0 lỗi` |
| `npm run build` | **PASS** | Next.js 16.5.1 (Turbopack), compile 3.2s, 46/46 static pages |

### 3.4. Tài nguyên ảnh địa điểm cục bộ
- Đếm trực tiếp trong `frontend/public/images/destinations/`: **35 file `.webp`**
- Đếm trong `frontend/src/data/destination-images-manifest.json`: **35 mục** (khớp 1-1).

---

## 4. Trạng thái từng tích hợp (Trung thực)

| Tích hợp | Trạng thái | Ghi chú phân biệt Mock / Local / Live |
| --- | --- | --- |
| Google OAuth2 (logic, không tự gộp email, config local) | **PASS** *(H2/Unit)* / **NOT RUN** *(Live browser redirect trong phiên này)* | `.env` local đã bật `GOOGLE_OAUTH_ENABLED=true` và có đủ `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`. |
| Email / SMTP (quên mật khẩu) | **BLOCKED** *(chưa cấu hình SMTP)* | `MAIL_ENABLED=false` và chưa có `SPRING_MAIL_*`. Backend trả rõ `mailConfigured: false`, không giả lập gửi thư. |
| Gemini AI (cost guard, 429/503/timeout, fallback model) | **PASS** *(Unit/Mock)* / **NOT RUN** *(Live API call trong phiên này)* | Đã cập nhật `.env.example` & `render.yaml` sang `gemini-3.5-flash-lite`. Không gọi Gemini thật để giữ hạn mức miễn phí. |
| Bản đồ & Tìm kiếm địa điểm (có dấu/không dấu, Nominatim, attribution, không autocomplete) | **PASS** *(H2 + code audit)* / **NOT RUN** *(Live Nominatim/Google Maps iframe trong phiên này)* | `MapContent.jsx` tìm khi submit/chọn chip, có fallback `MAPS_QUERY_FALLBACK` và nút mở Google Maps. |
| Hình ảnh địa điểm (35/35 local WebP + SVG fallback) | **PASS** *(Asset audit)* | Đã kiểm chứng số lượng tệp khớp manifest; Admin curation giữ nguyên. |
| Booking / Lưu trú (allowlist 4 domain + sanitize HTTPS + Đà Lạt 4/2/3) | **PASS** *(URL/allowlist + unit test)* / **NOT RUN** *(Trang đích OTA live)* | Đã thêm ghi chú minh bạch trên UI. |
| Analytics (allowlist, không PII, fix hydration `AnalyticsProvider`) | **PASS** *(H2 + ESLint + build)* / **NOT RUN** *(GA4 production live)* | GA4 chủ động tắt trên localhost và `navigator.webdriver`. |
| Kiểm thử trình duyệt thật / ảnh trước-sau `AccommodationContent.jsx` | **NOT RUN** | Chưa bật stack server + chụp ảnh trước/sau trong phiên này. |

---

## 5. Bước cần chủ tài khoản thực hiện nếu muốn bật live trên môi trường deploy

1. **Email / SMTP (nếu cần gửi mail thật khi quên mật khẩu):** Cấu hình `MAIL_ENABLED=true`, `MAIL_FROM`, `SPRING_MAIL_HOST`, `SPRING_MAIL_PORT`, `SPRING_MAIL_USERNAME`, `SPRING_MAIL_PASSWORD` trực tiếp trong biến môi trường host/local (không gửi vào chat).
2. **Backend công khai cho Vercel Preview:** Nếu muốn đăng nhập Google/mật khẩu từ `tripmate-platform-nine.vercel.app`, triển khai Backend Spring Boot (VD: Render theo `render.yaml` đã cập nhật `gemini-3.5-flash-lite`), sau đó đặt `BACKEND_URL` trên Vercel và thêm Authorized Redirect URI tương ứng trên Google Cloud Console.
3. **GA4 trên Production (tùy chọn):** Đặt `NEXT_PUBLIC_GA_ENABLED=true` và `NEXT_PUBLIC_GA_MEASUREMENT_ID=G-...` trên môi trường build frontend (Vercel / Docker build-arg).

---

## 6. Điểm dừng

- Hoàn thành kiểm kê, sửa lệch cấu hình, cải thiện hydration Analytics + ghi chú đặt phòng minh bạch, kiểm thử backend/frontend và lập báo cáo Phase 16.
- Không sửa `.env`, không lộ secret, không commit, không push Git, không deploy, dừng sau Phase 16.
