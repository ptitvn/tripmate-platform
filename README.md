# TripMate AI — Nền tảng Du lịch Thông minh (Next.js JSX + Spring Boot + PostgreSQL)

**TripMate AI** là nền tảng hỗ trợ người dùng khám phá điểm đến Việt Nam, tìm chỗ ở, quản lý chuyến đi và cộng tác nhóm, lập lịch trình cá nhân hóa bằng AI, quản lý ngân sách & chia tiền nhóm, checklist/công việc/ghi chú, cộng đồng du lịch và bảng điều khiển quản trị Admin.

---

## 1. Công nghệ & Kiến trúc hiện tại

### Frontend (`frontend/`)
- **Next.js 16 (App Router)** & **React 19** — **100% JavaScript & JSX** (không TypeScript/TSX)
- **Tailwind CSS v3.4** theo hệ thống giao diện **Ocean Glass** & `Plus Jakarta Sans`
- Giao tiếp backend qua **same-origin rewrite proxy** (`/api/*` → `BACKEND_URL`), tự động đính kèm CSRF token (`X-XSRF-TOKEN`)
- Unit test bằng Node test runner (`node --test tests/*.test.mjs`) và kiểm tra route tĩnh (`scripts/check-routes.mjs`)

### Backend (`backend/`)
- **Java 21+** (tương thích build trên JDK 21–23 với `--release 21`), **Spring Boot 4.1.2** (Maven)
- **Spring Security** (Session Cookie `HttpOnly`, CSRF, Google OAuth2 tùy chọn, Rate Limiting, khóa tài khoản tạm thời, xác minh email, chính sách mật khẩu 10–72 byte UTF-8)
- **PostgreSQL 17** (dev/prod) & **H2 in-memory (PostgreSQL mode)** (test tự động)
- **Flyway** quản lý schema tự động (`V1` → `V25`)
- **AI Travel Planner & Assistant:** Google Gemini API (`AiOptionPlannerService`, `AiDetailedItineraryService`, `AiItineraryCustomizationService`, `AiOptionChatService`, `GlobalAiAssistantService`), quản lý ví & sổ cái Credit bất biến (`AiUsageService`)
- **Quản lý tài chính nhóm:** Ngân sách, phân bổ danh mục, chia tiền 4 chế độ (`EQUAL`, `EXACT_AMOUNT`, `PERCENTAGE`, `SHARES`), tối giản công nợ Greedy, xác nhận thanh toán có khóa `PESSIMISTIC_WRITE` trên hàng `trips`, khóa chi tiêu sau khi có settlement `CONFIRMED`, và liên kết `TripMember` ↔ `UserAccount`

---

## 2. Cấu trúc thư mục

```text
TripMate/
├── frontend/               # Next.js App Router (JavaScript/JSX)
├── backend/                # Spring Boot REST API (Java 21, Maven, Flyway V1–V25)
├── database/               # Tham chiếu SQL khởi tạo ban đầu
├── deploy/                 # Cấu hình Nginx / Certbot cho VPS production
├── .github/                # CI/CD workflows & Dependabot
├── compose.yml             # Docker Compose dev (PostgreSQL 17 + Backend + Frontend)
├── compose.prod.yml        # Docker Compose prod (nội bộ + Nginx)
├── render.yaml             # Blueprint deploy backend lên Render
├── .env.example            # Mẫu biến môi trường đầy đủ (tiếng Việt)
├── CHANGELOG.md
└── README.md
```

---

## 3. Biến môi trường chính

Sao chép `.env.example` → `.env` và `frontend/.env.example` → `frontend/.env.local`. Không commit secret thật lên Git.

