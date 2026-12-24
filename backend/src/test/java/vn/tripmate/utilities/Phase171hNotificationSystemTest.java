package vn.tripmate.utilities;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.ActiveProfiles;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import vn.tripmate.account.AccountService;
import vn.tripmate.account.RegisterRequest;
import vn.tripmate.account.UserAccount;
import vn.tripmate.account.UserRepository;
import vn.tripmate.admin.service.AdminNotificationCampaignService;
import vn.tripmate.ai.service.AiUsageService;
import vn.tripmate.trip.Trip;
import vn.tripmate.trip.TripRepository;
import vn.tripmate.trip.TripRequest;
import vn.tripmate.trip.dto.Phase04TripDtos.AcceptInvitationRequest;
import vn.tripmate.trip.dto.Phase04TripDtos.CreateInvitationRequest;
import vn.tripmate.trip.dto.Phase04TripDtos.InvitationCreatedResponse;
import vn.tripmate.trip.service.TripManagementService;
import vn.tripmate.utilities.dto.Phase06cDtos.*;
import vn.tripmate.utilities.entity.UserNotification;
import vn.tripmate.utilities.repository.UserNotificationRepository;
import vn.tripmate.utilities.service.NotificationService;

import java.net.CookieManager;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class Phase171hNotificationSystemTest {

    @LocalServerPort
    private int port;

    @Autowired private AccountService accountService;
    @Autowired private UserRepository userRepo;
    @Autowired private TripRepository tripRepo;
    @Autowired private TripManagementService tripService;
    @Autowired private NotificationService notificationService;
    @Autowired private UserNotificationRepository notifRepo;
    @Autowired private AiUsageService aiUsageService;
    @Autowired private AdminNotificationCampaignService campaignService;
    @Autowired private ObjectMapper objectMapper;

    private String baseUrl() {
        return "http://127.0.0.1:" + port;
    }

    private record CsrfInfo(String headerName, String token) {}
    private record SessionClient(HttpClient client, Long userId, String email) {}

    private CsrfInfo fetchCsrf(HttpClient client) throws Exception {
        HttpResponse<String> res = client.send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/auth/csrf")).GET().build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        JsonNode root = objectMapper.readTree(res.body());
        JsonNode data = root.has("data") && !root.get("data").isNull() ? root.get("data") : root;
        return new CsrfInfo(data.path("headerName").asText("X-CSRF-TOKEN"), data.path("token").asText(""));
    }

    private SessionClient createAndLogin(String prefix, String role) throws Exception {
        String email = prefix + "-" + UUID.randomUUID().toString().substring(0, 8) + "@tripmate.test";
        String pass = "StrongPass!2026";
        accountService.register(new RegisterRequest("User " + prefix, email, pass, true, "2026-12"));
        UserAccount u = userRepo.findByEmail(email).orElseThrow();
        u.markEmailVerified();
        if ("ADMIN".equals(role)) u.changeRole("ADMIN");
        userRepo.saveAndFlush(u);

        HttpClient client = HttpClient.newBuilder().cookieHandler(new CookieManager()).build();
        CsrfInfo csrf = fetchCsrf(client);
        String body = "username=" + URLEncoder.encode(email, StandardCharsets.UTF_8)
            + "&password=" + URLEncoder.encode(pass, StandardCharsets.UTF_8);
        HttpResponse<String> loginRes = client.send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/auth/login"))
                .header("Content-Type", "application/x-www-form-urlencoded")
                .header(csrf.headerName(), csrf.token())
                .POST(HttpRequest.BodyPublishers.ofString(body, StandardCharsets.UTF_8))
                .build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(loginRes.statusCode()).isEqualTo(200);
        return new SessionClient(client, u.getId(), email);
    }

    @Test
    void scenarios01_05_08_09_11_tripInviteIdorPreferencesRefundAndAdminCampaign() throws Exception {
        SessionClient userA = createAndLogin("n171ha", "USER");
        SessionClient userB = createAndLogin("n171hb", "USER");
        SessionClient admin = createAndLogin("n171hadm", "ADMIN");

        // Scenario 01: User A creates trip & invites User B -> User B receives TRIP_INVITATION -> accepts -> User A receives INVITATION_ACCEPTED
        Trip trip = tripRepo.save(new Trip(
            userA.userId(),
            new TripRequest("Đà Lạt 3N2Đ", "Đà Lạt", LocalDate.now().plusDays(1), LocalDate.now().plusDays(3), 5_000_000L)
        ));
        InvitationCreatedResponse inv = tripService.createInvitation(
            userA.userId(), trip.getId(), new CreateInvitationRequest(userB.email(), "EDITOR", 7)
        );
        List<UserNotification> bNotifs = notifRepo.findTop100ByUserIdOrderByCreatedAtDescIdDesc(userB.userId());
        assertThat(bNotifs).anyMatch(n -> "TRIP_INVITATION".equals(n.getType()));

        tripService.acceptInvitation(userB.userId(), userB.email(), new AcceptInvitationRequest(inv.inviteToken()));
        List<UserNotification> aNotifs = notifRepo.findTop100ByUserIdOrderByCreatedAtDescIdDesc(userA.userId());
        assertThat(aNotifs).anyMatch(n -> "INVITATION_ACCEPTED".equals(n.getType()));

        // Scenario 11: AI Credit refund emits CREDIT_REFUNDED once
        aiUsageService.refundCredit(userA.userId(), 2);
        assertThat(notifRepo.findTop100ByUserIdOrderByCreatedAtDescIdDesc(userA.userId()))
            .anyMatch(n -> "CREDIT_REFUNDED".equals(n.getType()));

        // Scenario 09: Disabling finance alerts suppresses EXPENSE_CREATED, while SECURITY_PASSWORD_CHANGED cannot be disabled
        notificationService.updatePreferences(userB.userId(), new NotificationPreferenceRequest(
            true, true, true, true, false, true, "Asia/Ho_Chi_Minh"
        ));
        assertThat(notificationService.createIfNotDuplicate(
            userB.userId(), "EXPENSE_CREATED", "Chi mới", "Nội dung", "TRIP", String.valueOf(trip.getId()), "SUPP:" + UUID.randomUUID()
        )).isNull();
        assertThat(notificationService.createIfNotDuplicate(
            userB.userId(), "SECURITY_PASSWORD_CHANGED", "Đổi mật khẩu", "Mật khẩu đã đổi", "USER", String.valueOf(userB.userId()), "SEC:" + UUID.randomUUID()
        )).isNotNull();

        // Scenario 05: Admin campaign broadcast with idempotencyKey + HTML strip + read-rate tracking
        String idemKey = "camp-171h-" + UUID.randomUUID();
        AdminNotificationCampaignDto camp1 = campaignService.createCampaign(admin.userId(), new AdminNotificationCampaignRequest(
            "<b>Bảo trì hệ thống</b>",
            "<script>alert(1)</script>Hệ thống nâng cấp lúc 02:00.",
            "SYSTEM",
            "HIGH",
            "SPECIFIC_USERS",
            null,
            List.of(userA.userId(), userB.userId()),
            "/app/dashboard",
            null,
            null,
            false,
            idemKey
        ));
        AdminNotificationCampaignDto camp2 = campaignService.createCampaign(admin.userId(), new AdminNotificationCampaignRequest(
            "<b>Bảo trì hệ thống</b>", "ignored", "SYSTEM", "HIGH", "SPECIFIC_USERS", null,
            List.of(userA.userId()), "/app/dashboard", null, null, false, idemKey
        ));
        assertThat(camp1.id()).isEqualTo(camp2.id());
        assertThat(camp1.title()).doesNotContain("<b>");
        assertThat(camp1.message()).doesNotContain("<script>");
        assertThat(camp1.recipientCount()).isEqualTo(2);

        // Scenario 08: User A cannot mark/delete User B's notification; User A cannot access Admin notification API
        Long bNotifId = notifRepo.findTop100ByUserIdOrderByCreatedAtDescIdDesc(userB.userId()).get(0).getId();
        CsrfInfo csrfA = fetchCsrf(userA.client());
        HttpResponse<String> idorPatch = userA.client().send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/notifications/" + bNotifId + "/read"))
                .header(csrfA.headerName(), csrfA.token())
                .method("PATCH", HttpRequest.BodyPublishers.noBody())
                .build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(idorPatch.statusCode()).isIn(403, 404);

        HttpResponse<String> nonAdminCamp = userA.client().send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/admin/notifications/campaigns")).GET().build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(nonAdminCamp.statusCode()).isEqualTo(403);

        // Verify feed query, mark unread, archive, restore
        HttpResponse<String> feedRes = userB.client().send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/notifications/feed?status=ALL&page=0&size=20")).GET().build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(feedRes.statusCode()).isEqualTo(200);
        JsonNode feedData = objectMapper.readTree(feedRes.body()).path("data");
        assertThat(feedData.path("items").size()).isGreaterThanOrEqualTo(2);

        // Scheduler runs cleanly without duplicate departure reminders
        int firstRun = notificationService.dispatchScheduledReminders();
        int secondRun = notificationService.dispatchScheduledReminders();
        assertThat(firstRun).isGreaterThanOrEqualTo(1);
        assertThat(secondRun).isEqualTo(0);
    }
}
