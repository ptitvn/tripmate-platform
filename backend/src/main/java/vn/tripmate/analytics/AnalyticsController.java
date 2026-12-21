package vn.tripmate.analytics;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.security.Principal;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import vn.tripmate.account.UserAccount;
import vn.tripmate.account.UserRepository;
import vn.tripmate.analytics.service.AnalyticsService;
import vn.tripmate.common.ApiResponse;

@RestController
public class AnalyticsController {

    private final AnalyticsService analyticsService;
    private final UserRepository userRepository;

    public AnalyticsController(AnalyticsService analyticsService, UserRepository userRepository) {
        this.analyticsService = analyticsService;
        this.userRepository = userRepository;
    }

    public record TrackEventRequest(
        @NotBlank @Size(max = 64) String eventName,
        @Size(max = 64) String sessionKey,
        @Size(max = 160) String routePath,
        @Size(max = 100) String targetKey,
        @Size(max = 20) String environment
    ) {}

    @PostMapping("/api/analytics/events")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public ApiResponse<Map<String, Boolean>> trackEvent(
        Principal principal,
        @Valid @RequestBody TrackEventRequest req
    ) {
        Long userId = resolveUserId(principal);
        boolean recorded = analyticsService.recordEvent(
            userId, req.eventName(), req.sessionKey(), req.routePath(), req.targetKey(), req.environment()
        );
        return ApiResponse.ok("Đã ghi nhận sự kiện.", Map.of("recorded", recorded));
    }

    @PostMapping("/api/analytics/heartbeat")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void heartbeat(Principal principal) {
        Long userId = resolveUserId(principal);
        analyticsService.recordHeartbeat(userId);
    }

    @GetMapping("/api/admin/analytics/overview")
    public ApiResponse<AnalyticsService.OverviewDto> overview(@RequestParam(defaultValue = "30") int days) {
        return ApiResponse.ok("Tổng quan phân tích hệ thống.", analyticsService.getOverview(days));
    }

    @GetMapping("/api/admin/analytics/user-growth")
    public ApiResponse<List<AnalyticsService.DailyPoint>> userGrowth(@RequestParam(defaultValue = "30") int days) {
        return ApiResponse.ok("Biểu đồ tăng trưởng người dùng.", analyticsService.getDailySeries(days));
    }

    @GetMapping("/api/admin/analytics/active-users")
    public ApiResponse<AnalyticsService.ActiveUsersDto> activeUsers() {
        return ApiResponse.ok("Thống kê người dùng hoạt động.", analyticsService.getActiveUsers());
    }

    @GetMapping("/api/admin/analytics/feature-usage")
    public ApiResponse<Map<String, Object>> featureUsage(@RequestParam(defaultValue = "30") int days) {
        AnalyticsService.OverviewDto ov = analyticsService.getOverview(days);
        return ApiResponse.ok("Thống kê mức sử dụng tính năng và địa điểm.", Map.of(
            "rangeDays", ov.rangeDays(),
            "topFeatures", ov.topFeatures(),
            "topDestinations", ov.topDestinations()
        ));
    }

    @GetMapping("/api/admin/analytics/conversion-funnel")
    public ApiResponse<AnalyticsService.FunnelDto> funnel(@RequestParam(defaultValue = "30") int days) {
        return ApiResponse.ok("Phễu chuyển đổi người dùng.", analyticsService.getConversionFunnel(days));
    }

    @GetMapping("/api/admin/analytics/ai-usage")
    public ApiResponse<List<AnalyticsService.DailyPoint>> aiUsage(@RequestParam(defaultValue = "30") int days) {
        return ApiResponse.ok("Thống kê sử dụng AI theo ngày.", analyticsService.getDailySeries(days));
    }

    private Long resolveUserId(Principal principal) {
        if (principal == null) return null;
        return userRepository.findByEmail(principal.getName().toLowerCase(Locale.ROOT))
            .map(UserAccount::getId)
            .orElse(null);
    }
}
