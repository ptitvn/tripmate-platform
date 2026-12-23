package vn.tripmate.security;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.mock.env.MockEnvironment;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import vn.tripmate.config.CorsConfig;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class Phase174BrowserSecurityAndCorsTest {

    @LocalServerPort private int port;
    @Autowired private CorsConfig corsConfig;

    private String baseUrl() {
        return "http://127.0.0.1:" + port;
    }

    @Test
    void a7_securityHeadersAndCspReportOnlyPresentOnResponses() throws Exception {
        HttpClient client = HttpClient.newHttpClient();
        HttpResponse<String> res = client.send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/health")).GET().build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(res.statusCode()).isEqualTo(200);
        assertThat(res.headers().firstValue("X-Content-Type-Options")).contains("nosniff");
        assertThat(res.headers().firstValue("X-Frame-Options")).contains("SAMEORIGIN");
        assertThat(res.headers().firstValue("Referrer-Policy")).contains("strict-origin-when-cross-origin");
        assertThat(res.headers().firstValue("Permissions-Policy")).isPresent();
        assertThat(res.headers().firstValue("Cross-Origin-Opener-Policy")).contains("same-origin-allow-popups");
        assertThat(res.headers().firstValue("Content-Security-Policy-Report-Only")).isPresent();
    }

    @Test
    void a8_corsPreflightAllowedVsDisallowedAndProdIgnoresLocalhost() throws Exception {
        HttpClient client = HttpClient.newHttpClient();

        // Allowed origin preflight
        HttpResponse<String> allowed = client.send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/destinations"))
                .header("Origin", "http://localhost:3000")
                .header("Access-Control-Request-Method", "GET")
                .method("OPTIONS", HttpRequest.BodyPublishers.noBody())
                .build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(allowed.statusCode()).isEqualTo(200);
        assertThat(allowed.headers().firstValue("Access-Control-Allow-Origin")).contains("http://localhost:3000");
        assertThat(allowed.headers().firstValue("Access-Control-Allow-Credentials")).contains("true");

        // Disallowed origin preflight -> rejected (403) without Access-Control-Allow-Origin
        HttpResponse<String> disallowed = client.send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/destinations"))
                .header("Origin", "https://evil-attacker.example")
                .header("Access-Control-Request-Method", "POST")
                .method("OPTIONS", HttpRequest.BodyPublishers.noBody())
                .build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(disallowed.statusCode()).isEqualTo(403);
        assertThat(disallowed.headers().firstValue("Access-Control-Allow-Origin")).isEmpty();

        // Prod profile ignores localhost & wildcard, and empty config yields empty origin list
        MockEnvironment prodEnv = new MockEnvironment();
        prodEnv.setActiveProfiles("prod");
        CorsConfig freshCors = new CorsConfig();
        CorsConfigurationSource prodSource = freshCors.corsConfigurationSource(
            prodEnv, "http://localhost:3000,*,https://tripmate.vn", "http://127.0.0.1:3000"
        );
        CorsConfiguration prodCfg = prodSource.getCorsConfiguration(new MockHttpServletRequest("GET", "/api/health"));
        assertThat(prodCfg).isNotNull();
        assertThat(prodCfg.getAllowedOriginPatterns()).containsExactly("https://tripmate.vn");

        CorsConfigurationSource emptySource = freshCors.corsConfigurationSource(prodEnv, "", "");
        CorsConfiguration emptyCfg = emptySource.getCorsConfiguration(new MockHttpServletRequest("GET", "/api/health"));
        assertThat(emptyCfg).isNotNull();
        assertThat(emptyCfg.getAllowedOriginPatterns()).isEmpty();
    }
}
