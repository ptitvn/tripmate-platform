# TripMate AI — Nền tảng Du lịch Thông minh (Next.js JSX + Spring Boot + PostgreSQL)

**TripMate AI** là nền tảng hỗ trợ người dùng khám phá điểm đến, tìm kiếm chỗ ở, quản lý chuyến đi, lập lịch trình theo ngày, quản lý ngân sách & chia tiền nhóm, cộng đồng du lịch và AI Travel Planner theo kế hoạch phát triển **15 tuần**.

---

## 1. Công nghệ sử dụng

### Frontend (`frontend/`)
- **Next.js 16 (App Router)** & **React 19**
- **100% JavaScript & JSX** (`.js`, `.jsx` — không sử dụng TypeScript/TSX)
- **Tailwind CSS v3.4** (`@tailwindcss/forms`, `@tailwindcss/container-queries`) với hệ thống Design Tokens chuẩn (`#087F73` Deep Teal, `Plus Jakarta Sans`, `Red Hat Mono`, `Material Symbols Outlined`)
- **216 màn hình giao diện** (Desktop, Tablet, Mobile) kèm trang tra cứu `/design-index`
- **API Client tập trung** (`src/lib/api-client.js`) quản lý Base URL, timeout, lỗi HTTP/mạng và hook mở rộng xác thực

### Backend (`backend/`)
- **Java 21+** & **Spring Boot 4.1.2** (Maven)
- **Spring WebMVC**, **Spring Data JPA (Hibernate)**, **Spring Validation**, **Spring Security (CORS)**, **Spring Boot Actuator**
- Kiến trúc phân tầng chuẩn: `config`, `controller`, `service`, `repository`, `entity`, `dto`, `mapper`, `exception`, `common`

### Database (`database/` & `backend/src/main/resources/db/migration/`)
- **PostgreSQL 17** (Development & Production)
- **Flyway Migration** quản lý phiên bản schema tự động (`V1__init_week01_foundation_schema.sql`)
- **H2 In-Memory (PostgreSQL Mode)** dành cho môi trường kiểm thử tự động (`test`)

---

## 2. Cấu trúc thư mục dự án

```text
TripMate/
├── frontend/               # Source code giao diện Next.js App Router (JavaScript/JSX)
├── backend/                # Source code RESTful API Spring Boot (Java 21, Maven)
├── database/               # Tài liệu và bản sao tham chiếu SQL Schema / Migration
├── docs/                   # Tài liệu kỹ thuật hệ thống
│   ├── ARCHITECTURE.md     # Kiến trúc hệ thống Fullstack
│   ├── DATABASE_ERD.md     # Thiết kế ERD tổng quan 13 nhóm nghiệp vụ
│   ├── API_CONVENTIONS.md  # Quy ước RESTful API & ApiResponse chuẩn
│   └── WEEK_01_REPORT.md   # Báo cáo kết quả triển khai & nghiệm thu Tuần 1
├── compose.yml             # Docker Compose cho PostgreSQL 17, Backend, Frontend
├── .env.example            # Mẫu cấu hình biến môi trường
├── .gitignore
└── README.md
```

---

## 3. Hướng dẫn Cài đặt & Cấu hình Biến môi trường

### Yêu cầu công cụ
- **Node.js 20.9+** (khuyến nghị Node.js 22 LTS) và `npm`
- **JDK 21+** và **Maven 3.9+**
- **PostgreSQL 15–17** (hoặc **Docker Desktop** để khởi chạy PostgreSQL 17 qua `compose.yml`)

### Bước 1: Thiết lập biến môi trường
1. Tại thư mục gốc `TripMate/`:
   ```powershell
   Copy-Item .env.example .env
   ```
2. Tại thư mục `TripMate/frontend/`:
   ```powershell
   Copy-Item frontend/.env.example frontend/.env.local
   ```
   Kiểm tra cấu hình proxy phía server trong `frontend/.env.local`:
   ```env
   BACKEND_URL=http://127.0.0.1:8080
   ```

---

## 4. Hướng dẫn Kết nối Database & Chạy Dự án

### Bước 1: Khởi chạy PostgreSQL 17
Sử dụng Docker Compose (hoặc dùng PostgreSQL cài sẵn trên máy tại cổng `5432`):
```powershell
docker compose up -d postgres
```

### Bước 2: Chạy Backend Spring Boot (Cổng `8080`)

**Cách 1 — Chạy bằng IntelliJ IDEA (khuyến nghị):**
1. Đảm bảo đã có file `TripMate/.env` với `DB_PASSWORD`, `AI_API_KEY` và nhóm biến `GOOGLE_OAUTH_ENABLED=true`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI=http://localhost:8080/login/oauth2/code/google`.
2. Mở class `vn.tripmate.TripMateApplication` và nhấn **Run** (sử dụng JDK 21+).
3. `application.yml` tự động nạp `TripMate/.env` từ cả 3 thư mục làm việc (`TripMate-source/`, `TripMate/`, `TripMate/backend/`) và in log xác nhận:
   `Google OAuth2 status: ENABLED (redirectUri=http://localhost:8080/login/oauth2/code/google)` (không bao giờ in Client Secret).

**Cách 2 — Chạy bằng script hoặc Maven CLI:**
```powershell
# Chạy nhanh bằng script tại thư mục TripMate/
.\start-backend.bat

# Hoặc chạy trực tiếp bằng Maven trong TripMate/backend/
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=postgres
```

**Cách 3 — Chạy toàn bộ bằng Docker Compose:**
```powershell
docker compose up -d
```
> `compose.yml` tự động đọc `TripMate/.env` và truyền đầy đủ biến PostgreSQL, Gemini AI và Google OAuth2 vào container `backend`.
> Kiểm tra Health Check API tại: **http://localhost:8080/api/health** và trạng thái OAuth tại **http://localhost:8080/api/auth/providers**.

### Bước 3: Chạy Frontend Next.js (Cổng `3000`)
Mở terminal thứ hai:
```powershell
cd frontend
npm install
npm run dev
```
- **Landing Page:** http://localhost:3000
- **Danh mục 216 màn hình & trạng thái kết nối API trực tiếp:** http://localhost:3000/design-index

---

## 5. Lệnh Kiểm thử & Build Sản phẩm

```powershell
# 1. Kiểm thử & đóng gói Backend
cd backend
mvn test
mvn clean package -DskipTests

# 2. Kiểm tra unit test, route, ESLint, audit & Production Build Frontend
cd ../frontend
npm test
npm run check:routes
npm run lint
npm audit --audit-level=high
npm run build
```

---

## 6. Tài liệu Kỹ thuật Chi tiết

- Kiến trúc hệ thống: [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)
- Thiết kế Database & ERD 15 tuần: [docs/DATABASE_ERD.md](./docs/DATABASE_ERD.md)
- Quy ước REST API v1: [docs/API_CONVENTIONS.md](./docs/API_CONVENTIONS.md)
- Báo cáo nghiệm thu Tuần 1: [docs/WEEK_01_REPORT.md](./docs/WEEK_01_REPORT.md)
