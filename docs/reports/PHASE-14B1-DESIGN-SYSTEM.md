# TripMate AI — Báo cáo Phase 14B.1: Premium Design System & Unified Navigation

**Ngày:** 20/12/2026  
**Phạm vi:** Design System Tokens, Typography, Unified User Workspace Navigation (Sidebar / Topbar / Mobile Bottom Nav), Shared UI Primitives và dọn thuật ngữ kỹ thuật người dùng.  
**Giữ nguyên:** React JSX, Next.js App Router, Spring Boot, PostgreSQL, Admin UI, luồng AI & Credit, file `.env`. Không push Git, không deploy.

---

## 1. Các vấn đề phát hiện khi Audit
1. **Thiếu bộ biến CSS gốc (`:root`):** Nhiều component dùng màu hardcode rời rạc (`#F7F9F8` vs `#F8F7F3`), chưa gom về một nguồn token thống nhất.
2. **Nhãn Sidebar chưa nhất quán:** Dùng lẫn tiếng Anh (`AI Travel Planner`, `KHÔNG GIAN LÀM VIỆC`, `Checklist`, `Quản lý AI Credits`) thay vì tiếng Việt tự nhiên và gọn gàng.
3. **Mobile Bottom Navigation:** Chưa hỗ trợ `env(safe-area-inset-bottom)`, vùng chạm hơi sát (`h-16` chia padding thấp), chưa nhóm `/app/notifications` vào mục `Tài khoản`.
4. **Topbar trên mobile:** Breadcrumb dài dễ chật chỗ trên màn hình `360px–430px`.
5. **Thuật ngữ kỹ thuật lộ ra UI người dùng:**
   - `ProfileContent.jsx`: hiển thị `Sidebar`, `Topbar`, `PublicHeader`, `PostgreSQL`.
   - `TripMateChat.jsx`: hiển thị `(MVP)`.

---

## 2. Design System & Chuẩn hóa đã triển khai

### Token màu sắc, bán kính & đổ bóng (`frontend/src/app/globals.css`)
- `--tm-primary`: `#087F73` · `--tm-primary-dark`: `#103D35` · `--tm-primary-hover`: `#06695F`
- `--tm-accent`: `#D6A85F`
- `--tm-bg`: `#F8F9F7` · `--tm-surface`: `#FFFFFF`
- `--tm-text`: `#142D29` · `--tm-text-secondary`: `#64748B` · `--tm-border`: `#E2E8F0`
- `--tm-success`: `#16A34A` · `--tm-warning`: `#D97706` · `--tm-danger`: `#DC2626`
- Tiện ích safe-area: `.tm-safe-bottom` (`padding-bottom: env(safe-area-inset-bottom, 0px)`).
- Typography gốc: `Plus Jakarta Sans`, `font-size: 15px`, `line-height: 1.55`, `-webkit-text-size-adjust: 100%`.

### Kiến trúc Sidebar & Mobile Bottom Navigation
- **`navigation.js`:** Chuẩn hóa nhãn tiếng Việt đồng nhất (`KHÔNG GIAN CỦA TÔI`, `Lên kế hoạch AI`, `Ngân sách & Chi tiêu`, `Checklist & Công việc`, `AI Credits` xếp trước `Gói dịch vụ`).
- **`WorkspaceLayout.jsx`:**
  - Dùng `bg-[var(--tm-bg)] text-[var(--tm-text)]`.
  - Tăng khoảng cách đáy nội dung `pb-20 lg:pb-0` để Bottom Nav không che nút lưu.
  - Bottom Nav 5 mục (`Tổng quan`, `Chuyến đi`, `Lập lịch AI`, `Khám phá`, `Tài khoản`) hỗ trợ `safe-area`, vùng chạm tối thiểu `48×48px`, nổi bật mục đang hoạt động.
- **`WorkspaceTopbar.jsx`:** Ẩn breadcrumb dài trên mobile `< 640px`, thay bằng tên trang hiện tại gọn gàng; giữ nguyên nút **Hỏi AI** trên Topbar mobile đã sửa ở Phase 13.

### Shared UI & Dọn nội dung kỹ thuật
- **`frontend/src/components/ui/index.jsx`:** Chuẩn hóa `Button` với token CSS, phản hồi nhấn `active:scale-[0.98]`, `focus-visible:ring-2` rõ ràng và đầy đủ trạng thái `default / hover / active / focus / disabled / loading`.
- **`ProfileContent.jsx`:** Thay câu kỹ thuật bằng *"Tên và ảnh đại diện sẽ được cập nhật trên toàn bộ TripMate và không bị ghi đè khi bạn đăng nhập lại bằng Google."*
- **`TripMateChat.jsx`:** Bỏ chữ `(MVP)` khỏi dòng trạng thái chi phí.

---

## 3. Danh sách file đã thay đổi
- `frontend/src/app/globals.css`
- `frontend/src/config/navigation.js`
- `frontend/src/components/layouts/WorkspaceLayout.jsx`
- `frontend/src/components/navigation/WorkspaceTopbar.jsx`
- `frontend/src/components/ui/index.jsx`
- `frontend/src/components/features/ProfileContent.jsx`
- `frontend/src/components/ai/TripMateChat.jsx`

---

## 4. Kết quả kiểm thử thực tế
- **`npm run lint`:** **0 errors** (218 warnings `<img>`/font cũ giữ nguyên).
- **`npm run check:routes`:** **216 màn hình · 320 file JSX · 833 liên kết nội bộ tĩnh · 0 lỗi**.
- **`npm run build`:** **46/46 trang tĩnh build thành công** (Next.js 16.5.1 Turbopack).
- **Visual Responsive Sweep (Google Chrome thật):** **48/48 lượt PASS (`0` tràn ngang)** ở đầy đủ 8 độ rộng: `360px`, `390px`, `430px`, `768px`, `1024px`, `1280px`, `1440px`, `1920px` trên `/`, `/explore`, `/map`, `/stays`, `/pricing`, `/login`.
  - *Ghi chú:* Trong lượt quét Frontend độc lập không bật Backend `:8080`, console ghi nhận `500` proxy do API Backend chưa chạy — không có lỗi JavaScript hay hydration error.
- **Ảnh chụp kiểm chứng (thư mục artifacts):**
  - `phase14b1-home-1440.png` (`1440×900`)
  - `phase14b1-explore-390.png` (`390×844`)

---

## 5. Đề xuất cho Phase 14B.2
1. Rà soát thay thế các màu hex còn hardcode lẻ tẻ trong từng trang con sang biến `--tm-*`.
2. Tối ưu chuyển dần các thẻ `<img>` trong các trang chính (không đụng `screens/`) sang `next/image` để giảm cảnh báo ESLint và cải thiện LCP.
3. Chạy lượt kiểm thử visual full-stack (kèm Backend + PostgreSQL 17 đang bật) cho các trang cần đăng nhập (`/app/dashboard`, `/app/trips`, `/app/budget`, `/app/checklist`, `/app/profile`) để lưu thêm ảnh chụp đối chiếu.
