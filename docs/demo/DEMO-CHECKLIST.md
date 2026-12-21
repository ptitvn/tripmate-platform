# TripMate AI — Checklist chuẩn bị buổi bảo vệ (`DEMO-CHECKLIST.md`)

> **Bảo mật:** Tài liệu này **chỉ** liệt kê tên biến môi trường và vai trò tài khoản, **không** ghi mật khẩu, API Key hay Client Secret.

---

## 1. Khởi động trên Windows (theo đúng script trong repo)

1. Mở **Docker Desktop** → chờ Engine sẵn sàng → bật PostgreSQL 17:
   ```powershell
   cd d:\Pictures\Downloads\TripMate-source\TripMate
   docker compose up -d postgres
   docker compose ps
   ```
   *(Tuyệt đối **không** chạy `docker compose down -v` vì sẽ xóa volume dữ liệu.)*

2. Chạy **Backend Spring Boot** (cổng `8080`, profile `postgres`):
   ```powershell
   .\start-backend.bat
   ```
   Kiểm tra health endpoint:
   ```powershell
   Invoke-RestMethod http://127.0.0.1:8080/api/health
   ```

3. Chạy **Frontend Next.js** (cổng `3000`, proxy `/api/*` sang `127.0.0.1:8080`):
   ```powershell
   .\start-frontend.bat
   ```

---

## 2. Cổng & Biến môi trường cần có (Chỉ ghi tên biến)

| Thành phần | Cổng / URL | Biến bắt buộc / quan trọng |
| --- | --- | --- |
| PostgreSQL 17 | `127.0.0.1:5432` | `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `FLYWAY_ENABLED` |
| Backend API | `127.0.0.1:8080` | `SPRING_PROFILES_ACTIVE=postgres`, `FRONTEND_URL`, `CORS_ALLOWED_ORIGINS`, `SESSION_COOKIE_SECURE=false` (local HTTP) |
| Gemini AI | HTTPS outbound | `AI_PROVIDER`, `AI_API_KEY` (hoặc `TRIPMATE_AI_KEY`), `AI_MODEL` (`gemini-3.5-flash-lite`), `TRIPMATE_AI_URL` / `AI_URL`, `AI_GLOBAL_DAILY_LIMIT` (450), `AI_GLOBAL_RPM_LIMIT` (12) |
| Google OAuth2 | Callback `/login/oauth2/code/google` | `GOOGLE_OAUTH_ENABLED`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` |
| Email SMTP *(tùy chọn)* | Port `587` | `MAIL_ENABLED` (mặc định `false`), `MAIL_FROM`, `SPRING_MAIL_HOST`, `SPRING_MAIL_PORT`, `SPRING_MAIL_USERNAME`, `SPRING_MAIL_PASSWORD` |
| Frontend Next.js | `http://localhost:3000` | `BACKEND_URL` (`http://127.0.0.1:8080`), `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY` (tùy chọn), `NEXT_PUBLIC_GA_ENABLED` (mặc định `false`) |
| Admin Bootstrap | Startup | `ADMIN_BOOTSTRAP_EMAIL`, `ADMIN_BOOTSTRAP_PASSWORD`, `ADMIN_BOOTSTRAP_NAME` |

---

## 3. Tài khoản thử theo vai trò (Không ghi mật khẩu)

| Vai trò | Mục đích demo | Ghi chú |
| --- | --- | --- |
| `USER` (chính) | Khảo sát AI, sở hữu chuyến **Đà Lạt 3N2Đ**, chia tiền 3 người, checklist, hồ sơ `/preferences` | Có sẵn ít nhất 1 bộ 3 phương án đã lưu để dự phòng mạng yếu |
| `USER` (phụ / `VIEWER`) | Kiểm chứng phân quyền (không sửa được chuyến người khác, không vào `/admin`) | Mở ở cửa sổ ẩn danh (Incognito) khác phiên |
| `ADMIN` | Trình bày `/admin`, `/admin/analytics`, `/admin/images`, giám sát hạn mức AI & tạm dừng khẩn cấp | Đăng nhập từ tài khoản bootstrap cấu hình trong `.env` |

---

## 4. Kiểm tra 15 phút trước giờ thi

- [ ] `docker compose ps` → `tripmate-postgres-1` trạng thái **`healthy`**.
- [ ] `http://127.0.0.1:8080/api/health` trả `UP` / `200 OK` (profile `postgres`, **không** phải H2).
- [ ] `http://localhost:3000` tải sạch, không banner lỗi mất kết nối Backend.
- [ ] Mở sẵn 3 tab (hoặc cửa sổ riêng):
  - Tab 1: `/` và `/app/ai-planner` (tài khoản `USER` chính)
  - Tab 2: `/app/trips/[id]`, `/app/map`, `/app/stays`, `/app/split`, `/app/checklist`
  - Tab 3 (ẩn danh hoặc profile riêng): `/admin` (tài khoản `ADMIN`)
- [ ] Kiểm tra số lượt AI hôm nay trên `/admin` còn dư quota miễn phí; có sẵn **ít nhất 1 bộ 3 phương án đã lưu** để mở lại miễn phí nếu API bị giới hạn.
- [ ] Zoom trình duyệt về **100%**, tắt thông báo hệ điều hành, đóng các tab lộ file `.env`.
- [ ] Kiểm tra nhanh `git status` để chắc chắn không có tệp chứa khóa bị chia sẻ ra màn hình trình chiếu.
- [ ] Nếu VPS chưa được triển khai: trình diễn trực tiếp trên **`http://localhost:3000`**, **không** demo đăng nhập trên bản xem trước Vercel khi chưa cấu hình `BACKEND_URL` công khai.
