# Báo cáo Triển khai Tuần 1 — Dự án TripMate AI

**Tham chiếu kế hoạch:** `TripMate_Ke_hoach.xlsx` (Module F01 / Task **T001–T008**) & `TripMate_SRS_v1.0.docx`  
**Ràng buộc áp dụng:** Monorepo Modular Monolith, **JavaScript & JSX** (không TypeScript/TSX), Next.js Same-Origin Rewrite Proxy (`/api/* -> BACKEND_URL`), `GET /api/health` kiểm tra DB thực tế, bảo toàn 216 màn hình giao diện gốc.  
**Ngày cập nhật:** 11/12/2026

---

## 1. Bảng Tổng hợp Task Tuần 1 (T001 – T008)

| Mã Task | Nhiệm vụ (Master Plan) | Trạng thái | Ghi chú Nghiệm thu |
| :--- | :--- | :---: | :--- |
| **T001** | Next.js App Router, JavaScript, JSX, Tailwind CSS và ESLint | **DONE** | 0 file `.ts`/`.tsx`, `npm run lint` (`0` errors), `npm run build` thành công |
| **T002** | Spring Boot Java 21, Maven và kiến trúc module | **DONE** | Package by feature + Layered Architecture, Constructor Injection, `mvn test package` thành công (`12/12` pass) |
| **T003** | H2 local, PostgreSQL dev và environment variables | **DONE** | Kết nối thành công cả H2 (`dev`) và PostgreSQL 17.12 (`postgres` + Flyway V1 + Docker Compose), tách biệt `.env.example` |
| **T004** | REST API, Validation, Global Exception Handler và Health Endpoint | **DONE** | Giữ & nâng cấp `GET /api/health` + `GET /api/v1/health` probe DB thực tế, `GlobalExceptionHandler` chuẩn `ApiResponse` |
| **T005** | Design System và reusable components | **DONE** | Giữ nguyên `tailwind.config.cjs` (`#087F73`), chuẩn hóa 16 UI Primitives tại `src/components/ui/index.jsx` |
| **T006** | Landing Page responsive, Header, Footer và CTA | **IN PROGRESS** *(Browser visual check: **BLOCKED**)* | Mã nguồn responsive (`mob-01`, `390px`/`768px`/`1280px`/`1440px`, `overflow-x: clip`, Mobile Drawer, HTTP 200) hoàn tất; kiểm tra trực quan Chrome DevTools bị `BLOCKED` do chưa bật `DevToolsActivePort` |
| **T007** | Application Shell, Sidebar, Topbar và Mobile Navigation | **DONE** | Chuẩn hóa `PublicLayout`, `ApplicationLayout`, `AdminLayout`, `MobileNavigationDrawer`, `ScreenShell`, giữ `/design-index` (giới hạn ở production) |
| **T008** | Build, Gitignore, README và Smoke Test | **IN PROGRESS** *(Chrome Console test: **BLOCKED**)* | Đã chạy đủ Build, Lint, Route check, Maven Test/Package, Docker Compose Config, H2 + PostgreSQL + Frontend Proxy `/api/health`; còn Chrome Console test bị `BLOCKED` do môi trường Chrome |

> **Đánh giá hoàn thành Tuần 1:** **6/8 task `DONE` hoàn toàn, 2/8 task (`T006`, `T008`) `IN PROGRESS` do bước kiểm tra trực tiếp trên trình duyệt Chrome bị `BLOCKED` (`DevToolsActivePort`)**. Chưa báo cáo hoàn thành 100% cho tới khi xác nhận xong trên trình duyệt Chrome thực tế.

---

## 2. Chi tiết Nghiệm thu Từng Task (T001 – T008)

### T001 — Next.js App Router, JavaScript, JSX, Tailwind CSS và ESLint — `DONE`
- **File chính:** `frontend/package.json`, `frontend/jsconfig.json`, `frontend/next.config.mjs`, `frontend/tailwind.config.cjs`, `frontend/src/app/layout.jsx`.
- **Kiểm thử & Kết quả:**
  - `npm run check:routes`: `216 màn hình · 224 file JSX · 1404 liên kết nội bộ tĩnh đã kiểm tra · 0 lỗi`.
  - `npm run lint` (`eslint .`): `0 errors` (`206 warnings` không chặn build ở các file `<img>` màn hình gốc và font link).
  - `npm run build`: `Compiled successfully in 4.4s` (Exit code `0`).

### T002 — Spring Boot Java 21, Maven và kiến trúc module — `DONE`
- **File tạo/chỉnh sửa:** `backend/pom.xml`, `backend/src/main/java/vn/tripmate/common/ApiResponse.java`, `config/CorsConfig.java`, `controller/HealthV1Controller.java`, `service/SystemHealthService.java`, `repository/DatabaseHealthRepository.java`, `mapper/HealthMapper.java`, `dto/HealthStatusDto.java`, `entity/BaseEntity.java`, `exception/{GlobalExceptionHandler,BusinessException,ResourceNotFoundException}.java`.
- **Kiểm thử & Kết quả:** `mvn test package` — **12/12 tests PASS** (0 Failures, 0 Errors, 0 Skipped), đóng gói `tripmate-api-0.1.0-SNAPSHOT.jar` (`BUILD SUCCESS` trong `15.655s`).

