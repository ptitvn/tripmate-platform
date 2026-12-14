# BÁO CÁO KẾT QUẢ – TRIPMATE AI PHASE 01: AUTHENTICATION & AI TRAVEL PLANNER CORE

- **Ngày hoàn thành:** 14/12/2026
- **Phạm vi:** `AI-T001` → `AI-T010` (Authentication Core & AI Travel Planner Core – Tạo 3 phương án du lịch cá nhân hóa, so sánh & lưu Database)
- **Kiến trúc:** Monorepo · Modular Monolith (Package by Feature) · Next.js 16 App Router (JavaScript/JSX thuần, Tailwind CSS v3.4) + Spring Boot 4.1.2 (Java 21, Maven, Spring Security Session Cookie + CSRF, JPA, Flyway)

---

## 1. Hiện trạng source code trước khi triển khai & Phần tái sử dụng

### Hiện trạng trước Phase 01
- **Frontend (`TripMate/frontend`):** Đã hoàn thành Tuần 1 và Global UI/UX Refactoring (`docs/reports/UI-UX-REFACTORING-REPORT.md`) với 216 màn hình Stitch JSX, 5 Layout chính thức (`PublicLayout`, `AuthLayout`, `WorkspaceLayout`, `AdminLayout`, `TripLayout`), 9 component điều hướng tập trung (`UserSidebar`, `WorkspaceTopbar`, `PublicHeader`, `PublicFooter`, `AdminSidebar`, `AdminTopbar`, `MobileNavigation`, `Breadcrumb`, `TripNavigation`), và Same-Origin Rewrite Proxy (`/api/*` → `BACKEND_URL=http://127.0.0.1:8080`). Tuy nhiên, Sidebar/Topbar vẫn hiển thị thông tin người dùng mẫu và màn hình `/ai-planner` vẫn ở dạng UI tĩnh.
- **Backend (`TripMate/backend`):** Đã có sẵn Spring Security Session Cookie + CSRF (`GET /api/auth/csrf`, `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`), `UserAccount` (BCrypt), `GlobalExceptionHandler`, `ApiResponse`, `GET /api/health`, Flyway `V1__init_schema.sql`, và legacy endpoint `POST /api/ai/suggest`. Chưa có module AI 3 phương án, chưa có PromptBuilder, AiResponseValidator, AiUsageService (quota/credit), bảng lưu kết quả AI hay kiểm thử đồng thời.

### Công việc trước đó được tái sử dụng & bảo toàn
- Bảo toàn **100% (216/216)** màn hình JSX và `/design-index` (`npm run check:routes`: `216 màn hình · 244 file JSX · 765 liên kết nội bộ tĩnh · 0 lỗi`).
- Tái sử dụng hệ thống Session Cookie + CSRF của Spring Security và `src/lib/api.js` (same-origin `/api/*`, không hardcode `localhost:8080`, giữ nguyên khả năng truy cập LAN).
- Tái sử dụng `WorkspaceLayout`, `UserSidebar`, `WorkspaceTopbar`, `PublicHeader`, `ScreenShell` và Design Tokens TripMate (`#087F73`, `#E5F5EF`, `#142D29`).
- Giữ nguyên tuyệt đối JavaScript/JSX (không dùng TypeScript/TSX) và giữ nguyên legacy endpoint `POST /api/ai/suggest` + `GET /api/health`.

---

## 2. Bảng tổng hợp kết quả AI-T001 → AI-T010

