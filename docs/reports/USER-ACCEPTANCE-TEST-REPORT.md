# TRIPMATE AI – USER ACCEPTANCE TEST REPORT (PHASE 11)

- **Ngày thực hiện:** 2026-12-14
- **Công cụ kiểm thử:** Headless Chrome CDP thực tế (`phase11-uat.mjs`, `workspace-nav-e2e.mjs`, `verify-destination-images.mjs`) + JUnit 5 Spring Boot Test (`50/50 PASS`)

| Mã UAT | Kịch bản kiểm thử thực tế | Kết quả | Bằng chứng |
| --- | --- | --- | --- |
| **UAT-01** | Đăng nhập → `/app/profile` → Kiểm tra không còn mock `"Nguyễn Minh Anh"` → Sửa tên thành `"Lê Đông Phase 11"` & thành phố `"Hà Nội"` → Lưu → Refresh → Kiểm tra Sidebar & dữ liệu | **PASS** | `sidebarHasNewName: true`, `bodyHasNewName: true`, `bodyHasCity: true`, `hasMockName: false` (`screenshots/uat-profile-saved.png`) |
| **UAT-02** | Mở `/app/notifications` → Reload nhiều lần → Kiểm tra không còn lỗi ràng buộc `uk_notif_pref_user`, kiểm tra chống trùng `dedupeKey` & `unreadCount` | **PASS** | `hasConstraintErr: false`, `hasTitle: true`, `hasSidebar: true`, `HTTP_ERRORS: 0` (`screenshots/uat-notifications-clean.png`) + `Phase11ProfileSettingsAndNotificationTest` |
| **UAT-03** | Tạo chuyến đi → Chỉnh sửa → Thêm hoạt động → Thành viên & Phân quyền Owner/Editor/Viewer | **PASS** | `Phase04AiToTripIntegrationTest` + `browser-e2e-audit.mjs` (10/10 PASS) |
| **UAT-04** | Tạo khoản chi → Chia tiền (Equal/Exact/Percent/Shares) → Công nợ & Settlement Confirmation → Net Balance = 0 | **PASS** | `ExpenseSplitEngineTest` (5/5), `Phase06bFinanceIntegrationTest` (2/2), `SettlementCalculatorTest` (2/2) |
| **UAT-05** | Mở `/settings` → Xác nhận đúng tên/email thật → Đổi mật khẩu (`Password123!` → `NewPass456!`) → Đăng xuất → Đăng nhập lại bằng mật khẩu mới | **PASS** | `hasRealName: true`, `hasRealEmail: true`, `hasMockName: false`, `reloginWithNewPassword: true` (`screenshots/uat-settings-real.png`) |
| **UAT-06** | AI Travel Planner: Khảo sát 9 bước → Lưu bản nháp theo tài khoản → 3 phương án → Lịch trình chi tiết → Tùy chỉnh → Lưu Trip → Credit Ledger | **PASS** | `AI_DRAFT_PERSISTENCE: pass=true`, Phase 08.1 Live Gemini (`gemini-3.5-flash-lite`) + AI JUnit suite PASS |
| **UAT-07** | Điều hướng 17 bước liên hoàn trong Sidebar (`Dashboard → ... → Settings → Dashboard`) + Responsive (`360px` → `1920px`) | **PASS** | `WORKSPACE_NAV_STEPS: 17/17`, `RESPONSIVE_CHECKS: 12/12`, `JS_ERRORS: 0`, `HTTP_5XX: 0` |
| **UAT-IMG** | Kiểm tra ảnh địa điểm Wikimedia Commons trên `/`, `/explore`, 3 địa danh Huế | **PASS** | `broken=0` trên tất cả route, `HUE_UNIQUE_DETAIL_IMAGES: 3/3` (`screenshots/img-home-verified.png`, `img-hue-thien-mu.png`) |
