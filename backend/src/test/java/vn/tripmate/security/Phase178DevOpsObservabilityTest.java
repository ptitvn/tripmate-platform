package vn.tripmate.security;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.ActiveProfiles;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class Phase178DevOpsObservabilityTest {

    @LocalServerPort
    private int port;

    private final HttpClient httpClient = HttpClient.newHttpClient();

    private String baseUrl() {
        return "http://127.0.0.1:" + port;
    }

    @Test
    void d1_d2_requestIdCorrelationHealthProbesAndRestrictedActuator() throws Exception {
        String customReqId = "tripmate-req-178-test";
        HttpResponse<String> liveness = httpClient.send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/health/liveness"))
                .header("X-Request-Id", customReqId)
                .GET()
                .build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(liveness.statusCode()).isEqualTo(200);
        assertThat(liveness.headers().firstValue("X-Request-Id")).contains(customReqId);

        HttpResponse<String> readiness = httpClient.send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/health/readiness")).GET().build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(readiness.statusCode()).isEqualTo(200);
        assertThat(readiness.headers().firstValue("X-Request-Id")).isPresent();

        HttpResponse<String> actuatorEnv = httpClient.send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/actuator/env")).GET().build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(actuatorEnv.statusCode()).isIn(401, 403, 404);
    }
}