| Mã Task | Tên nhiệm vụ | Trạng thái | Ghi chú thực tế |
| :--- | :--- | :---: | :--- |
| **AI-T001** | Audit workspace, tài liệu, Auth & AI hiện có | **DONE** | Đã đối chiếu toàn bộ Frontend/Backend, giữ nguyên 216 màn hình & proxy LAN. |
| **AI-T002** | Nền tảng Backend & Database (Flyway V2, Health) | **DONE** | Tạo migration `V2__ai_phase01_auth_and_options.sql` (non-destructive). Kiểm thử chạy thật trên H2 + Flyway V1/V2: PASS. PostgreSQL 17 runtime smoke test hiện `BLOCKED` do Docker Desktop trên máy đang tắt. |
| **AI-T003** | Authentication Core (Backend + Frontend) | **DONE** | Bổ sung `status`, `createdAt`, `updatedAt` cho `UserAccount`/`UserDto` (không lộ `passwordHash`). Tích hợp `AuthContext`, `ProtectedRoute`, form `/login` & `/register` thật, hiển thị tên/avatar/đăng xuất thật trên `UserSidebar`, `WorkspaceTopbar`, `PublicHeader`. |
| **AI-T004** | Tích hợp LLM API Adapter (`HttpLlmClient`) | **DONE (Code & Unit/Int)** / **BLOCKED (Live Key)** | Hỗ trợ native Gemini (`:generateContent`, JSON mode, `usageMetadata`) & OpenAI-compatible, timeout giới hạn, tối đa 1 retry lỗi tạm thời, không log/lộ API key. Gọi live tới Vertex AI với key hiện tại trong `.env` bị Google trả `HTTP 403` (key hết hạn/thiếu quyền). |
| **AI-T005** | Khảo sát sở thích cá nhân hóa 9 bước (`/ai-planner`) | **DONE** | Đủ 9 bước: Thông tin chuyến đi (hỗ trợ "Chưa biết nên đi đâu"), Người đồng hành, Phong cách cá nhân, Sở thích multi-select + tự nhập, Nhịp độ & đông đúc, Ngân sách (tổng & mỗi người), Lưu trú & di chuyển, Ăn uống & ràng buộc, Xác nhận + hiển thị 1 credit dự kiến. Lưu trạng thái vào `sessionStorage`, validate Frontend & Backend. |
| **AI-T006** | Prompt Engineering (`PromptBuilder`) | **DONE** | `PROMPT_VERSION = "v1.0-3options"`. Tách biệt System Instructions, `<travel_constraints>`, `<user_input>` (chống prompt injection), `<output_schema>`. Ép 3 phương án khác biệt thực sự theo sở thích, cấm bịa giá phòng/giờ mở cửa/đánh giá. |
| **AI-T007** | API Tạo 3 phương án + Validate + Tính lại ngân sách | **DONE** | `POST /api/ai/options`, `GET /api/ai/options`, `GET /api/ai/options/{id}`, `PATCH /api/ai/options/{id}/select`, `GET /api/ai/quota`. `AiResponseValidator` kiểm tra đúng 3 phương án không trùng ID, tính lại tổng VND từ 8 hạng mục (`accommodation`, `transportation`, `food`, `attractions`, `entertainment`, `shopping`, `other`, `reserve`), tự cảnh báo vượt ngân sách, tối đa 1 lần JSON repair, lưu DB. |
| **AI-T008** | Giao diện kết quả 3 phương án & So sánh | **DONE** | Loading 3 pha trung thực (không % giả), chặn bấm trùng, 3 Travel Option Cards, bảng so sánh song song 8 tiêu chí, chi tiết 8 hạng mục chi phí, chọn phương án lưu DB, lịch sử 0 credit, giữ kết quả khi reload qua `?generationId=`, lỗi tiếng Việt rõ ràng. |
| **AI-T009** | Quản lý Quota, Credit & Idempotency | **DONE** | Khảo sát/So sánh/Lịch sử = `0` credit; Tạo 3 phương án = `1` credit. Khóa bi quan `@Lock(PESSIMISTIC_WRITE)` chống trừ trùng khi gọi đồng thời, hỗ trợ `idempotencyKey`, hoàn credit tự động khi LLM lỗi, giới hạn lượt/ngày theo user & toàn hệ thống. |
| **AI-T010** | Kiểm thử Unit, Integration, Build & Live Smoke | **PARTIAL (2 BLOCKED)** | `mvn test package`: **18/18 PASS**; `check:routes`: **0 lỗi**; `eslint`: **0 lỗi**; `next build`: **PASS**; E2E Proxy + Auth + SSR + Quota: **PASS**. 3 điểm `BLOCKED` do môi trường: (1) Live Gemini key trả HTTP 403, (2) Docker Desktop đang tắt nên chưa chạy live V2 trên container PostgreSQL 17, (3) Chrome DevTools (`DevToolsActivePort`) chưa bật trên host nên chưa chụp/test browser tự động. |

