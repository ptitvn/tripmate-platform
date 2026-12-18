# TRIPMATE AI – PREMIUM VISUAL REDESIGN STAGE 03: AI TRAVEL PLANNER

- **Ngày hoàn thành:** 2026-12-15
- **Phạm vi:** AI Planner Entry Page & 9-Step Personalized Travel Questionnaire (`UI-301` → `UI-310`)
- **Trạng thái Git:** Chưa commit / chưa push — đang chờ người dùng kiểm tra trực quan trên `localhost:3000` (cùng Stage 01 & Stage 02).

---

## 1. Các thành phần đã thiết kế lại

### 1.1. AI Planner Entry Page ([AiPlannerApp.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/ai/AiPlannerApp.jsx))
- **Cinematic Hero Banner:** Sử dụng ảnh thật Hồ Tuyền Lâm – Đà Lạt (`/images/destinations/da-lat/ho-tuyen-lam.webp`) với gradient overlay Forest Green `#103D35` → `#087F73`, tiêu đề *"Chuyến đi trong mơ của bạn bắt đầu từ đây."* và mô tả quy trình 3 bước trực quan (Khảo sát miễn phí → Nhận 3 phương án → Chọn & tùy chỉnh lịch trình).
- **Thông tin AI Credits minh bạch:** Hiển thị số Credits còn lại bằng font số thẳng hàng (`.tm-num`, không dùng `font-mono`), không hiển thị thuật ngữ kỹ thuật (API, Token, Model Cost).
- **Quản lý bản nháp & Prefill từ Homepage:**
  - Xóa toàn bộ giá trị mặc định cứng (`Hà Nội`, `Đà Lạt`, danh sách sở thích điền sẵn) trong `createInitialForm()` để người dùng chủ động lựa chọn.
  - Tự động đọc query params (`destination`, `startDate`, `endDate`, `travelers`) và `localStorage` (`tripmate_home_prefill`) khi người dùng chuyển từ thanh tìm kiếm trên Homepage.
  - Giữ đầy đủ chức năng tự lưu bản nháp (`tripmate_ai_draft_v1`), nút tiếp tục bản nháp / làm mới khảo sát và danh sách lịch sử các phiên AI đã tạo.

### 1.2. Kiến trúc 9 bước khảo sát & Live Trip Summary ([AiQuestionnaire.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/ai/AiQuestionnaire.jsx))
- **Bố cục Desktop 2 cột (`lg:col-span-8` + `lg:col-span-4 lg:sticky`):**
  - Cột trái: Thanh tiến độ 9 bước thực tế (`step / 9`), nội dung khảo sát với chuyển bước mượt (`.tm-tab-panel`), và thanh điều hướng `Bước trước` / `Tiếp tục` nhất quán.
  - Cột phải (**Live Trip Summary Panel**): Tự động cập nhật theo thời gian thực điểm đến, khoảng ngày (`DD/MM/YYYY` + số ngày), số thành viên, nhóm đồng hành, tổng ngân sách, bình quân/người, nhịp độ, các sở thích đã chọn và chính sách AI Credits.
  - Mobile: Tự động xếp 1 cột gọn gàng với thanh tiến độ tối ưu.
- **Nâng cấp tương tác từng bước:**
  - **Bước 1 (Chuyến đi & Ngân sách):** Giữ đủ trường điểm xuất phát, điểm đến, tùy chọn *"Chưa xác định điểm đến"*, ngày đi/về, số người; bổ sung các nút chọn nhanh ngân sách (`3 triệu`, `5 triệu`, `10 triệu`, `20 triệu`).
  - **Bước 2 (Đồng hành), Bước 3 (Phong cách), Bước 4 (Sở thích chọn nhiều), Bước 5 (Nhịp độ):** Thiết kế lại dạng Visual Card có icon, trạng thái chọn nổi bật (Forest Green `#103D35` / Soft Mint `#DCEDE5` / dấu tick), hỗ trợ phản hồi mượt mà.
  - **Bước 6–8 (Không khí, Lưu trú & Phương tiện, Ẩm thực & Ràng buộc):** Giữ đầy đủ toàn bộ trường nghiệp vụ, cho phép bỏ qua bước tùy chọn.
  - **Bước 9 (Xác nhận cuối cùng):** 4 thẻ tóm tắt theo nhóm, mỗi nhóm có nút **Chỉnh sửa** (`setStep(1|2|4|8)`) quay lại sửa trực tiếp mà không mất dữ liệu; khung xác nhận Forest Green hiển thị rõ *Khảo sát: Miễn phí • Tạo 3 phương án: 1 AI Credit* và số dư Credits hiện tại trước khi gọi AI.

---

## 2. Kết quả kiểm tra kỹ thuật

| Kiểm tra | Kết quả | Chi tiết |
| :--- | :---: | :--- |
| `npm run check:routes` | **PASS** | 216 màn hình · 314 file JSX · 823 liên kết nội bộ tĩnh · 0 lỗi |
| `npm run lint` | **PASS** | 0 errors (216 warnings `@next/next/no-img-element` / custom font hiện hữu) |
| `npm run build` | **PASS** | Next.js 16.5.1 Turbopack build thành công trong 1.89s, 46/46 static pages |
| Bảo toàn công nghệ | **PASS** | 100% JavaScript / JSX, không đổi AI Engine, không đổi Credit Policy, không gọi Gemini API dư thừa |

---

## 3. Hướng dẫn kiểm tra trực quan

1. Mở trình duyệt tới `http://localhost:3000/app/ai-planner` (đăng nhập bằng tài khoản của bạn hoặc Google OAuth).
2. Kiểm tra Hero trang bắt đầu, bố cục 2 cột Desktop (khảo sát bên trái + bảng *Tóm tắt chuyến đi* sticky bên phải), chọn nhanh ngân sách, các thẻ chọn ở Bước 2–5, và Bước 9 xác nhận với nút **Chỉnh sửa** từng nhóm.
3. Thử điền điểm đến từ thanh tìm kiếm trên Homepage (`http://localhost:3000`) và nhấn **Lên kế hoạch bằng AI** để xác nhận dữ liệu tự động truyền sang khảo sát.
