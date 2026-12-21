package vn.tripmate.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.HexFormat;
import java.util.Locale;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * A1 Rate Limiting Filter:
 * - Protects auth endpoints (login, register, forgot/reset password, oauth link, resend verification)
 * - Protects public write/AI endpoints (analytics events, public-guide ask)
 * - Hashes email addresses with SHA-256 inside keys so raw PII is never stored in memory/logs.
 * - Returns HTTP 429 + Retry-After header + Vietnamese ApiResponse JSON.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 10)
public class RateLimitFilter extends OncePerRequestFilter {

    private final RateLimitStore store;
    private final ClientIpResolver ipResolver;
    private final boolean enabled;
    private final int loginPerEmailMax;
    private final int loginPerIpMax;
    private final int registerPerIpMax;
    private final int forgotPerEmailMax;
    private final int forgotPerIpMax;
    private final int resetPerIpMax;
    private final int oauthLinkPerIpMax;
    private final int resendVerifPerEmailMax;
    private final int resendVerifPerIpMax;
    private final int analyticsPerIpMax;
    private final int publicGuidePerIpMax;

    public RateLimitFilter(
        RateLimitStore store,
        ClientIpResolver ipResolver,
        @Value("${tripmate.ratelimit.enabled:true}") boolean enabled,
        @Value("${RATE_LIMIT_LOGIN_EMAIL:5}") int loginPerEmailMax,
        @Value("${RATE_LIMIT_LOGIN_IP:20}") int loginPerIpMax,
        @Value("${RATE_LIMIT_REGISTER_IP:5}") int registerPerIpMax,
        @Value("${RATE_LIMIT_FORGOT_EMAIL:3}") int forgotPerEmailMax,
        @Value("${RATE_LIMIT_FORGOT_IP:10}") int forgotPerIpMax,
        @Value("${RATE_LIMIT_RESET_IP:10}") int resetPerIpMax,
        @Value("${RATE_LIMIT_OAUTH_LINK_IP:10}") int oauthLinkPerIpMax,
        @Value("${RATE_LIMIT_RESEND_EMAIL:3}") int resendVerifPerEmailMax,
        @Value("${RATE_LIMIT_RESEND_IP:10}") int resendVerifPerIpMax,
        @Value("${RATE_LIMIT_ANALYTICS_IP:60}") int analyticsPerIpMax,
        @Value("${RATE_LIMIT_PUBLIC_GUIDE_IP:15}") int publicGuidePerIpMax
    ) {
        this.store = store;
        this.ipResolver = ipResolver;
        this.enabled = enabled;
        this.loginPerEmailMax = Math.max(1, loginPerEmailMax);
        this.loginPerIpMax = Math.max(1, loginPerIpMax);
        this.registerPerIpMax = Math.max(1, registerPerIpMax);
        this.forgotPerEmailMax = Math.max(1, forgotPerEmailMax);
        this.forgotPerIpMax = Math.max(1, forgotPerIpMax);
        this.resetPerIpMax = Math.max(1, resetPerIpMax);
        this.oauthLinkPerIpMax = Math.max(1, oauthLinkPerIpMax);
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
        String ip = ipResolver.resolve(request);

        RateLimitStore.Decision decision = switch (path) {
            case "/api/auth/login" -> checkLogin(request, ip);
            case "/api/auth/register" -> store.checkAndIncrement("reg:ip:" + ip, registerPerIpMax, Duration.ofHours(1));
            case "/api/auth/forgot-password" -> checkByEmailAndIp(request, "fp", ip, forgotPerEmailMax, forgotPerIpMax, Duration.ofHours(1));
            case "/api/auth/reset-password" -> store.checkAndIncrement("rp:ip:" + ip, resetPerIpMax, Duration.ofMinutes(15));
            case "/api/auth/oauth/link" -> store.checkAndIncrement("ol:ip:" + ip, oauthLinkPerIpMax, Duration.ofMinutes(15));
            case "/api/auth/resend-verification" -> checkByEmailAndIp(request, "rv", ip, resendVerifPerEmailMax, resendVerifPerIpMax, Duration.ofHours(1));
            case "/api/analytics/events" -> store.checkAndIncrement("ana:ip:" + ip, analyticsPerIpMax, Duration.ofMinutes(1));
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

        filterChain.doFilter(request, response);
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

    private RateLimitStore.Decision checkByEmailAndIp(
        HttpServletRequest request,
        String prefix,
        String ip,
        int emailMax,
        int ipMax,
        Duration window
    ) {
        RateLimitStore.Decision ipDec = store.checkAndIncrement(prefix + ":ip:" + ip, ipMax, window);
        if (!ipDec.allowed()) return ipDec;
        String emailParam = request.getParameter("email");
        if (emailParam != null && !emailParam.isBlank()) {
            String hashed = sha256Short(emailParam.trim().toLowerCase(Locale.ROOT));
            return store.checkAndIncrement(prefix + ":em:" + hashed, emailMax, window);
        }
        return ipDec;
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
}
