# Kiến trúc TripMate (React / Next.js + Spring Boot)

- **Frontend (`frontend/`):** Next.js App Router (React 19 + TypeScript + Tailwind CSS 4 + Lucide Icons).
  - Public routes: `/`, `/explore`, `/explore/[slug]`, `/login`, `/register`, `/forgot-password`, `/community`, `/pricing`.
  - Workspace routes (`(workspace)`): `/dashboard`, `/trips`, `/trips/new`, `/trips/[id]` (5 tab: Lịch trình, Chi phí & chia tiền, Thành viên, Checklist, AI gợi ý), `/favorites`, `/budget`, `/split`, `/ai-planner`, `/map`, `/settings`, `/admin`.
  - Proxy `/api/*` sang Spring Boot qua `next.config.ts` rewrites. Tự động lấy và đính kèm CSRF header cho các request ghi (`POST`, `PUT`, `PATCH`, `DELETE`).
- **Backend (`backend/`):** Spring Boot modular monolith (`vn.tripmate.*`).
  - Các module đã triển khai đầy đủ: `account`, `config`, `common`, `trip`, `member`, `itinerary`, `expense`, `settlement`, `checklist`, `ai`, `favorite`.
  - Các module khung cho giai đoạn mở rộng tiếp theo: `place`, `community`, `billing`, `admin`.
  - Cơ sở dữ liệu: Hibernate/JPA trên H2 file (`./data/tripmate`) mặc định, hỗ trợ profile `postgres` qua `compose.yml`.

## Danh sách REST API

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| GET | `/api/health` | Public | Kiểm tra trạng thái server |
| GET | `/api/auth/csrf` | Public | Lấy CSRF header & token |
| POST | `/api/auth/register` | Public + CSRF | Đăng ký tài khoản (`BCrypt`) |
| POST | `/api/auth/login` | Public + CSRF | Đăng nhập phiên `HttpOnly` |
| GET | `/api/auth/me` | Session | Thông tin người dùng hiện tại |
| POST | `/api/auth/logout` | Session + CSRF | Đăng xuất & hủy session |
| GET / POST | `/api/trips` | Session (+ CSRF) | Danh sách chuyến đi / Tạo chuyến mới |
| POST | `/api/trips/sample` | Session + CSRF | Tạo chuyến đi mẫu Đà Nẵng |
| POST | `/api/trips/import` | Session + CSRF | Nhập chuyến đi từ JSON (tương thích v1/v2) |
| GET | `/api/trips/{id}/export` | Owner | Xuất chuyến đi ra JSON sao lưu |
| GET / PUT / DELETE | `/api/trips/{id}` | Owner (+ CSRF) | Chi tiết đầy đủ / Cập nhật / Xóa chuyến |
| POST / PUT / DELETE | `/api/trips/{id}/members[/{memberId}]` | Owner + CSRF | Thêm / Đổi tên / Xóa thành viên |
| POST / PUT / DELETE | `/api/trips/{id}/activities[/{activityId}]` | Owner + CSRF | Thêm / Sửa / Xóa hoạt động lịch trình |
| POST | `/api/trips/{id}/activities/batch` | Owner + CSRF | Thêm hàng loạt hoạt động từ bản nháp AI/mẫu |
| POST / PUT / DELETE | `/api/trips/{id}/expenses[/{expenseId}]` | Owner + CSRF | Thêm / Sửa / Xóa khoản chi VND nguyên |
| GET | `/api/trips/{id}/settlements` | Owner | Số dư từng thành viên & gợi ý thanh toán |
| POST / PATCH / DELETE | `/api/trips/{id}/checklist[/{itemId}]` | Owner + CSRF | Thêm / Đánh dấu hoàn thành / Xóa checklist |
| POST | `/api/ai/suggest` | Session + CSRF | Tạo gợi ý lịch trình nháp (AI hoặc mẫu offline) |
| GET / PUT / DELETE | `/api/favorites[/{slug}]` | Session (+ CSRF) | Danh sách / Lưu / Bỏ lưu địa điểm yêu thích |
| GET / POST | `/api/trips/{tripId}/stays` | Owner (+ CSRF) | Danh sách / Lưu ghi chú chỗ ở của chuyến đi |
| PUT / DELETE | `/api/trips/{tripId}/stays/{id}` | Owner + CSRF | Cập nhật / Xóa ghi chú chỗ ở |