### T003 — H2 local, PostgreSQL dev và environment variables — `DONE`
- **File tạo/chỉnh sửa:** `backend/src/main/resources/application.yml`, `application-dev.yml`, `application-postgres.yml`, `application-test.yml`, `application-prod.yml`, `db/migration/V1__init_week01_foundation_schema.sql`, `database/migrations/V1__init_week01_foundation_schema.sql`, `.env.example`, `frontend/.env.example`, `frontend/.env.local`.
- **Kiểm thử & Kết quả:**
  - `docker compose -f compose.yml config -q`: Exit code `0`.
  - Profile `dev` (H2): `GET http://127.0.0.1:8080/api/health` → `200`, `"databaseProduct":"H2"`.
  - Profile `postgres` (PostgreSQL 17.12): Flyway V1 chạy thành công (10 bảng trong `public`), Hibernate `ddl-auto: validate` pass, `GET http://127.0.0.1:8080/api/health` → `200`, `"databaseProduct":"PostgreSQL"`.

### T004 — REST API, Validation, Global Exception Handler và Health Endpoint — `DONE`
- **File tạo/chỉnh sửa:** `common/HealthController.java` (`GET /api/health` probe DB thực tế, trả `503` nếu DB lỗi), `controller/HealthV1Controller.java` (`GET /api/v1/health`), `exception/GlobalExceptionHandler.java`, `config/SecurityConfig.java`, `frontend/src/lib/api-client.js`, `frontend/src/services/health.service.js`, `docs/API_CONVENTIONS.md`.
- **Kiểm thử & Kết quả:**
  - `HealthV1IntegrationTest` (3/3 pass): `/api/health`, `/api/v1/health`, CORS preflight `http://localhost:3000`.
  - `GlobalExceptionHandlerTest` (2/2 pass) + test thực tế `POST /api/auth/register` lỗi → HTTP `400`, `code: "VALIDATION_ERROR"`.
  - Frontend Same-Origin Proxy `GET http://127.0.0.1:3000/api/health` → `200`, `"databaseProduct":"PostgreSQL"`.

### T005 — Design System và reusable components — `DONE`
- **File tạo/chỉnh sửa:** `frontend/tailwind.config.cjs` (bảo toàn 100% token màu `#087F73`, font, spacing), `frontend/src/components/ui/index.jsx` (16 UI primitives dùng lại).

### T006 — Landing Page responsive, Header, Footer và CTA — `IN PROGRESS` *(Browser visual check: `BLOCKED`)*
- **File liên quan:** `frontend/src/screens/core/01.jsx`, `frontend/src/screens/mob/mob-01.jsx`, `frontend/src/app/globals.css` (`overflow-x: clip`, responsive rules), `frontend/src/components/ScreenShell.jsx` (Mobile Drawer + image fallback SVG).
- **Đã kiểm chứng:** HTTP `200` trên `/`, xác nhận render `data-screen="01"` và `data-screen="mob-01"`.
- **Vấn đề còn tồn tại (`BLOCKED`):** Chưa kiểm tra trực quan tại các viewport `390px`, `768px`, `1280px`, `1440px` trên trình duyệt Chrome do `DevToolsActivePort` không mở.

### T007 — Application Shell, Sidebar, Topbar và Mobile Navigation — `DONE`
- **File tạo/chỉnh sửa:** `frontend/src/components/layout/index.jsx` (`PublicLayout`, `ApplicationLayout`, `AdminLayout`, `Container`, `PageHeader`, `Breadcrumb`, `MobileNavigationDrawer`), `frontend/src/app/not-found.jsx` (`sys-01`), `frontend/src/components/ScreenIndex.jsx`, `frontend/src/app/[[...slug]]/page.jsx` (giới hạn `/design-index` & `/screens/*` khi `NODE_ENV=production` trừ khi bật `ENABLE_DESIGN_PREVIEW=true`).

### T008 — Build, Gitignore, README và Smoke Test — `IN PROGRESS` *(Chrome Console test: `BLOCKED`)*
- **File tạo/chỉnh sửa:** `.gitignore`, `README.md`, `start-backend.bat`, `docs/ARCHITECTURE.md`, `docs/DATABASE_ERD.md`, `docs/API_CONVENTIONS.md`, `docs/WEEK_01_REPORT.md`.
- **Đã kiểm chứng:** `check:routes`, `eslint .`, `next build`, `mvn test package`, `docker compose config`, H2 (`dev`) + PostgreSQL (`postgres`) + Frontend Rewrite Proxy `/api/health`, `/`, `/design-index` (`200`).
- **Vấn đề còn tồn tại (`BLOCKED`):** Browser Console Test qua `chrome_devtools` bị chặn do Chrome chưa bật remote debugging.
