# Screens & Route Structure Audit (`SCREENS-AUDIT.md`)

Ngày kiểm toán: 2026-12-21 · Nhánh: `hardening/production-readiness`

> Nguyên tắc: Không xóa bất kỳ tệp nào trong `frontend/src/screens/` trong đợt hardening này.

## 1. Thống kê tổng quan
- Tổng số tệp màn hình thiết kế trong `frontend/src/screens/`: **216 tệp JSX** (phục vụ route động `[[...slug]]` và trang `not-found.jsx`).
- Tổng số thẻ `<img` nằm ngoài `frontend/src/screens/` (`components/` + `app/`): **26 thẻ**.
- Kết quả kiểm tra liên kết (`npm run check:routes`): **216 màn hình · 323 file JSX · 830 liên kết · 0 lỗi**.

## 2. Phân loại route chính & trùng lặp
- Các route người dùng đã được chuẩn hóa dưới `/app/*` để giữ nguyên `WorkspaceLayout` (Persistent Sidebar + Topbar):
  - `/app/dashboard`, `/app/trips`, `/app/ai-planner`, `/app/explore`, `/app/map`, `/app/stays`, `/app/favorites`, `/app/budget`, `/app/split`, `/app/checklist`, `/app/settings`, `/app/profile`, `/app/notifications`.
- Các route tương đương cấp gốc (`/dashboard`, `/trips`, `/ai-planner`, `/explore`, `/map`, `/stays`, `/settings`, `/profile`, `/notifications`, `/budget`, `/split`, `/checklist`) vẫn được giữ để đảm bảo tương thích ngược với bookmark và liên kết cũ.
- Các route pháp lý & xác minh mới thêm trong đợt hardening:
  - `/privacy` (Chính sách bảo mật — bản nháp kỹ thuật)
  - `/terms` (Điều khoản sử dụng — bản nháp kỹ thuật)
  - `/verify-email` (Xác minh & gửi lại email xác minh)

## 3. Khuyến nghị sau phát hành
- Khi thu gọn bộ màn hình thiết kế sau kỳ thi/demo, chuyển hướng `308 Permanent Redirect` cho các alias cũ không cần thiết trước khi gỡ bỏ file màn hình trùng lặp.
- Cân nhắc thay dần 26 thẻ `<img` còn lại ngoài `src/screens/` bằng `TravelImage` hoặc `next/image` nếu nguồn ảnh nằm trong `images.remotePatterns`.
