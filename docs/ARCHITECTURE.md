# Kiến trúc Hệ thống — TripMate AI

Tài liệu mô tả kiến trúc tổng thể Fullstack của nền tảng **TripMate AI** (cập nhật theo chuẩn triển khai **Tuần 1** trong lộ trình 15 tuần).

---

## 1. Sơ đồ Kiến trúc Tổng thể

```mermaid
flowchart LR
    subgraph Client["Trình duyệt (Desktop / Tablet / Mobile)"]
        UI["Next.js 16 App Router\nReact 19 • JavaScript & JSX\nTailwind CSS v3.4 Design Tokens\n216 Màn hình Giao diện + /design-index"]
        APIClient["Centralized API Client\n(src/lib/api-client.js)\nTimeout • Error Handling • Auth Hook"]
        UI --> APIClient
    end

    subgraph Server["Backend Spring Boot 4.1 (Java 21)"]
        CORS["Security & CORS Filter\n(SecurityConfig + CorsConfig)"]
        Ctrl["Controller Layer\n(HealthV1Controller, ...)"]
        Svc["Service Layer\n(SystemHealthService, ...)"]
        Mapper["Mapper & DTO Layer\n(HealthMapper, ApiResponse)"]
        Repo["Repository / JPA Layer\n(DatabaseHealthRepository, ...)"]
        ExH["GlobalExceptionHandler\n(@RestControllerAdvice)"]
        Flyway["Flyway Migration\n(db/migration/V1__*.sql)"]

        CORS --> Ctrl
        Ctrl --> Svc
        Svc --> Mapper
        Svc --> Repo
        Ctrl -.-> ExH
    end

    subgraph Data["Lưu trữ Dữ liệu"]
        PG[("PostgreSQL 17\n(Dev / Prod)")]
        H2[("H2 PostgreSQL-Mode\n(Automated Test / Fallback)")]
    end

    APIClient -- "REST JSON (NEXT_PUBLIC_API_URL)\nGET /api/v1/health" --> CORS
    Repo --> PG
    Repo -.-> H2
    Flyway --> PG
```

---

## 2. Cấu trúc Thư mục Dự án (`TripMate/`)

```text
TripMate/
├── frontend/                       # Next.js 16 App Router (100% JavaScript & JSX)
│   ├── docs/                       # Tài liệu Design System, Route Map & Audit 216 màn hình
│   ├── public/                     # Hình minh họa SVG & static assets
│   ├── scripts/
│   │   └── check-routes.mjs        # Script kiểm chứng toàn vẹn 216 màn hình & liên kết nội bộ
│   ├── src/
│   │   ├── app/
│   │   │   ├── [[...slug]]/page.jsx # Dynamic router phân phối 216 màn hình & /design-index
│   │   │   ├── globals.css         # Tailwind directives, responsive rules, overflow guard
│   │   │   ├── layout.jsx          # Root layout (Plus Jakarta Sans, Red Hat Mono, Material Symbols)
│   │   │   └── not-found.jsx       # Trang 404 sử dụng màn hình Stitch sys-01
│   │   ├── components/
│   │   │   ├── ui/index.jsx        # 16 Design System UI Primitives chuẩn hóa
│   │   │   ├── layout/index.jsx    # PublicLayout, ApplicationLayout, AdminLayout, MobileDrawer
│   │   │   ├── ScreenShell.jsx     # Interactive shell, responsive drawer, image fallback, API health pill
│   │   │   ├── ScreenIndex.jsx     # Trang /design-index tra cứu 216 màn hình + kiểm tra API live
│   │   │   └── shared-shells.jsx   # Các khung shell dùng chung của bộ màn hình gốc
│   │   ├── lib/
│   │   │   ├── api-client.js       # HTTP Client tập trung (Base URL, Timeout, Error, Auth Hook)
│   │   │   ├── screens.js          # Registry & lazy loaders cho 216 màn hình JSX
│   │   │   └── responsive.js       # Ánh xạ responsive Desktop ↔ Tablet (4) ↔ Mobile (31)
│   │   ├── services/
│   │   │   └── health.service.js   # Service kết nối GET /api/v1/health
│   │   └── screens/                # 216 màn hình JSX nguyên bản chia theo 19 phân hệ
│   ├── .env.example
│   ├── jsconfig.json               # Alias @/* -> ./src/*
│   ├── next.config.mjs
│   ├── tailwind.config.cjs         # Bộ Design Tokens chuẩn (#087F73, typography, spacing, motion)
│   └── package.json
├── backend/                        # Spring Boot 4.1.2 RESTful API (Java 21, Maven)
│   ├── src/main/java/vn/tripmate/
│   │   ├── common/                 # ApiResponse<T> chuẩn hóa
│   │   ├── config/                 # CorsConfig, SecurityConfig
│   │   ├── controller/             # HealthV1Controller (GET /api/v1/health)
│   │   ├── service/                # SystemHealthService
│   │   ├── repository/             # DatabaseHealthRepository & JPA Repositories
│   │   ├── entity/                 # BaseEntity & Domain Entities
│   │   ├── dto/                    # HealthStatusDto & Request/Response Records
│   │   ├── mapper/                 # HealthMapper
│   │   ├── exception/              # GlobalExceptionHandler, BusinessException, ResourceNotFoundException
│   │   └── TripMateApplication.java
│   ├── src/main/resources/
│   │   ├── db/migration/           # Flyway SQL Migrations (V1__init_week01_foundation_schema.sql)
│   │   ├── application.yml         # Cấu hình gốc + Actuator + Logging
│   │   ├── application-dev.yml     # Môi trường Development
│   │   ├── application-postgres.yml# Kết nối PostgreSQL 17 + HikariCP + Flyway validate
│   │   ├── application-test.yml    # Môi trường Test tự động (H2 in-memory MODE=PostgreSQL)
│   │   └── application-prod.yml    # Môi trường Production
│   ├── src/test/java/vn/tripmate/  # Unit Tests & Integration Tests
│   └── pom.xml
├── database/                       # Tài liệu & bản sao tham chiếu SQL Schema
├── docs/                           # ARCHITECTURE.md, DATABASE_ERD.md, API_CONVENTIONS.md, WEEK_01_REPORT.md
├── compose.yml                     # Docker Compose (PostgreSQL 17, Backend, Frontend)
├── .env.example
├── .gitignore
└── README.md
```

