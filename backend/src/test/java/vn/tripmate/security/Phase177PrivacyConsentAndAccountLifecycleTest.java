package vn.tripmate.security;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.ActiveProfiles;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import vn.tripmate.account.UserAccount;
import vn.tripmate.account.UserRepository;
import vn.tripmate.trip.entity.TripCollaborator;
import vn.tripmate.trip.repository.TripCollaboratorRepository;

import java.net.CookieManager;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class Phase177PrivacyConsentAndAccountLifecycleTest {

    @LocalServerPort
    private int port;

    @Autowired
    private UserRepository users;

    @Autowired
    private TripCollaboratorRepository collaborators;

    private final ObjectMapper objectMapper = new ObjectMapper();

    private String baseUrl() {
        return "http://127.0.0.1:" + port;
    }

    private record SessionClient(HttpClient client, String email, Long userId) {}
    private record CsrfTokenPair(String headerName, String token) {}

    private CsrfTokenPair fetchCsrf(HttpClient client) throws Exception {
        HttpResponse<String> res = client.send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/auth/csrf")).GET().build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(res.statusCode()).isEqualTo(200);
        JsonNode root = objectMapper.readTree(res.body());
        JsonNode data = root.has("data") && !root.get("data").isNull() ? root.get("data") : root;
        return new CsrfTokenPair(data.get("headerName").asText(), data.get("token").asText());
    }

    private SessionClient registerAndLogin(String prefix) throws Exception {
        HttpClient client = HttpClient.newBuilder().cookieHandler(new CookieManager()).build();
        String email = prefix + "-" + UUID.randomUUID().toString().substring(0, 8) + "@example.com";
        String password = "TripMate#Strong2026!";

        CsrfTokenPair csrf = fetchCsrf(client);
        String regBody = objectMapper.writeValueAsString(new java.util.LinkedHashMap<String, Object>() {{
            put("name", "Người dùng " + prefix);
            put("email", email);
            put("password", password);
            put("acceptTerms", true);
        }});
        HttpResponse<String> reg = client.send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/auth/register"))
                .header("Content-Type", "application/json")
                .header(csrf.headerName(), csrf.token())
                .POST(HttpRequest.BodyPublishers.ofString(regBody))
                .build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(reg.statusCode()).isIn(200, 201);

        csrf = fetchCsrf(client);
        String loginBody = "username=" + URLEncoder.encode(email, StandardCharsets.UTF_8)
            + "&password=" + URLEncoder.encode(password, StandardCharsets.UTF_8);
        HttpResponse<String> login = client.send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/auth/login"))
                .header("Content-Type", "application/x-www-form-urlencoded")
                .header(csrf.headerName(), csrf.token())
                .POST(HttpRequest.BodyPublishers.ofString(loginBody, StandardCharsets.UTF_8))
                .build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(login.statusCode()).isEqualTo(200);

        UserAccount u = users.findByEmail(email).orElseThrow();
        return new SessionClient(client, email, u.getId());
    }

    @Test
    void c2_c3_consentUpdateDataExportSharedTripBlockingAndAccountAnonymization() throws Exception {
        SessionClient owner = registerAndLogin("owner177");
        SessionClient member = registerAndLogin("member177");

        // 1. Default analytics consent is not GRANTED; user can update consent
        CsrfTokenPair csrf = fetchCsrf(owner.client());
        HttpResponse<String> consentRes = owner.client().send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/users/me/analytics-consent"))
                .header("Content-Type", "application/json")
                .header(csrf.headerName(), csrf.token())
                .method("PATCH", HttpRequest.BodyPublishers.ofString("{\"consent\":\"GRANTED\"}"))
                .build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(consentRes.statusCode()).isEqualTo(200);
        assertThat(objectMapper.readTree(consentRes.body()).path("data").path("analyticsConsent").asText())
            .isEqualTo("GRANTED");

        // 2. Create a trip and add another active collaborator -> blocks deletion
        csrf = fetchCsrf(owner.client());
        String tripPayload = """
            {"title":"Chuyến đi Huế","destination":"Huế","startDate":"2027-03-10","endDate":"2027-03-12","budgetVnd":4000000,"travelerCount":2,"description":"Test C3"}
            """;
        HttpResponse<String> tripRes = owner.client().send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/trips"))
                .header("Content-Type", "application/json")
                .header(csrf.headerName(), csrf.token())
                .POST(HttpRequest.BodyPublishers.ofString(tripPayload))
                .build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(tripRes.statusCode()).isIn(200, 201);
        JsonNode tripJson = objectMapper.readTree(tripRes.body());
        long tripId = tripJson.path("id").asLong(tripJson.path("data").path("id").asLong());

        TripCollaborator collab = collaborators.save(new TripCollaborator(tripId, member.userId(), "EDITOR"));

        // 3. Export personal data returns profile, trips, favorites, creditTransactions
        HttpResponse<String> exportRes = owner.client().send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/users/me/export")).GET().build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(exportRes.statusCode()).isEqualTo(200);
        JsonNode exportData = objectMapper.readTree(exportRes.body()).path("data");
        assertThat(exportData.has("exportedAt")).isTrue();
        assertThat(exportData.has("profile")).isTrue();
        assertThat(exportData.path("trips").size()).isGreaterThanOrEqualTo(1);

        // 4. Wrong password -> 400
        csrf = fetchCsrf(owner.client());
        HttpResponse<String> wrongPwRes = owner.client().send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/users/me/delete"))
                .header("Content-Type", "application/json")
                .header(csrf.headerName(), csrf.token())
                .POST(HttpRequest.BodyPublishers.ofString("{\"confirmPassword\":\"WrongPassword123!\"}"))
                .build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(wrongPwRes.statusCode()).isEqualTo(400);

        // 5. Right password while shared trip still has active collaborator -> 409 Conflict
        csrf = fetchCsrf(owner.client());
        HttpResponse<String> blockedRes = owner.client().send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/users/me/delete"))
                .header("Content-Type", "application/json")
                .header(csrf.headerName(), csrf.token())
                .POST(HttpRequest.BodyPublishers.ofString("{\"confirmPassword\":\"TripMate#Strong2026!\"}"))
                .build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(blockedRes.statusCode()).isEqualTo(409);

        // 6. Remove other collaborator -> delete/anonymize succeeds (200) and invalidates session
        collaborators.delete(collab);
        csrf = fetchCsrf(owner.client());
        HttpResponse<String> deleteOkRes = owner.client().send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/users/me/delete"))
                .header("Content-Type", "application/json")
                .header(csrf.headerName(), csrf.token())
                .POST(HttpRequest.BodyPublishers.ofString("{\"confirmPassword\":\"TripMate#Strong2026!\"}"))
                .build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(deleteOkRes.statusCode()).isEqualTo(200);

        assertThat(users.findByEmail(owner.email())).isEmpty();
        UserAccount anonymized = users.findById(owner.userId()).orElseThrow();
        assertThat(anonymized.getStatus()).isEqualTo("ANONYMIZED");
        assertThat(anonymized.getEmail()).endsWith("@anonymized.invalid");

        // 7. Session invalidated after deletion
        HttpResponse<String> afterDeleteMe = owner.client().send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/users/me")).GET().build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(afterDeleteMe.statusCode()).isIn(401, 403);
    }
}
