package vn.tripmate.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ReadListener;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletInputStream;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletRequestWrapper;
import jakarta.servlet.http.HttpServletResponse;
import java.io.BufferedReader;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.HexFormat;
import java.util.Locale;
import java.util.Set;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

/**
 * A1 Rate Limiting Filter:
 * - Protects auth endpoints (login form-urlencoded, JSON register/forgot/reset/oauth-link/resend-verification)
 * - Protects public write/AI endpoints (analytics events & heartbeat, public-guide ask, community report)
 * - Caches small JSON bodies safely (max 16 KB) so Spring MVC @RequestBody still reads the full body.
 * - Hashes email/token identifiers with SHA-256 inside keys so raw PII/tokens are never stored in memory/logs.
 * - Returns HTTP 429 + integer Retry-After header + Vietnamese ApiResponse JSON.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 10)
public class RateLimitFilter extends OncePerRequestFilter {

    private static final int MAX_CACHED_JSON_BYTES = 16 * 1024;
    private static final Set<String> JSON_BODY_AUTH_PATHS = Set.of(
        "/api/auth/register",
        "/api/auth/forgot-password",
        "/api/auth/reset-password",
        "/api/auth/oauth/link",
        "/api/auth/resend-verification"
    );

    private final RateLimitStore store;
    private final ClientIpResolver ipResolver;
    private final ObjectMapper objectMapper;
    private final boolean enabled;
    private final int loginPerEmailMax;
    private final int loginPerIpMax;
    private final int registerPerIpMax;
    private final int registerPerEmailMax;
    private final int forgotPerEmailMax;
    private final int forgotPerIpMax;
    private final int resetPerIpMax;
    private final int resetPerTokenMax;
    private final int oauthLinkPerIpMax;
    private final int oauthLinkPerIdMax;
    private final int resendVerifPerEmailMax;
    private final int resendVerifPerIpMax;
    private final int analyticsPerIpMax;
    private final int publicGuidePerIpMax;

    public RateLimitFilter(
        RateLimitStore store,
        ClientIpResolver ipResolver,
        ObjectMapper objectMapper,
        @Value("${tripmate.ratelimit.enabled:true}") boolean enabled,
        @Value("${RATE_LIMIT_LOGIN_EMAIL:5}") int loginPerEmailMax,
        @Value("${RATE_LIMIT_LOGIN_IP:20}") int loginPerIpMax,
        @Value("${RATE_LIMIT_REGISTER_IP:5}") int registerPerIpMax,
        @Value("${RATE_LIMIT_REGISTER_EMAIL:3}") int registerPerEmailMax,
        @Value("${RATE_LIMIT_FORGOT_EMAIL:3}") int forgotPerEmailMax,
        @Value("${RATE_LIMIT_FORGOT_IP:10}") int forgotPerIpMax,
        @Value("${RATE_LIMIT_RESET_IP:10}") int resetPerIpMax,
        @Value("${RATE_LIMIT_RESET_TOKEN:5}") int resetPerTokenMax,
        @Value("${RATE_LIMIT_OAUTH_LINK_IP:10}") int oauthLinkPerIpMax,
        @Value("${RATE_LIMIT_OAUTH_LINK_ID:5}") int oauthLinkPerIdMax,
        @Value("${RATE_LIMIT_RESEND_EMAIL:3}") int resendVerifPerEmailMax,
        @Value("${RATE_LIMIT_RESEND_IP:10}") int resendVerifPerIpMax,
        @Value("${RATE_LIMIT_ANALYTICS_IP:60}") int analyticsPerIpMax,
        @Value("${RATE_LIMIT_PUBLIC_GUIDE_IP:20}") int publicGuidePerIpMax
    ) {
        this.store = store;
        this.ipResolver = ipResolver;
        this.objectMapper = objectMapper;
        this.enabled = enabled;
        this.loginPerEmailMax = Math.max(1, loginPerEmailMax);
        this.loginPerIpMax = Math.max(1, loginPerIpMax);
        this.registerPerIpMax = Math.max(1, registerPerIpMax);
        this.registerPerEmailMax = Math.max(1, registerPerEmailMax);
        this.forgotPerEmailMax = Math.max(1, forgotPerEmailMax);
        this.forgotPerIpMax = Math.max(1, forgotPerIpMax);
        this.resetPerIpMax = Math.max(1, resetPerIpMax);
        this.resetPerTokenMax = Math.max(1, resetPerTokenMax);
        this.oauthLinkPerIpMax = Math.max(1, oauthLinkPerIpMax);
        this.oauthLinkPerIdMax = Math.max(1, oauthLinkPerIdMax);
        this.resendVerifPerEmailMax = Math.max(1, resendVerifPerEmailMax);
        this.resendVerifPerIpMax = Math.max(1, resendVerifPerIpMax);
        this.analyticsPerIpMax = Math.max(1, analyticsPerIpMax);
        this.publicGuidePerIpMax = Math.max(1, publicGuidePerIpMax);
    }

    @Override
    protected void doFilterInternal(
        HttpServletRequest request,
        HttpServletResponse response,
        FilterChain filterChain
    ) throws ServletException, IOException {
        if (!enabled || !"POST".equalsIgnoreCase(request.getMethod())) {
            filterChain.doFilter(request, response);
            return;
        }

        String path = request.getRequestURI();
        HttpServletRequest effectiveRequest = request;
        JsonNode jsonBody = null;

        if (JSON_BODY_AUTH_PATHS.contains(path) && isJsonContent(request)) {
            int contentLen = request.getContentLength();
            if (contentLen <= MAX_CACHED_JSON_BYTES) {
                byte[] cached = request.getInputStream().readNBytes(MAX_CACHED_JSON_BYTES);
                effectiveRequest = new CachedBodyHttpServletRequest(request, cached);
                if (cached.length > 0) {
                    try {
                        jsonBody = objectMapper.readTree(cached);
                    } catch (Exception ignored) {
                        // Let Spring MVC handle malformed JSON validation errors
                    }
                }
            }
        }

        String ip = ipResolver.resolve(effectiveRequest);
        RateLimitStore.Decision decision = switch (path) {
            case "/api/auth/login" -> checkLogin(effectiveRequest, ip);
            case "/api/auth/register" -> checkByIdentifierAndIp(
                effectiveRequest, jsonBody, "email", "reg", ip, registerPerEmailMax, registerPerIpMax, Duration.ofHours(1)
            );
            case "/api/auth/forgot-password" -> checkByIdentifierAndIp(
                effectiveRequest, jsonBody, "email", "fp", ip, forgotPerEmailMax, forgotPerIpMax, Duration.ofHours(1)
            );
            case "/api/auth/reset-password" -> checkByIdentifierAndIp(
                effectiveRequest, jsonBody, "token", "rp", ip, resetPerTokenMax, resetPerIpMax, Duration.ofMinutes(15)
            );
            case "/api/auth/oauth/link" -> checkOAuthLink(effectiveRequest, jsonBody, ip);
            case "/api/auth/resend-verification" -> checkByIdentifierAndIp(
                effectiveRequest, jsonBody, "email", "rv", ip, resendVerifPerEmailMax, resendVerifPerIpMax, Duration.ofHours(1)
            );
            case "/api/analytics/events" -> store.checkAndIncrement("ana:ip:" + ip, analyticsPerIpMax, Duration.ofMinutes(1));
            case "/api/analytics/heartbeat" -> store.checkAndIncrement("hb:ip:" + ip, analyticsPerIpMax, Duration.ofMinutes(1));
            case "/api/ai/assistant/public-guide/ask" -> store.checkAndIncrement("pg:ip:" + ip, publicGuidePerIpMax, Duration.ofMinutes(1));
            default -> {
                if (path.matches("^/api/community/posts/\\d+/report$")) {
                    yield store.checkAndIncrement("rep:ip:" + ip, 10, Duration.ofHours(1));
                }
                yield null;
            }
        };

        if (decision != null && !decision.allowed()) {
            writeTooManyRequests(response, decision.retryAfterSeconds());
            return;
        }

        filterChain.doFilter(effectiveRequest, response);
    }

    private boolean isJsonContent(HttpServletRequest req) {
        String ct = req.getContentType();
        return ct != null && ct.toLowerCase(Locale.ROOT).contains("application/json");
    }

    private RateLimitStore.Decision checkLogin(HttpServletRequest request, String ip) {
        RateLimitStore.Decision ipDec = store.checkAndIncrement("login:ip:" + ip, loginPerIpMax, Duration.ofMinutes(15));
        if (!ipDec.allowed()) return ipDec;
        String username = request.getParameter("username");
        if (username != null && !username.isBlank()) {
            String hashed = sha256Short(username.trim().toLowerCase(Locale.ROOT));
            return store.checkAndIncrement("login:em:" + hashed, loginPerEmailMax, Duration.ofMinutes(15));
        }
        return ipDec;
    }

    /** Clears the per-email failed-login window after a verified successful login (keeps IP limit intact). */
    public void resetLoginEmailCounter(String email) {
        if (email != null && !email.isBlank()) {
            String hashed = sha256Short(email.trim().toLowerCase(Locale.ROOT));
            store.clear("login:em:" + hashed);
        }
    }

    private RateLimitStore.Decision checkOAuthLink(HttpServletRequest request, JsonNode jsonBody, String ip) {
        RateLimitStore.Decision ipDec = store.checkAndIncrement("ol:ip:" + ip, oauthLinkPerIpMax, Duration.ofMinutes(15));
        if (!ipDec.allowed()) return ipDec;
        String idVal = extractField(request, jsonBody, "challengeId");
        if (idVal == null) idVal = extractField(request, jsonBody, "token");
        if (idVal == null) idVal = extractField(request, jsonBody, "email");
        if (idVal != null && !idVal.isBlank()) {
            String hashed = sha256Short(idVal.trim().toLowerCase(Locale.ROOT));
            return store.checkAndIncrement("ol:id:" + hashed, oauthLinkPerIdMax, Duration.ofMinutes(15));
        }
        return ipDec;
    }

    private RateLimitStore.Decision checkByIdentifierAndIp(
        HttpServletRequest request,
        JsonNode jsonBody,
        String fieldName,
        String prefix,
        String ip,
        int idMax,
        int ipMax,
        Duration window
    ) {
        RateLimitStore.Decision ipDec = store.checkAndIncrement(prefix + ":ip:" + ip, ipMax, window);
        if (!ipDec.allowed()) return ipDec;
        String raw = extractField(request, jsonBody, fieldName);
        if (raw != null && !raw.isBlank()) {
            String normalized = "email".equals(fieldName) ? raw.trim().toLowerCase(Locale.ROOT) : raw.trim();
            String hashed = sha256Short(normalized);
            return store.checkAndIncrement(prefix + ":id:" + hashed, idMax, window);
        }
        return ipDec;
    }

    private String extractField(HttpServletRequest request, JsonNode jsonBody, String fieldName) {
        String param = request.getParameter(fieldName);
        if (param != null && !param.isBlank()) return param;
        if (jsonBody != null && jsonBody.has(fieldName) && !jsonBody.get(fieldName).isNull()) {
            String val = jsonBody.get(fieldName).asText("");
            return val.isBlank() ? null : val;
        }
        return null;
    }

    public static void writeTooManyRequests(HttpServletResponse response, long retryAfterSeconds) throws IOException {
        long retry = Math.max(1L, retryAfterSeconds);
        response.setStatus(429);
        response.setHeader("Retry-After", String.valueOf(retry));
        response.setContentType("application/json;charset=UTF-8");
        response.getWriter().write(
            "{\"success\":false,\"code\":\"RATE_LIMITED\",\"message\":\"Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau "
                + retry + " giây.\"}"
        );
    }

    public static String sha256Short(String input) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(md.digest(input.getBytes(StandardCharsets.UTF_8))).substring(0, 32);
        } catch (Exception ex) {
            return String.valueOf(input.hashCode());
        }
    }

    private static final class CachedBodyHttpServletRequest extends HttpServletRequestWrapper {
        private final byte[] cachedBody;

        CachedBodyHttpServletRequest(HttpServletRequest request, byte[] cachedBody) {
            super(request);
            this.cachedBody = cachedBody;
        }

        @Override
        public ServletInputStream getInputStream() {
            ByteArrayInputStream bais = new ByteArrayInputStream(cachedBody);
            return new ServletInputStream() {
                @Override public boolean isFinished() { return bais.available() == 0; }
                @Override public boolean isReady() { return true; }
                @Override public void setReadListener(ReadListener readListener) {}
                @Override public int read() { return bais.read(); }
            };
        }

        @Override
        public BufferedReader getReader() {
            return new BufferedReader(new InputStreamReader(getInputStream(), StandardCharsets.UTF_8));
        }
    }
}
