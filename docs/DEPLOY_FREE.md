# Hướng dẫn chạy Docker & Deploy Miễn phí 0đ (24/7 khi tắt máy)

## Phần A: Chạy toàn bộ dự án ngầm trên máy bằng Docker Compose
Nếu máy bạn bật Docker Desktop và muốn đóng hết cửa sổ Terminal / IDE mà web vẫn chạy ngầm:

```powershell
cd D:\Pictures\Downloads\TripMate-source\TripMate
docker compose up -d --build
```
- Mở **http://localhost:3000** (hoặc IP Wi-Fi `http://192.168.x.x:3000`).
- Xem trạng thái: `docker compose ps`
- Dừng khi không dùng: `docker compose down`

---

## Phần B: Đưa lên Internet 24/7 Miễn phí 0đ (Tắt máy tính web vẫn chạy)

Trước tiên, đẩy thư mục `TripMate` lên một repository trên **GitHub** (file `.env` và `.env.local` chứa key đã được `.gitignore` chặn tự động nên rất an toàn).

### Bước 1: Tạo Database PostgreSQL miễn phí trên Neon.tech (2 phút)
1. Vào **https://neon.tech** → Đăng nhập bằng GitHub → Bấm **New Project** (đặt tên `tripmate`).
2. Ở màn hình Connection Details, chọn định dạng **Java / JDBC** (hoặc xem thông số `Host`, `Database`, `Role`, `Password`), bạn sẽ có:
   - `DB_URL`: `jdbc:postgresql://ep-xxxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require`
   - `DB_USERNAME`: tên user Neon cấp (ví dụ `neondb_owner`)
   - `DB_PASSWORD`: mật khẩu Neon cấp

### Bước 2: Deploy Backend Spring Boot bằng Docker lên Render.com (0đ)
1. Vào **https://render.com** → Đăng nhập bằng GitHub → Bấm **New + → Web Service** và chọn repo `TripMate`.
2. Điền cấu hình:
   - **Root Directory:** `backend`
   - **Language / Runtime:** `Docker`
   - **Instance Type:** `Free` (`$0 / month`)
3. Xuống mục **Environment Variables**, bấm **Add Environment Variable** và điền:
   - `SPRING_PROFILES_ACTIVE` = `postgres`
   - `SESSION_COOKIE_SECURE` = `true`
   - `DB_URL` = *(chuỗi `jdbc:postgresql://...` lấy ở Bước 1)*
   - `DB_USERNAME` = *(username lấy ở Bước 1)*
   - `DB_PASSWORD` = *(password lấy ở Bước 1)*
   - `TRIPMATE_AI_KEY` = *(khóa Gemini hoặc Groq của bạn, tùy chọn)*
   - `TRIPMATE_AI_MODEL` = `gemini-2.5-flash`
4. Bấm **Deploy Web Service**. Khi build xong, Render sẽ cấp link Backend dạng: `https://tripmate-api-xxxx.onrender.com` (mở `/api/health` thấy `{"status":"UP"}` là thành công).

### Bước 3: Deploy Frontend Next.js lên Vercel.com (0đ)
1. Vào **https://vercel.com** → Đăng nhập bằng GitHub → Bấm **Add New... → Project** và chọn repo `TripMate`.
2. Ở mục **Root Directory**, bấm **Edit** và chọn thư mục **`frontend`**.
3. Mở mục **Environment Variables**, thêm biến:
   - `BACKEND_URL` = `https://tripmate-api-xxxx.onrender.com` *(link Render ở Bước 2, không có dấu `/` ở cuối)*
   - *(Tùy chọn)* `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY` = *(nếu không điền, web tự động dùng chế độ bản đồ Google Maps miễn phí không cần key)*
4. Bấm **Deploy**. Sau ~1 phút, Vercel cấp cho bạn link chính thức **`https://tripmate-....vercel.app`**!

Từ lúc này bạn **tắt máy tính đi ngủ**, gửi link `vercel.app` cho bất kỳ ai trên điện thoại/máy tính ở mọi mạng 4G/Wi-Fi đều đăng ký, tạo chuyến đi, chia tiền và lưu dữ liệu bền vững 24/7!
