package vn.tripmate.account;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest(
    webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
    properties = {
        "tripmate.oauth.google-enabled=true",
        "tripmate.oauth.google-client-id=test-google-client-id.apps.googleusercontent.com",
        "tripmate.oauth.google-client-secret=test-google-client-secret-value",
        "tripmate.oauth.google-redirect-uri=http://localhost:8080/login/oauth2/code/google",
    }
)
@ActiveProfiles("test")
class GoogleOAuthEnabledRegressionTest {

    @LocalServerPort int port;

    private String url(String path) {
        return "http://127.0.0.1:" + port + path;
    }

    @Test
    void providersEndpointReportsConfiguredAndNeverLeaksSecret() throws Exception {
        HttpClient client = HttpClient.newBuilder().followRedirects(HttpClient.Redirect.NEVER).build();
        HttpResponse<String> res = client.send(
            HttpRequest.newBuilder(URI.create(url("/api/auth/providers"))).GET().build(),
            HttpResponse.BodyHandlers.ofString()
        );
        assertThat(res.statusCode()).isEqualTo(200);
        assertThat(res.body()).contains("\"googleEnabled\":true");
        assertThat(res.body()).contains("\"googleConfigured\":true");
        assertThat(res.body()).contains("\"authorizationUrl\":\"/oauth2/authorization/google\"");
        assertThat(res.body()).doesNotContain("test-google-client-secret-value");
    }

    @Test
    void authorizationEndpointRedirectsToGoogleAccountsWithExpectedScopeAndCallback() throws Exception {
        HttpClient client = HttpClient.newBuilder().followRedirects(HttpClient.Redirect.NEVER).build();
        HttpResponse<String> res = client.send(
            HttpRequest.newBuilder(URI.create(url("/oauth2/authorization/google"))).GET().build(),
            HttpResponse.BodyHandlers.ofString()
        );
        assertThat(res.statusCode()).isEqualTo(302);
        String location = res.headers().firstValue("Location").orElse("");
        assertThat(location).startsWith("https://accounts.google.com/o/oauth2/v2/auth");
        assertThat(location).contains("client_id=test-google-client-id.apps.googleusercontent.com");
        assertThat(location).contains("redirect_uri=http://localhost:8080/login/oauth2/code/google");
        assertThat(location).contains("openid");
        assertThat(location).contains("email");
        assertThat(location).contains("profile");
        assertThat(location).doesNotContain("test-google-client-secret-value");
    }
}
