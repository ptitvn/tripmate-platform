package vn.tripmate.admin;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import vn.tripmate.account.AccountService;
import vn.tripmate.admin.dto.AdminCommunityModerationDtos.*;
import vn.tripmate.admin.dto.Phase07aAdminDtos.*;
import vn.tripmate.admin.service.AdminCommunityModerationService;
import vn.tripmate.admin.service.AdminManagementService;
import vn.tripmate.ai.entity.AiCreditTransaction;
import vn.tripmate.common.ApiResponse;
import vn.tripmate.destination.entity.Destination;

import java.security.Principal;
import java.util.List;

/**
 * Phase 07A Admin Management Controller.
 * All endpoints under /api/admin/** are strictly protected by Spring Security hasRole("ADMIN").
 */
@RestController
@RequestMapping("/api/admin")
public class AdminManagementController {
    private final AdminManagementService admin;
    private final AdminCommunityModerationService moderation;
    private final AccountService accounts;

    public AdminManagementController(
        AdminManagementService admin,
        AdminCommunityModerationService moderation,
        AccountService accounts
    ) {
        this.admin = admin;
        this.moderation = moderation;
        this.accounts = accounts;
    }

    private Long adminUserId(Principal p) {
        return accounts.getByEmail(p.getName()).getId();
    }

    // ---- T083: Dashboard ----

    @GetMapping("/dashboard/summary")
    public ApiResponse<AdminDashboardSummaryDto> dashboardSummary(@RequestParam(defaultValue = "30") int days) {
        return ApiResponse.ok("Tổng quan quản trị hệ thống.", admin.getDashboardSummary(days));
    }

    @GetMapping("/dashboard/user-growth")
    public ApiResponse<List<DailyMetricPoint>> userGrowth(@RequestParam(defaultValue = "30") int days) {
        return ApiResponse.ok("Tăng trưởng người dùng theo ngày.", admin.getUserGrowth(days));
    }

    @GetMapping("/dashboard/ai-usage")
    public ApiResponse<List<DailyMetricPoint>> aiUsageTrend(@RequestParam(defaultValue = "30") int days) {
        return ApiResponse.ok("Biểu đồ sử dụng AI theo ngày.", admin.getAiUsageTrend(days));
    }

    // ---- T084: User Management ----

    @GetMapping("/users")
    public ApiResponse<AdminUserPageDto> listUsers(
        @RequestParam(required = false) String q,
        @RequestParam(required = false) String role,
        @RequestParam(required = false) String status,
        @RequestParam(required = false) String authProvider,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size
    ) {
        return ApiResponse.ok("Danh sách tài khoản người dùng.", admin.listUsers(q, role, status, authProvider, page, size));
    }

    @GetMapping("/users/{userId}")
    public ApiResponse<AdminUserSummaryDto> getUser(@PathVariable Long userId) {
        return ApiResponse.ok("Thông tin tài khoản.", admin.getUser(userId));
    }

    @PatchMapping("/users/{userId}/status")
    public ApiResponse<AdminUserSummaryDto> updateUserStatus(
        Principal p, @PathVariable Long userId, @Valid @RequestBody AdminUserStatusUpdateRequest req
    ) {
        return ApiResponse.ok("Đã cập nhật trạng thái tài khoản và ghi Audit Log.",
            admin.updateUserStatus(adminUserId(p), userId, req));
    }

    @GetMapping("/users/{userId}/credit-transactions")
    public ApiResponse<List<AiCreditTransaction>> userCreditTransactions(@PathVariable Long userId) {
        return ApiResponse.ok("Lịch sử giao dịch AI Credit của người dùng.", admin.getUserCreditTransactions(userId));
    }

    // ---- T085: Destination & Category Management ----

    @GetMapping("/destinations")
    public ApiResponse<List<Destination>> listDestinations(
        @RequestParam(required = false) String q,
        @RequestParam(required = false) String province,
        @RequestParam(required = false) String category,
        @RequestParam(required = false) String verificationStatus
    ) {
        return ApiResponse.ok("Danh sách địa điểm quản trị.", admin.listAdminDestinations(q, province, category, verificationStatus));
    }

