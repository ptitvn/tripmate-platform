# Kịch bản Demo Bảo vệ Đồ án – TripMate AI

> Kịch bản chuẩn bị cho hai thời lượng: **3 phút (nhanh)** và **7 phút (chi tiết)**, lấy chuyến đi mẫu **Huế 2 ngày 1 đêm – ngân sách 4.000.000 VND (2 người)**.

---

## Phần A: Chuẩn bị trước giờ demo
1. Đảm bảo PostgreSQL 17 (`tripmate-postgres-1`), Backend Spring Boot (`:8080`) và Frontend Next.js (`:3000`) đang chạy ổn định.
2. Đăng nhập sẵn hoặc chuẩn bị 2 tài khoản kiểm thử:
   - Tài khoản User thường (đã xác minh email, còn AI Credits).
   - Tài khoản Admin (`admin@tripmate.vn` — đổi mật khẩu mẫu theo môi trường local).
3. Kiểm tra `/api/health/readiness` trả về `200 OK`.

---

## Phần B: Kịch bản 3 phút (Tóm tắt trọng tâm)
1. **0:00 – 0:30 | Trang chủ & Kiến trúc tổng quan:**
   - Mở `http://localhost:3000`, giới thiệu TripMate AI — nền tảng lập kế hoạch du lịch Việt Nam tích hợp Gemini AI (`gemini-3.5-flash-lite`), Modular Monolith (Next.js 16 JSX + Spring Boot 4 / Java 21 + PostgreSQL 17 + Flyway).
2. **0:30 – 1:45 | Khảo sát AI Travel Planner & 3 phương án Huế:**
   - Vào `/app/ai-planner`, nhập nhanh: Điểm đến **Huế**, **2 ngày 1 đêm**, **2 người**, ngân sách **4.000.000 VND**, sở thích *Văn hóa & Ẩm thực*.
   - Nhấn tạo phương án -> Trình bày **3 phương án AI** khác biệt (Tiết kiệm / Cân bằng / Trải nghiệm), bảng so sánh và tính năng **Hỏi AI** tinh chỉnh từng phương án.
   - Chọn phương án phù hợp -> Lưu thành chuyến đi thực tế.
3. **1:45 – 2:30 | Quản lý chuyến đi & Chia tiền nhóm:**
   - Mở không gian chuyến đi Huế: Lịch trình từng ngày, Checklist, Ngân sách & Chia tiền nhóm (thuật toán zero-sum).
4. **2:30 – 3:00 | Bảo mật & Admin Governance:**
   - Mở `/admin`: Tổng quan KPI thực tế, AI Monitoring (rate limit / quota / pause AI), Audit Log và Kiểm duyệt cộng đồng.

---

## Phần C: Kịch bản 7 phút (Chi tiết đầy đủ)
1. **0:00 – 0:50 | Giới thiệu bài toán & Landing Page:**
   - Nêu vấn đề người dùng tự lập lịch trình mất nhiều thời gian, khó cân đối ngân sách nhóm.
   - Trình bày 35+ địa danh Việt Nam với ảnh thực tế lưu trữ an toàn (`/api/media/**`, magic-bytes + EXIF strip).
2. **0:50 – 1:40 | Xác thực & Bảo mật:**
   - Demo `/login` & `/register`: CSRF double-submit/synchronizer token, chính sách mật khẩu 10–72 byte UTF-8, rate limit `429 Retry-After`, khóa tạm khi nhập sai liên tiếp, hỗ trợ Google OAuth2.
3. **1:40 – 3:30 | AI Travel Planner – Chuyến đi Huế 2 ngày 4.000.000 VND:**
   - Điền khảo sát 9 bước -> Trình bày cơ chế AI Cost Guard (giới hạn quota/ngày, prompt injection guard `<user_input>`).
   - Nhận **3 phương án** -> Mở **Bảng so sánh** -> Mở **Hỏi AI** yêu cầu: *"Đổi buổi chiều ngày 2 sang quán cà phê yên tĩnh gần sông Hương"*.
   - Xác nhận áp dụng -> Lưu thành chuyến đi thật trong PostgreSQL.
4. **3:30 – 5:00 | Workspace Chuyến đi, Tài chính & Cộng tác:**
   - Chuyển qua các tab trong Trip Workspace: Lịch trình, Bản đồ, Checklist, Chia tiền nhóm (thêm 1 khoản chi `600.000 VND`, xem số dư công nợ tự động cân bằng `0`).
   - Demo **Global AI Assistant** (hỏi ngữ cảnh chuyến đi đang xem + Action Proposal cần người dùng xác nhận mới ghi DB).
5. **5:00 – 6:15 | Quản trị Admin (`/admin`):**
   - Tách biệt 8 module độc lập (`overview`, `analytics`, `users`, `credits`, `destinations`, `moderation`, `ai`, `system`, `audit`).
   - Demo duyệt/ẩn báo cáo vi phạm, thay ảnh địa điểm, kiểm tra System Health & Audit Log.
6. **6:15 – 7:00 | Quyền riêng tư & Kết luận:**
   - Giới thiệu `/privacy`, `/terms`, xuất dữ liệu cá nhân JSON và xóa tài khoản kiểu ẩn danh hóa (bảo toàn toàn vẹn chuyến đi chung).
