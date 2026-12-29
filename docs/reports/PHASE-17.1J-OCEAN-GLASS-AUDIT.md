# Phase 17.1J – Ocean Glass Audit (`PHASE-17.1J-OCEAN-GLASS-AUDIT.md`)

**Ngày thực hiện:** 2026-12-24

## 1. Trạng thái trước khi tích hợp
- Repo đã tích hợp sẵn **Sunrise** (`TripMate-Sunrise-JSX`) và **Orange Glassmorphism** (`Dashboard.patch` từ `TripMate-Glass-JSX`).
- Toàn bộ chức năng backend (Spring Boot 4, PostgreSQL 17, Flyway `V24`), Google OAuth, Gemini AI, Notifications (`Phase 17.1H`), và Global AI Assistant (`Phase 17.1I`/`17.1I.1`/`17.1I.2`) đang hoạt động ổn định.

## 2. Lựa chọn bản vá theo README
- Theo hướng dẫn trong `TripMate-Ocean-JSX/README.md`, do máy đã cài Glass màu cam nên **chỉ sử dụng `Ocean.patch`** (không chạy `Dashboard.patch` hoặc `Full.patch`).
- Kiểm tra `git apply --check --directory=frontend Ocean.patch` trả về `EXIT=0` (không có xung đột với các thay đổi local).

## 3. Rà soát thành phần đồng bộ
- `globals.css` vẫn dùng token xanh rừng cũ (`#087F73`, `#103D35`, `#F8F9F7`) -> chuẩn hóa sang Ocean Glass.
- `WorkspaceLayout.jsx` chỉ kích hoạt shell mới trên `/app/dashboard` và `/dashboard` -> bổ sung `.workspaceScene` xanh sương mù dịu mắt cho toàn bộ các trang Workspace còn lại để đồng nhất Sidebar/Header mà vẫn giữ khả năng đọc tốt cho bảng dữ liệu, bản đồ và tài chính.
- `GlobalAiAssistant.module.css` và `AdminSidebar.jsx` được đồng bộ màu nhận diện `#006D69` / `#0B253B` / `#DEF5F1`.