    @GetMapping("/destinations/page")
    public ApiResponse<AdminDestinationPageDto> listDestinationsPage(
        @RequestParam(required = false) String q,
        @RequestParam(required = false) String province,
        @RequestParam(required = false) String category,
        @RequestParam(required = false) String status,
        @RequestParam(required = false) String verificationStatus,
        @RequestParam(defaultValue = "id_desc") String sort,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "15") int size
    ) {
        return ApiResponse.ok("Danh sách địa điểm quản trị (phân trang).",
            admin.listAdminDestinationsPage(q, province, category, status, verificationStatus, sort, page, size));
    }

    @PostMapping("/destinations")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<Destination> createDestination(Principal p, @Valid @RequestBody AdminDestinationUpsertRequest req) {
        return ApiResponse.ok("Đã thêm địa điểm mới (trạng thái mặc định UNVERIFIED).",
            admin.createDestination(adminUserId(p), req));
    }

    @PatchMapping("/destinations/{destinationId}")
    public ApiResponse<Destination> updateDestination(
        Principal p, @PathVariable Long destinationId, @Valid @RequestBody AdminDestinationUpsertRequest req
    ) {
        return ApiResponse.ok("Đã cập nhật thông tin địa điểm.", admin.updateDestination(adminUserId(p), destinationId, req));
    }

    @DeleteMapping("/destinations/{destinationId}")
    public ApiResponse<Void> deleteDestination(Principal p, @PathVariable Long destinationId) {
        admin.deleteDestination(adminUserId(p), destinationId);
        return ApiResponse.ok("Đã xóa địa điểm chưa sử dụng và ghi Audit Log.", null);
    }

    @PatchMapping("/destinations/{destinationId}/status")
    public ApiResponse<Destination> updateDestinationStatus(
        Principal p, @PathVariable Long destinationId, @Valid @RequestBody AdminStatusReasonRequest req
    ) {
        return ApiResponse.ok("Đã cập nhật trạng thái xuất bản địa điểm.",
            admin.updateDestinationStatus(adminUserId(p), destinationId, req));
    }

    @PatchMapping("/destinations/{destinationId}/verification")
    public ApiResponse<Destination> updateDestinationVerification(
        Principal p, @PathVariable Long destinationId, @Valid @RequestBody AdminVerificationUpdateRequest req
    ) {
        return ApiResponse.ok("Đã cập nhật trạng thái xác minh địa điểm.",
            admin.updateDestinationVerification(adminUserId(p), destinationId, req));
    }

    @GetMapping("/categories")
    public ApiResponse<List<AdminCategoryDto>> listCategories() {
        return ApiResponse.ok("Danh sách danh mục địa điểm.", admin.listCategories());
    }

    @PostMapping("/categories")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<AdminCategoryDto> createCategory(Principal p, @Valid @RequestBody AdminCategoryUpsertRequest req) {
        return ApiResponse.ok("Đã tạo danh mục mới.", admin.createCategory(adminUserId(p), req));
    }

    @PatchMapping("/categories/{categoryId}")
    public ApiResponse<AdminCategoryDto> updateCategory(
        Principal p, @PathVariable Long categoryId, @Valid @RequestBody AdminCategoryUpsertRequest req
    ) {
        return ApiResponse.ok("Đã cập nhật danh mục.", admin.updateCategory(adminUserId(p), categoryId, req));
    }

    // ---- T086: Community Moderation ----

    @GetMapping("/community/reports")
    public ApiResponse<List<AdminModerationReportDto>> listReports(@RequestParam(required = false) String status) {
        return ApiResponse.ok("Danh sách báo cáo nội dung cộng đồng.", admin.listModerationReports(status));
    }

    @PatchMapping("/community/reports/{reportId}")
    public ApiResponse<AdminModerationReportDto> decideReport(
        Principal p, @PathVariable Long reportId, @Valid @RequestBody AdminModerationDecisionRequest req
    ) {
        return ApiResponse.ok("Đã xử lý báo cáo và ghi Audit Log.",
            admin.decideModerationReport(adminUserId(p), reportId, req));
    }

    @GetMapping("/community/moderation/stats")
    public ApiResponse<ModerationStatsDto> moderationStats() {
        return ApiResponse.ok("Thống kê kiểm duyệt cộng đồng.", moderation.getStats());
    }

    @GetMapping("/community/moderation/queue")
    public ApiResponse<ModerationQueuePageDto> moderationQueue(
        @RequestParam(defaultValue = "ALL_REPORTS") String tab,
        @RequestParam(required = false) String title,
        @RequestParam(required = false) Long postId,
        @RequestParam(required = false) String author,
        @RequestParam(required = false) String postStatus,
        @RequestParam(required = false) String violationCategory,
        @RequestParam(required = false) String fromDate,
        @RequestParam(required = false) String toDate,
        @RequestParam(defaultValue = "date_desc") String sort,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "15") int size
    ) {
        return ApiResponse.ok(
            "Hàng đợi kiểm duyệt cộng đồng (gom nhóm theo bài viết, phân trang phía máy chủ).",
            moderation.listQueue(tab, title, postId, author, postStatus, violationCategory, fromDate, toDate, sort, page, size)
        );
    }

    @GetMapping("/community/moderation/posts/{postId}")
    public ApiResponse<ModerationPostDetailDto> moderationPostDetail(@PathVariable Long postId) {
        return ApiResponse.ok("Chi tiết kiểm duyệt bài viết cộng đồng.", moderation.getModerationDetail(postId));
    }

    @PostMapping("/community/moderation/posts/{postId}/actions")
    public ApiResponse<ModerationActionResponseDto> executeModerationAction(
        Principal p,
        @PathVariable Long postId,
        @Valid @RequestBody ModerationActionRequest req
    ) {
        return ApiResponse.ok(
            "Đã thực hiện quyết định kiểm duyệt, đồng bộ thông báo và ghi Audit Log.",
            moderation.executeAction(adminUserId(p), postId, req)
        );
    }

    // ---- T087 & T088: AI Configuration, Usage & Credit Adjustments ----

    @GetMapping("/ai/configuration")
    public ApiResponse<AdminAiConfigurationDto> getAiConfig() {
        return ApiResponse.ok("Cấu hình AI và danh sách phiên bản Prompt.", admin.getAiConfiguration());
    }

    @PatchMapping("/ai/configuration")
    public ApiResponse<AdminAiConfigurationDto> patchAiConfig(
        Principal p, @Valid @RequestBody AdminAiConfigurationPatchRequest req
    ) {
        return ApiResponse.ok("Đã cập nhật cấu hình vận hành AI và ghi Audit Log.",
            admin.updateAiConfiguration(adminUserId(p), req));
    }

    @GetMapping("/ai/usage/summary")
    public ApiResponse<AdminAiUsageSummaryDto> getAiUsageSummary(@RequestParam(defaultValue = "30") int days) {
        return ApiResponse.ok("Tổng hợp hoạt động và Token Usage AI.", admin.getAiUsageSummary(days));
    }

    @GetMapping("/ai/usage")
    public ApiResponse<List<AdminAiUsageRowDto>> listAiUsage(
        @RequestParam(required = false) Long userId,
        @RequestParam(required = false) String operationType,
        @RequestParam(required = false) String status
    ) {
        return ApiResponse.ok("Nhật ký yêu cầu AI.", admin.listAiUsage(userId, operationType, status));
    }

    @GetMapping("/ai/credits/overview")
    public ApiResponse<AdminCreditOverviewDto> creditOverview() {
        return ApiResponse.ok("Tổng hợp ví và sổ cái AI Credit toàn hệ thống.", admin.getCreditOverview());
    }

    @GetMapping("/ai/credits/transactions")
    public ApiResponse<AdminCreditTransactionPageDto> listCreditTransactions(
        @RequestParam(required = false) Long userId,
        @RequestParam(required = false) String type,
        @RequestParam(required = false) String q,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size
    ) {
        return ApiResponse.ok("Lịch sử giao dịch AI Credit (phân trang).", admin.listCreditTransactions(userId, type, q, page, size));
    }

    @PostMapping("/ai/credits/adjustments")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<AdminCreditAdjustmentResponse> adjustCredits(
        Principal p, @Valid @RequestBody AdminCreditAdjustmentRequest req
    ) {
        return ApiResponse.ok("Đã điều chỉnh AI Credit kèm giao dịch Ledger và Audit Log.",
            admin.adjustUserCredits(adminUserId(p), req));
    }

    // ---- T089: System Health & Immutable Audit Log ----

    @GetMapping("/system/health")
    public ApiResponse<AdminSystemHealthDto> systemHealth() {
        return ApiResponse.ok("Trạng thái sức khỏe hệ thống.", admin.getSystemHealth());
    }

    @GetMapping("/audit-logs")
    public ApiResponse<List<AdminAuditLogDto>> auditLogs(
        @RequestParam(required = false) String actionType,
        @RequestParam(required = false) String resourceType,
        @RequestParam(required = false) Long actorUserId
    ) {
        return ApiResponse.ok("Nhật ký quản trị hệ thống (Audit Log).", admin.listAuditLogs(actionType, resourceType, actorUserId));
    }

    @GetMapping("/audit-logs/page")
    public ApiResponse<AdminAuditLogPageDto> auditLogsPage(
        @RequestParam(required = false) String q,
        @RequestParam(required = false) Long actorUserId,
        @RequestParam(required = false) String actionType,
        @RequestParam(required = false) String resourceType,
        @RequestParam(required = false) String result,
        @RequestParam(required = false) String fromDate,
        @RequestParam(required = false) String toDate,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size
    ) {
        return ApiResponse.ok(
            "Nhật ký quản trị hệ thống (phân trang & bộ lọc).",
            admin.listAuditLogsPaged(q, actorUserId, actionType, resourceType, result, fromDate, toDate, page, size)
        );
    }
}