---

## 3. Danh sách file đã tạo & chỉnh sửa trong Phase 01

### Backend (`TripMate/backend`)
**Tạo mới:**
- `src/main/resources/db/migration/V2__ai_phase01_auth_and_options.sql`
- `src/main/java/vn/tripmate/ai/config/AiProperties.java`
- `src/main/java/vn/tripmate/ai/provider/LlmClient.java`
- `src/main/java/vn/tripmate/ai/provider/LlmCompletionResult.java`
- `src/main/java/vn/tripmate/ai/provider/HttpLlmClient.java`
- `src/main/java/vn/tripmate/ai/entity/AiUserQuota.java`
- `src/main/java/vn/tripmate/ai/entity/AiOptionGeneration.java`
- `src/main/java/vn/tripmate/ai/repository/AiUserQuotaRepository.java`
- `src/main/java/vn/tripmate/ai/repository/AiOptionGenerationRepository.java`
- `src/main/java/vn/tripmate/ai/dto/TravelPreferencesRequest.java`
- `src/main/java/vn/tripmate/ai/dto/BudgetBreakdownDto.java`
- `src/main/java/vn/tripmate/ai/dto/TravelOptionDto.java`
- `src/main/java/vn/tripmate/ai/dto/AiOptionsResponse.java`
- `src/main/java/vn/tripmate/ai/dto/AiQuotaStatusDto.java`
- `src/main/java/vn/tripmate/ai/dto/SelectOptionRequest.java`
- `src/main/java/vn/tripmate/ai/prompt/PromptBuilder.java`
- `src/main/java/vn/tripmate/ai/validation/AiResponseValidator.java`
- `src/main/java/vn/tripmate/ai/service/AiUsageService.java`
- `src/main/java/vn/tripmate/ai/service/AiOptionPlannerService.java`
- `src/test/java/vn/tripmate/ai/AiOptionPlannerTest.java`

**Chỉnh sửa:**
- `src/main/java/vn/tripmate/account/UserAccount.java` (thêm `status`, `createdAt`, `updatedAt`)
- `src/main/java/vn/tripmate/account/UserDto.java` (bổ sung `fullName`, `status`, `createdAt`, giữ tương thích ngược `name`, không trả `passwordHash`)
- `src/main/java/vn/tripmate/ai/AiPlannerController.java` (giữ nguyên `/api/ai/suggest`, bổ sung 5 endpoint Phase 01)
- `TripMate/.env.example` (thêm các biến `AI_*` dạng placeholder)

### Frontend (`TripMate/frontend`)
**Tạo mới:**
- `src/context/AuthContext.jsx`
- `src/components/auth/ProtectedRoute.jsx`
- `src/services/ai-planner.service.js`
- `src/components/ai/AiQuestionnaire.jsx`
- `src/components/ai/AiResultsView.jsx`
- `src/components/ai/AiPlannerApp.jsx`
- `src/app/ai-planner/page.jsx`

**Chỉnh sửa:**
- `src/app/layout.jsx` (bọc ứng dụng trong `<AuthProvider>`)
- `src/components/ScreenShell.jsx` (kết nối đăng nhập/đăng ký thật qua `AuthContext`, hỗ trợ `?next=` và hiển thị lỗi)
- `src/components/navigation/UserSidebar.jsx` (hiển thị tên, email, avatar thật & nút đăng xuất thật từ `useAuth()`)
- `src/components/navigation/WorkspaceTopbar.jsx` (hiển thị tên/avatar thật & menu tài khoản thật)
- `src/components/navigation/PublicHeader.jsx` (hiển thị trạng thái đăng nhập thật hoặc nút Đăng nhập/Đăng ký)

---

## 4. Database Migrations & API Endpoints

