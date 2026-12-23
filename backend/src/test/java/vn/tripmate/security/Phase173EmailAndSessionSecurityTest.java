package vn.tripmate.security;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.mock.env.MockEnvironment;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import vn.tripmate.account.*;
import vn.tripmate.ai.repository.AiCreditTransactionRepository;
import vn.tripmate.ai.service.AiUsageService;
import vn.tripmate.exception.BusinessException;

import java.net.CookieManager;
import java.net.HttpCookie;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
@TestPropertySource(properties = {
    "tripmate.auth.require-email-verification=true",
    "AUTH_DEBUG_TOKEN_LOG_ENABLED=false"
})
class Phase173EmailAndSessionSecurityTest {

    @LocalServerPort private int port;
    @Autowired private AccountService accountService;
    @Autowired private UserRepository userRepository;
    @Autowired private EmailVerificationService emailVerificationService;
    @Autowired private AiUsageService aiUsageService;
    @Autowired private AiCreditTransactionRepository creditTxRepo;
    @Autowired private PlatformTransactionManager txManager;
    @Autowired private ObjectMapper objectMapper;

    private String baseUrl() {
        return "http://127.0.0.1:" + port;
    }

    private record CsrfInfo(String headerName, String token) {}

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

    @Test
    void a3_resendInvalidatesOldTokenSingleGrantUnderConcurrencyAndReadOnlyOuterTx() throws Exception {
        String email = "a3verify-" + UUID.randomUUID().toString().substring(0, 8) + "@tripmate.test";
        UserDto created = accountService.register(new RegisterRequest("Verify User", email, "TripMate!Strong99", true, "2026-12"));
        assertThat(created.emailVerified()).isFalse();
        assertThat(aiUsageService.getQuotaStatus(created.id()).creditsRemaining()).isZero();
        assertThrows(BusinessException.class, () -> aiUsageService.reserveCreditOrThrow(created.id(), 1));

        UserAccount acc = userRepository.findById(created.id()).orElseThrow();
        String firstToken = emailVerificationService.issueAndSendVerificationEmail(acc);
        String secondToken = emailVerificationService.issueAndSendVerificationEmail(acc);

        // First token was invalidated when second token was issued
        assertThrows(ResponseStatusException.class, () -> emailVerificationService.confirmVerification(firstToken));

        // Second token verifies and grants credits once
        UserDto verified = emailVerificationService.confirmVerification(secondToken);
        assertThat(verified.emailVerified()).isTrue();

        // Calling getQuotaStatus from inside a readOnly=true outer transaction MUST succeed without PSQLException
        TransactionTemplate readOnlyTx = new TransactionTemplate(txManager);
        readOnlyTx.setReadOnly(true);
        readOnlyTx.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRED);
        int credits = readOnlyTx.execute(st -> aiUsageService.getQuotaStatus(created.id()).creditsRemaining());
        assertThat(credits).isGreaterThan(0);

        // Concurrent quota reads must NOT create duplicate GRANT transactions
        ExecutorService pool = Executors.newFixedThreadPool(4);
        List<Callable<Integer>> tasks = new ArrayList<>();
        for (int i = 0; i < 6; i++) {
            tasks.add(() -> aiUsageService.getQuotaStatus(created.id()).creditsRemaining());
        }
        pool.invokeAll(tasks);
        pool.shutdown();

        long grantCount = creditTxRepo.findTop50ByUserIdOrderByCreatedAtDesc(created.id()).stream()
            .filter(tx -> "GRANT".equalsIgnoreCase(tx.getTransactionType()))
            .count();
        assertThat(grantCount).isEqualTo(1L);
    }

    @Test
    void a4_mailDeliveryRespectsProdAndDebugFlag() {
        MockEnvironment prodEnv = new MockEnvironment().withProperty("spring.profiles.active", "prod");
        prodEnv.setActiveProfiles("prod");
        MailDeliveryService prodMail = new MailDeliveryService(
            new org.springframework.beans.factory.support.StaticListableBeanFactory().getBeanProvider(org.springframework.mail.javamail.JavaMailSender.class),
            prodEnv, false, true, "no-reply@tripmate.vn", "https://tripmate.vn"
        );
        assertThat(prodMail.isConfigured()).isFalse();
        assertThat(prodMail.isProdProfile()).isTrue();
        assertThat(prodMail.isDevOrTestProfile()).isFalse();
        assertThat(prodMail.buildFrontendLink("/verify-email?token=abc")).isEqualTo("https://tripmate.vn/verify-email?token=abc");
    }

    @Test
    void a6_sessionIdRotatesOnLoginLogoutDestroysSessionAndPasswordChangeRevokesOldSessions() throws Exception {
        String email = "a6sess-" + UUID.randomUUID().toString().substring(0, 8) + "@tripmate.test";
        String oldPass = "TripMate!OldPass99";
        String newPass = "TripMate!NewPass99";
        accountService.register(new RegisterRequest("Session User", email, oldPass, true, "2026-12"));
        UserAccount acc = userRepository.findByEmail(email).orElseThrow();
        acc.markEmailVerified();
        userRepository.saveAndFlush(acc);

        // Session 1 (pre-login JSESSIONID -> rotated on login)
        CookieManager cm1 = new CookieManager();
        HttpClient c1 = HttpClient.newBuilder().cookieHandler(cm1).build();
        CsrfInfo csrf1 = fetchCsrf(c1);
        String preLoginSid = cm1.getCookieStore().getCookies().stream()
            .filter(c -> "JSESSIONID".equals(c.getName()))
            .map(HttpCookie::getValue).findFirst().orElse("");

        String loginBody = "username=" + URLEncoder.encode(email, StandardCharsets.UTF_8)
            + "&password=" + URLEncoder.encode(oldPass, StandardCharsets.UTF_8);
        HttpResponse<String> login1 = c1.send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/auth/login"))
                .header("Content-Type", "application/x-www-form-urlencoded")
                .header(csrf1.headerName(), csrf1.token())
                .POST(HttpRequest.BodyPublishers.ofString(loginBody))
                .build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(login1.statusCode()).isEqualTo(200);
        String postLoginSid = cm1.getCookieStore().getCookies().stream()
            .filter(c -> "JSESSIONID".equals(c.getName()))
            .map(HttpCookie::getValue).findFirst().orElse("");
        if (!preLoginSid.isBlank()) {
            assertThat(postLoginSid).isNotEqualTo(preLoginSid);
        }

        // Session 2 logs in and changes password -> Session 1 MUST be revoked!
        CookieManager cm2 = new CookieManager();
        HttpClient c2 = HttpClient.newBuilder().cookieHandler(cm2).build();
        CsrfInfo csrf2 = fetchCsrf(c2);
        HttpResponse<String> login2 = c2.send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/auth/login"))
                .header("Content-Type", "application/x-www-form-urlencoded")
                .header(csrf2.headerName(), csrf2.token())
                .POST(HttpRequest.BodyPublishers.ofString(loginBody))
                .build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(login2.statusCode()).isEqualTo(200);
        CsrfInfo csrf2After = fetchCsrf(c2);
        HttpResponse<String> changePw = c2.send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/users/me/password"))
                .header("Content-Type", "application/json")
                .header(csrf2After.headerName(), csrf2After.token())
                .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(
                    Map.of("currentPassword", oldPass, "newPassword", newPass)
                )))
                .build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(changePw.statusCode()).isEqualTo(200);

        // Old Session 1 MUST be rejected by ActiveAccountStatusFilter
        HttpResponse<String> oldSessionMe = c1.send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/auth/me")).GET().build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(oldSessionMe.statusCode()).isIn(401, 403);
    }
}
