package vn.tripmate.admin;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import vn.tripmate.account.AccountService;
import vn.tripmate.account.RegisterRequest;
import vn.tripmate.account.UserAccount;
import vn.tripmate.account.UserRepository;
import vn.tripmate.admin.dto.Phase07aAdminDtos.*;
import vn.tripmate.admin.service.AdminManagementService;
import vn.tripmate.ai.config.AiProperties;
import vn.tripmate.ai.service.AiUsageService;
import vn.tripmate.destination.entity.Destination;
import vn.tripmate.exception.BusinessException;

import java.net.CookieManager;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class Phase07aAdminSecurityAndIntegrationTest {

    @LocalServerPort private int port;
    @Autowired private AccountService accounts;
    @Autowired private UserRepository userRepo;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private UserDetailsService userDetailsService;
    @Autowired private AdminManagementService adminService;
    @Autowired private AiUsageService aiUsage;
    @Autowired private AiProperties aiProps;

    @Test
    void adminHttpRbacBlocksRegularUserAndAllowsAdmin() throws Exception {
        String userEmail = "normal-" + UUID.randomUUID() + "@tripmate.vn";
        accounts.register(new RegisterRequest("Normal User", userEmail, "StrongPass123!"));

        String adminEmail = "adm-" + UUID.randomUUID() + "@tripmate.vn";
        userRepo.save(UserAccount.createAdmin("Super Admin", adminEmail, passwordEncoder.encode("AdminPass12345!")));

        // 1. Unauthenticated -> 401
        HttpClient guest = HttpClient.newHttpClient();
        HttpResponse<String> guestRes = guest.send(
            HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/api/admin/dashboard/summary")).GET().build(),
            HttpResponse.BodyHandlers.ofString()
        );
        assertEquals(401, guestRes.statusCode());

        // 2. Logged-in USER -> 403 Forbidden on /api/admin/**
        HttpClient userClient = loginClient(userEmail, "StrongPass123!");
        HttpResponse<String> userRes = userClient.send(
            HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/api/admin/dashboard/summary")).GET().build(),
            HttpResponse.BodyHandlers.ofString()
        );
        assertEquals(403, userRes.statusCode());

        // 3. Logged-in ADMIN -> 200 OK
        HttpClient adminClient = loginClient(adminEmail, "AdminPass12345!");
        HttpResponse<String> adminRes = adminClient.send(
            HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/api/admin/dashboard/summary")).GET().build(),
            HttpResponse.BodyHandlers.ofString()
        );
        assertEquals(200, adminRes.statusCode());
        assertTrue(adminRes.body().contains("\"totalUsers\""));

        // 4. Active session invalidation when ADMIN suspends already-logged-in USER
        UserAccount normalUser = accounts.getByEmail(userEmail);
        UserAccount adminUser = accounts.getByEmail(adminEmail);
        adminService.updateUserStatus(adminUser.getId(), normalUser.getId(), new AdminUserStatusUpdateRequest("SUSPENDED", "Test active session revocation"));
        HttpResponse<String> revokedRes = userClient.send(
            HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/api/auth/me")).GET().build(),
            HttpResponse.BodyHandlers.ofString()
        );
        assertEquals(403, revokedRes.statusCode());
        assertTrue(revokedRes.body().contains("ACCOUNT_SUSPENDED"));
    }

    @Test
    void userSuspensionLastAdminGuardDestinationsCreditLedgerEmergencyDisableAndAuditLog() {
        String adminEmail = "adm2-" + UUID.randomUUID() + "@tripmate.vn";
        UserAccount admin = userRepo.save(UserAccount.createAdmin("Admin Two", adminEmail, passwordEncoder.encode("AdminPass12345!")));

        String targetEmail = "target-" + UUID.randomUUID() + "@tripmate.vn";
        accounts.register(new RegisterRequest("Target User", targetEmail, "StrongPass123!"));
        UserAccount target = accounts.getByEmail(targetEmail);

        // 1. Self-suspend Admin blocked
        assertThrows(BusinessException.class, () -> adminService.updateUserStatus(
            admin.getId(), admin.getId(), new AdminUserStatusUpdateRequest("SUSPENDED", "Test self lock")
        ));

        // 2. Suspend target user -> UserDetails becomes disabled/locked; then reactivate
        adminService.updateUserStatus(admin.getId(), target.getId(), new AdminUserStatusUpdateRequest("SUSPENDED", "Vi phạm kiểm thử"));
        UserDetails lockedDetails = userDetailsService.loadUserByUsername(targetEmail);
        assertFalse(lockedDetails.isEnabled());
        assertFalse(lockedDetails.isAccountNonLocked());

        adminService.updateUserStatus(admin.getId(), target.getId(), new AdminUserStatusUpdateRequest("ACTIVE", "Mở khóa sau kiểm thử"));
        assertTrue(userDetailsService.loadUserByUsername(targetEmail).isEnabled());

        // 3. Destination creation defaults to UNVERIFIED; VERIFIED requires sourceUrl
        Destination created = adminService.createDestination(admin.getId(), new AdminDestinationUpsertRequest(
            "Đỉnh Langbiang Test", null, "Điểm ngắm cảnh Đà Lạt", "Mô tả chi tiết",
            "Tây Nguyên", "Đà Lạt", "Núi rừng", "Thiên nhiên", "Lạc Dương, Lâm Đồng",
            12.045, 108.439, 50_000L, 120_000L, 120, null, null, null
        ));
        assertEquals("UNVERIFIED", created.getVerificationStatus());
        assertThrows(BusinessException.class, () -> adminService.updateDestinationVerification(
            admin.getId(), created.getId(), new AdminVerificationUpdateRequest("VERIFIED", null, "Thiếu nguồn")
        ));
        Destination verified = adminService.updateDestinationVerification(
            admin.getId(), created.getId(), new AdminVerificationUpdateRequest("VERIFIED", "https://lamdong.gov.vn", "Xác minh nguồn chính thức")
        );
        assertEquals("VERIFIED", verified.getVerificationStatus());
        // Archive test destination so seeded active destination count remains clean for other tests
        adminService.updateDestinationStatus(admin.getId(), created.getId(), new AdminStatusReasonRequest("ARCHIVED", "Cleanup test destination"));

        // 4. Manual Credit Adjustment: Idempotent + Negative Balance Guard + Immutable Ledger
        int beforeCredits = aiUsage.getQuotaStatus(target.getId()).creditsRemaining();
        AdminCreditAdjustmentResponse adj1 = adminService.adjustUserCredits(admin.getId(), new AdminCreditAdjustmentRequest(
            target.getId(), 5, "GRANT", "Hỗ trợ kiểm thử", "idem-adj-001"
        ));
        assertFalse(adj1.idempotentReplay());
        assertEquals(beforeCredits + 5, adj1.balanceAfter());

        AdminCreditAdjustmentResponse adjReplay = adminService.adjustUserCredits(admin.getId(), new AdminCreditAdjustmentRequest(
            target.getId(), 5, "GRANT", "Hỗ trợ kiểm thử", "idem-adj-001"
        ));
        assertTrue(adjReplay.idempotentReplay());
        assertEquals(beforeCredits + 5, aiUsage.getQuotaStatus(target.getId()).creditsRemaining());

        assertThrows(BusinessException.class, () -> adminService.adjustUserCredits(admin.getId(), new AdminCreditAdjustmentRequest(
            target.getId(), -9999, "ADJUSTMENT", "Thử trừ âm", "idem-adj-neg"
        )));

        // 5. AI Emergency Disable blocks new AI requests WITHOUT deducting credits, then restore
        try {
            adminService.updateAiConfiguration(admin.getId(), new AdminAiConfigurationPatchRequest(
                false, null, null, null, null, null, null, "Test emergency disable"
            ));
            BusinessException disabledEx = assertThrows(BusinessException.class, () -> aiUsage.reserveCreditOrThrow(target.getId(), 1));
            assertEquals(HttpStatus.SERVICE_UNAVAILABLE, disabledEx.getStatus());
            assertEquals(beforeCredits + 5, aiUsage.getQuotaStatus(target.getId()).creditsRemaining());
        } finally {
            adminService.updateAiConfiguration(admin.getId(), new AdminAiConfigurationPatchRequest(
                true, null, null, null, null, null, null, "Restore AI after test"
            ));
        }

        // 6. System Health & Immutable Audit Log
        AdminSystemHealthDto health = adminService.getSystemHealth();
        assertEquals("UP", health.backendStatus());
        assertEquals("UP", health.databaseStatus());
        List<AdminAuditLogDto> logs = adminService.listAuditLogs(null, null, admin.getId());
        assertTrue(logs.size() >= 5);
    }

    private HttpClient loginClient(String email, String password) throws Exception {
        CookieManager cm = new CookieManager();
        HttpClient client = HttpClient.newBuilder().cookieHandler(cm).build();
        HttpResponse<String> csrfRes = client.send(
            HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/api/auth/csrf")).GET().build(),
            HttpResponse.BodyHandlers.ofString()
        );
        String token = extractJsonField(csrfRes.body(), "token");
        String headerName = csrfRes.body().contains("\"headerName\"") ? extractJsonField(csrfRes.body(), "headerName") : "X-CSRF-TOKEN";
        String body = "username=" + java.net.URLEncoder.encode(email, java.nio.charset.StandardCharsets.UTF_8)
            + "&password=" + java.net.URLEncoder.encode(password, java.nio.charset.StandardCharsets.UTF_8);
        HttpResponse<String> loginRes = client.send(
            HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/api/auth/login"))
                .header("Content-Type", "application/x-www-form-urlencoded")
                .header(headerName, token)
                .POST(HttpRequest.BodyPublishers.ofString(body))
                .build(),
            HttpResponse.BodyHandlers.ofString()
        );
        assertEquals(200, loginRes.statusCode(), "Login failed: " + loginRes.body());
        return client;
    }

    private String extractJsonField(String json, String field) {
        String key = "\"" + field + "\":\"";
        int idx = json.indexOf(key);
        assertTrue(idx >= 0, "Missing field " + field + " in " + json);
        int start = idx + key.length();
        int end = json.indexOf('"', start);
        return json.substring(start, end);
    }

    @Test
    void persistedAiPauseSurvivesSimulatedRestart() {
        String adminEmail = "adm-persist-" + UUID.randomUUID() + "@tripmate.vn";
        UserAccount admin = userRepo.save(UserAccount.createAdmin("Admin Persist", adminEmail, passwordEncoder.encode("AdminPass12345!")));

        // 1. Admin pauses AI via API service -> persisted in system_runtime_config
        adminService.updateAiConfiguration(admin.getId(), new AdminAiConfigurationPatchRequest(
            false, null, null, null, null, null, null, "Tạm dừng kiểm thử"
        ));
        assertFalse(aiProps.isEnabled());

        // 2. Simulate backend restart with env AI_ENABLED=true
        aiProps.setEnabledRuntime(true);
        assertTrue(aiProps.isEnabled());

        // 3. Startup listener restores persisted DB decision -> AI stays paused!
        adminService.loadPersistedRuntimeConfig();
        assertFalse(aiProps.isEnabled(), "Persisted Admin AI pause must survive backend restart");

        // 4. Clean up: re-enable AI for remaining tests
        adminService.updateAiConfiguration(admin.getId(), new AdminAiConfigurationPatchRequest(
            true, null, null, null, null, null, null, "Mở lại sau kiểm thử"
        ));
        assertTrue(aiProps.isEnabled());
    }
}