### Database Migration (`V2__ai_phase01_auth_and_options.sql`)
- `ALTER TABLE app_users`: thêm an toàn (`ADD COLUMN IF NOT EXISTS`) các cột `status VARCHAR(30) DEFAULT 'ACTIVE'`, `created_at TIMESTAMPTZ`, `updated_at TIMESTAMPTZ`. Không xóa dữ liệu cũ.
- `CREATE TABLE IF NOT EXISTS ai_user_quotas`: quản lý `credits_remaining`, `total_credits_used`, `daily_requests_used`, `daily_usage_date`, `updated_at`, khóa ngoại `user_id` (unique) trỏ tới `app_users`.
- `CREATE TABLE IF NOT EXISTS ai_option_generations`: lưu `id` (UUID), `user_id`, `idempotency_key` (unique theo `(user_id, idempotency_key)`), `destination`, `duration_days`, `traveler_count`, `requested_budget_vnd`, `prompt_version`, `provider`, `model`, `status`, `request_payload_json`, `response_payload_json`, `selected_option_id`, `input_tokens`, `output_tokens`, `latency_ms`, `credit_cost`, `error_code`, `created_at`, `updated_at` kèm các index truy vấn lịch sử và đếm lượt ngày toàn hệ thống.

### API Endpoints Phase 01
| Method | Endpoint | Xác thực | Mô tả |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/health` & `/api/v1/health` | Public | Kiểm tra trạng thái ứng dụng và kết nối DB thực tế |
| `GET` | `/api/auth/csrf` | Public | Cấp CSRF token (`headerName`, `token`) cho session |
| `POST` | `/api/auth/register` | Public + CSRF | Đăng ký tài khoản mới (`201 Created`, email trùng trả `409 Conflict`) |
| `POST` | `/api/auth/login` | Public + CSRF | Đăng nhập bằng `application/x-www-form-urlencoded` (`username`, `password`) |
| `POST` | `/api/auth/logout` | Session + CSRF | Đăng xuất & hủy session |
| `GET` | `/api/auth/me` | Session | Trả thông tin người dùng hiện tại (`401` nếu chưa đăng nhập) |
| `GET` | `/api/ai/quota` | Session | Xem số AI Credit còn lại, lượt đã dùng trong ngày, giới hạn ngày |
| `POST` | `/api/ai/options` | Session + CSRF | Validate sở thích, trừ 1 credit (an toàn đồng thời), gọi LLM, validate & tính lại ngân sách 3 phương án, lưu DB (`201 Created`) |
| `GET` | `/api/ai/options` | Session | Danh sách lịch sử các lần tạo phương án của chính user (`0` credit) |
| `GET` | `/api/ai/options/{generationId}` | Session | Chi tiết 1 lần tạo phương án (chặn truy cập chéo user bằng `404`, `0` credit) |
| `PATCH` | `/api/ai/options/{generationId}/select` | Session + CSRF | Lưu `optionId` người dùng chọn để dùng cho Phase 02 (`0` credit) |

---

## 5. Cấu hình AI Provider, Prompt Version & Kết quả kiểm thử

### Cấu hình AI hiện tại
- **Provider:** `gemini` (tự nhận diện native Gemini `:generateContent` với key `AQ.` hoặc URL chứa `:generateContent`, hoặc OpenAI-compatible `chat/completions`)
- **Model mặc định:** `gemini-2.5-flash`
- **Prompt Version:** `v1.0-3options`
- **Giới hạn mặc định:** `AI_TIMEOUT_SECONDS=45`, `AI_MAX_OUTPUT_TOKENS=4096`, `AI_DAILY_REQUEST_LIMIT=10`, `AI_GLOBAL_DAILY_LIMIT=200`, `AI_DEFAULT_CREDITS=10`
- **Bảo mật:** API key chỉ đọc từ biến môi trường / `.env` phía Backend, tuyệt đối không có `NEXT_PUBLIC_`, không ghi vào log, không gửi xuống Frontend.

### Kết quả kiểm thử tự động & Build
| Hạng mục | Lệnh chạy | Kết quả | Chi tiết |
| :--- | :--- | :---: | :--- |
| **Backend Unit & Integration Tests** | `mvn.cmd test package` | **PASS** | `Tests run: 18, Failures: 0, Errors: 0, Skipped: 0` (`BUILD SUCCESS` trong `35.9s`). Bao gồm 6 test mới trong `AiOptionPlannerTest`: cá nhân hóa Prompt + cách ly `<user_input>`, validation fail không trừ credit, tạo 3 phương án + tính lại tổng VND + cảnh báo vượt ngân sách + idempotency + chọn phương án + chặn user khác (404), hoàn credit khi LLM lỗi, 3 luồng đồng thời giữ đúng quota, từ chối JSON thiếu phương án. |
| **Frontend Route Integrity** | `npm.cmd run check:routes` | **PASS** | `216 màn hình · 244 file JSX · 765 liên kết nội bộ tĩnh · 0 lỗi`. |
| **Frontend ESLint** | `npm.cmd run lint` | **PASS** | `0 errors` (`203 warnings` từ thẻ `<img>` và Google Fonts có sẵn trong 216 màn hình Stitch cũ). |
| **Frontend Production Build** | `npm.cmd run build` | **PASS** | Next.js 16.5.1 (Turbopack) biên dịch thành công trong `3.3s` (`/_not-found`, `/[[...slug]]`, `/ai-planner`). |
| **Live E2E qua Frontend Proxy (`http://127.0.0.1:3000`)** | `phase01_e2e_smoke.ps1` (profile `local` H2 + Flyway V1/V2) | **PASS (Auth/Proxy/SSR)** | `SSR /`, `/login`, `/register`, `/ai-planner`, `/design-index` = `200`; `GET /api/health` = `200 (database: UP, H2)`; `GET /api/ai/quota` chưa đăng nhập = `401`; `POST /api/auth/register` = `201` (không lộ `passwordHash`); email trùng = `409`; sai mật khẩu = `401`; đăng nhập đúng = `200`; `GET /api/auth/me` = `200`; `GET /api/ai/quota` = `200 (creditsRemaining: 10)`. |
| **Live AI Smoke Test (Gemini 2.5 Flash thật)** | `POST http://127.0.0.1:3000/api/ai/options` | **BLOCKED** | Backend đã gửi request HTTPS thật tới `aiplatform.googleapis.com`, nhưng Google Vertex AI trả `HTTP 403` cho API key hiện tại trong `TripMate/.env`. Hệ thống xử lý lỗi gọn gàng: trả `502` với mã `AI_PROVIDER_ERROR` và thông báo tiếng Việt, không lộ API key, tự động hoàn 1 credit. Token usage thực tế: `N/A (blocked by HTTP 403)`. |
| **PostgreSQL 17 Live Migration V2** | `docker compose up -d postgres` | **BLOCKED** | Docker Desktop daemon trên Windows hiện đang tắt (`npipe:////./pipe/dockerDesktopLinuxEngine` không tồn tại). Migration V2 đã chạy thành công trên H2 (`MODE=PostgreSQL` trong test & local). |
| **Browser Visual / Responsive QA (390/768/1280/1440px)** | Chrome DevTools Subagent | **BLOCKED** | Host chưa bật Chrome Remote Debugging (`DevToolsActivePort` không tồn tại). |

