package vn.tripmate.security;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import vn.tripmate.account.*;

import java.net.CookieManager;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.web.server.ResponseStatusException;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class Phase172AuthSecurityTest {

    @LocalServerPort private int port;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private PasswordPolicyValidator passwordPolicy;
    @Autowired private AccountService accountService;
    @Autowired private InMemoryRateLimitStore rateLimitStore;
    @Autowired private ObjectMapper objectMapper;

    private String baseUrl() {
        return "http://127.0.0.1:" + port;
    }

    private static final class MutableClock extends Clock {
        private Instant current;
        MutableClock(Instant initial) { this.current = initial; }
        void advance(Duration d) { this.current = this.current.plus(d); }
        @Override public ZoneOffset getZone() { return ZoneOffset.UTC; }
        @Override public Clock withZone(java.time.ZoneId zone) { return this; }
        @Override public Instant instant() { return current; }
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
    void a1_clockExpiryAndConcurrentRateLimitStore() throws Exception {
        MutableClock clock = new MutableClock(Instant.parse("2026-12-23T08:00:00Z"));
        InMemoryRateLimitStore clockStore = new InMemoryRateLimitStore(clock);

        for (int i = 0; i < 5; i++) {
            assertThat(clockStore.checkAndIncrement("k1", 5, Duration.ofMinutes(15)).allowed()).isTrue();
        }
        RateLimitStore.Decision blocked = clockStore.checkAndIncrement("k1", 5, Duration.ofMinutes(15));
        assertThat(blocked.allowed()).isFalse();
        assertThat(blocked.retryAfterSeconds()).isBetween(899L, 900L);

        // Advance past 15-minute window -> allowed again
        clock.advance(Duration.ofMinutes(15).plusSeconds(1));
        assertThat(clockStore.checkAndIncrement("k1", 5, Duration.ofMinutes(15)).allowed()).isTrue();

        // Concurrency test: 20 threads hitting limit=10 -> exactly 10 allowed, 10 blocked
        ExecutorService pool = Executors.newFixedThreadPool(8);
        AtomicInteger allowedCount = new AtomicInteger();
        List<Callable<Void>> tasks = new ArrayList<>();
        for (int i = 0; i < 20; i++) {
            tasks.add(() -> {
                if (clockStore.checkAndIncrement("concurrent-key", 10, Duration.ofMinutes(1)).allowed()) {
                    allowedCount.incrementAndGet();
                }
                return null;
            });
        }
        pool.invokeAll(tasks);
        pool.shutdown();
        assertThat(allowedCount.get()).isEqualTo(10);
    }

    @Test
    void a1_httpRateLimitAcrossTwoIpsSameEmailJsonBodiesAnd429RetryAfter() throws Exception {
        rateLimitStore.clearAll();
        String suffix = UUID.randomUUID().toString().substring(0, 6);
        String email = "rl172-" + suffix + "@tripmate.test";

        CookieManager cm = new CookieManager();
        HttpClient client = HttpClient.newBuilder().cookieHandler(cm).build();
        CsrfInfo csrf = fetchCsrf(client);

        // 1. Login: 2 different IPs hitting the same email -> 5 allowed (401), 6th returns 429 + Retry-After
        for (int i = 0; i < 5; i++) {
            String fakeClientIp = i % 2 == 0 ? "198.51.100.10" : "198.51.100.11";
            String body = "username=" + URLEncoder.encode(email, StandardCharsets.UTF_8) + "&password=WrongPassword123";
            HttpResponse<String> r = client.send(
                HttpRequest.newBuilder(URI.create(baseUrl() + "/api/auth/login"))
                    .header("Content-Type", "application/x-www-form-urlencoded")
                    .header("X-Forwarded-For", fakeClientIp)
                    .header(csrf.headerName(), csrf.token())
                    .POST(HttpRequest.BodyPublishers.ofString(body))
                    .build(),
                HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
            );
            assertThat(r.statusCode()).isEqualTo(401);
        }

        HttpResponse<String> r6 = client.send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/auth/login"))
                .header("Content-Type", "application/x-www-form-urlencoded")
                .header("X-Forwarded-For", "198.51.100.12")
                .header(csrf.headerName(), csrf.token())
                .POST(HttpRequest.BodyPublishers.ofString("username=" + URLEncoder.encode(email, StandardCharsets.UTF_8) + "&password=WrongPassword123"))
                .build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(r6.statusCode()).isEqualTo(429);
        assertThat(r6.headers().firstValue("Retry-After")).isPresent();
        assertThat(Integer.parseInt(r6.headers().firstValue("Retry-After").orElseThrow())).isGreaterThan(0);
        assertThat(r6.body()).contains("RATE_LIMITED");

        // 2. JSON body rate limit on /api/auth/forgot-password (3/hour/email even for non-existent email)
        String fpEmail = "fp172-" + suffix + "@tripmate.test";
        for (int i = 0; i < 3; i++) {
            HttpResponse<String> fpRes = client.send(
                HttpRequest.newBuilder(URI.create(baseUrl() + "/api/auth/forgot-password"))
                    .header("Content-Type", "application/json")
                    .header("X-Forwarded-For", "198.51.100." + (20 + i))
                    .header(csrf.headerName(), csrf.token())
                    .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(Map.of("email", fpEmail))))
                    .build(),
                HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
            );
            assertThat(fpRes.statusCode()).isEqualTo(200);
        }
        HttpResponse<String> fpBlocked = client.send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/auth/forgot-password"))
                .header("Content-Type", "application/json")
                .header("X-Forwarded-For", "198.51.100.29")
                .header(csrf.headerName(), csrf.token())
                .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(Map.of("email", fpEmail))))
                .build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(fpBlocked.statusCode()).isEqualTo(429);

        // 3. Invalid analytics event rejected safely (recorded=false) without 500
        HttpResponse<String> badAna = client.send(
            HttpRequest.newBuilder(URI.create(baseUrl() + "/api/analytics/events"))
                .header("Content-Type", "application/json")
                .header(csrf.headerName(), csrf.token())
                .POST(HttpRequest.BodyPublishers.ofString("{\"eventName\":\"unknown_event_hack\",\"sessionKey\":\"s1\"}"))
                .build(),
            HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
        );
        assertThat(badAna.statusCode()).isEqualTo(202);
        assertThat(objectMapper.readTree(badAna.body()).path("data").path("recorded").asBoolean()).isFalse();
    }

    @Test
    void a2_clockLockoutResetOnSuccessNoInfiniteExtensionAndAutoUnlock() {
        String email = "a2clock-" + UUID.randomUUID().toString().substring(0, 6) + "@tripmate.test";
        accountService.register(new RegisterRequest("Lock Clock", email, "TripMate!Strong99", true, "2026-12"));

        MutableClock clock = new MutableClock(Instant.parse("2026-12-23T09:00:00Z"));
        LoginProtectionService lockSvc = new LoginProtectionService(userRepository, passwordEncoder, 3, 15, clock);

        // 2 failures + 1 success -> resets streak
        assertThrows(BadCredentialsException.class, () -> lockSvc.authenticate(email, "Wrong1"));
        assertThrows(BadCredentialsException.class, () -> lockSvc.authenticate(email, "Wrong2"));
        UserAccount ok = lockSvc.authenticate(email, "TripMate!Strong99");
        assertThat(ok.getFailedLoginAttempts()).isZero();

        // 3 consecutive failures -> locks until 09:15:00Z
        for (int i = 0; i < 3; i++) {
            assertThrows(BadCredentialsException.class, () -> lockSvc.authenticate(email, "WrongAgain"));
        }
        Instant firstLockUntil = userRepository.findByEmail(email).orElseThrow().getLockedUntil();
        assertThat(firstLockUntil).isEqualTo(Instant.parse("2026-12-23T09:15:00Z"));

        // Attempt during lock at +5 min MUST NOT extend lockedUntil
        clock.advance(Duration.ofMinutes(5));
        assertThrows(BadCredentialsException.class, () -> lockSvc.authenticate(email, "TripMate!Strong99"));
        assertThat(userRepository.findByEmail(email).orElseThrow().getLockedUntil()).isEqualTo(firstLockUntil);

        // Advance past +15 min -> auto-unlocks & valid login succeeds
        clock.advance(Duration.ofMinutes(10).plusSeconds(1));
        UserAccount unlocked = lockSvc.authenticate(email, "TripMate!Strong99");
        assertThat(unlocked.getLockedUntil()).isNull();
        assertThat(unlocked.getFailedLoginAttempts()).isZero();
    }

    @Test
    void a5_unicodeLengthAndUtf8ByteBoundaries() {
        // 9 chars -> rejected; 10 Vietnamese Unicode chars -> accepted
        assertThrows(ResponseStatusException.class, () -> passwordPolicy.validate("ViệtNam99", "u@tripmate.vn", "User"));
        passwordPolicy.validate("ViệtNamĐẹp", "u@tripmate.vn", "User");

        // Exact 72 UTF-8 bytes -> accepted; 73 UTF-8 bytes -> rejected
        String exact72 = "a".repeat(72);
        assertThat(exact72.getBytes(StandardCharsets.UTF_8).length).isEqualTo(72);
        passwordPolicy.validate(exact72, "u@tripmate.vn", "User");

        String exact73 = "a".repeat(73);
        assertThat(exact73.getBytes(StandardCharsets.UTF_8).length).isEqualTo(73);
        assertThrows(ResponseStatusException.class, () -> passwordPolicy.validate(exact73, "u@tripmate.vn", "User"));
    }
}
