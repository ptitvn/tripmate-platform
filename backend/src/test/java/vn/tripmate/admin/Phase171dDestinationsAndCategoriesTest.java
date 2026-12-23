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
import vn.tripmate.admin.entity.AdminAuditLog;
import vn.tripmate.admin.repository.AdminAuditLogRepository;
import vn.tripmate.destination.entity.Destination;
import vn.tripmate.destination.repository.DestinationRepository;
import vn.tripmate.itinerary.ActivityRepository;
import vn.tripmate.itinerary.TripActivity;
import vn.tripmate.trip.Trip;
import vn.tripmate.trip.TripRepository;
import vn.tripmate.trip.TripRequest;

import java.net.CookieManager;
import java.net.HttpCookie;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class Phase171dDestinationsAndCategoriesTest {

    @LocalServerPort private int port;
    @Autowired private AccountService accountService;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private DestinationRepository destRepo;
    @Autowired private TripRepository tripRepo;
    @Autowired private ActivityRepository activityRepo;
    @Autowired private AdminAuditLogRepository auditRepo;
    @Autowired private ObjectMapper objectMapper;

    private String baseUrl() {
        return "http://127.0.0.1:" + port;
    }

    private record ClientSession(HttpClient client, CookieManager cookies) {}

    private ClientSession loginAs(String email, String password) throws Exception {
        CookieManager cookies = new CookieManager();
        HttpClient client = HttpClient.newBuilder().cookieHandler(cookies).build();
        CsrfInfo csrf = fetchCsrf(client);
        String body = "username=" + URLEncoder.encode(email, StandardCharsets.UTF_8)
            + "&password=" + URLEncoder.encode(password, StandardCharsets.UTF_8);
        HttpRequest req = HttpRequest.newBuilder(URI.create(baseUrl() + "/api/auth/login"))
            .header("Content-Type", "application/x-www-form-urlencoded")
            .header(csrf.headerName(), csrf.token())
            .POST(HttpRequest.BodyPublishers.ofString(body, StandardCharsets.UTF_8))
            .build();
        HttpResponse<String> res = client.send(req, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
        assertThat(res.statusCode()).isEqualTo(200);
        return new ClientSession(client, cookies);
    }

    private record CsrfInfo(String headerName, String token) {}

    private CsrfInfo fetchCsrf(HttpClient client) throws Exception {
        HttpRequest req = HttpRequest.newBuilder(URI.create(baseUrl() + "/api/auth/csrf")).GET().build();
        HttpResponse<String> res = client.send(req, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
        assertThat(res.statusCode()).isEqualTo(200);
        JsonNode root = objectMapper.readTree(res.body());
        JsonNode data = root.has("data") && !root.get("data").isNull() ? root.get("data") : root;
        String token = data.path("token").asText("");
        String headerName = data.path("headerName").asText("X-CSRF-TOKEN");
        if (headerName.isBlank()) headerName = "X-CSRF-TOKEN";
        return new CsrfInfo(headerName, token);
    }

    private HttpResponse<String> sendJson(
        HttpClient client,
        CookieManager cookies,
        String method,
        String path,
        String jsonBody,
        CsrfInfo csrf
    ) throws Exception {
        HttpRequest.Builder builder = HttpRequest.newBuilder(URI.create(baseUrl() + path));
        if (csrf != null) {
            builder.header(csrf.headerName(), csrf.token());
        }
        if (jsonBody != null) {
            builder.header("Content-Type", "application/json");
            builder.method(method, HttpRequest.BodyPublishers.ofString(jsonBody, StandardCharsets.UTF_8));
        } else {
            builder.method(method, HttpRequest.BodyPublishers.noBody());
        }
        return client.send(builder.build(), HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
    }

    @Test
    void fullDestinationAndCategoryLifecycleWithIntegrityAndSecurity() throws Exception {
        String suffix = UUID.randomUUID().toString().substring(0, 6);
        String adminEmail = "admin171d-" + suffix + "@tripmate.test";
        String userEmail = "user171d-" + suffix + "@tripmate.test";
        String pass = "StrongPass!2026";

        UserAccount admin = UserAccount.createAdmin("Admin 171D", adminEmail, passwordEncoder.encode(pass));
        admin.markEmailVerified();
        userRepository.save(admin);

        accountService.register(new RegisterRequest("User 171D", userEmail, pass, true, "2026-12"));
        UserAccount user = accountService.getByEmail(userEmail);
        user.markEmailVerified();
        userRepository.save(user);

        ClientSession adminSess = loginAs(adminEmail, pass);
        ClientSession userSess = loginAs(userEmail, pass);
        CsrfInfo adminCsrf = fetchCsrf(adminSess.client());
        CsrfInfo userCsrf = fetchCsrf(userSess.client());

        // 1. Non-ADMIN rejected (403), missing CSRF rejected (403)
        HttpResponse<String> nonAdminGet = sendJson(userSess.client(), userSess.cookies(), "GET", "/api/admin/destinations/page", null, null);
        assertThat(nonAdminGet.statusCode()).isEqualTo(403);

        HttpResponse<String> noCsrfPost = sendJson(
            adminSess.client(), adminSess.cookies(), "POST", "/api/admin/categories",
            "{\"name\":\"NoCsrfCat\",\"displayOrder\":50,\"active\":true}", null
        );
        assertThat(noCsrfPost.statusCode()).isEqualTo(403);

        // 2. Create test category & reject duplicate
        String catName = "Du lịch sinh thái " + suffix;
        HttpResponse<String> catRes = sendJson(
            adminSess.client(), adminSess.cookies(), "POST", "/api/admin/categories",
            objectMapper.writeValueAsString(Map.of("name", catName, "displayOrder", 25, "active", true)),
            adminCsrf
        );
        assertThat(catRes.statusCode()).isEqualTo(201);
        Long catId = objectMapper.readTree(catRes.body()).path("data").path("id").asLong();

        HttpResponse<String> dupCatRes = sendJson(
            adminSess.client(), adminSess.cookies(), "POST", "/api/admin/categories",
            objectMapper.writeValueAsString(Map.of("name", catName, "displayOrder", 26, "active", true)),
            adminCsrf
        );
        assertThat(dupCatRes.statusCode()).isEqualTo(409);

        // 3. Reject invalid coordinates & invalid cost range
        Map<String, Object> badCoords = new LinkedHashMap<>();
        badCoords.put("name", "Đồi Thiên Phúc Đức " + suffix);
        badCoords.put("region", "Tây Nguyên");
        badCoords.put("province", "Đà Lạt");
        badCoords.put("category", catName);
        badCoords.put("latitude", 11.98);
        HttpResponse<String> badCoordsRes = sendJson(
            adminSess.client(), adminSess.cookies(), "POST", "/api/admin/destinations",
            objectMapper.writeValueAsString(badCoords), adminCsrf
        );
        assertThat(badCoordsRes.statusCode()).isEqualTo(400);
        assertThat(objectMapper.readTree(badCoordsRes.body()).path("code").asText()).isEqualTo("INVALID_COORDINATES");

        Map<String, Object> badCost = new LinkedHashMap<>();
        badCost.put("name", "Đồi Thiên Phúc Đức " + suffix);
        badCost.put("region", "Tây Nguyên");
        badCost.put("province", "Đà Lạt");
        badCost.put("category", catName);
        badCost.put("estimatedMinCostVnd", 300000);
        badCost.put("estimatedMaxCostVnd", 100000);
        HttpResponse<String> badCostRes = sendJson(
            adminSess.client(), adminSess.cookies(), "POST", "/api/admin/destinations",
            objectMapper.writeValueAsString(badCost), adminCsrf
        );
        assertThat(badCostRes.statusCode()).isEqualTo(400);
        assertThat(objectMapper.readTree(badCostRes.body()).path("code").asText()).isEqualTo("INVALID_COST_RANGE");

        // 4. Create destination & reject duplicate name+province
        String destName = "Đồi Thiên Phúc Đức " + suffix;
        Map<String, Object> createBody = new LinkedHashMap<>();
        createBody.put("name", destName);
        createBody.put("region", "Tây Nguyên");
        createBody.put("province", "Đà Lạt");
        createBody.put("category", catName);
        createBody.put("shortDescription", "Điểm săn mây yên tĩnh tại Đà Lạt");
        createBody.put("description", "Mô tả ban đầu cho đồi săn mây");
        createBody.put("latitude", 11.985);
        createBody.put("longitude", 108.431);
        createBody.put("estimatedMinCostVnd", 0);
        createBody.put("estimatedMaxCostVnd", 50000);
        createBody.put("coverImageUrl", "/images/destinations/doi-che-cau-dat.webp");

        HttpResponse<String> createDestRes = sendJson(
            adminSess.client(), adminSess.cookies(), "POST", "/api/admin/destinations",
            objectMapper.writeValueAsString(createBody), adminCsrf
        );
        assertThat(createDestRes.statusCode()).isEqualTo(201);
        JsonNode createdDest = objectMapper.readTree(createDestRes.body()).path("data");
        Long destId = createdDest.path("id").asLong();
        String originalSlug = createdDest.path("slug").asText();
        assertThat(createdDest.path("verificationStatus").asText()).isEqualTo("UNVERIFIED");

        HttpResponse<String> dupDestRes = sendJson(
            adminSess.client(), adminSess.cookies(), "POST", "/api/admin/destinations",
            objectMapper.writeValueAsString(createBody), adminCsrf
        );
        assertThat(dupDestRes.statusCode()).isEqualTo(409);

        // 5. Edit destination -> slug MUST stay identical, unaccented search finds it
        String renamedDest = "Đồi Săn Mây Thiên Phúc Đức " + suffix;
        Map<String, Object> updateBody = new LinkedHashMap<>();
        updateBody.put("name", renamedDest);
        updateBody.put("slug", "should-not-overwrite-slug");
        updateBody.put("region", "Tây Nguyên");
        updateBody.put("province", "Đà Lạt");
        updateBody.put("category", catName);
        updateBody.put("shortDescription", "Mô tả đã cập nhật");
        updateBody.put("description", "Mô tả chi tiết đã cập nhật");
        updateBody.put("latitude", 11.985);
        updateBody.put("longitude", 108.431);

        HttpResponse<String> updateRes = sendJson(
            adminSess.client(), adminSess.cookies(), "PATCH", "/api/admin/destinations/" + destId,
            objectMapper.writeValueAsString(updateBody), adminCsrf
        );
        assertThat(updateRes.statusCode()).isEqualTo(200);
        JsonNode updatedJson = objectMapper.readTree(updateRes.body()).path("data");
        assertThat(updatedJson.path("slug").asText()).isEqualTo(originalSlug);
        assertThat(updatedJson.path("coverImageUrl").asText()).isEqualTo("/images/destinations/doi-che-cau-dat.webp");

        String encodedQ = URLEncoder.encode("doi san may thien phuc duc " + suffix, StandardCharsets.UTF_8);
        HttpResponse<String> searchRes = sendJson(
            adminSess.client(), adminSess.cookies(), "GET",
            "/api/admin/destinations/page?q=" + encodedQ + "&page=0&size=10", null, null
        );
        assertThat(searchRes.statusCode()).isEqualTo(200);
        assertThat(objectMapper.readTree(searchRes.body()).path("data").path("items").get(0).path("id").asLong()).isEqualTo(destId);

        // 6. Verification: VERIFIED requires sourceUrl
        HttpResponse<String> verifyFail = sendJson(
            adminSess.client(), adminSess.cookies(), "PATCH", "/api/admin/destinations/" + destId + "/verification",
            objectMapper.writeValueAsString(Map.of("verificationStatus", "VERIFIED", "reason", "Test")), adminCsrf
        );
        assertThat(verifyFail.statusCode()).isEqualTo(400);

        HttpResponse<String> verifyOk = sendJson(
            adminSess.client(), adminSess.cookies(), "PATCH", "/api/admin/destinations/" + destId + "/verification",
            objectMapper.writeValueAsString(Map.of(
                "verificationStatus", "VERIFIED",
                "sourceUrl", "https://commons.wikimedia.org/wiki/File:Da_Lat.jpg",
                "reason", "Đối chiếu Wikimedia"
            )), adminCsrf
        );
        assertThat(verifyOk.statusCode()).isEqualTo(200);
        assertThat(objectMapper.readTree(verifyOk.body()).path("data").path("verificationStatus").asText()).isEqualTo("VERIFIED");

        // 7. Atomic Category Rename -> updates destination.category + Explore filter
        String renamedCat = "Sinh thái cao nguyên " + suffix;
        HttpResponse<String> renameCatRes = sendJson(
            adminSess.client(), adminSess.cookies(), "PATCH", "/api/admin/categories/" + catId,
            objectMapper.writeValueAsString(Map.of("name", renamedCat, "displayOrder", 25, "active", true)), adminCsrf
        );
        assertThat(renameCatRes.statusCode()).isEqualTo(200);
        assertThat(objectMapper.readTree(renameCatRes.body()).path("data").path("destinationCount").asLong()).isEqualTo(1L);

        Destination reloaded = destRepo.findById(destId).orElseThrow();
        assertThat(reloaded.getCategory()).isEqualTo(renamedCat);

        String encodedCat = URLEncoder.encode(renamedCat, StandardCharsets.UTF_8);
        HttpResponse<String> exploreByCat = sendJson(
            userSess.client(), userSess.cookies(), "GET", "/api/destinations?category=" + encodedCat, null, null
        );
        assertThat(exploreByCat.statusCode()).isEqualTo(200);
        assertThat(objectMapper.readTree(exploreByCat.body()).path("data").path("items").get(0).path("slug").asText())
            .isEqualTo(originalSlug);

        // 8. Hide Category -> excluded from /api/destination-categories, destination remains ACTIVE
        HttpResponse<String> hideCatRes = sendJson(
            adminSess.client(), adminSess.cookies(), "PATCH", "/api/admin/categories/" + catId,
            objectMapper.writeValueAsString(Map.of("name", renamedCat, "displayOrder", 25, "active", false)), adminCsrf
        );
        assertThat(hideCatRes.statusCode()).isEqualTo(200);

        HttpResponse<String> publicCats = sendJson(userSess.client(), userSess.cookies(), "GET", "/api/destination-categories", null, null);
        assertThat(publicCats.statusCode()).isEqualTo(200);
        assertThat(publicCats.body()).doesNotContain(renamedCat);

        HttpResponse<String> detailStillActive = sendJson(userSess.client(), userSess.cookies(), "GET", "/api/destinations/" + originalSlug, null, null);
        assertThat(detailStillActive.statusCode()).isEqualTo(200);

        // 9. Hide Destination -> hidden on Detail, then Restore -> visible again
        HttpResponse<String> hideDest = sendJson(
            adminSess.client(), adminSess.cookies(), "PATCH", "/api/admin/destinations/" + destId + "/status",
            objectMapper.writeValueAsString(Map.of("status", "HIDDEN", "reason", "Bảo trì thông tin")), adminCsrf
        );
        assertThat(hideDest.statusCode()).isEqualTo(200);

        HttpResponse<String> hiddenDetail = sendJson(userSess.client(), userSess.cookies(), "GET", "/api/destinations/" + originalSlug, null, null);
        assertThat(hiddenDetail.statusCode()).isEqualTo(404);

        HttpResponse<String> restoreDest = sendJson(
            adminSess.client(), adminSess.cookies(), "PATCH", "/api/admin/destinations/" + destId + "/status",
            objectMapper.writeValueAsString(Map.of("status", "ACTIVE", "reason", "Khôi phục hiển thị")), adminCsrf
        );
        assertThat(restoreDest.statusCode()).isEqualTo(200);

        HttpResponse<String> restoredDetail = sendJson(userSess.client(), userSess.cookies(), "GET", "/api/destinations/" + originalSlug, null, null);
        assertThat(restoredDetail.statusCode()).isEqualTo(200);

        // 10. Hard delete protection: favorite destination -> blocked 409; unfavorite -> allowed
        HttpResponse<String> favRes = sendJson(userSess.client(), userSess.cookies(), "POST", "/api/favorites/" + originalSlug, null, userCsrf);
        assertThat(favRes.statusCode()).isBetween(200, 299);

        HttpResponse<String> delBlocked = sendJson(adminSess.client(), adminSess.cookies(), "DELETE", "/api/admin/destinations/" + destId, null, adminCsrf);
        assertThat(delBlocked.statusCode()).isEqualTo(409);
        assertThat(objectMapper.readTree(delBlocked.body()).path("code").asText()).isEqualTo("DESTINATION_IN_USE");

        HttpResponse<String> unfavRes = sendJson(userSess.client(), userSess.cookies(), "DELETE", "/api/favorites/" + originalSlug, null, userCsrf);
        assertThat(unfavRes.statusCode()).isBetween(200, 299);

        // 10b. Also block hard delete when referenced in Trip or TripActivity
        Trip refTrip = tripRepo.save(new Trip(
            user.getId(),
            new TripRequest("Chuyến đi kiểm thử", renamedDest, java.time.LocalDate.now().plusDays(1), java.time.LocalDate.now().plusDays(2), 1_000_000L)
        ));
        TripActivity refAct = activityRepo.save(new TripActivity(
            refTrip.getId(), java.time.LocalDate.now().plusDays(1), "08:00", "Tham quan", renamedDest, "Kiểm tra tham chiếu"
        ));

        HttpResponse<String> delBlockedByTrip = sendJson(adminSess.client(), adminSess.cookies(), "DELETE", "/api/admin/destinations/" + destId, null, adminCsrf);
        assertThat(delBlockedByTrip.statusCode()).isEqualTo(409);
        assertThat(objectMapper.readTree(delBlockedByTrip.body()).path("code").asText()).isEqualTo("DESTINATION_IN_USE");

        activityRepo.delete(refAct);
        tripRepo.delete(refTrip);

        HttpResponse<String> delOk = sendJson(adminSess.client(), adminSess.cookies(), "DELETE", "/api/admin/destinations/" + destId, null, adminCsrf);
        assertThat(delOk.statusCode()).isEqualTo(200);

        assertThat(auditRepo.findAll().stream().map(AdminAuditLog::getActionType).toList())
            .contains("CATEGORY_CREATED", "CATEGORY_UPDATED", "DESTINATION_CREATED", "DESTINATION_UPDATED",
                "DESTINATION_VERIFIED", "DESTINATION_STATUS_CHANGED", "DESTINATION_DELETED");
    }
}