| Biến | Mặc định | Ý nghĩa |
| --- | --- | --- |
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | PostgreSQL local | Kết nối PostgreSQL 17 |
| `BACKEND_URL` (frontend) | `http://127.0.0.1:8080` | Đích proxy `/api/*` của Next.js |
| `FRONTEND_URL`, `CORS_ALLOWED_ORIGINS` | `http://localhost:3000` | URL frontend & danh sách CORS hợp lệ |
| `SESSION_COOKIE_SECURE` | `false` (`true` ở prod) | Bật cookie `Secure` trên HTTPS |
| `AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL`, `AI_URL` | `gemini` | Cấu hình Gemini AI (backend only) |
| `AI_DEFAULT_CREDITS` | `10` | Số AI Credit cấp lần đầu (một nguồn duy nhất cho cả AI và Billing) |
| `AI_DAILY_REQUEST_LIMIT`, `AI_GLOBAL_DAILY_LIMIT` | `10` / `450` | Hạn mức lượt AI theo 24 giờ |
| `GOOGLE_OAUTH_ENABLED`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` | `false` | Đăng nhập Google OAuth2 |
| `AUTH_REQUIRE_EMAIL_VERIFICATION` | `true` | Yêu cầu xác minh email trước khi dùng AI Credits |
| `MAIL_ENABLED`, `MAIL_FROM`, `SPRING_MAIL_*` | `false` | SMTP gửi email xác minh & quên mật khẩu |
| `PAYMENT_SANDBOX_ENABLED` | `false` | Bật/tắt thanh toán Sandbox thử nghiệm (KHÔNG thu tiền thật) |
| `PAYMENT_SANDBOX_SECRET` | rỗng | **Bắt buộc** khi bật Sandbox ngoài profile `test` |
| `PAYMENT_SANDBOX_MAX_PAID_ORDERS_PER_DAY` | `5` | Số đơn Sandbox `PAID` tối đa/người/24h |
| `PAYMENT_SANDBOX_MAX_PENDING_ORDERS` | `10` | Số đơn Sandbox `PENDING` tối đa cùng lúc/người |
| `NEXT_PUBLIC_SENTRY_DSN`, `SENTRY_DSN` | rỗng (tắt) | Giám sát lỗi tùy chọn (tự động lọc PII) |

---

## 4. Chạy dự án cục bộ

### Bước 1: PostgreSQL 17
```powershell
docker compose up -d postgres
```

### Bước 2: Backend Spring Boot (`http://127.0.0.1:8080`)
```powershell
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=postgres
```
Kiểm tra:
- `GET http://127.0.0.1:8080/api/health`
- `GET http://127.0.0.1:8080/api/auth/providers`
- `GET http://127.0.0.1:8080/api/billing/config`

### Bước 3: Frontend Next.js (`http://localhost:3000`)
```powershell
cd frontend
npm ci
npm run dev
```

*(Hoặc chạy toàn bộ bằng `docker compose up -d`.)*

---

## 5. Kiểm thử & Build

```powershell
# Backend (H2 MODE=PostgreSQL + Flyway V1–V25)
cd backend
mvn -B clean test

# Frontend
cd ../frontend
npm run check:routes
npm run lint
npm test
npm run build
```

---

## 6. Triển khai

Xem hướng dẫn chi tiết tại `docs/DEPLOYMENT.md` (cục bộ) và `render.yaml` / `compose.prod.yml`. Luôn sao lưu PostgreSQL trước khi chạy migration mới.

---

## 7. Giới hạn đã biết (trung thực)

- **Rate limit lưu trong bộ nhớ (`InMemoryRateLimitStore`)**: chỉ chính xác khi chạy **1 instance backend**. Khi scale nhiều instance cần chuyển sang store dùng chung (ví dụ Redis).
- **Hạn mức AI toàn hệ thống (`AI_GLOBAL_DAILY_LIMIT`)**: cho phép sai số nhỏ khi nhiều người dùng khác nhau gọi đồng thời (hạn mức **cá nhân** được khóa `PESSIMISTIC_WRITE` nghiêm ngặt).
- **Thanh toán chỉ là Sandbox**: chưa tích hợp cổng thanh toán tiền thật; mặc định `PAYMENT_SANDBOX_ENABLED=false`.
- **Xác minh email phụ thuộc SMTP**: nếu bật `AUTH_REQUIRE_EMAIL_VERIFICATION=true` mà `MAIL_ENABLED=false`, người dùng đăng ký bằng email sẽ không nhận được email xác minh và sẽ bị nhắc dùng đăng nhập Google hoặc liên hệ quản trị viên.
- **Quyết định sản phẩm đang áp dụng ở công nợ nhóm**:
  - `VIEWER` chỉ có quyền xem, không ghi/xác nhận/từ chối/hủy giao dịch thanh toán (403 `TRIP_EDIT_FORBIDDEN`).
  - Thành viên có số dư khác 0 (kể cả số dư dương đang được nợ) tạm thời bị chặn tự rời chuyến đi khi còn khoản chi `ACTIVE` (409 `LEAVE_BLOCKED_OUTSTANDING_BALANCE`).
- **Link chia sẻ công khai (`/share/[token]`)**: chỉ hiển thị thông tin lịch trình cơ bản (không trả ngân sách, mô tả cá nhân hay chi phí hoạt động).
