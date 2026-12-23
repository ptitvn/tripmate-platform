package vn.tripmate.admin;

import java.net.CookieManager;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import vn.tripmate.account.AccountService;
import vn.tripmate.account.RegisterRequest;
import vn.tripmate.account.UserAccount;
import vn.tripmate.account.UserRepository;
import vn.tripmate.admin.dto.Phase07aAdminDtos.*;
import vn.tripmate.admin.entity.AdminAuditLog;
import vn.tripmate.admin.repository.AdminAuditLogRepository;
import vn.tripmate.admin.service.AdminManagementService;
import vn.tripmate.ai.service.AiUsageService;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class Phase171bAdminSeparationTest {

    @LocalServerPort private int port;
    @Autowired private AccountService accountService;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private AdminManagementService adminService;
    @Autowired private AdminAuditLogRepository auditRepository;
    @Autowired private AiUsageService aiUsageService;

    @Test
    void separatedAdminApisEnforceRbacSanitizeSecretsAndSupportFilteringAndPagination() throws Exception {
        String adminEmail = "adm171b-" + UUID.randomUUID().toString().substring(0, 8) + "@tripmate.test";
        UserAccount admin = userRepository.save(
            UserAccount.createAdmin("Admin 17.1B", adminEmail, passwordEncoder.encode("TripMateAdm!2026"))
        );

        String userEmail = "usr171b-" + UUID.randomUUID().toString().substring(0, 8) + "@tripmate.test";
        accountService.register(new RegisterRequest("Traveler 17.1B", userEmail, "TripMateUsr!2026", true, "2026-12"));
        UserAccount normalUser = accountService.getByEmail(userEmail);

        // Initialize user credit wallet & apply an adjustment so ledger + audit have real rows
        aiUsageService.getQuotaStatus(normalUser.getId());
        adminService.adjustUserCredits(
            admin.getId(),
            new AdminCreditAdjustmentRequest(normalUser.getId(), 7, "GRANT", "Thưởng kiểm thử Phase 17.1B", "idem-171b-1")
        );

        // Insert an audit entry containing a secret-looking JSON key to verify automatic redaction
        auditRepository.save(new AdminAuditLog(
            admin.getId(),
            "SYSTEM_CONFIG_UPDATED",
            "SYSTEM_CONFIG",
            "TEST_REDACT",
            "SUCCESS",
            "Kiểm tra ẩn thông tin nhạy cảm",
            UUID.randomUUID().toString(),
            "{\"apiKey\":\"SUPER_SECRET_VALUE_999\",\"safeNote\":\"ok\"}"
        ));

        // 1. System Health returns real metrics without leaking secrets or connection URLs
        AdminSystemHealthDto health = adminService.getSystemHealth();
        assertThat(health.backendStatus()).isEqualTo("UP");
        assertThat(health.databaseStatus()).isEqualTo("UP");
        assertThat(health.dbLatencyMs()).isGreaterThanOrEqualTo(0L);
        assertThat(health.jvmMaxMemoryMb()).isGreaterThan(0L);
        assertThat(health.checkedAt()).isNotNull();

        // 2. Paginated Audit Log resolves actor name/email, filters accurately & redacts secrets
        AdminAuditLogPageDto auditPage = adminService.listAuditLogsPaged(
            "TEST_REDACT", admin.getId(), "SYSTEM_CONFIG_UPDATED", "SYSTEM_CONFIG", "SUCCESS", null, null, 0, 10
        );
        assertThat(auditPage.totalItems()).isGreaterThanOrEqualTo(1L);
        AdminAuditLogItemDto logItem = auditPage.items().get(0);
        assertThat(logItem.actorName()).isEqualTo("Admin 17.1B");
        assertThat(logItem.actorEmail()).isEqualTo(adminEmail);
        assertThat(logItem.metadataJson()).contains("[REDACTED]").doesNotContain("SUPER_SECRET_VALUE_999");

        // 3. User Management returns stats, authProvider, tripCount & filters by authProvider
        AdminUserPageDto userPage = adminService.listUsers("Traveler 17.1B", "USER", "ACTIVE", "PASSWORD", 0, 10);
        assertThat(userPage.totalItems()).isEqualTo(1L);
        assertThat(userPage.stats().totalUsers()).isGreaterThanOrEqualTo(2L);
        assertThat(userPage.items().get(0).authProvider()).isEqualTo("PASSWORD");

        // 4. Credit Management overview & ledger transactions reflect real balances
        AdminCreditOverviewDto creditOverview = adminService.getCreditOverview();
        assertThat(creditOverview.totalCreditsGranted()).isGreaterThanOrEqualTo(7L);
        assertThat(creditOverview.totalCurrentBalance()).isGreaterThanOrEqualTo(7L);

        AdminCreditTransactionPageDto txPage = adminService.listCreditTransactions(
            normalUser.getId(), "GRANT", "Phase 17.1B", 0, 10
        );
        assertThat(txPage.totalItems()).isEqualTo(1L);
        assertThat(txPage.items().get(0).userEmail()).isEqualTo(userEmail);
        assertThat(txPage.items().get(0).amount()).isEqualTo(7);

        // 5. HTTP RBAC: normal USER gets 403 on all new separated endpoints; ADMIN gets 200
        HttpClient userClient = loginClient(userEmail, "TripMateUsr!2026");
        for (String path : new String[]{
            "/api/admin/audit-logs/page",
            "/api/admin/ai/credits/overview",
            "/api/admin/ai/credits/transactions"
        }) {
            HttpResponse<String> forbidden = userClient.send(
                HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + path)).GET().build(),
                HttpResponse.BodyHandlers.ofString()
            );
            assertThat(forbidden.statusCode()).isEqualTo(403);
        }

        HttpClient adminClient = loginClient(adminEmail, "TripMateAdm!2026");
        for (String path : new String[]{
            "/api/admin/system/health",
            "/api/admin/audit-logs/page?page=0&size=5",
            "/api/admin/users?page=0&size=5",
            "/api/admin/ai/credits/overview",
            "/api/admin/ai/credits/transactions?page=0&size=5"
        }) {
            HttpResponse<String> ok = adminClient.send(
                HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + path)).GET().build(),
                HttpResponse.BodyHandlers.ofString()
            );
            assertThat(ok.statusCode()).isEqualTo(200);
        }
    }

    private HttpClient loginClient(String email, String password) throws Exception {
        CookieManager cm = new CookieManager();
        HttpClient client = HttpClient.newBuilder().cookieHandler(cm).build();
        HttpResponse<String> csrfRes = client.send(
            HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/api/auth/csrf")).GET().build(),
            HttpResponse.BodyHandlers.ofString()
        );
        String token = extractJsonField(csrfRes.body(), "token");
        String headerName = csrfRes.body().contains("\"headerName\"")
            ? extractJsonField(csrfRes.body(), "headerName")
            : "X-CSRF-TOKEN";
        String body = "username=" + java.net.URLEncoder.encode(email, StandardCharsets.UTF_8)
            + "&password=" + java.net.URLEncoder.encode(password, StandardCharsets.UTF_8);
        HttpResponse<String> loginRes = client.send(
            HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/api/auth/login"))
                .header("Content-Type", "application/x-www-form-urlencoded")
                .header(headerName, token)
                .POST(HttpRequest.BodyPublishers.ofString(body))
                .build(),
            HttpResponse.BodyHandlers.ofString()
        );
        assertThat(loginRes.statusCode()).isEqualTo(200);
        return client;
    }

    private String extractJsonField(String json, String field) {
        String key = "\"" + field + "\":\"";
        int idx = json.indexOf(key);
        int start = idx + key.length();
        int end = json.indexOf('"', start);
        return json.substring(start, end);
    }
}