---

## 3. Quyết định Kiến trúc Cốt lõi (ADR – Tuần 1)

1. **Bảo toàn 100% Giao diện JSX Nguyên bản:** Giữ nguyên toàn bộ 216 màn hình React JSX (`src/screens/**`), hệ thống Design Tokens (`#087F73` Deep Teal, `#E5F5EF` Mint Green, `#F59E0B` Warm Orange) và cơ chế phân phối route động + `/design-index`. Không chuyển sang TypeScript/TSX.
2. **Kiến trúc Backend Modular & Layered:** Áp dụng phân tầng rõ ràng (`Controller → Service → Repository → Database`, kèm `DTO`, `Mapper`, `ApiResponse`, `GlobalExceptionHandler`) theo nguyên lý SOLID và Dependency Injection qua Constructor.
3. **Quản lý Schema An toàn với Flyway:** Sử dụng Flyway Migration (`baseline-on-migrate: true`) kết hợp `hibernate.ddl-auto: validate` trên PostgreSQL để kiểm soát chặt chẽ schema giữa code Java và Database mà không bao giờ làm mất dữ liệu hiện có.
4. **Cấu hình Tách biệt qua Biến Môi trường:** Không hardcode bất kỳ mật khẩu DB, secret hay API key nào trong mã nguồn.

---

## 4. Lớp Bảo mật & Vận hành (Production-Readiness Hardening — `V21`)

- **Xác thực & Phiên:** `RateLimitFilter` (429 + `Retry-After`), `ClientIpResolver` (chống giả mạo XFF), `LoginProtectionService` (khóa 5 lần sai / 15 phút + BCrypt timing-safe), `PasswordPolicyValidator` (10–72 byte UTF-8 + blocklist), `EmailVerificationService` (SHA-256 24h single-use), `changeSessionId()` + `ActiveAccountStatusFilter` thu hồi phiên khi đổi mật khẩu.
- **Quyền riêng tư & Dữ liệu:** `/privacy`, `/terms`, `analyticsConsent` (mặc định OFF cho GA4/Vercel Analytics), `AccountLifecycleService` (`GET /api/users/me/export` JSON không kèm mật khẩu/token; `POST /api/users/me/delete` ẩn danh hóa tài khoản solo và chặn `409` nếu còn làm chủ chuyến đi chung).
- **Quan sát & CI/CD:** `RequestCorrelationFilter` (`X-Request-Id` + MDC), `GET /api/health/liveness` & `/readiness`, `monitoring.js` (scrub PII, hook Sentry tùy chọn), `.github/dependabot.yml`, Gitleaks + `npm audit` + `npm test` trong `.github/workflows/ci-cd.yml`.
- **Chi tiết kiểm toán:** [AUTHZ-AUDIT.md](./reports/AUTHZ-AUDIT.md) · [SCREENS-AUDIT.md](./reports/SCREENS-AUDIT.md).
