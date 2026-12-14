package vn.tripmate.controller;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.ActiveProfiles;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class HealthV1IntegrationTest {

    @LocalServerPort
    private int port;

    private final HttpClient client = HttpClient.newHttpClient();

    @Test
    void legacyHealthEndpointProbesDatabaseWithoutHardcode() throws Exception {
        HttpRequest req = HttpRequest.newBuilder()
            .uri(URI.create("http://127.0.0.1:" + port + "/api/health"))
            .GET()
            .build();

        HttpResponse<String> res = client.send(req, HttpResponse.BodyHandlers.ofString());

        assertEquals(200, res.statusCode());
        assertTrue(res.body().contains("\"status\":\"UP\""));
        assertTrue(res.body().contains("\"service\":\"tripmate-api\""));
        assertTrue(res.body().contains("\"database\":\"UP\""));
    }

    @Test
    void healthEndpointReturnsStandardApiResponseAndDatabaseUp() throws Exception {
        HttpRequest req = HttpRequest.newBuilder()
            .uri(URI.create("http://127.0.0.1:" + port + "/api/v1/health"))
            .header("Origin", "http://localhost:3000")
            .GET()
            .build();

        HttpResponse<String> res = client.send(req, HttpResponse.BodyHandlers.ofString());

        assertEquals(200, res.statusCode());
        assertTrue(res.body().contains("\"success\":true"));
        assertTrue(res.body().contains("\"message\":\"TripMate API is running\""));
        assertTrue(res.body().contains("\"status\":\"UP\""));
        assertTrue(res.body().contains("\"database\":\"UP\""));
        assertEquals(
            "http://localhost:3000",
            res.headers().firstValue("Access-Control-Allow-Origin").orElse("")
        );
    }

    @Test
    void corsPreflightAllowsFrontendOrigin() throws Exception {
        HttpRequest req = HttpRequest.newBuilder()
            .uri(URI.create("http://127.0.0.1:" + port + "/api/v1/health"))
            .header("Origin", "http://localhost:3000")
            .header("Access-Control-Request-Method", "GET")
            .method("OPTIONS", HttpRequest.BodyPublishers.noBody())
            .build();

        HttpResponse<String> res = client.send(req, HttpResponse.BodyHandlers.ofString());

        assertTrue(res.statusCode() == 200 || res.statusCode() == 204);
        assertEquals(
            "http://localhost:3000",
            res.headers().firstValue("Access-Control-Allow-Origin").orElse("")
        );
        assertEquals(
            "true",
            res.headers().firstValue("Access-Control-Allow-Credentials").orElse("")
        );
    }
}
