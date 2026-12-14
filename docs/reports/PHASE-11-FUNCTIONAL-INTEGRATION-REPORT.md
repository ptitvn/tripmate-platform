# TRIPMATE AI – PHASE 11: FULL FUNCTIONAL INTEGRATION & BUG FIXING REPORT

- **Ngày hoàn tất:** 2026-12-14
- **Nhánh Git:** `main` (`https://github.com/ptitvn/tripmate-platform.git`)
- **Trạng thái tổng thể:** **PASS (Backend 50/50 PASS · Flyway V1–V13 · Frontend Build PASS · Real Chrome UAT 100% PASS · 0 HTTP Errors)**

---

## 1. Tóm tắt các lỗi thực tế đã tìm ra và sửa triệt để

1. **Lỗi trang `/notifications` báo `"Dữ liệu đã tồn tại hoặc vi phạm ràng buộc toàn vẹn"` (`T140`):**
   - **Nguyên nhân gốc:** `NotificationService.getPreferences(userId)` tự ý thực hiện `INSERT INTO notification_preferences` bên trong một `GET` request. Trong React Strict Mode (`npm run dev`), 2 `GET` đồng thời cho user mới gây tranh chấp `CONSTRAINT uk_notif_pref_user UNIQUE (user_id)`.
   - **Khắc phục:** Đổi `getPreferences` thành `@Transactional(readOnly = true)` trả về DTO mặc định không ghi DB; chỉ `PUT /api/users/me/notification-preferences` mới ghi DB; bổ sung bắt `DataIntegrityViolationException` idempotent cho `createIfNotDuplicate`; tách biệt Error State và Empty State trên `/notifications` kèm nút **Thử lại**; đồng bộ **Badge số thông báo chưa đọc** trên `WorkspaceTopbar`.

2. **Lỗi `/settings` & `/profile` hiển thị tên mock `"Nguyễn Minh Anh"` và không lưu được hồ sơ (`T138`–`T139`):**
   - **Nguyên nhân gốc:** Route `/profile` và `/settings` trước đó rơi vào catch-all `[[...slug]]/page.jsx` hiển thị màn hình Stitch tĩnh (`user-07.jsx`, `user-08.jsx`) hardcode `"Nguyễn Minh Anh"` và chưa có API `PATCH /api/users/me` hay `POST /api/users/me/password`.
   - **Khắc phục:**
     - Tạo Flyway `V13__user_profile_and_settings.sql` mở rộng `app_users` (`city`, `bio`, `language`, `currency`, `profile_public`).
     - Bổ sung `UserProfileController.java` (`GET /api/users/me`, `PATCH /api/users/me`, `POST /api/users/me/password`) và `AccountService.updateProfile` / `changePassword` (chặn tuyệt đối client sửa `email`, `role`, `status`, `credits`).
     - Tạo `ProfileContent.jsx` & `SettingsContent.jsx` đồng bộ tức thì với `AuthContext`, `UserSidebar`, `WorkspaceTopbar`, `PublicHeader`, và thay thế hoàn toàn 4 route `/profile`, `/settings`, `/app/profile`, `/app/settings`.

3. **PostgreSQL 17 mặc định cho Local Full-Stack (`T137`):**
   - `start-backend.bat` mặc định kích hoạt `SPRING_PROFILES_ACTIVE=postgres` (PostgreSQL 17 Docker), không tự động fallback sang H2; H2 chỉ dùng cho `SPRING_PROFILES_ACTIVE=test`.

## 2. Kết quả Build, Kiểm thử & Hồi quy (`T142`–`T150`)

| Hạng mục | Kết quả |
| --- | --- |
| Backend Maven (`mvn clean test package`) | **50/50 tests PASS** (`0 failures`, `0 errors`, gồm `Phase11ProfileSettingsAndNotificationTest`) |
| Flyway Migrations | **V1–V13 PASS** (non-destructive, không sửa migration cũ) |
| Frontend Routes (`npm run check:routes`) | **216 màn hình · 305 file JSX · 810 liên kết · 0 lỗi** |
| Frontend ESLint (`npm run lint`) | **0 errors** |
| Frontend Production Build (`npm run build`) | **PASS** (41 static pages + 5 dynamic routes) |
| Real Chrome UAT (`scripts/phase11-uat.mjs`) | **PASS** (`UAT-01`, `UAT-02`, `UAT-05`, `HTTP_ERRORS: 0`) |
| Real Chrome Workspace Navigation (`scripts/workspace-nav-e2e.mjs`) | **17/17 PASS**, AI Draft Persistence **PASS**, Responsive **12/12 PASS** |
| Real Chrome Image Verification (`scripts/verify-destination-images.mjs`) | **35/35 ảnh Wikimedia WebP**, **0 ảnh vỡ**, **3/3 ảnh Huế riêng biệt** |

## 3. Tài liệu liên quan

- [FEATURE-COMPLETION-MATRIX.md](FEATURE-COMPLETION-MATRIX.md)
- [USER-ACCEPTANCE-TEST-REPORT.md](USER-ACCEPTANCE-TEST-REPORT.md)
- [REMAINING-BUGS-REPORT.md](REMAINING-BUGS-REPORT.md)
