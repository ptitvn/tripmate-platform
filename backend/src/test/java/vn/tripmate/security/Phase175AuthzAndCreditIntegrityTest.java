package vn.tripmate.security;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import vn.tripmate.account.AccountService;
import vn.tripmate.account.RegisterRequest;
import vn.tripmate.account.UserAccount;
import vn.tripmate.account.UserRepository;
import vn.tripmate.admin.dto.Phase07aAdminDtos.AdminCreditAdjustmentRequest;
import vn.tripmate.admin.dto.Phase07aAdminDtos.AdminCreditAdjustmentResponse;
import vn.tripmate.admin.service.AdminManagementService;
import vn.tripmate.ai.entity.AiUserQuota;
import vn.tripmate.ai.repository.AiUserQuotaRepository;
import vn.tripmate.ai.service.AiUsageService;
import vn.tripmate.expense.TripExpense;
import vn.tripmate.member.MemberDto;
import vn.tripmate.settlement.MemberBalanceDto;
import vn.tripmate.settlement.SettlementCalculator;
import vn.tripmate.settlement.SettlementSummaryDto;
import vn.tripmate.trip.entity.TripCollaborator;
import vn.tripmate.trip.repository.TripCollaboratorRepository;

import java.net.CookieManager;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
@TestPropertySource(properties = {
    "tripmate.auth.require-email-verification=false"
})
class Phase175AuthzAndCreditIntegrityTest {

