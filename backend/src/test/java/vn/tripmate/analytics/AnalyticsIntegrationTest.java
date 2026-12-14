package vn.tripmate.analytics;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import vn.tripmate.account.AccountService;
import vn.tripmate.account.RegisterRequest;
import vn.tripmate.account.UserDto;
import vn.tripmate.analytics.service.AnalyticsService;

@SpringBootTest
@ActiveProfiles("test")
class AnalyticsIntegrationTest {

    @Autowired private AnalyticsService analyticsService;
    @Autowired private AccountService accountService;

    @Test
    void recordsAllowlistedEventsDeduplicatesRapidRepeatsAndComputesActiveUsersAndFunnel() {
        UserDto user = accountService.register(new RegisterRequest("Analytics User", "ana-test@tripmate.test", "Password123!"));

        // 1. Disallowed event rejected
        assertThat(analyticsService.recordEvent(user.id(), "unknown_hack_event", "sid-1", "/app", null, "local")).isFalse();

        // 2. Valid page_view recorded & rapid duplicate suppressed within 3s
        assertThat(analyticsService.recordEvent(user.id(), "page_view", "sid-dup-1", "/explore?secret=123", null, "production")).isTrue();
        assertThat(analyticsService.recordEvent(user.id(), "page_view", "sid-dup-1", "/explore?secret=456", null, "production")).isFalse();

        // 3. Funnel events & destination view recorded
        assertThat(analyticsService.recordEvent(user.id(), "destination_view", "sid-dup-1", "/explore/dai-noi-hue", "dai-noi-hue", "production")).isTrue();
        assertThat(analyticsService.recordEvent(user.id(), "ai_questionnaire_started", "sid-dup-1", "/app/ai-planner", null, "production")).isTrue();

        // 4. Heartbeat updates lastActiveAt -> counted in 5m / DAU / WAU / MAU
        analyticsService.recordHeartbeat(user.id());
        AnalyticsService.ActiveUsersDto active = analyticsService.getActiveUsers();
        assertThat(active.onlineLast5Minutes()).isGreaterThanOrEqualTo(1L);
        assertThat(active.activeTodayDau()).isGreaterThanOrEqualTo(1L);

        // 5. Overview & Funnel return real aggregated data
        AnalyticsService.OverviewDto ov = analyticsService.getOverview(30);
        assertThat(ov.totalUsers()).isGreaterThanOrEqualTo(1L);
        assertThat(ov.topDestinations()).anyMatch(d -> "dai-noi-hue".equals(d.key()));

        AnalyticsService.FunnelDto funnel = analyticsService.getConversionFunnel(30);
        assertThat(funnel.steps()).hasSize(6);
        assertThat(funnel.steps().get(1).uniqueCount()).isGreaterThanOrEqualTo(1L);
    }
}
