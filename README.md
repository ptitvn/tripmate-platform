# TripMate — React (Next.js) + Spring Boot

Website hỗ trợ du lịch tự túc, lập lịch trình và chia chi phí nhóm. Đã tích hợp đầy đủ toàn bộ tính năng nghiệp vụ từ **TripMate v2** lên kiến trúc **Next.js App Router (React 19 + TypeScript + Tailwind CSS 4)** và **Java Spring Boot REST API (JPA + H2 / PostgreSQL + Spring Security)**.

## 1. Yêu cầu môi trường

- **Java JDK 21+** (`java -version`)
- **Node.js 20.9+** (khuyến nghị Node.js 22 LTS) & `npm`
- **Maven 3.9+** (hoặc mở `backend/pom.xml` trong IntelliJ IDEA; `start-backend.bat` tự động dò cả Maven trong `PATH` và Maven Wrapper cache trong `%USERPROFILE%\.m2\wrapper`)
- **Docker** (chỉ cần nếu muốn chạy PostgreSQL thay cho H2 file mặc định)

## 2. Chạy dự án trên Windows (2 Terminal)

### Cách nhanh (nhấp đúp hoặc chạy script)
- Chạy `start-backend.bat` (khởi động Spring Boot API tại http://localhost:8080)
- Chạy `start-frontend.bat` (tự cài `npm install` lần đầu và mở Next.js tại http://localhost:3000)

### Hoặc chạy thủ công từng terminal
**Terminal 1 – Backend:**
```powershell
cd backend
mvn spring-boot:run
```

**Terminal 2 – Frontend:**
```powershell
cd frontend
npm install
npm run dev
```

Mở trình duyệt tại **http://localhost:3000** (API health check: http://localhost:8080/api/health).

## 3. Các tính năng đã tích hợp hoàn chỉnh

- **Landing Page & Khám phá địa điểm (`/`, `/explore`, `/explore/[slug]`):** Tìm kiếm không dấu, lọc theo thành phố/danh mục, xem chi tiết địa điểm, lưu địa điểm yêu thích (`/favorites`) và mở Google Maps.
- **Xác thực & Bảo mật (`/login`, `/register`):** Spring Security với mật khẩu băm `BCrypt`, phiên `HttpOnly` cookie, bảo vệ `CSRF` tự động qua `/api/auth/csrf`, phân tách hoàn toàn dữ liệu theo từng tài khoản.
- **Quản lý chuyến đi (`/dashboard`, `/trips`, `/trips/new`, `/trips/[id]`):**
  - Tạo, sửa, xóa chuyến đi (tối đa 31 ngày), tạo nhanh **Chuyến mẫu** (Đà Nẵng 3 ngày, 3 thành viên, khoản chi mẫu 900.000 đ).
  - **Nhập / Xuất file JSON:** Tương thích ngược với cả file JSON xuất từ bản TripMate v1/v2 thuần Java trước đây.
  - **In lịch trình / Lưu PDF** trực tiếp từ trình duyệt với bố cục `@media print`.
- **Lịch trình theo ngày (Tab Lịch trình):** Thêm, sửa, xóa hoạt động theo ngày và khung giờ `HH:mm`, liên kết tìm kiếm địa điểm Google Maps, ghi chú chi tiết.
- **Thành viên chuyến đi (Tab Thành viên):** Thêm, đổi tên, xóa thành viên (tối đa 50 người/chuyến; tự động chặn xóa khi thành viên đang gắn với khoản chi).
- **Ngân sách, Chi phí & Chia tiền nhóm (Tab Chi phí & chia tiền, `/budget`, `/split`):**
  - Ghi nhận/sửa/xóa khoản chi, chọn người trả và danh sách người chia đều.
  - Tính toán bằng **số nguyên VND** (`q = floor(amount / n)`, `r = amount % n`, tổng số dư luôn bằng `0`), hiển thị số dư từng người và gợi ý các giao dịch thanh toán tối ưu.
- **Checklist hành lý (Tab Checklist):** Thêm mục chuẩn bị, đánh dấu hoàn thành, theo dõi tiến độ `hoàn tất / tổng`.
- **AI Travel Planner (Tab AI gợi ý & `/ai-planner`):**
  - **Tạo mẫu không cần AI:** Hoạt động 100% offline không cần khóa API.
  - **Tạo gợi ý AI:** Gọi qua proxy backend bảo mật khi cấu hình biến môi trường, cho phép xem lại/chỉnh sửa bản nháp trước khi thêm hàng loạt vào lịch trình.

## 4. Cấu hình AI tùy chọn (không bắt buộc)

Trước khi chạy backend, có thể thiết lập 3 biến môi trường tương thích chuẩn OpenAI Chat Completions (HTTPS):

```powershell
$env:TRIPMATE_AI_KEY="YOUR_API_KEY"
$env:TRIPMATE_AI_MODEL="YOUR_MODEL_ID"
$env:TRIPMATE_AI_URL="https://YOUR_PROVIDER/v1/chat/completions"
```

Giới hạn mặc định 10 lượt gọi AI cho mỗi phiên chạy server local. Nếu chưa cấu hình, nút **Tạo mẫu không cần AI** và mọi tính năng khác vẫn hoạt động bình thường.

## 5. Chạy với PostgreSQL local (tùy chọn)

Mặc định backend lưu dữ liệu bền vững vào file H2 (`backend/data/tripmate`). Nếu muốn chạy với PostgreSQL:

```powershell
Copy-Item .env.example .env
docker compose up -d postgres
cd backend
$env:DB_PASSWORD="change_this_local_password"
$env:SPRING_PROFILES_ACTIVE="postgres"
mvn spring-boot:run
```

## 6. Lệnh kiểm thử & Build

```powershell
# Backend
cd backend
mvn test
mvn clean package

# Frontend
cd frontend
npm run typecheck
npm run lint
npm run build
```

## 7. Google Maps nhúng (Maps Embed API – tùy chọn)

Bản tích hợp hỗ trợ nhúng bản đồ địa điểm và xem tuyến đường trực tiếp tại `/map`, trang chi tiết địa điểm `/explore/[slug]`, form tạo/sửa chuyến đi và trang chi tiết chuyến đi `/trips/[id]`:

1. Copy `frontend/.env.example` thành `frontend/.env.local`.
2. Tạo API key trên Google Cloud đã bật **Maps Embed API** (giới hạn HTTP referrer `http://localhost:3000/*`) và điền vào `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY`.
3. Khởi động lại Next.js (`npm run dev`). Khi chưa cấu hình key, mọi form tạo chuyến và tìm chỗ ở vẫn hoạt động bình thường.

## 8. Tìm chỗ ở & Ghi chú lưu trú (Stay Finder / Booking Redirect)

- **Trang công khai `/stays`:** Tìm kiếm chỗ ở theo điểm đến, ngày nhận/trả phòng, số người lớn và số phòng → chuyển thẳng tiêu chí sang **Booking.com** hoặc mở nhanh **Agoda / Traveloka** kèm nút sao chép thông tin.
- **Tab `Chỗ ở` trong chi tiết chuyến đi (`/trips/[id]`):** Lưu, sửa, xóa các chỗ ở dự kiến hoặc tự ghi nhận đã đặt (`/api/trips/{tripId}/stays`), thống kê tổng chi phí lưu trú và xem bản đồ từng nơi ở. Xóa chuyến đi tự động dọn sạch các bản ghi lưu trú liên quan.
