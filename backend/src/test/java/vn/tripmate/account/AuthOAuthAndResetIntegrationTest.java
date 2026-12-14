package vn.tripmate.account;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.net.CookieManager;
import java.net.CookiePolicy;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.web.server.ResponseStatusException;
import vn.tripmate.account.GoogleOAuthAccountService.GoogleOidcClaims;
import vn.tripmate.account.GoogleOAuthAccountService.OAuthLoginOutcome;
import vn.tripmate.ai.repository.AiUserQuotaRepository;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class AuthOAuthAndResetIntegrationTest {

    @LocalServerPort int port;
    @Autowired GoogleOAuthAccountService googleOAuth;
    @Autowired PasswordResetService passwordReset;
    @Autowired AccountService accounts;
    @Autowired UserRepository users;
    @Autowired UserOAuthIdentityRepository oauthIdentities;
    @Autowired AiUserQuotaRepository quotaRepo;

    private String url(String path) {
        return "http://127.0.0.1:" + port + path;
    }

    private HttpClient newClient() {
        return HttpClient.newBuilder()
            .cookieHandler(new CookieManager(null, CookiePolicy.ACCEPT_ALL))
            .build();
    }

    private Map<String, String> fetchCsrf(HttpClient client) throws Exception {
        HttpResponse<String> res = client.send(
            HttpRequest.newBuilder(URI.create(url("/api/auth/csrf"))).GET().build(),
            HttpResponse.BodyHandlers.ofString()
        );
        assertThat(res.statusCode()).isEqualTo(200);
        String body = res.body();
        String headerName = body.replaceAll(".*\"headerName\":\"([^\"]+)\".*", "$1");
        String token = body.replaceAll(".*\"token\":\"([^\"]+)\".*", "$1");
        return Map.of("headerName", headerName, "token", token);
    }

    @Test
    void providersEndpointNeverLeaksSecrets() throws Exception {
        HttpClient client = newClient();
        HttpResponse<String> res = client.send(
            HttpRequest.newBuilder(URI.create(url("/api/auth/providers"))).GET().build(),
            HttpResponse.BodyHandlers.ofString()
        );
        assertThat(res.statusCode()).isEqualTo(200);
        assertThat(res.body()).contains("\"authorizationUrl\":\"/oauth2/authorization/google\"");
        assertThat(res.body()).contains("\"googleConfigured\":false");
        assertThat(res.body()).contains("\"mailConfigured\":false");
        assertThat(res.body()).doesNotContain("clientSecret");
    }

    @Test
    void corsAllowsTrustedVercelOriginAndBlocksUntrustedOriginOnLogin() throws Exception {
        HttpClient client = newClient();
        Map<String, String> csrf = fetchCsrf(client);

        // Trusted Vercel origin passes CORS check (reaches auth -> 401 for wrong creds, NOT 403 Invalid CORS)
        HttpResponse<String> trusted = client.send(
            HttpRequest.newBuilder(URI.create(url("/api/auth/login")))
                .header("Origin", "https://tripmate-platform-nine.vercel.app")
                .header("Content-Type", "application/x-www-form-urlencoded")
                .header(csrf.get("headerName"), csrf.get("token"))
                .POST(HttpRequest.BodyPublishers.ofString("username=nobody@example.com&password=wrong"))
                .build(),
            HttpResponse.BodyHandlers.ofString()
        );
        assertThat(trusted.statusCode()).isEqualTo(401);

        // Untrusted origin is strictly blocked with 403
        HttpResponse<String> untrusted = client.send(
            HttpRequest.newBuilder(URI.create(url("/api/auth/login")))
                .header("Origin", "https://evil.example.com")
                .header("Content-Type", "application/x-www-form-urlencoded")
                .header(csrf.get("headerName"), csrf.get("token"))
                .POST(HttpRequest.BodyPublishers.ofString("username=nobody@example.com&password=wrong"))
                .build(),
            HttpResponse.BodyHandlers.ofString()
        );
        assertThat(untrusted.statusCode()).isEqualTo(403);
    }

    @Test
    void googleFirstAndSecondLoginCreatesUserOnceInitializesCreditsOnceAndPreservesCustomProfile() {
        String email = "oauth.first." + System.nanoTime() + "@example.com";
        String sub = "google-sub-" + System.nanoTime();
        GoogleOidcClaims claims = new GoogleOidcClaims(
            "https://accounts.google.com",
            sub,
            email,
            true,
            "Google Traveler",
            "https://lh3.googleusercontent.com/avatar-initial"
        );

        // 1. First Google login creates USER account + initializes credit wallet
        OAuthLoginOutcome first = googleOAuth.handleGoogleOidcLogin(claims);
        assertThat(first.status()).isEqualTo("AUTHENTICATED");
        assertThat(first.newlyCreated()).isTrue();
        assertThat(first.user().getRole()).isEqualTo("USER");
        assertThat(first.user().isHasPassword()).isFalse();
        assertThat(first.user().getAuthProvider()).isEqualTo("GOOGLE");
        assertThat(first.user().getAvatarUrl()).isEqualTo("https://lh3.googleusercontent.com/avatar-initial");

        int initialCredits = quotaRepo.findById(first.user().getId()).orElseThrow().getCreditsRemaining();
        assertThat(initialCredits).isGreaterThan(0);

        // 2. User customizes display name in profile
        accounts.updateProfile(email, "Custom Name Edited", "Hà Nội", "Thích khám phá", "vi", "VND", true);

        // 3. Second Google login MUST NOT overwrite custom name and MUST NOT grant duplicate credits
        GoogleOidcClaims secondClaims = new GoogleOidcClaims(
            "https://accounts.google.com",
            sub,
            email,
            true,
            "Google Name Changed",
            "https://lh3.googleusercontent.com/avatar-new"
        );
        OAuthLoginOutcome second = googleOAuth.handleGoogleOidcLogin(secondClaims);
        assertThat(second.status()).isEqualTo("AUTHENTICATED");
        assertThat(second.newlyCreated()).isFalse();
        assertThat(second.user().getName()).isEqualTo("Custom Name Edited");
        assertThat(quotaRepo.findById(first.user().getId()).orElseThrow().getCreditsRemaining())
            .isEqualTo(initialCredits);
    }

    @Test
    void googleLoginWithExistingPasswordEmailRequiresSafeLinkingAndPreservesAccount() throws Exception {
        String email = "existing.local." + System.nanoTime() + "@example.com";
        accounts.register(new RegisterRequest("Local Owner", email, "StrongPass123!"));

        String sub = "google-link-sub-" + System.nanoTime();
        GoogleOidcClaims claims = new GoogleOidcClaims(
            "https://accounts.google.com",
            sub,
            email,
            true,
            "Google Owner",
            "https://lh3.googleusercontent.com/avatar-link"
        );

        // Must NOT auto-merge
        OAuthLoginOutcome outcome = googleOAuth.handleGoogleOidcLogin(claims);
        assertThat(outcome.status()).isEqualTo("REQUIRES_LINKING");
        assertThat(outcome.linkChallengeToken()).isNotBlank();
        assertThat(oauthIdentities.findByProviderAndIssuerAndSubject("GOOGLE", "https://accounts.google.com", sub))
            .isEmpty();

        HttpClient client = newClient();
        Map<String, String> csrf = fetchCsrf(client);

        // Wrong password must fail
        HttpResponse<String> wrongRes = client.send(
            HttpRequest.newBuilder(URI.create(url("/api/auth/oauth/link")))
                .header("Content-Type", "application/json")
                .header(csrf.get("headerName"), csrf.get("token"))
                .POST(HttpRequest.BodyPublishers.ofString(
                    "{\"token\":\"" + outcome.linkChallengeToken() + "\",\"password\":\"WrongPass123!\"}"
                ))
                .build(),
            HttpResponse.BodyHandlers.ofString()
        );
        assertThat(wrongRes.statusCode()).isEqualTo(401);

        // Correct password links safely and establishes authenticated session
        csrf = fetchCsrf(client);
        HttpResponse<String> linkRes = client.send(
            HttpRequest.newBuilder(URI.create(url("/api/auth/oauth/link")))
                .header("Content-Type", "application/json")
                .header(csrf.get("headerName"), csrf.get("token"))
                .POST(HttpRequest.BodyPublishers.ofString(
                    "{\"token\":\"" + outcome.linkChallengeToken() + "\",\"password\":\"StrongPass123!\"}"
                ))
                .build(),
            HttpResponse.BodyHandlers.ofString()
        );
        assertThat(linkRes.statusCode()).isEqualTo(200);
        assertThat(linkRes.body()).contains("\"authProvider\":\"LOCAL+GOOGLE\"");

        // Session cookie works immediately on /api/auth/me
        HttpResponse<String> meRes = client.send(
            HttpRequest.newBuilder(URI.create(url("/api/auth/me"))).GET().build(),
            HttpResponse.BodyHandlers.ofString()
        );
        assertThat(meRes.statusCode()).isEqualTo(200);
        assertThat(meRes.body()).contains(email);

        // Subsequent Google login authenticates directly without re-linking
        OAuthLoginOutcome afterLink = googleOAuth.handleGoogleOidcLogin(claims);
        assertThat(afterLink.status()).isEqualTo("AUTHENTICATED");
        assertThat(afterLink.newlyCreated()).isFalse();
    }

    @Test
    void suspendedAndUnverifiedGoogleLoginsAreBlocked() {
        String email = "suspended.oauth." + System.nanoTime() + "@example.com";
        UserDto created = accounts.register(new RegisterRequest("Locked User", email, "StrongPass123!"));
        UserAccount entity = users.findById(created.id()).orElseThrow();
        entity.changeStatus("SUSPENDED");
        users.saveAndFlush(entity);

        OAuthLoginOutcome suspended = googleOAuth.handleGoogleOidcLogin(new GoogleOidcClaims(
            "https://accounts.google.com", "sub-susp-" + System.nanoTime(), email, true, "Locked", null
        ));
        assertThat(suspended.status()).isEqualTo("BLOCKED");
        assertThat(suspended.errorCode()).isEqualTo("account_suspended");

        OAuthLoginOutcome unverified = googleOAuth.handleGoogleOidcLogin(new GoogleOidcClaims(
            "https://accounts.google.com", "sub-unv-" + System.nanoTime(), "unv@example.com", false, "Unv", null
        ));
        assertThat(unverified.status()).isEqualTo("BLOCKED");
        assertThat(unverified.errorCode()).isEqualTo("email_unverified");
    }

    @Test
    void forgotPasswordDoesNotFakeEmailAndResetTokenIsSingleUse() throws Exception {
        String email = "reset.user." + System.nanoTime() + "@example.com";
        UserDto created = accounts.register(new RegisterRequest("Reset Tester", email, "OldPass123!"));

        HttpClient client = newClient();
        Map<String, String> csrf = fetchCsrf(client);

        // Without SMTP configured, forgot-password honestly reports mailConfigured=false
        HttpResponse<String> forgotRes = client.send(
            HttpRequest.newBuilder(URI.create(url("/api/auth/forgot-password")))
                .header("Content-Type", "application/json")
                .header(csrf.get("headerName"), csrf.get("token"))
                .POST(HttpRequest.BodyPublishers.ofString("{\"email\":\"" + email + "\"}"))
                .build(),
            HttpResponse.BodyHandlers.ofString()
        );
        assertThat(forgotRes.statusCode()).isEqualTo(200);
        assertThat(forgotRes.body()).contains("\"mailConfigured\":false");
        assertThat(forgotRes.body()).contains("\"emailSent\":false");

        // Issue real reset token and reset password
        String rawToken = passwordReset.issueTokenForUser(created.id());
        passwordReset.confirmPasswordReset(rawToken, "NewStrongPass456!");

        // Token reuse must fail (single-use)
        assertThatThrownBy(() -> passwordReset.confirmPasswordReset(rawToken, "AnotherPass789!"))
            .isInstanceOf(ResponseStatusException.class);

        // Login with new password + rememberMe succeeds over HTTP
        csrf = fetchCsrf(client);
        String formBody = "username=" + URLEncoder.encode(email, StandardCharsets.UTF_8)
            + "&password=" + URLEncoder.encode("NewStrongPass456!", StandardCharsets.UTF_8)
            + "&rememberMe=true";
        HttpResponse<String> loginRes = client.send(
            HttpRequest.newBuilder(URI.create(url("/api/auth/login")))
                .header("Content-Type", "application/x-www-form-urlencoded")
                .header(csrf.get("headerName"), csrf.get("token"))
                .POST(HttpRequest.BodyPublishers.ofString(formBody))
                .build(),
            HttpResponse.BodyHandlers.ofString()
        );
        assertThat(loginRes.statusCode()).isEqualTo(200);
    }
}
