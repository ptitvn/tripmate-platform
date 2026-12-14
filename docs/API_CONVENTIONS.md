# Quy ước Thiết kế RESTful API — TripMate AI

Tài liệu thống nhất chuẩn giao tiếp HTTP/JSON giữa **Frontend (Next.js App Router – JS/JSX)** và **Backend (Spring Boot Java 21)** trong suốt 15 tuần phát triển.

---

## 1. Kết nối Same-Origin & Versioning

- **Frontend → Backend Proxy:** Frontend gọi API bằng **relative URL** (`/api/health`, `/api/...`) qua cơ chế **Next.js Rewrite Proxy** (`next.config.mjs`) chuyển tiếp sang `BACKEND_URL` (mặc định `http://127.0.0.1:8080`) ở phía server. Cách này giữ nguyên same-origin cho Session Cookie/CSRF và hoạt động đồng nhất trên `localhost` lẫn mạng LAN.
- **Endpoint Health Check:**
  - `GET /api/health`: Endpoint chính thức kiểm tra thực tế trạng thái ứng dụng + kết nối Database (`SELECT 1`), trả `200 OK` khi DB khỏe hoặc `503 Service Unavailable` nếu mất kết nối DB (tuyệt đối không hardcode 200).
  - `GET /api/v1/health`: Endpoint phiên bản v1 sử dụng `ApiResponse<HealthStatusDto>` chuẩn hóa.
- **Định dạng danh từ:** Sử dụng danh từ số nhiều, viết thường, phân tách bằng dấu gạch ngang (`kebab-case`), ví dụ: `/api/v1/ai-plans`, `/api/v1/payment-orders`.

---

## 2. Cấu trúc Response Chuẩn (`ApiResponse<T>`)

Mọi API `/api/v1/**` trả về đối tượng JSON thống nhất từ lớp `vn.tripmate.common.ApiResponse`:

### 2.1. Thành công (`200 OK`, `201 Created`)

```json
{
  "success": true,
  "message": "TripMate API is running",
  "data": {
    "status": "UP",
    "service": "tripmate-api",
    "version": "0.1.0",
    "database": "UP",
    "databaseProduct": "PostgreSQL"
  },
  "timestamp": "2026-12-11T05:25:00.000Z"
}
```

### 2.2. Lỗi nghiệp vụ hoặc Validation (`4xx`, `5xx`)

Xử lý tập trung qua `vn.tripmate.exception.GlobalExceptionHandler` — **tuyệt đối không lộ stacktrace hoặc thông tin nhạy cảm**:

```json
{
  "success": false,
  "code": "VALIDATION_ERROR",
  "message": "Kiểm tra trường startDate: Ngày bắt đầu không được để trống",
  "errors": {
    "startDate": "Ngày bắt đầu không được để trống",
    "budgetVnd": "Ngân sách phải lớn hơn hoặc bằng 0"
  },
  "timestamp": "2026-12-11T05:25:00.000Z"
}
```

---

## 3. Bảng Mã HTTP Status Chuẩn

| HTTP Status | Mã `code` chuẩn | Ngữ cảnh sử dụng |
| :--- | :--- | :--- |
| `200 OK` | — | Đọc dữ liệu (`GET`) hoặc cập nhật (`PUT`, `PATCH`) thành công |
| `201 Created` | — | Khởi tạo bản ghi mới (`POST`) thành công |
| `204 No Content` | — | Xóa (`DELETE`) hoặc đăng xuất thành công không cần body |
| `400 Bad Request` | `VALIDATION_ERROR`, `MALFORMED_JSON`, `BUSINESS_ERROR` | Dữ liệu đầu vào sai định dạng hoặc vi phạm quy tắc nghiệp vụ |
| `401 Unauthorized` | `UNAUTHORIZED` | Chưa đăng nhập hoặc phiên/token đã hết hạn |
| `403 Forbidden` | `FORBIDDEN` | Đã đăng nhập nhưng không có quyền truy cập tài nguyên |
| `404 Not Found` | `RESOURCE_NOT_FOUND`, `ENDPOINT_NOT_FOUND` | Không tìm thấy bản ghi hoặc endpoint |
| `409 Conflict` | `DATA_CONFLICT` | Trùng email, trùng slug hoặc xung đột ràng buộc dữ liệu |
| `429 Too Many Requests` | `QUOTA_EXCEEDED`, `RATE_LIMITED` | Vượt hạn mức gọi AI hoặc vượt giới hạn tần suất request |
| `500 Internal Server Error` | `INTERNAL_SERVER_ERROR` | Lỗi hệ thống ngoài dự kiến (đã được ghi log phía server) |
| `503 Service Unavailable` | — | Hệ thống bảo trì hoặc mất kết nối Database khi kiểm tra Health |

---

## 4. Quy ước Dữ liệu & Tiền tệ

1. **Tiền tệ (VND):** Mọi trường tiền tệ kết thúc bằng hậu tố `Vnd` (ví dụ `budgetVnd`, `amountVnd`, `costVnd`) và bắt buộc dùng kiểu **số nguyên (`long` / `BIGINT`)** theo quy tắc `BR-01` của SRS v1.0.
2. **Ngày giờ:**
   - Ngày lịch trình / lưu trú: Chuẩn ISO-8601 `YYYY-MM-DD` (`LocalDate`), hiển thị trên giao diện người dùng Việt Nam theo `DD/MM/YYYY`.
   - Thời điểm hệ thống (`timestamp`, `createdAt`): Chuẩn UTC ISO-8601 (`2026-12-11T05:25:00Z`).
3. **Phân trang danh sách (Pagination cho Tuần 5+):**
   - Tham số query: `?page=0&size=12&sort=createdAt,desc`.
   - Cấu trúc `data`: `{ "items": [...], "page": 0, "size": 12, "totalElements": 48, "totalPages": 4 }`.

---

## 5. CORS & Bảo mật Kết nối

- **CORS:** Được cấu hình tập trung tại `vn.tripmate.config.CorsConfig`, đọc danh sách domain từ biến môi trường `CORS_ALLOWED_ORIGINS` (mặc định `http://localhost:3000,http://127.0.0.1:3000`), hỗ trợ `credentials: include`.
- **Frontend API Client:** Tập trung duy nhất tại `frontend/src/lib/api-client.js`, quản lý timeout mặc định `15s` bằng `AbortController`, chuẩn hóa ngoại lệ thành `ApiClientError` và có sẵn hook `setAuthTokenProvider` cho Tuần 2+.
