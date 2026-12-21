package vn.tripmate.security;

import jakarta.servlet.http.HttpServletRequest;
import java.net.InetAddress;
import java.util.Arrays;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * Resolves the real client IP while preventing X-Forwarded-For spoofing.
 * Only trusts X-Forwarded-For / X-Real-IP when the immediate TCP peer is a trusted proxy
 * (loopback or explicitly listed private/proxy IP prefix).
 */
@Component
public class ClientIpResolver {

    private final List<String> trustedProxyPrefixes;

    public ClientIpResolver(
        @Value("${tripmate.security.trusted-proxy-prefixes:127.0.0.1,::1,10.,172.16.,172.17.,172.18.,172.19.,172.20.,172.21.,172.22.,172.23.,172.24.,172.25.,172.26.,172.27.,172.28.,172.29.,172.30.,172.31.,192.168.}") String rawPrefixes
    ) {
        this.trustedProxyPrefixes = Arrays.stream(rawPrefixes.split(","))
            .map(String::trim)
            .filter(s -> !s.isEmpty())
            .toList();
    }

    public String resolve(HttpServletRequest request) {
        String remoteAddr = request.getRemoteAddr();
        if (remoteAddr == null || remoteAddr.isBlank()) {
            return "unknown";
        }
        if (!isTrustedProxy(remoteAddr)) {
            return remoteAddr.trim();
        }
        String xff = request.getHeader("X-Forwarded-For");
        if (xff != null && !xff.isBlank()) {
            // Take the left-most non-empty valid IP; fallback to remoteAddr if malformed
            String candidate = xff.split(",")[0].trim();
            if (isPlausibleIp(candidate)) {
                return candidate;
            }
        }
        String realIp = request.getHeader("X-Real-IP");
        if (realIp != null && isPlausibleIp(realIp.trim())) {
            return realIp.trim();
        }
        return remoteAddr.trim();
    }

    private boolean isTrustedProxy(String ip) {
        for (String prefix : trustedProxyPrefixes) {
            if (ip.equals(prefix) || (prefix.endsWith(".") && ip.startsWith(prefix))) {
                return true;
            }
        }
        return false;
    }

    private static boolean isPlausibleIp(String candidate) {
        if (candidate == null || candidate.isBlank() || candidate.length() > 45) return false;
        if (!candidate.matches("^[0-9a-fA-F.:]+$")) return false;
        try {
            InetAddress.getByName(candidate);
            return true;
        } catch (Exception ex) {
            return false;
        }
    }
}
