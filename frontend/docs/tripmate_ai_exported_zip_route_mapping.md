# TripMate AI — Exported ZIP Route Mapping

## Export Limitation Notice

When exporting from the Stitch canvas via **Export → ZIP**, the Stitch exporter automatically slugifies each canvas node's title into `<slug>/code.html` (for example, `AUTH-01 - Đăng nhập` becomes `auth_01_dang_nhap/code.html`). Because the workspace source files use structured paths (`../auth-01-login/Login.html`), relative `href` links inside an exported ZIP cannot automatically resolve to the exporter's slugified `<slug>/code.html` folders without a build-time or router rewrite.

- **Workspace prototype status:** All 216 active canonical screens have **0 broken relative links** in the workspace.
- **Developer handoff mapping:** Use the complete table below to map every workspace route to its exported ZIP folder or Next.js/React Router path.

## Complete Route Mapping (216 Active + 10 Archived)

| Screen ID / Title | Workspace Path | Exported ZIP Slug (`<slug>/code.html`) | Status |
| :--- | :--- | :--- | :--- |
| 01 - Trang chủ (Landing Page) | `screens/01-landing-page/LandingPage.html` | `01_trang_chu_landing_page/code.html` | ACTIVE |
| 05 - Khám phá địa điểm | `screens/05-explore-destinations/ExploreDestinations.html` | `05_kham_pha_dia_diem/code.html` | ACTIVE |
| 06 - Chi tiết địa điểm | `screens/06-destination-details/DestinationDetails.html` | `06_chi_tiet_dia_diem/code.html` | ACTIVE |
| 07 - Bản đồ du lịch (Interactive Map) | `screens/07-interactive-map/InteractiveMap.html` | `07_ban_do_du_lich_interactive_map/code.html` | ACTIVE |
| 08 - Tìm chỗ ở (Accommodation Finder) | `screens/08-accommodation-finder/AccommodationFinder.html` | `08_tim_cho_o_accommodation_finder/code.html` | ACTIVE |
| 10 - Tổng quan (User Dashboard) | `screens/10-user-dashboard/UserDashboard.html` | `10_tong_quan_user_dashboard/code.html` | ACTIVE |
| 14 - Lịch trình chi tiết (Itinerary Planner) | `screens/14-itinerary-planner/ItineraryPlanner.html` | `14_lich_trinh_chi_tiet_itinerary_planner/code.html` | ACTIVE |
| [ARCHIVE] 15 - AI Travel Planner | `screens/15-ai-travel-planner/AITravelPlanner.html` | `archive_15_ai_travel_planner/code.html` | ARCHIVED |
| 18 - Ngân sách & Chi tiêu | `screens/18-budget-expenses/BudgetExpenses.html` | `18_ngan_sach_chi_tieu/code.html` | ACTIVE |
| ADM-01 - Tổng quan Quản trị (Admin Dashboard) | `screens/adm-01-dashboard/AdminDashboard.html` | `adm_01_tong_quan_quan_tri_admin_dashboard/code.html` | ACTIVE |
| ADM-02 - Quản lý người dùng | `screens/adm-02-users/AdminUsers.html` | `adm_02_quan_ly_nguoi_dung/code.html` | ACTIVE |
| ADM-03 - Chi tiết tài khoản người dùng | `screens/adm-03-user-details/AdminUserDetails.html` | `adm_03_chi_tiet_tai_khoan_nguoi_dung/code.html` | ACTIVE |
| ADM-04 - Vai trò & Phân quyền | `screens/adm-04-roles/AdminRoles.html` | `adm_04_vai_tro_phan_quyen/code.html` | ACTIVE |
| ADM-05 - Quản lý chuyến đi | `screens/adm-05-trips/AdminTrips.html` | `adm_05_quan_ly_chuyen_di/code.html` | ACTIVE |
| ADM-06 - Quản lý địa điểm | `screens/adm-06-destinations/AdminDestinations.html` | `adm_06_quan_ly_dia_diem/code.html` | ACTIVE |
| ADM-07 - Thêm địa điểm mới | `screens/adm-07-create-destination/AdminCreateDestination.html` | `adm_07_them_dia_diem_moi/code.html` | ACTIVE |
| ADM-08 - Chỉnh sửa địa điểm | `screens/adm-08-edit-destination/AdminEditDestination.html` | `adm_08_chinh_sua_dia_diem/code.html` | ACTIVE |
| ADM-09 - Quản lý Tỉnh & Thành phố | `screens/adm-09-provinces/AdminProvinces.html` | `adm_09_quan_ly_tinh_thanh_pho/code.html` | ACTIVE |
| ADM-10 - Quản lý danh mục địa điểm | `screens/adm-10-categories/AdminCategories.html` | `adm_10_quan_ly_danh_muc_dia_diem/code.html` | ACTIVE |
| ADM-11 - Quản lý hình ảnh & Media | `screens/adm-11-media/AdminMedia.html` | `adm_11_quan_ly_hinh_anh_media/code.html` | ACTIVE |
| ADM-12 - Tổng quan báo cáo vi phạm | `screens/adm-12-reports/AdminReports.html` | `adm_12_tong_quan_bao_cao_vi_pham/code.html` | ACTIVE |
| ADM-13: Kiểm duyệt nội dung cộng đồng | `screens/adm-13-community-mod/AdminCommunityModeration.html` | `adm_13_kiem_duyet_noi_dung_cong_dong/code.html` | ACTIVE |
| ADM-14: Kiểm duyệt đánh giá & bình luận | `screens/adm-14-review-mod/AdminReviewModeration.html` | `adm_14_kiem_duyet_danh_gia_binh_luan/code.html` | ACTIVE |
| ADM-15: Chi tiết báo cáo & xử lý vi phạm | `screens/adm-15-report-details/AdminReportDetails.html` | `adm_15_chi_tiet_bao_cao_xu_ly_vi_pham/code.html` | ACTIVE |
| ADM-16: Quản lý gói dịch vụ | `screens/adm-16-plans/AdminPlanManagement.html` | `adm_16_quan_ly_goi_dich_vu/code.html` | ACTIVE |
| ADM-17: Quản lý đơn hàng thanh toán | `screens/adm-17-orders/AdminPaymentOrders.html` | `adm_17_quan_ly_don_hang_thanh_toan/code.html` | ACTIVE |
| ADM-18: Chi tiết giao dịch thanh toán | `screens/adm-18-transaction-details/AdminTransactionDetails.html` | `adm_18_chi_tiet_giao_dich_thanh_toan/code.html` | ACTIVE |
| ADM-19: Phân tích doanh thu | `screens/adm-19-revenue/AdminRevenueAnalytics.html` | `adm_19_phan_tich_doanh_thu/code.html` | ACTIVE |
| ADM-20: Giám sát sử dụng AI | `screens/adm-20-ai-usage/AdminAIUsage.html` | `adm_20_giam_sat_su_dung_ai/code.html` | ACTIVE |
| ADM-21: Quản lý hạn mức & AI Credits | `screens/adm-21-ai-quotas/AdminAIQuotas.html` | `adm_21_quan_ly_han_muc_ai_credits/code.html` | ACTIVE |
| ADM-22: Giám sát chi phí API AI | `screens/adm-22-ai-costs/AdminAICostMonitoring.html` | `adm_22_giam_sat_chi_phi_api_ai/code.html` | ACTIVE |
| ADM-23: Giám sát Google Maps API | `screens/adm-23-maps-usage/AdminMapsUsage.html` | `adm_23_giam_sat_google_maps_api/code.html` | ACTIVE |
| ADM-24: Phân tích chuyển hướng đặt phòng | `screens/adm-24-booking-analytics/AdminBookingRedirects.html` | `adm_24_phan_tich_chuyen_huong_dat_phong/code.html` | ACTIVE |
| ADM-25: Giám sát sức khỏe hệ thống | `screens/adm-25-system-health/AdminSystemHealth.html` | `adm_25_giam_sat_suc_khoe_he_thong/code.html` | ACTIVE |
| ADM-26: Nhật ký lỗi API | `screens/adm-26-error-logs/AdminErrorLogs.html` | `adm_26_nhat_ky_loi_api/code.html` | ACTIVE |
| ADM-27: Nhật ký kiểm toán quản trị | `screens/adm-27-audit-logs/AdminAuditLogs.html` | `adm_27_nhat_ky_kiem_toan_quan_tri/code.html` | ACTIVE |
| ADM-28: Cấu hình hệ thống | `screens/adm-28-system-config/AdminSystemConfig.html` | `adm_28_cau_hinh_he_thong/code.html` | ACTIVE |
| ADM-29: Quản lý Feature Flags | `screens/adm-29-feature-flags/AdminFeatureFlags.html` | `adm_29_quan_ly_feature_flags/code.html` | ACTIVE |
| ADM-30: Cài đặt chế độ bảo trì | `screens/adm-30-maintenance/AdminMaintenanceMode.html` | `adm_30_cai_dat_che_do_bao_tri/code.html` | ACTIVE |
| [ARCHIVE] AI-01 - Thiết lập cấu hình AI Travel Planner | `screens/ai-01-configuration/AIConfiguration.html` | `archive_ai_01_thiet_lap_cau_hinh_ai_travel_planner/code.html` | ARCHIVED |
| AI-02 - Tiến trình tạo lịch trình AI | `screens/ai-02-progress/AIGenerationProgress.html` | `ai_02_tien_trinh_tao_lich_trinh_ai/code.html` | ACTIVE |
| AI-03 - Kết quả lịch trình AI hoàn chỉnh | `screens/ai-03-result/AIGeneratedItinerary.html` | `ai_03_ket_qua_lich_trinh_ai_hoan_chinh/code.html` | ACTIVE |
| [ARCHIVE] AI-04 - Trình chỉnh sửa lịch trình AI | `screens/ai-04-editor/AIEditableBuilder.html` | `archive_ai_04_trinh_chinh_sua_lich_trinh_ai/code.html` | ARCHIVED |
| AI-05 - Lịch sử tạo lịch trình AI | `screens/ai-05-history/AIGenerationHistory.html` | `ai_05_lich_su_tao_lich_trinh_ai/code.html` | ACTIVE |
| [ARCHIVE] AI-06 - Số dư & Lịch sử lượt AI | `screens/ai-06-credits/AICreditBalance.html` | `archive_ai_06_so_du_lich_su_luot_ai/code.html` | ARCHIVED |
| [ARCHIVE] AI-07 - So sánh phương án lịch trình AI | `screens/ai-07-compare/AICompareAlternatives.html` | `archive_ai_07_so_sanh_phuong_an_lich_trinh_ai/code.html` | ARCHIVED |
| AI-08 - Lỗi tạo lịch trình & Thử lại | `screens/ai-08-error-retry/AIGenerationError.html` | `ai_08_loi_tao_lich_trinh_thu_lai/code.html` | ACTIVE |
| AI-P01 - AI Travel Planner Welcome | `screens/ai-p01-welcome/AIPersonalizedWelcome.html` | `ai_p01_ai_travel_planner_welcome/code.html` | ACTIVE |
| AI-P02 - Thông tin chuyến đi cơ bản | `screens/ai-p02-basic-info/AIPersonalizedBasicInfo.html` | `ai_p02_thong_tin_chuyen_di_co_ban/code.html` | ACTIVE |
| AI-P03 - Bạn đồng hành | `screens/ai-p03-companions/AIPersonalizedCompanions.html` | `ai_p03_ban_dong_hanh/code.html` | ACTIVE |
| AI-P04 - Phong cách trải nghiệm | `screens/ai-p04-personality/AIPersonalizedPersonality.html` | `ai_p04_phong_cach_trai_nghiem/code.html` | ACTIVE |
| AI-P05 - Sở thích du lịch | `screens/ai-p05-interests/AIPersonalizedInterests.html` | `ai_p05_so_thich_du_lich/code.html` | ACTIVE |
| AI-P06 - Sở thích chỗ ở & Tiện nghi | `screens/ai-p06-accommodation/AIPersonalizedAccommodation.html` | `ai_p06_so_thich_cho_o_tien_nghi/code.html` | ACTIVE |
| AI-P07 - Sở thích ẩm thực & Ăn uống | `screens/ai-p07-food/AIPersonalizedFood.html` | `ai_p07_so_thich_am_thuc_an_uong/code.html` | ACTIVE |
| AI-P08 - Điểm nhất định ghé & Tránh | `screens/ai-p08-must-visit/AIPersonalizedMustVisit.html` | `ai_p08_diem_nhat_dinh_ghe_tranh/code.html` | ACTIVE |
| AI-P09 - Tóm tắt sở thích cá nhân hóa | `screens/ai-p09-summary/AIPersonalizedSummary.html` | `ai_p09_tom_tat_so_thich_ca_nhan_hoa/code.html` | ACTIVE |
| AI-P11 - 3 Phương án lịch trình AI đề xuất | `screens/ai-p11-options/AIPersonalizedOptions.html` | `ai_p11_3_phuong_an_lich_trinh_ai_de_xuat/code.html` | ACTIVE |
| AI-P12 - So sánh 3 phương án lịch trình | `screens/ai-p12-compare/AIPersonalizedCompare.html` | `ai_p12_so_sanh_3_phuong_an_lich_trinh/code.html` | ACTIVE |
| AI-P14 - Kết hợp & Tùy chỉnh lịch trình | `screens/ai-p14-combine/AIPersonalizedCombine.html` | `ai_p14_ket_hop_tuy_chinh_lich_trinh/code.html` | ACTIVE |
| AI-P15 - So sánh ngân sách 3 phương án | `screens/ai-p15-budget/AIPersonalizedBudgetComparison.html` | `ai_p15_so_sanh_ngan_sach_3_phuong_an/code.html` | ACTIVE |
| AI-P16 - Xem lại & Áp dụng vào chuyến đi | `screens/ai-p16-apply-trip/AIPersonalizedApplyTrip.html` | `ai_p16_xem_lai_ap_dung_vao_chuyen_di/code.html` | ACTIVE |
| AI-P18 - Quản lý AI Credits & Sử dụng | `screens/ai-p18-credits/AIPersonalizedCredits.html` | `ai_p18_quan_ly_ai_credits_su_dung/code.html` | ACTIVE |
| AUTH-01 - Đăng nhập | `screens/auth-01-login/Login.html` | `auth_01_dang_nhap/code.html` | ACTIVE |
| AUTH-02 - Đăng ký tài khoản | `screens/auth-02-register/Register.html` | `auth_02_dang_ky_tai_khoan/code.html` | ACTIVE |
| AUTH-03 - Xác minh email | `screens/auth-03-verify-email/VerifyEmail.html` | `auth_03_xac_minh_email/code.html` | ACTIVE |
| AUTH-04 - Quên mật khẩu | `screens/auth-04-forgot-password/ForgotPassword.html` | `auth_04_quen_mat_khau/code.html` | ACTIVE |
| AUTH-05 - Đã gửi email đặt lại mật khẩu | `screens/auth-05-reset-sent/ResetEmailSent.html` | `auth_05_da_gui_email_dat_lai_mat_khau/code.html` | ACTIVE |
| AUTH-06 - Đặt lại mật khẩu mới | `screens/auth-06-reset-password/ResetPassword.html` | `auth_06_dat_lai_mat_khau_moi/code.html` | ACTIVE |
| AUTH-07 - Đặt lại mật khẩu thành công | `screens/auth-07-reset-success/ResetSuccess.html` | `auth_07_dat_lai_mat_khau_thanh_cong/code.html` | ACTIVE |
| AUTH-08 - Lỗi xác thực | `screens/auth-08-auth-error/AuthError.html` | `auth_08_loi_xac_thuc/code.html` | ACTIVE |
| AUTH-09 - Chào mừng thành viên mới | `screens/auth-09-onboarding/Onboarding.html` | `auth_09_chao_mung_thanh_vien_moi/code.html` | ACTIVE |
| CHECK-01 - Tổng quan chuẩn bị & Hành lý | `screens/check-01-dashboard/ChecklistDashboard.html` | `check_01_tong_quan_chuan_bi_hanh_ly/code.html` | ACTIVE |
| CHECK-02 - Danh sách chuẩn bị theo danh mục | `screens/check-02-categories/ChecklistByCategory.html` | `check_02_danh_sach_chuan_bi_theo_danh_muc/code.html` | ACTIVE |
| CHECK-03 - Mẫu danh sách chuẩn bị | `screens/check-03-templates/ChecklistTemplates.html` | `check_03_mau_danh_sach_chuan_bi/code.html` | ACTIVE |
| CHECK-04 - Tạo danh sách chuẩn bị tuỳ chỉnh | `screens/check-04-custom/CreateCustomChecklist.html` | `check_04_tao_danh_sach_chuan_bi_tuy_chinh/code.html` | ACTIVE |
| CHECK-05 - Phân công nhiệm vụ thành viên | `screens/check-05-assignments/GroupTaskAssignments.html` | `check_05_phan_cong_nhiem_vu_thanh_vien/code.html` | ACTIVE |
| CHECK-06 - Lộ trình chuẩn bị trước chuyến đi | `screens/check-06-timeline/PreTripTimeline.html` | `check_06_lo_trinh_chuan_bi_truoc_chuyen_di/code.html` | ACTIVE |
| COL-01 - Thành viên & Phân quyền | `screens/col-01-members/TripMembers.html` | `col_01_thanh_vien_phan_quyen/code.html` | ACTIVE |
| COL-02 - Mời thành viên tham gia | `screens/col-02-invite-member/InviteMember.html` | `col_02_moi_thanh_vien_tham_gia/code.html` | ACTIVE |
| COL-03 - Lời mời tham gia chuyến đi | `screens/col-03-accept-invitation/AcceptInvitation.html` | `col_03_loi_moi_tham_gia_chuyen_di/code.html` | ACTIVE |
| COL-04 - Bình chọn địa điểm nhóm | `screens/col-04-destination-voting/DestinationVoting.html` | `col_04_binh_chon_dia_diem_nhom/code.html` | ACTIVE |
| COL-05 - Lịch sử hoạt động nhóm | `screens/col-05-activity-history/GroupActivityHistory.html` | `col_05_lich_su_hoat_dong_nhom/code.html` | ACTIVE |
| COM-01 - Trang chủ Cộng đồng Du lịch | `screens/com-01-home/CommunityHome.html` | `com_01_trang_chu_cong_dong_du_lich/code.html` | ACTIVE |
| COM-02 - Khám phá lịch trình công khai | `screens/com-02-discover/DiscoverItineraries.html` | `com_02_kham_pha_lich_trinh_cong_khai/code.html` | ACTIVE |
| COM-03 - Chi tiết lịch trình cộng đồng | `screens/com-03-itinerary-details/PublicItineraryDetails.html` | `com_03_chi_tiet_lich_trinh_cong_dong/code.html` | ACTIVE |
| COM-04 - Chi tiết bài viết trải nghiệm | `screens/com-04-story-details/TravelStoryDetails.html` | `com_04_chi_tiet_bai_viet_trai_nghiem/code.html` | ACTIVE |
| COM-05 - Viết bài chia sẻ trải nghiệm | `screens/com-05-create-story/CreateTravelStory.html` | `com_05_viet_bai_chia_se_trai_nghiem/code.html` | ACTIVE |
| COM-06 - Xuất bản lịch trình cá nhân | `screens/com-06-publish-itinerary/PublishItinerary.html` | `com_06_xuat_ban_lich_trinh_ca_nhan/code.html` | ACTIVE |
| COM-07 - Xem trước trước khi xuất bản | `screens/com-07-preview-publish/PreviewBeforePublish.html` | `com_07_xem_truoc_truoc_khi_xuat_ban/code.html` | ACTIVE |
| COM-08 - Bài viết & Bản nháp của tôi | `screens/com-08-my-posts/MyPostsAndDrafts.html` | `com_08_bai_viet_ban_nhap_cua_toi/code.html` | ACTIVE |
| COM-09 - Hồ sơ tác giả công khai | `screens/com-09-author-profile/AuthorProfile.html` | `com_09_ho_so_tac_gia_cong_khai/code.html` | ACTIVE |
| COM-10 - Đánh giá & Xếp hạng điểm đến | `screens/com-10-reviews/DestinationReviews.html` | `com_10_danh_gia_xep_hang_diem_den/code.html` | ACTIVE |
| COM-11 - Nội dung cộng đồng đã lưu | `screens/com-11-saved/SavedCommunityContent.html` | `com_11_noi_dung_cong_dong_da_luu/code.html` | ACTIVE |
| COM-12 - Hộp thoại báo cáo nội dung | `screens/com-12-report-dialog/ReportContentDialog.html` | `com_12_hop_thoai_bao_cao_noi_dung/code.html` | ACTIVE |
| EXP-01 - Cẩm nang du lịch tỉnh thành | `screens/exp-01-city-guide/ProvinceCityGuide.html` | `exp_01_cam_nang_du_lich_tinh_thanh/code.html` | ACTIVE |
| EXP-02 - Thư viện ảnh & Chi tiết điểm đến | `screens/exp-02-photo-gallery/AttractionGallery.html` | `exp_02_thu_vien_anh_chi_tiet_diem_den/code.html` | ACTIVE |
| EXP-03 - Tìm kiếm & Lọc điểm đến nâng cao | `screens/exp-03-advanced-search/AdvancedDestinationSearch.html` | `exp_03_tim_kiem_loc_diem_den_nang_cao/code.html` | ACTIVE |
| FIN-02 - Phân bổ ngân sách theo danh mục | `screens/fin-02-budget-allocation/BudgetAllocation.html` | `fin_02_phan_bo_ngan_sach_theo_danh_muc/code.html` | ACTIVE |
| FIN-03 - Danh sách chi tiêu | `screens/fin-03-expense-list/ExpenseList.html` | `fin_03_danh_sach_chi_tieu/code.html` | ACTIVE |
| FIN-04 - Thêm khoản chi mới | `screens/fin-04-add-expense/AddExpense.html` | `fin_04_them_khoan_chi_moi/code.html` | ACTIVE |
| FIN-05 - Chi tiết & Chỉnh sửa chi tiêu | `screens/fin-05-expense-details/ExpenseDetails.html` | `fin_05_chi_tiet_chinh_sua_chi_tieu/code.html` | ACTIVE |
| FIN-06 - Chia tiền nhóm nâng cao | `screens/fin-06-group-splitting/GroupExpenseSplitting.html` | `fin_06_chia_tien_nhom_nang_cao/code.html` | ACTIVE |
| FIN-07 - Số dư thành viên | `screens/fin-07-member-balances/MemberBalances.html` | `fin_07_so_du_thanh_vien/code.html` | ACTIVE |
| FIN-08 - Gợi ý tất toán công nợ | `screens/fin-08-settlement-suggestions/SettlementSuggestions.html` | `fin_08_goi_y_tat_toan_cong_no/code.html` | ACTIVE |
| FIN-09 - Lịch sử tất toán | `screens/fin-09-settlement-history/SettlementHistory.html` | `fin_09_lich_su_tat_toan/code.html` | ACTIVE |
| FIN-10 - Báo cáo tài chính chi tiết | `screens/fin-10-financial-report/FinancialReport.html` | `fin_10_bao_cao_tai_chinh_chi_tiet/code.html` | ACTIVE |
| MAP-01 - Bản đồ & Tìm kiếm địa điểm | `screens/map-01-search/MapSearch.html` | `map_01_ban_do_tim_kiem_dia_diem/code.html` | ACTIVE |
| MAP-02 - Kết quả tìm kiếm cạnh bản đồ | `screens/map-02-results/MapSearchResults.html` | `map_02_ket_qua_tim_kiem_canh_ban_do/code.html` | ACTIVE |
| MAP-03 - Chi tiết địa điểm trên bản đồ | `screens/map-03-place-panel/MapPlaceDetails.html` | `map_03_chi_tiet_dia_diem_tren_ban_do/code.html` | ACTIVE |
| MAP-04 - Nhà hàng & Cà phê gần đây | `screens/map-04-nearby-food/MapNearbyFood.html` | `map_04_nha_hang_ca_phe_gan_day/code.html` | ACTIVE |
| MAP-05 - Chỗ ở gần đây trên bản đồ | `screens/map-05-nearby-stays/MapNearbyStays.html` | `map_05_cho_o_gan_day_tren_ban_do/code.html` | ACTIVE |
| MAP-06 - Điểm tham quan gần đây | `screens/map-06-nearby-attractions/MapNearbyAttractions.html` | `map_06_diem_tham_quan_gan_day/code.html` | ACTIVE |
| MAP-07 - Lập lộ trình đa điểm | `screens/map-07-route-planning/MapRoutePlanning.html` | `map_07_lap_lo_trinh_da_diem/code.html` | ACTIVE |
| MAP-08 - Chọn địa điểm & Thêm vào lịch trình | `screens/map-08-add-to-itinerary/MapAddToItinerary.html` | `map_08_chon_dia_diem_them_vao_lich_trinh/code.html` | ACTIVE |
| [ARCHIVE] MAP-09 - Lỗi dịch vụ bản đồ | `screens/map-09-unavailable/MapServiceUnavailable.html` | `archive_map_09_loi_dich_vu_ban_do/code.html` | ARCHIVED |
| MOB-01: Trang chủ (Mobile Web) | `screens/mob-01-landing/MobileLanding.html` | `mob_01_trang_chu_mobile_web/code.html` | ACTIVE |
| MOB-02: Khám phá điểm đến (Mobile Web) | `screens/mob-02-explore/MobileExplore.html` | `mob_02_kham_pha_diem_den_mobile_web/code.html` | ACTIVE |
| MOB-03: Cẩm nang tỉnh thành (Mobile Web) | `screens/mob-03-city-guide/MobileCityGuide.html` | `mob_03_cam_nang_tinh_thanh_mobile_web/code.html` | ACTIVE |
| MOB-04: Chi tiết địa điểm (Mobile Web) | `screens/mob-04-attraction/MobileAttractionDetails.html` | `mob_04_chi_tiet_dia_diem_mobile_web/code.html` | ACTIVE |
| MOB-05: Bản đồ Google Maps (Mobile Web) | `screens/mob-05-map/MobileInteractiveMap.html` | `mob_05_ban_do_google_maps_mobile_web/code.html` | ACTIVE |
| MOB-06: Tìm chỗ ở (Mobile Web) | `screens/mob-06-stays/MobileAccommodationFinder.html` | `mob_06_tim_cho_o_mobile_web/code.html` | ACTIVE |
| MOB-07: Đăng nhập (Mobile Web) | `screens/mob-07-login/MobileLogin.html` | `mob_07_dang_nhap_mobile_web/code.html` | ACTIVE |
| MOB-08: Đăng ký (Mobile Web) | `screens/mob-08-register/MobileRegister.html` | `mob_08_dang_ky_mobile_web/code.html` | ACTIVE |
| MOB-09: Quên mật khẩu (Mobile Web) | `screens/mob-09-forgot-pw/MobileForgotPassword.html` | `mob_09_quen_mat_khau_mobile_web/code.html` | ACTIVE |
| MOB-10: Bảng điều khiển (Mobile Web) | `screens/mob-10-dashboard/MobileUserDashboard.html` | `mob_10_bang_dieu_khien_mobile_web/code.html` | ACTIVE |
| MOB-11: Chuyến đi của tôi (Mobile Web) | `screens/mob-11-my-trips/MobileMyTrips.html` | `mob_11_chuyen_di_cua_toi_mobile_web/code.html` | ACTIVE |
| MOB-12: Tạo chuyến đi (Mobile Web) | `screens/mob-12-create-trip/MobileCreateTrip.html` | `mob_12_tao_chuyen_di_mobile_web/code.html` | ACTIVE |
| MOB-13: Tổng quan chuyến đi (Mobile Web) | `screens/mob-13-trip-overview/MobileTripOverview.html` | `mob_13_tong_quan_chuyen_di_mobile_web/code.html` | ACTIVE |
| MOB-14: Lịch trình chi tiết (Mobile Web) | `screens/mob-14-itinerary/MobileItineraryPlanner.html` | `mob_14_lich_trinh_chi_tiet_mobile_web/code.html` | ACTIVE |
| MOB-15: Cấu hình AI Planner (Mobile Web) | `screens/mob-15-ai-config/MobileAIConfig.html` | `mob_15_cau_hinh_ai_planner_mobile_web/code.html` | ACTIVE |
| MOB-16: Kết quả lịch trình AI (Mobile Web) | `screens/mob-16-ai-result/MobileAIResult.html` | `mob_16_ket_qua_lich_trinh_ai_mobile_web/code.html` | ACTIVE |
| MOB-17: Quản lý chỗ ở (Mobile Web) | `screens/mob-17-trip-stays/MobileTripStays.html` | `mob_17_quan_ly_cho_o_mobile_web/code.html` | ACTIVE |
| MOB-18: Thành viên chuyến đi (Mobile Web) | `screens/mob-18-members/MobileTripMembers.html` | `mob_18_thanh_vien_chuyen_di_mobile_web/code.html` | ACTIVE |
| MOB-19: Ngân sách chuyến đi (Mobile Web) | `screens/mob-19-budget/MobileBudgetDashboard.html` | `mob_19_ngan_sach_chuyen_di_mobile_web/code.html` | ACTIVE |
| MOB-20: Thêm khoản chi (Mobile Web) | `screens/mob-20-add-expense/MobileAddExpense.html` | `mob_20_them_khoan_chi_mobile_web/code.html` | ACTIVE |
| MOB-21: Chia tiền nhóm (Mobile Web) | `screens/mob-21-splitting/MobileExpenseSplitting.html` | `mob_21_chia_tien_nhom_mobile_web/code.html` | ACTIVE |
| MOB-22: Chi tiết tất toán (Mobile Web) | `screens/mob-22-settlement/MobileSettlement.html` | `mob_22_chi_tiet_tat_toan_mobile_web/code.html` | ACTIVE |
| MOB-23: Danh sách chuẩn bị (Mobile Web) | `screens/mob-23-checklist/MobileChecklist.html` | `mob_23_danh_sach_chuan_bi_mobile_web/code.html` | ACTIVE |
| MOB-24: Địa điểm yêu thích (Mobile Web) | `screens/mob-24-favorites/MobileFavorites.html` | `mob_24_dia_diem_yeu_thich_mobile_web/code.html` | ACTIVE |
| MOB-25: Cộng đồng du lịch (Mobile Web) | `screens/mob-25-community/MobileCommunity.html` | `mob_25_cong_dong_du_lich_mobile_web/code.html` | ACTIVE |
| MOB-26: Lịch trình công khai (Mobile Web) | `screens/mob-26-public-itinerary/MobilePublicItinerary.html` | `mob_26_lich_trinh_cong_khai_mobile_web/code.html` | ACTIVE |
| MOB-27: Bảng giá dịch vụ (Mobile Web) | `screens/mob-27-pricing/MobilePricing.html` | `mob_27_bang_gia_dich_vu_mobile_web/code.html` | ACTIVE |
| MOB-28: Thanh toán đơn hàng (Mobile Web) | `screens/mob-28-checkout/MobileCheckout.html` | `mob_28_thanh_toan_don_hang_mobile_web/code.html` | ACTIVE |
| MOB-29: Thanh toán VietQR (Mobile Web) | `screens/mob-29-vietqr/MobileVietQR.html` | `mob_29_thanh_toan_vietqr_mobile_web/code.html` | ACTIVE |
| MOB-30: Thông báo (Mobile Web) | `screens/mob-30-notifications/MobileNotifications.html` | `mob_30_thong_bao_mobile_web/code.html` | ACTIVE |
| MOB-31: Cài đặt tài khoản (Mobile Web) | `screens/mob-31-account/MobileAccountSettings.html` | `mob_31_cai_dat_tai_khoan_mobile_web/code.html` | ACTIVE |
| PAY-01 - Bảng giá dịch vụ công khai | `screens/pay-01-pricing/PublicPricing.html` | `pay_01_bang_gia_dich_vu_cong_khai/code.html` | ACTIVE |
| PAY-02 - So sánh chi tiết các gói | `screens/pay-02-comparison/PlanComparison.html` | `pay_02_so_sanh_chi_tiet_cac_goi/code.html` | ACTIVE |
| PAY-03 - Tổng quan gói đăng ký hiện tại | `screens/pay-03-subscription/SubscriptionDashboard.html` | `pay_03_tong_quan_goi_dang_ky_hien_tai/code.html` | ACTIVE |
| PAY-04 - Chọn nâng cấp gói dịch vụ | `screens/pay-04-upgrade/PlanUpgradeSelection.html` | `pay_04_chon_nang_cap_goi_dich_vu/code.html` | ACTIVE |
| PAY-05 - Thanh toán & Tóm tắt đơn hàng | `screens/pay-05-checkout/CheckoutSummary.html` | `pay_05_thanh_toan_tom_tat_don_hang/code.html` | ACTIVE |
| PAY-06 - Thanh toán VietQR (Minh hoạ) | `screens/pay-06-vietqr/VietQRPayment.html` | `pay_06_thanh_toan_vietqr_minh_hoa/code.html` | ACTIVE |
| PAY-07 - Đang chờ xác nhận thanh toán | `screens/pay-07-pending/PaymentPending.html` | `pay_07_dang_cho_xac_nhan_thanh_toan/code.html` | ACTIVE |
| PAY-08 - Thanh toán thành công (Sandbox) | `screens/pay-08-success/PaymentSuccess.html` | `pay_08_thanh_toan_thanh_cong_sandbox/code.html` | ACTIVE |
| PAY-09 - Thanh toán thất bại | `screens/pay-09-failed/PaymentFailed.html` | `pay_09_thanh_toan_that_bai/code.html` | ACTIVE |
| PAY-10 - Giao dịch hết hạn | `screens/pay-10-expired/PaymentExpired.html` | `pay_10_giao_dich_het_han/code.html` | ACTIVE |
| PAY-11 - Lịch sử thanh toán & Hoá đơn | `screens/pay-11-history/BillingHistory.html` | `pay_11_lich_su_thanh_toan_hoa_don/code.html` | ACTIVE |
| PAY-12 - Chi tiết giao dịch | `screens/pay-12-transaction-details/TransactionDetails.html` | `pay_12_chi_tiet_giao_dich/code.html` | ACTIVE |
| PAY-13 - Mua thêm lượt AI | `screens/pay-13-ai-credits/AICreditPurchase.html` | `pay_13_mua_them_luot_ai/code.html` | ACTIVE |
| PAY-14 - Quản lý & Huỷ gói đăng ký | `screens/pay-14-manage-cancel/ManageSubscription.html` | `pay_14_quan_ly_huy_goi_dang_ky/code.html` | ACTIVE |
| PUB-ABOUT - Giới thiệu TripMate | `screens/pub-about/PublicAbout.html` | `pub_about_gioi_thieu_tripmate/code.html` | ACTIVE |
| PUB-CONTACT - Liên hệ hỗ trợ | `screens/pub-contact/PublicContact.html` | `pub_contact_lien_he_ho_tro/code.html` | ACTIVE |
| PUB-HELP - Trung tâm trợ giúp | `screens/pub-help/PublicHelpCenter.html` | `pub_help_trung_tam_tro_giup/code.html` | ACTIVE |
| PUB-PRIVACY - Chính sách bảo mật | `screens/pub-privacy/PublicPrivacy.html` | `pub_privacy_chinh_sach_bao_mat/code.html` | ACTIVE |
| PUB-SEARCH - Kết quả tìm kiếm toàn hệ thống | `screens/pub-search/PublicGlobalSearch.html` | `pub_search_ket_qua_tim_kiem_toan_he_thong/code.html` | ACTIVE |
| PUB-TERMS - Điều khoản sử dụng | `screens/pub-terms/PublicTerms.html` | `pub_terms_dieu_khoan_su_dung/code.html` | ACTIVE |
| STAY-02 - Kết quả khám phá chỗ ở | `screens/stay-02-results/AccommodationResults.html` | `stay_02_ket_qua_kham_pha_cho_o/code.html` | ACTIVE |
| STAY-03 - Bản đồ chỗ ở | `screens/stay-03-map-view/AccommodationMapView.html` | `stay_03_ban_do_cho_o/code.html` | ACTIVE |
| STAY-04 - Chọn nền tảng đặt phòng đối tác | `screens/stay-04-provider-selection/ExternalProviderSelection.html` | `stay_04_chon_nen_tang_dat_phong_doi_tac/code.html` | ACTIVE |
| STAY-05 - Xác nhận chuyển hướng đặt phòng | `screens/stay-05-redirect-confirm/BookingRedirectConfirm.html` | `stay_05_xac_nhan_chuyen_huong_dat_phong/code.html` | ACTIVE |
| STAY-06 - Lưu thông tin chỗ ở sau khi đặt | `screens/stay-06-save-after-booking/SaveAfterBooking.html` | `stay_06_luu_thong_tin_cho_o_sau_khi_dat/code.html` | ACTIVE |
| STAY-07 - Danh sách chỗ ở chuyến đi | `screens/stay-07-trip-stays-list/TripAccommodationList.html` | `stay_07_danh_sach_cho_o_chuyen_di/code.html` | ACTIVE |
| STAY-08 - Chi tiết chỗ ở đã lưu | `screens/stay-08-stay-details/AccommodationDetails.html` | `stay_08_chi_tiet_cho_o_da_luu/code.html` | ACTIVE |
| STAY-09 - Chỉnh sửa chỗ ở đã lưu | `screens/stay-09-edit-stay/EditSavedAccommodation.html` | `stay_09_chinh_sua_cho_o_da_luu/code.html` | ACTIVE |
| STAY-10 - Tổng kết chi phí chỗ ở | `screens/stay-10-stay-expenses/AccommodationExpenseSummary.html` | `stay_10_tong_ket_chi_phi_cho_o/code.html` | ACTIVE |
| SYS-01: 404 Không tìm thấy trang | `screens/sys-01-404/System404.html` | `sys_01_404_khong_tim_thay_trang/code.html` | ACTIVE |
| SYS-02: 403 Không có quyền truy cập | `screens/sys-02-403/System403.html` | `sys_02_403_khong_co_quyen_truy_cap/code.html` | ACTIVE |
| SYS-03: 500 Lỗi máy chủ | `screens/sys-03-500/System500.html` | `sys_03_500_loi_may_chu/code.html` | ACTIVE |
| SYS-04: Hệ thống đang bảo trì | `screens/sys-04-maintenance/SystemMaintenance.html` | `sys_04_he_thong_dang_bao_tri/code.html` | ACTIVE |
| SYS-05: Lỗi kết nối mạng | `screens/sys-05-offline/SystemNetworkError.html` | `sys_05_loi_ket_noi_mang/code.html` | ACTIVE |
| SYS-06: Google Maps tạm gián đoạn | `screens/sys-06-maps-error/SystemMapsUnavailable.html` | `sys_06_google_maps_tam_gian_doan/code.html` | ACTIVE |
| SYS-07: Dịch vụ AI tạm không khả dụng | `screens/sys-07-ai-error/SystemAIUnavailable.html` | `sys_07_dich_vu_ai_tam_khong_kha_dung/code.html` | ACTIVE |
| SYS-08: Phiên đăng nhập đã hết hạn | `screens/sys-08-session-expired/SystemSessionExpired.html` | `sys_08_phien_dang_nhap_da_het_han/code.html` | ACTIVE |
| SYS-09: Tài khoản bị tạm khóa | `screens/sys-09-suspended/SystemAccountSuspended.html` | `sys_09_tai_khoan_bi_tam_khoa/code.html` | ACTIVE |
| SYS-10: Lời mời không hợp lệ hoặc hết hạn | `screens/sys-10-invalid-invite/SystemInvalidInvitation.html` | `sys_10_loi_moi_khong_hop_le_hoac_het_han/code.html` | ACTIVE |
| SYS-11: Trạng thái trống & Loading Skeleton | `screens/sys-11-empty-loading-states/EmptyAndLoadingStates.html` | `sys_11_trang_thai_trong_loading_skeleton/code.html` | ACTIVE |
| SYS-12: Trạng thái phản hồi, Lỗi biểu mẫu & Thông báo | `screens/sys-12-feedback-states/FeedbackAndAlertStates.html` | `sys_12_trang_thai_phan_hoi_loi_bieu_mau_thong_bao/code.html` | ACTIVE |
| TAB-01: Bảng điều khiển (Tablet 768px) | `screens/tab-01-dashboard/TabletDashboard.html` | `tab_01_bang_dieu_khien_tablet_768px/code.html` | ACTIVE |
| TAB-02: Bản đồ Google Maps (Tablet 768px) | `screens/tab-02-map/TabletInteractiveMap.html` | `tab_02_ban_do_google_maps_tablet_768px/code.html` | ACTIVE |
| TAB-03: Lịch trình chi tiết (Tablet 768px) | `screens/tab-03-itinerary/TabletItineraryPlanner.html` | `tab_03_lich_trinh_chi_tiet_tablet_768px/code.html` | ACTIVE |
| TAB-04: Ngân sách & Chia tiền (Tablet 768px) | `screens/tab-04-budget/TabletBudgetDashboard.html` | `tab_04_ngan_sach_chia_tien_tablet_768px/code.html` | ACTIVE |
| TRIP-01 - Tạo chuyến đi: Điểm đến | `screens/trip-01-destination/CreateTripDestination.html` | `trip_01_tao_chuyen_di_diem_den/code.html` | ACTIVE |
| TRIP-02 - Tạo chuyến đi: Ngày đi | `screens/trip-02-dates/CreateTripDates.html` | `trip_02_tao_chuyen_di_ngay_di/code.html` | ACTIVE |
| TRIP-03 - Tạo chuyến đi: Thành viên & Sở thích | `screens/trip-03-travelers/CreateTripTravelers.html` | `trip_03_tao_chuyen_di_thanh_vien_so_thich/code.html` | ACTIVE |
| TRIP-04 - Tạo chuyến đi: Ngân sách & Phong cách | `screens/trip-04-budget-style/CreateTripBudgetStyle.html` | `trip_04_tao_chuyen_di_ngan_sach_phong_cach/code.html` | ACTIVE |
| TRIP-05 - Tạo chuyến đi: Nhu cầu chỗ ở | `screens/trip-05-accommodation-pref/CreateTripAccommodation.html` | `trip_05_tao_chuyen_di_nhu_cau_cho_o/code.html` | ACTIVE |
| TRIP-06 - Tạo chuyến đi: Xem lại & Xác nhận | `screens/trip-06-review-create/CreateTripReview.html` | `trip_06_tao_chuyen_di_xem_lai_xac_nhan/code.html` | ACTIVE |
| TRIP-07 - Tạo chuyến đi thành công | `screens/trip-07-trip-created/CreateTripSuccess.html` | `trip_07_tao_chuyen_di_thanh_cong/code.html` | ACTIVE |
| TRIP-08 - Tổng quan chuyến đi | `screens/trip-08-trip-overview/TripOverview.html` | `trip_08_tong_quan_chuyen_di/code.html` | ACTIVE |
| TRIP-10 - Địa điểm đã lưu | `screens/trip-10-saved-places/TripSavedPlaces.html` | `trip_10_dia_diem_da_luu/code.html` | ACTIVE |
| [ARCHIVE] TRIP-11 - Chỗ ở chuyến đi | `screens/trip-11-trip-accommodation/TripAccommodation.html` | `archive_trip_11_cho_o_chuyen_di/code.html` | ARCHIVED |
| [ARCHIVE] TRIP-11B - Thêm & Chỉnh sửa chỗ ở | `screens/trip-11b-accommodation-form/AddEditAccommodation.html` | `archive_trip_11b_them_chinh_sua_cho_o/code.html` | ARCHIVED |
| [ARCHIVE] TRIP-12 - Danh sách chuẩn bị (Checklist) | `screens/trip-12-packing-checklist/TripChecklist.html` | `archive_trip_12_danh_sach_chuan_bi_checklist/code.html` | ARCHIVED |
| TRIP-13 - Tài liệu & Vé đặt chỗ | `screens/trip-13-trip-documents/TripDocuments.html` | `trip_13_tai_lieu_ve_dat_cho/code.html` | ACTIVE |
| TRIP-14 - Cài đặt chuyến đi | `screens/trip-14-trip-settings/TripSettings.html` | `trip_14_cai_dat_chuyen_di/code.html` | ACTIVE |
| TRIP-15 - Chia sẻ & Xuất lịch trình | `screens/trip-15-export-share/TripExportShare.html` | `trip_15_chia_se_xuat_lich_trinh/code.html` | ACTIVE |
| TRIP-16 - Lịch trình dạng Lịch (Tháng & Ngày) | `screens/trip-16-calendar/TripCalendar.html` | `trip_16_lich_trinh_dang_lich_thang_ngay/code.html` | ACTIVE |
| TRIP-17 - Bản đồ lộ trình theo ngày | `screens/trip-17-trip-map/TripRouteMap.html` | `trip_17_ban_do_lo_trinh_theo_ngay/code.html` | ACTIVE |
| TRIP-18 - Ghi chú & Thông tin khẩn cấp | `screens/trip-18-notes-emergency/TravelNotesEmergency.html` | `trip_18_ghi_chu_thong_tin_khan_cap/code.html` | ACTIVE |
| [ARCHIVE] TRIP-19 - Mẫu danh sách chuẩn bị | `screens/trip-19-packing-templates/PackingTemplates.html` | `archive_trip_19_mau_danh_sach_chuan_bi/code.html` | ARCHIVED |
| UI-01: Modals Quản lý Chuyến đi (6) | `screens/ui-01-trip-modals/TripModals.html` | `ui_01_modals_quan_ly_chuyen_di_6/code.html` | ACTIVE |
| UI-02: Modals Địa điểm & Lịch trình (7) | `screens/ui-02-itinerary-modals/ItineraryDestinationModals.html` | `ui_02_modals_dia_diem_lich_trinh_7/code.html` | ACTIVE |
| UI-03: Modals Chỗ ở & Checklist (5) | `screens/ui-03-stay-checklist-modals/StayAndChecklistModals.html` | `ui_03_modals_cho_o_checklist_5/code.html` | ACTIVE |
| UI-04: Modals Chi tiêu & Chia tiền (7) | `screens/ui-04-expense-modals/ExpenseAndSplittingModals.html` | `ui_04_modals_chi_tieu_chia_tien_7/code.html` | ACTIVE |
| UI-05: Modals Cộng tác & Cộng đồng (7) | `screens/ui-05-collab-community-modals/CollabAndCommunityModals.html` | `ui_05_modals_cong_tac_cong_dong_7/code.html` | ACTIVE |
| UI-06: Modals Thanh toán & Tài khoản (5) | `screens/ui-06-billing-account-modals/BillingAndAccountModals.html` | `ui_06_modals_thanh_toan_tai_khoan_5/code.html` | ACTIVE |
| UI-07: Dropdowns, Search Overlay & Drawers (5) | `screens/ui-07-overlays-drawers/OverlaysDropdownsDrawers.html` | `ui_07_dropdowns_search_overlay_drawers_5/code.html` | ACTIVE |
| USER-01 - Dashboard cho tài khoản mới | `screens/user-01-new-dashboard/NewUserDashboard.html` | `user_01_dashboard_cho_tai_khoan_moi/code.html` | ACTIVE |
| USER-03 - Chuyến đi của tôi (Dạng lưới) | `screens/user-03-trips-grid/MyTripsGrid.html` | `user_03_chuyen_di_cua_toi_dang_luoi/code.html` | ACTIVE |
| USER-04 - Chuyến đi của tôi (Danh sách) | `screens/user-04-trips-list/MyTripsList.html` | `user_04_chuyen_di_cua_toi_danh_sach/code.html` | ACTIVE |
| USER-05 - Địa điểm yêu thích | `screens/user-05-saved-favorites/FavoriteDestinations.html` | `user_05_dia_diem_yeu_thich/code.html` | ACTIVE |
| USER-06 - Trung tâm thông báo | `screens/user-06-notifications/NotificationCenter.html` | `user_06_trung_tam_thong_bao/code.html` | ACTIVE |
| USER-07 - Hồ sơ cá nhân | `screens/user-07-profile/UserProfile.html` | `user_07_ho_so_ca_nhan/code.html` | ACTIVE |
| USER-08 - Cài đặt tài khoản | `screens/user-08-account-settings/AccountSettings.html` | `user_08_cai_dat_tai_khoan/code.html` | ACTIVE |
| USER-09 - Cài đặt bảo mật | `screens/user-09-security-settings/SecuritySettings.html` | `user_09_cai_dat_bao_mat/code.html` | ACTIVE |
| USER-10 - Cài đặt thông báo & Quyền riêng tư | `screens/user-10-privacy-notifications/PrivacyNotificationSettings.html` | `user_10_cai_dat_thong_bao_quyen_rieng_tu/code.html` | ACTIVE |
