# TRIPMATE AI – FINAL FEATURE COMPLETION MATRIX

- **Ngày cập nhật:** 2026-12-18

| Module | Chức năng | Trạng thái | Bằng chứng kiểm thử |
| :--- | :--- | :---: | :--- |
| **Authentication** | Đăng ký / Đăng nhập Email + Mật khẩu + CSRF + Session | `FULLY_FUNCTIONAL` | `AuthOAuthAndResetIntegrationTest` (6/6 PASS) |
| **Authentication** | Đăng nhập / Liên kết Google OAuth2 (Localhost + IntelliJ + Docker) | `FULLY_FUNCTIONAL` | `GoogleOAuthEnabledRegressionTest` (2/2 PASS) + live HTTP 302 verified |
| **Authentication** | Quên mật khẩu & Đặt lại mật khẩu | `FULLY_FUNCTIONAL` | `AuthOAuthAndResetIntegrationTest` PASS (chế độ không có SMTP báo rõ chưa khả dụng) |
| **Account** | Hồ sơ cá nhân, Chỉnh sửa, Đồng bộ Avatar & Dirty-State Guard | `FULLY_FUNCTIONAL` | `Phase11ProfileSettingsAndNotificationsTest` PASS + `ProfileContent.jsx` |
| **Account** | Cài đặt tài khoản, Đổi mật khẩu, Danger Zone | `FULLY_FUNCTIONAL` | `SettingsContent.jsx` + Backend API (Tự xóa tài khoản: `DEFERRED` có lý do rõ ràng) |
| **AI Planner** | Khảo sát 9 bước, Prefill từ Homepage, Lưu bản nháp theo tài khoản | `FULLY_FUNCTIONAL` | `AiQuestionnaire.jsx` + `AiPlannerApp.jsx` |
| **AI Planner** | Tạo 3 phương án + So sánh chi tiết + Ảnh địa danh riêng biệt | `FULLY_FUNCTIONAL` | `AiOptionPlannerTest` (6/6 PASS) + Live Gemini verified |
| **AI Planner** | Lịch trình chi tiết theo ngày + Tùy chỉnh thủ công (0 Cr) & AI + SVG Budget Donut | `FULLY_FUNCTIONAL` | `AiDetailedItineraryTest` + `AiItineraryCustomizationTest` PASS |
| **AI Planner** | Lưu lịch trình AI thành Chuyến đi + Lịch sử AI (mở lại 0 Cr) | `FULLY_FUNCTIONAL` | `Phase04AiToTripIntegrationTest` + `Phase05PersonalizationAndCreditsTest` PASS |
| **Discovery** | Khám phá địa điểm (35 địa danh ảnh Wikimedia thật), Lọc chi phí, Chi tiết & Thêm vào chuyến đi | `FULLY_FUNCTIONAL` | `Phase06aExploreAndGroundingTest` (3/3 PASS) + Before/After screenshots |
| **Discovery** | Bản đồ 2 vùng + Tìm kiếm ngoài DB (`Đài tưởng niệm Tuyên Quang` fallback Google Maps) | `FULLY_FUNCTIONAL` | `Phase10PaymentAndPlaceSearchTest` PASS + Live `/api/places/search` verified |
| **Discovery** | Yêu thích (lọc tỉnh, tìm kiếm, thêm vào chuyến đi) | `FULLY_FUNCTIONAL` | `favorites/page.jsx` + `Phase06aExploreAndGroundingTest` PASS |
| **Discovery** | Tìm chỗ ở (Booking/Agoda/Traveloka links) + CRUD Chỗ ở đã lưu | `FULLY_FUNCTIONAL` | `AccommodationContent.jsx` + `StayValidationTest` (2/2 PASS) |
| **Trip Workspace** | My Trips, Tạo chuyến đi (Thủ công / AI), Overview, Timeline & Map, Notes & Tasks, Members RBAC, Share & Export | `FULLY_FUNCTIONAL` | `Phase04AiToTripIntegrationTest` + `Phase06cUtilitiesAndCommunityTest` + `TripServiceTest` PASS |
| **Finance** | Ngân sách, SVG Donut Chart, Quản lý khoản chi, Xuất CSV | `FULLY_FUNCTIONAL` | `Phase06bFinanceIntegrationTest` (2/2 PASS) |
| **Finance** | Chia tiền 4 phương thức, Net Balance = 0, Settlement xác nhận 2 chiều | `FULLY_FUNCTIONAL` | `ExpenseSplitEngineTest` (5/5 PASS) + `SettlementCalculatorTest` (2/2 PASS) |
| **Utilities** | Smart Checklist + AI Smart Checklist + Lọc trạng thái | `FULLY_FUNCTIONAL` | `Phase06cUtilitiesAndCommunityTest` PASS |
| **Utilities** | Trung tâm thông báo (7 bộ lọc) + Topbar Notification Dropdown | `FULLY_FUNCTIONAL` | `Phase11ProfileSettingsAndNotificationsTest` PASS + event sync |
| **Community** | Chia sẻ Snapshot lịch trình, Lưu bài, Sao chép lịch trình (0 Cr), Báo cáo | `FULLY_FUNCTIONAL` | `Phase06cUtilitiesAndCommunityTest` PASS + `CommunityContent.jsx` |
| **Admin** | Dashboard, Users, Destinations, Image Importer/Approval, Moderation, AI Monitoring, Credit Ledger, Audit Log | `FULLY_FUNCTIONAL` | `Phase07aAdminSecurityAndIntegrationTest` (2/2 PASS — chặn USER 403) |
| **Admin Analytics** | DAU/WAU/MAU, Online 5m, Conversion Funnel, External Vercel/GA4 links | `FULLY_FUNCTIONAL` | `AnalyticsIntegrationTest` (1/1 PASS) |
| **Billing** | Quản lý AI Credits 3-Tab Hub + Sandbox thử nghiệm | `FULLY_FUNCTIONAL` | `Phase10PaymentAndPlaceSearchTest` PASS |
| **Billing** | Thanh toán tiền thật (VNPay / MoMo / Stripe live) | `DEFERRED` | Tạm hoãn theo quyết định sản phẩm |
| **Infrastructure** | Triển khai VPS, Domain, Nginx & HTTPS | `DEFERRED` | Tạm hoãn cho tới sau kỳ thi |