    @LocalServerPort private int port;
    @Autowired private AccountService accountService;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private TripCollaboratorRepository collaboratorRepo;
    @Autowired private AiUsageService aiUsageService;
    @Autowired private AiUserQuotaRepository quotaRepo;
    @Autowired private AdminManagementService adminService;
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
        assertThat(res.statusCode()).isEqualTo(200);
        return new ClientSession(client, cookies);
    }

    @Test
    void b1_ownerEditorViewerRevokedOutsiderAndGuestPermissions() throws Exception {
        String suffix = UUID.randomUUID().toString().substring(0, 6);
        String pass = "StrongPass!2026";
        String ownerEmail = "b1own-" + suffix + "@tripmate.test";
        String editorEmail = "b1edt-" + suffix + "@tripmate.test";
        String viewerEmail = "b1vw-" + suffix + "@tripmate.test";
        String outsiderEmail = "b1out-" + suffix + "@tripmate.test";

        for (String em : List.of(ownerEmail, editorEmail, viewerEmail, outsiderEmail)) {
            accountService.register(new RegisterRequest("User " + em, em, pass, true, "2026-12"));
            UserAccount u = userRepository.findByEmail(em).orElseThrow();
            u.markEmailVerified();
            userRepository.saveAndFlush(u);
        }

        ClientSession ownerSess = loginAs(ownerEmail, pass);
        ClientSession editorSess = loginAs(editorEmail, pass);
        ClientSession viewerSess = loginAs(viewerEmail, pass);
        ClientSession outsiderSess = loginAs(outsiderEmail, pass);

        CsrfInfo ownerCsrf = fetchCsrf(ownerSess.client());
        CsrfInfo editorCsrf = fetchCsrf(editorSess.client());
        CsrfInfo viewerCsrf = fetchCsrf(viewerSess.client());
        CsrfInfo outsiderCsrf = fetchCsrf(outsiderSess.client());

        // Owner creates trip
        String tripJson = objectMapper.writeValueAsString(Map.of(
            "title", "Chuyến đi B1 " + suffix,
            "destination", "Huế",
            "startDate", LocalDate.now().plusDays(5).toString(),
            "endDate", LocalDate.now().plusDays(7).toString(),
            "budgetVnd", 4_000_000L
        ));
        HttpResponse<String> createTrip = ownerSess.client().send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/trips"))
                .header("Content-Type", "application/json")
                .header(ownerCsrf.headerName(), ownerCsrf.token())
                .POST(HttpRequest.BodyPublishers.ofString(tripJson))
                .build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(createTrip.statusCode()).isIn(200, 201);
        long tripId = objectMapper.readTree(createTrip.body()).path("id").asLong(
            objectMapper.readTree(createTrip.body()).path("data").path("id").asLong()
        );

        // Attach EDITOR & VIEWER directly as accepted collaborators
        UserAccount editorUser = userRepository.findByEmail(editorEmail).orElseThrow();
        UserAccount viewerUser = userRepository.findByEmail(viewerEmail).orElseThrow();
        TripCollaborator editorCollab = collaboratorRepo.saveAndFlush(new TripCollaborator(
            tripId, editorUser.getId(), "EDITOR"
        ));
        collaboratorRepo.saveAndFlush(new TripCollaborator(
            tripId, viewerUser.getId(), "VIEWER"
        ));

        // VIEWER can read checklist/overview, CANNOT add checklist item (403)
        HttpResponse<String> viewerRead = viewerSess.client().send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/trips/" + tripId + "/checklist")).GET().build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(viewerRead.statusCode()).isEqualTo(200);

        HttpResponse<String> viewerWrite = viewerSess.client().send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/trips/" + tripId + "/checklist/items"))
                .header("Content-Type", "application/json")
                .header(viewerCsrf.headerName(), viewerCsrf.token())
                .POST(HttpRequest.BodyPublishers.ofString("{\"title\":\"Áo mưa\",\"category\":\"Quần áo\"}"))
                .build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(viewerWrite.statusCode()).isIn(403, 404);

        // EDITOR CAN add checklist item (200/201), CANNOT delete trip (403/404)
        HttpResponse<String> editorWrite = editorSess.client().send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/trips/" + tripId + "/checklist/items"))
                .header("Content-Type", "application/json")
                .header(editorCsrf.headerName(), editorCsrf.token())
                .POST(HttpRequest.BodyPublishers.ofString("{\"title\":\"Kem chống nắng\",\"category\":\"Đồ vệ sinh cá nhân\"}"))
                .build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(editorWrite.statusCode()).isIn(200, 201);

        HttpResponse<String> editorDelTrip = editorSess.client().send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/trips/" + tripId))
                .header(editorCsrf.headerName(), editorCsrf.token())
                .DELETE().build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(editorDelTrip.statusCode()).isIn(403, 404);

        // Revoke EDITOR -> immediately blocked (403/404)
        collaboratorRepo.delete(editorCollab);
        HttpResponse<String> revokedRead = editorSess.client().send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/trips/" + tripId + "/checklist")).GET().build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(revokedRead.statusCode()).isIn(403, 404);

        // Outsider & unauthenticated Guest blocked
        HttpResponse<String> outsiderRead = outsiderSess.client().send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/trips/" + tripId + "/checklist")).GET().build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(outsiderRead.statusCode()).isIn(403, 404);

        HttpResponse<String> guestRead = HttpClient.newHttpClient().send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/trips/" + tripId)).GET().build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(guestRead.statusCode()).isIn(401, 403);
    }

    @Test
    void b2_concurrentCreditDeductionIdempotentAdminAdjustmentAndZeroSumSplit() throws Exception {
        String suffix = UUID.randomUUID().toString().substring(0, 6);
        String adminEmail = "b2adm-" + suffix + "@tripmate.test";
        String userEmail = "b2usr-" + suffix + "@tripmate.test";
        UserAccount admin = userRepository.saveAndFlush(
            UserAccount.createAdmin("B2 Admin", adminEmail, passwordEncoder.encode("StrongPass!2026"))
        );
        accountService.register(new RegisterRequest("B2 User", userEmail, "StrongPass!2026", true, "2026-12"));
        UserAccount user = userRepository.findByEmail(userEmail).orElseThrow();
        user.markEmailVerified();
        userRepository.saveAndFlush(user);

        // Ensure wallet has exactly 1 credit
        aiUsageService.getQuotaStatus(user.getId());
        AiUserQuota q = quotaRepo.findById(user.getId()).orElseThrow();
        while (q.getCreditsRemaining() > 1) {
            aiUsageService.reserveCreditOrThrow(user.getId(), q.getCreditsRemaining() - 1);
            q = quotaRepo.findById(user.getId()).orElseThrow();
        }
        assertThat(q.getCreditsRemaining()).isEqualTo(1);

        // Concurrent 2 threads trying to spend 1 credit -> exactly 1 succeeds, 1 fails, balance = 0
        ExecutorService pool = Executors.newFixedThreadPool(2);
        AtomicInteger okCount = new AtomicInteger();
        AtomicInteger failCount = new AtomicInteger();
        List<Callable<Void>> tasks = List.of(
            () -> {
                try { aiUsageService.reserveCreditOrThrow(user.getId(), 1); okCount.incrementAndGet(); }
                catch (Exception ex) { failCount.incrementAndGet(); }
                return null;
            },
            () -> {
                try { aiUsageService.reserveCreditOrThrow(user.getId(), 1); okCount.incrementAndGet(); }
                catch (Exception ex) { failCount.incrementAndGet(); }
                return null;
            }
        );
        pool.invokeAll(tasks);
        pool.shutdown();
        assertThat(okCount.get()).isEqualTo(1);
        assertThat(failCount.get()).isEqualTo(1);
        assertThat(quotaRepo.findById(user.getId()).orElseThrow().getCreditsRemaining()).isZero();

        // Idempotent Admin credit adjustment
        String idemKey = "b2-idem-" + suffix;
        AdminCreditAdjustmentResponse adj1 = adminService.adjustUserCredits(
            admin.getId(), new AdminCreditAdjustmentRequest(user.getId(), 5, "ADJUSTMENT", "Kiểm thử B2", idemKey)
        );
        AdminCreditAdjustmentResponse adj2 = adminService.adjustUserCredits(
            admin.getId(), new AdminCreditAdjustmentRequest(user.getId(), 5, "ADJUSTMENT", "Kiểm thử B2", idemKey)
        );
        assertThat(adj1.idempotentReplay()).isFalse();
        assertThat(adj2.idempotentReplay()).isTrue();
        assertThat(quotaRepo.findById(user.getId()).orElseThrow().getCreditsRemaining()).isEqualTo(5);

        // Group split 100,000 VND among 3 members -> exact total & zero-sum net balances
        List<MemberDto> members = List.of(
            new MemberDto(1L, "A"),
            new MemberDto(2L, "B"),
            new MemberDto(3L, "C")
        );
        SettlementSummaryDto splitRes = SettlementCalculator.calculate(
            500_000L, members, List.of(new TripExpense(99L, "Chia 100k", 100_000L, 1L, List.of(1L, 2L, 3L)))
        );
        assertThat(splitRes.totalSpentVnd()).isEqualTo(100_000L);
        long netSum = splitRes.balances().stream().mapToLong(MemberBalanceDto::balanceVnd).sum();
        assertThat(netSum).isZero();
    }
}
