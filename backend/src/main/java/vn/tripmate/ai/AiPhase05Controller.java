package vn.tripmate.ai;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import vn.tripmate.account.AccountService;
import vn.tripmate.ai.dto.Phase05AiDtos.*;
import vn.tripmate.ai.service.AiPhase05Service;
import vn.tripmate.ai.service.AiUsageService;
import vn.tripmate.common.ApiResponse;

import java.security.Principal;
import java.util.List;

/**
 * Phase 05 REST API: Personal Travel Preference Profile, Unified AI History,
 * Credit Wallet & Transaction Ledger, Credit Policy, Service Plans (Preview),
 * Token Usage Summary, Admin AI Monitoring (ROLE_ADMIN) & AI Feedback.
 */
@RestController
public class AiPhase05Controller {
    private final AiPhase05Service phase05Service;
    private final AiUsageService usageService;
    private final AccountService accounts;

    public AiPhase05Controller(AiPhase05Service phase05Service, AiUsageService usageService, AccountService accounts) {
        this.phase05Service = phase05Service;
        this.usageService = usageService;
        this.accounts = accounts;
    }

    private Long currentUserId(Principal p) {
        return accounts.getByEmail(p.getName()).getId();
    }

    // ---- AI-T042: Personal Travel Preference Profile (0 Credit) ----

    @GetMapping("/api/users/me/travel-preferences")
    public ApiResponse<TravelPreferenceProfileDto> getTravelPreferences(Principal p) {
        return ApiResponse.ok("Hồ sơ sở thích du lịch cá nhân.", phase05Service.getTravelPreferences(currentUserId(p)));
    }

    @PutMapping("/api/users/me/travel-preferences")
    public ApiResponse<TravelPreferenceProfileDto> saveTravelPreferences(
        Principal p,
        @Valid @RequestBody TravelPreferenceUpsertRequest req
    ) {
        return ApiResponse.ok("Đã lưu hồ sơ sở thích du lịch cá nhân.", phase05Service.saveTravelPreferences(currentUserId(p), req));
    }

    @DeleteMapping("/api/users/me/travel-preferences")
    public ApiResponse<Void> deleteTravelPreferences(Principal p) {
        phase05Service.deleteTravelPreferences(currentUserId(p));
        return ApiResponse.ok("Đã xóa hồ sơ sở thích cá nhân và khôi phục mặc định.", null);
    }

    // ---- AI-T044: Unified AI History (0 Credit) ----

    @GetMapping("/api/ai/history")
    public ApiResponse<List<AiHistoryItemDto>> listHistory(
        Principal p,
        @RequestParam(defaultValue = "ALL") String type,
        @RequestParam(defaultValue = "ALL") String status,
        @RequestParam(required = false) String q
    ) {
        return ApiResponse.ok("Lịch sử sử dụng AI.", phase05Service.listHistory(currentUserId(p), type, status, q));
    }

    @DeleteMapping("/api/ai/history/{generationId}")
    public ApiResponse<Void> deleteHistory(Principal p, @PathVariable String generationId) {
        phase05Service.deleteHistoryItem(currentUserId(p), generationId);
        return ApiResponse.ok("Đã ẩn bản ghi lịch sử AI (không ảnh hưởng chuyến đi và sổ đối soát Credit).", null);
    }

    // ---- AI-T045/046/047: Credits, Ledger, Policy, Plans & Usage (0 Credit) ----

    @GetMapping("/api/ai/credits")
    public ApiResponse<CreditWalletDto> getCreditWallet(Principal p) {
        return ApiResponse.ok("Số dư ví AI Credits.", usageService.getWallet(currentUserId(p)));
    }

    @GetMapping("/api/ai/credits/transactions")
    public ApiResponse<List<CreditTransactionDto>> listCreditTransactions(Principal p) {
        return ApiResponse.ok("Lịch sử giao dịch AI Credits.", usageService.listTransactions(currentUserId(p)));
    }

    @GetMapping("/api/ai/credits/policy")
    public ApiResponse<CreditPolicyDto> getCreditPolicy() {
        return ApiResponse.ok("Chính sách AI Credits.", usageService.getCreditPolicy());
    }

    @GetMapping("/api/ai/plans")
    public ApiResponse<List<ServicePlanDto>> getServicePlans(Principal p) {
        return ApiResponse.ok("Thông tin gói dịch vụ AI (MVP).", phase05Service.getServicePlans(currentUserId(p)));
    }

    @GetMapping("/api/ai/usage/me")
    public ApiResponse<UserUsageSummaryDto> getMyUsage(Principal p) {
        return ApiResponse.ok("Thống kê sử dụng AI cá nhân.", phase05Service.getMyUsageSummary(currentUserId(p)));
    }

    // Protected by SecurityConfig: .requestMatchers("/api/admin/**").hasRole("ADMIN")
    @GetMapping("/api/admin/ai/monitoring")
    public ApiResponse<AdminAiMonitoringDto> getAdminMonitoring() {
        return ApiResponse.ok("Giám sát hiệu năng & chi phí AI toàn hệ thống.", phase05Service.getAdminMonitoringSummary());
    }

    // ---- AI-T049: AI Quality Feedback (0 Credit) ----

    @PostMapping("/api/ai/feedback")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<AiFeedbackDto> submitFeedback(Principal p, @Valid @RequestBody AiFeedbackRequest req) {
        return ApiResponse.ok("Cảm ơn phản hồi của bạn về chất lượng AI.", phase05Service.submitFeedback(currentUserId(p), req));
    }

    @GetMapping("/api/ai/feedback")
    public ApiResponse<List<AiFeedbackDto>> listMyFeedback(Principal p) {
        return ApiResponse.ok("Danh sách phản hồi AI đã gửi.", phase05Service.listMyFeedback(currentUserId(p)));
    }
}
