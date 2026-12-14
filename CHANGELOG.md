# CHANGELOG — TripMate AI

## [1.0.0-mvp] — 2026-12-14

### Added
- **Phase 00 (UI/UX & Layout):** Chuẩn hóa 216 màn hình JSX, `PublicLayout`, `AuthLayout`, `WorkspaceLayout`, `TripLayout`, `AdminLayout` và Design System TripMate AI.
- **Phase 01 (Auth & AI Core, `V2`):** Đăng ký/đăng nhập Session Cookie + BCrypt + CSRF; AI Travel Planner tạo 3 phương án du lịch cá nhân hóa & so sánh.
- **Phase 02 (Detailed Itinerary, `V3`):** AI tạo lịch trình chi tiết theo ngày/khung giờ kèm Java VND Budget Engine 9 nhóm chi phí.
- **Phase 03 (Smart Customization, `V4`):** Chỉnh sửa thủ công (0 Credit), kéo thả & khóa hoạt động, AI thay thế hoạt động / tạo lại ngày / điều chỉnh ngôn ngữ tự nhiên (1 Credit), Versioning & Undo/Redo.
- **Phase 04 (Trip Management & Collaboration, `V5`):** Chuyển lịch trình AI thành Trip thực tế (0 Credit, idempotent), Dashboard thật, RBAC (`OWNER`/`EDITOR`/`VIEWER`), lời mời SHA-256, chia sẻ read-only `/share/[token]`.
- **Phase 05 (Preferences, History & Credits, `V6`):** Hồ sơ sở thích `/preferences`, lịch sử AI `/ai-history`, ví & sổ cái Credit bất biến `/ai-credits`, phản hồi AI và Admin AI Monitoring.
- **Phase 06A (Explore, Maps & Stays, `V7`):** 35 địa điểm du lịch chọn lọc thuộc 10 tỉnh/thành Việt Nam, tìm kiếm không dấu `/explore`, `/explore/[slug]`, `/map` (Google Maps Embed API + External Links), `/favorites`, `/stays` (Booking/Agoda/Traveloka links + lưu chỗ ở vào chuyến đi), và AI Destination Grounding (0 Credit).
- **Phase 06B (Finance & Debt Settlement, `V8`):** Quản lý ngân sách & phân bổ danh mục `/budget`, Java Expense Splitting Engine 4 chế độ (`EQUAL`, `EXACT_AMOUNT`, `PERCENTAGE`, `SHARES`), làm tròn xác định đến 1 VND, Net Balance & Greedy Debt Simplification, Settlement Workflow với atomic concurrency guard `/split`, xuất CSV chống CSV Injection, và AI Financial Context.
- **Phase 06C (Utilities, Notifications & Community, `V9`):** Checklist 12 danh mục + AI Smart Checklist, công việc nhóm, ghi chú `PERSONAL`/`SHARED`, Notification Center + `@Scheduled` reminder chống trùng, Export Preview in/PDF, và Cộng đồng chia sẻ lịch trình snapshot `/community`.
- **Phase 07A (Admin & Governance, `V10`):** `/admin` console bảo vệ bằng `hasRole("ADMIN")`, Admin Bootstrap an toàn qua env var, quản lý user (bảo vệ Admin cuối cùng), quản lý địa điểm & 14 danh mục, kiểm duyệt cộng đồng, AI Emergency Disable, điều chỉnh Credit idempotent, System Health và Immutable Audit Log.
- **Phase 07B (Production Readiness):** `ActiveAccountStatusFilter` thu hồi phiên tức thì khi tài khoản bị khóa, HTTP Security Headers (Spring Security + Next.js), `compose.prod.yml`, Nginx Reverse Proxy + HTTPS template, script Backup/Restore PostgreSQL, GitHub Actions CI/CD, và bộ báo cáo nghiệm thu MVP.
