package vn.tripmate.admin;

import jakarta.validation.Valid;
import java.security.Principal;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import vn.tripmate.account.AccountService;
import vn.tripmate.admin.service.AdminNotificationCampaignService;
import vn.tripmate.common.ApiResponse;
import vn.tripmate.utilities.dto.Phase06cDtos.AdminNotificationCampaignDto;
import vn.tripmate.utilities.dto.Phase06cDtos.AdminNotificationCampaignRequest;

@RestController
@RequestMapping("/api/admin/notifications")
@PreAuthorize("hasRole('ADMIN')")
public class AdminNotificationController {

    private final AdminNotificationCampaignService campaignService;
    private final AccountService accounts;

    public AdminNotificationController(AdminNotificationCampaignService campaignService, AccountService accounts) {
        this.campaignService = campaignService;
        this.accounts = accounts;
    }

    private Long adminId(Principal p) {
        return accounts.getByEmail(p.getName()).getId();
    }

    @GetMapping("/campaigns")
    public ApiResponse<List<AdminNotificationCampaignDto>> listCampaigns() {
        return ApiResponse.ok("Danh sách chiến dịch thông báo quản trị.", campaignService.listCampaigns());
    }

    @PostMapping("/campaigns")
    public ApiResponse<AdminNotificationCampaignDto> createCampaign(
        Principal p, @Valid @RequestBody AdminNotificationCampaignRequest req
    ) {
        return ApiResponse.ok("Đã xử lý chiến dịch thông báo.", campaignService.createCampaign(adminId(p), req));
    }

    @PostMapping("/campaigns/{campaignId}/send")
    public ApiResponse<AdminNotificationCampaignDto> sendNow(Principal p, @PathVariable Long campaignId) {
        return ApiResponse.ok("Đã gửi thông báo.", campaignService.sendCampaignNow(adminId(p), campaignId));
    }

    @PostMapping("/campaigns/{campaignId}/cancel")
    public ApiResponse<AdminNotificationCampaignDto> cancel(Principal p, @PathVariable Long campaignId) {
        return ApiResponse.ok("Đã hủy thông báo.", campaignService.cancelCampaign(adminId(p), campaignId));
    }
}
