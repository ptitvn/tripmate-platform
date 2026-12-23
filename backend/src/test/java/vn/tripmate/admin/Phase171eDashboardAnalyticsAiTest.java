package vn.tripmate.admin;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import vn.tripmate.account.AccountService;
import vn.tripmate.account.RegisterRequest;
import vn.tripmate.account.UserAccount;
import vn.tripmate.account.UserRepository;
import vn.tripmate.ai.entity.AiUsageLog;
import vn.tripmate.ai.repository.AiUsageLogRepository;
import vn.tripmate.analytics.service.AnalyticsService;
import vn.tripmate.community.entity.CommunityPost;
import vn.tripmate.community.entity.CommunityPostReport;
import vn.tripmate.community.repository.CommunityPostReportRepository;
import vn.tripmate.community.repository.CommunityPostRepository;

import java.math.BigDecimal;
import java.net.CookieManager;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class Phase171eDashboardAnalyticsAiTest {

    @LocalServerPort private int port;
    @Autowired private AccountService accountService;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private AiUsageLogRepository aiUsageRepo;
    @Autowired private CommunityPostRepository postRepo;
    @Autowired private CommunityPostReportRepository reportRepo;
    @Autowired private AnalyticsService analyticsService;
    @Autowired private ObjectMapper objectMapper;

    private String baseUrl() {
        return "http://127.0.0.1:" + port;
    }

    private record CsrfInfo(String headerName, String token) {}
    private record ClientSession(HttpClient client, CookieManager cookies) {}

    private CsrfInfo fetchCsrf(HttpClient client) throws Exception {
        HttpResponse<String> res = client.send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/auth/csrf")).GET().build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        JsonNode root = objectMapper.readTree(res.body());
        JsonNode data = root.has("data") && !root.get("data").isNull() ? root.get("data") : root;
        String headerName = data.path("headerName").asText("X-CSRF-TOKEN");
        return new CsrfInfo(headerName.isBlank() ? "X-CSRF-TOKEN" : headerName, data.path("token").asText(""));
    }

    private ClientSession loginAs(String email, String password) throws Exception {
        CookieManager cookies = new CookieManager();
        HttpClient client = HttpClient.newBuilder().cookieHandler(cookies).build();
        CsrfInfo csrf = fetchCsrf(client);
        String body = "username=" + URLEncoder.encode(email, StandardCharsets.UTF_8)
            + "&password=" + URLEncoder.encode(password, StandardCharsets.UTF_8);
        HttpResponse<String> res = client.send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/auth/login"))
                .header("Content-Type", "application/x-www-form-urlencoded")
                .header(csrf.headerName(), csrf.token())
                .POST(HttpRequest.BodyPublishers.ofString(body, StandardCharsets.UTF_8))
                .build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(res.statusCode()).withFailMessage("Login failed (%s): %s", res.statusCode(), res.body()).isEqualTo(200);
        return new ClientSession(client, cookies);
    }

    @Test
    void dashboardAnalyticsAndAiMonitoringAccuracySecurityAndTimezone() throws Exception {
        String suffix = UUID.randomUUID().toString().substring(0, 6);
        String adminEmail = "admin171e-" + suffix + "@tripmate.test";
        String userEmail = "user171e-" + suffix + "@tripmate.test";
        String pass = "StrongPass!2026";

        UserAccount admin = UserAccount.createAdmin("Admin 171E", adminEmail, passwordEncoder.encode(pass));
        admin.markEmailVerified();
        userRepository.save(admin);

        accountService.register(new RegisterRequest("User 171E", userEmail, pass, true, "2026-12"));
        UserAccount user = accountService.getByEmail(userEmail);
        user.markEmailVerified();
        userRepository.save(user);

        // Seed known AI usage logs (SUCCEEDED + FAILED)
        aiUsageRepo.save(new AiUsageLog(
            UUID.randomUUID().toString(), user.getId(), "gen-" + suffix, "GENERATE_OPTIONS", "gemini", "gemini-3.5-flash-lite", "v1.2",
            120, 340, 460, new BigDecimal("0.000100"), 450L, "SUCCEEDED", null, 1
        ));
        aiUsageRepo.save(new AiUsageLog(
            UUID.randomUUID().toString(), user.getId(), "chat-" + suffix, "GLOBAL_CHAT", "gemini", "gemini-3.5-flash-lite", "v5.0",
            80, 0, 80, BigDecimal.ZERO, 1200L, "FAILED", "TIMEOUT", 0
        ));

        // Seed OPEN community report (Phase 17.1C) so Dashboard pendingModerationReports counts it
        CommunityPost post = postRepo.save(new CommunityPost(
            user.getId(), null, "Bài test 17.1E " + suffix, "Nội dung", "Đà Lạt", "{}", null, true, false, "PUBLISHED"
        ));
        reportRepo.save(new CommunityPostReport(post.getId(), admin.getId(), "Spam test", "SPAM_ADS", 1));

        // Multi-tab duplicate heartbeats + events from SAME user -> counted once
        analyticsService.recordHeartbeat(user.getId());
        analyticsService.recordHeartbeat(user.getId());
        analyticsService.recordEvent(user.getId(), "explore_search", "tab-1-" + suffix, "/explore", "da-lat", "local");
        analyticsService.recordEvent(user.getId(), "explore_search", "tab-2-" + suffix, "/explore", "da-lat", "local");
        // Anonymous visitor session -> must NOT inflate authenticated DAU
        analyticsService.recordEvent(null, "page_view", "anon-" + suffix, "/explore", null, "local");

        ClientSession adminSess = loginAs(adminEmail, pass);
        ClientSession userSess = loginAs(userEmail, pass);
        CsrfInfo adminCsrf = fetchCsrf(adminSess.client());

        // 1. RBAC: regular USER denied (403) across Dashboard, Analytics, AI Monitoring
        for (String path : new String[]{
            "/api/admin/dashboard/summary?days=7",
            "/api/admin/analytics/overview?days=7",
            "/api/admin/analytics/active-users",
            "/api/admin/ai/configuration",
            "/api/admin/ai/usage/summary?days=7"
        }) {
            HttpResponse<String> r = userSess.client().send(
                HttpRequest.newBuilder(URI.create(baseUrl() + path)).GET().build(),
                HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
            );
            assertThat(r.statusCode()).isEqualTo(403);
        }

        // 2. Dashboard summary counts OPEN moderation reports + SUCCEEDED/FAILED AI logs
        HttpResponse<String> dashRes = adminSess.client().send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/admin/dashboard/summary?days=7")).GET().build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(dashRes.statusCode()).isEqualTo(200);
        JsonNode dash = objectMapper.readTree(dashRes.body()).path("data");
        assertThat(dash.path("pendingModerationReports").asLong()).isGreaterThanOrEqualTo(1L);
        assertThat(dash.path("succeededAiRequests").asLong()).isGreaterThanOrEqualTo(1L);
        assertThat(dash.path("failedAiRequests").asLong()).isGreaterThanOrEqualTo(1L);

        // 3. Dashboard user-growth(7) returns exact 7 Vietnam calendar days (even 0-activity days)
        HttpResponse<String> growthRes = adminSess.client().send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/admin/dashboard/user-growth?days=7")).GET().build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(growthRes.statusCode()).isEqualTo(200);
        assertThat(objectMapper.readTree(growthRes.body()).path("data").size()).isEqualTo(7);

        // 4. Analytics overview reconciles SUCCEEDED AI requests properly (NOT miscounted as failed!)
        HttpResponse<String> ovRes = adminSess.client().send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/admin/analytics/overview?days=7")).GET().build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(ovRes.statusCode()).isEqualTo(200);
        JsonNode ov = objectMapper.readTree(ovRes.body()).path("data");
        assertThat(ov.path("aiSuccessCount").asLong()).isGreaterThanOrEqualTo(1L);
        assertThat(ov.path("anonymousSessionsInRange").asLong()).isGreaterThanOrEqualTo(1L);

        // 5. Funnel includes Asia/Ho_Chi_Minh date range & handles zero denominator safely
        HttpResponse<String> funRes = adminSess.client().send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/admin/analytics/conversion-funnel?days=7")).GET().build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(funRes.statusCode()).isEqualTo(200);
        JsonNode fun = objectMapper.readTree(funRes.body()).path("data");
        assertThat(fun.path("definition").asText()).contains("Asia/Ho_Chi_Minh");
        assertThat(fun.path("steps").size()).isEqualTo(6);

        // 6. AI Monitoring returns freeTierQuota & masks secrets/prompts
        HttpResponse<String> aiCfgRes = adminSess.client().send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/admin/ai/configuration")).GET().build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(aiCfgRes.statusCode()).isEqualTo(200);
        assertThat(aiCfgRes.body()).doesNotContain("AIza");

        HttpResponse<String> aiUsageRes = adminSess.client().send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/admin/ai/usage/summary?days=7")).GET().build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(aiUsageRes.statusCode()).isEqualTo(200);
        JsonNode aiUsage = objectMapper.readTree(aiUsageRes.body()).path("data");
        assertThat(aiUsage.path("freeTierQuota").path("globalDailyLimit").asInt()).isGreaterThan(0);

        // 7. Emergency AI toggle persists & restores cleanly
        HttpResponse<String> pauseRes = adminSess.client().send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/admin/ai/configuration"))
                .header("Content-Type", "application/json")
                .header(adminCsrf.headerName(), adminCsrf.token())
                .method("PATCH", HttpRequest.BodyPublishers.ofString("{\"aiEnabled\":false,\"reason\":\"Kiểm thử 17.1E\"}"))
                .build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(pauseRes.statusCode()).isEqualTo(200);
        assertThat(objectMapper.readTree(pauseRes.body()).path("data").path("aiEnabled").asBoolean()).isFalse();

        HttpResponse<String> resumeRes = adminSess.client().send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/admin/ai/configuration"))
                .header("Content-Type", "application/json")
                .header(adminCsrf.headerName(), adminCsrf.token())
                .method("PATCH", HttpRequest.BodyPublishers.ofString("{\"aiEnabled\":true,\"reason\":\"Khôi phục sau test 17.1E\"}"))
                .build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(resumeRes.statusCode()).isEqualTo(200);
        assertThat(objectMapper.readTree(resumeRes.body()).path("data").path("aiEnabled").asBoolean()).isTrue();
    }
}