---

## 6. Các lỗi đã phát hiện & khắc phục trong quá trình triển khai
1. **Jackson 3 trên Spring Boot 4.1.2:** Chuyển import `ObjectMapper` sang `tools.jackson.databind.ObjectMapper` để khớp Spring Boot 4.1.2.
2. **React 19 ESLint (`react-hooks/set-state-in-effect`):** Tái cấu trúc `useEffect` trong `AuthContext.jsx` và `AiPlannerApp.jsx` để gọi async promise kèm cờ cleanup `active` trực tiếp bên trong `useEffect`, đưa `eslint .` về `0 errors`.
3. **Khớp cơ chế CSRF & Form Login qua Next.js Proxy:** Xác minh thực tế `src/lib/api.js` tự đọc `csrf.headerName` (`X-CSRF-TOKEN`) từ `/api/auth/csrf` và gửi `application/x-www-form-urlencoded` cho `/api/auth/login` hoạt động thông suốt qua proxy `http://127.0.0.1:3000/api/*`.

---

## 7. Blocker còn tồn tại & Cách tháo gỡ

1. **Live AI Key trả HTTP 403 (`BLOCKED`):**
   - **Nguyên nhân:** `TRIPMATE_AI_KEY` (dạng `AQ...`) trong `TripMate/.env` bị Google Vertex AI từ chối (`403 Forbidden`).
   - **Cách khắc phục:** Tạo một API key Gemini mới tại [Google AI Studio](https://aistudio.google.com/apikey) (dạng `AIza...`) hoặc cấp lại quyền cho Vertex AI key, sau đó cập nhật vào `TripMate/.env`:
     ```env
     AI_PROVIDER=gemini
     AI_API_KEY=<KEY_MOI_CUA_BAN>
     AI_MODEL=gemini-2.5-flash
     AI_URL=https://generativelanguage.googleapis.com/v1beta/openai/chat/completions
     AI_ENABLED=true
     ```
2. **Docker Desktop đang tắt (`BLOCKED` cho PostgreSQL 17 runtime smoke test):**
   - **Cách khắc phục:** Mở ứng dụng **Docker Desktop**, chạy `docker compose -f TripMate/compose.yml up -d postgres`, sau đó khởi chạy Backend với `SPRING_PROFILES_ACTIVE=postgres` để Flyway tự áp dụng `V2__ai_phase01_auth_and_options.sql` lên PostgreSQL 17.
3. **Browser Automation (`BLOCKED`):**
   - **Cách khắc phục:** Mở trình duyệt trực tiếp tới `http://localhost:3000/login` → đăng nhập → mở `http://localhost:3000/ai-planner` để kiểm tra trải nghiệm 9 bước, 3 thẻ phương án và bảng so sánh trên các kích thước `390px`, `768px`, `1280px`, `1440px`.

---

## 8. Hướng dẫn chạy dự án

### Bước 1: Cấu hình biến môi trường
Sao chép `TripMate/.env.example` thành `TripMate/.env` và điền `AI_API_KEY` (không commit file `.env`).

### Bước 2: Chạy Backend (Spring Boot – Java 21)
- Chạy nhanh với H2 local (không cần Docker):
  ```powershell
  cd TripMate\backend
  .\mvnw.cmd spring-boot:run
  ```
- Chạy với PostgreSQL 17 (khi Docker Desktop đang bật):
  ```powershell
  docker compose -f TripMate\compose.yml up -d postgres
  $env:SPRING_PROFILES_ACTIVE="postgres"
  cd TripMate\backend
  .\mvnw.cmd spring-boot:run
  ```

### Bước 3: Chạy Frontend (Next.js App Router)
```powershell
cd TripMate\frontend
npm run dev
```
Truy cập:
- Trang chủ: `http://localhost:3000`
- Đăng ký / Đăng nhập: `http://localhost:3000/register` · `http://localhost:3000/login`
- AI Travel Planner: `http://localhost:3000/ai-planner`
- Thư viện 216 màn hình: `http://localhost:3000/design-index`

---

## 9. Điều kiện bắt đầu AI Phase 02
Trước khi chuyển sang Phase 02 (Sinh lịch trình chi tiết từng ngày từ `selectedOptionId` đã lưu + Chuyển thành Trip thật trong Workspace):
1. Cập nhật `AI_API_KEY` hợp lệ trong `TripMate/.env` và chạy thành công 1 lượt `POST /api/ai/options` live với Provider thật (`201 Created`, 3 phương án, ghi nhận `inputTokens`/`outputTokens`).
2. Bật Docker Desktop và khởi chạy Backend với profile `postgres` để xác nhận Flyway `V2` chạy thành công trên PostgreSQL 17.
3. Kiểm tra nhanh trên trình duyệt tại `http://localhost:3000/ai-planner` cho các viewport `390px`, `768px`, `1280px`, `1440px`.
