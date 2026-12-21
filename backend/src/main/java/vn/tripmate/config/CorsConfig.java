package vn.tripmate.config;

import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.env.Environment;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class CorsConfig {
    private static final Logger log = LoggerFactory.getLogger(CorsConfig.class);

    @Bean
    public CorsConfigurationSource corsConfigurationSource(
        Environment environment,
        @Value("${tripmate.cors.allowed-origins:http://localhost:3000,http://127.0.0.1:3000,https://tripmate-platform-nine.vercel.app}") String allowedOriginsRaw,
        @Value("${tripmate.frontend.url:}") String frontendUrl
    ) {
        boolean isProd = Arrays.stream(environment.getActiveProfiles()).anyMatch(p -> "prod".equalsIgnoreCase(p));
        CorsConfiguration config = new CorsConfiguration();
        Set<String> origins = new LinkedHashSet<>();
        Arrays.stream(allowedOriginsRaw.split(","))
            .map(String::trim)
            .filter(s -> !s.isEmpty() && !"*".equals(s))
            .forEach(s -> {
                if (isProd && (s.contains("localhost") || s.contains("127.0.0.1"))) {
                    log.warn("A8 CORS warning: ignoring localhost origin '{}' in prod profile.", s);
                    return;
                }
                origins.add(s);
            });
        if (frontendUrl != null && !frontendUrl.isBlank()) {
            String trimmed = frontendUrl.strip();
            if ((trimmed.startsWith("http://") || trimmed.startsWith("https://")) && !"*".equals(trimmed)) {
                String normalized = trimmed.endsWith("/") ? trimmed.substring(0, trimmed.length() - 1) : trimmed;
                if (!(isProd && (normalized.contains("localhost") || normalized.contains("127.0.0.1")))) {
                    origins.add(normalized);
                }
            }
        }
        config.setAllowedOriginPatterns(List.copyOf(origins));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "HEAD"));
        config.setAllowedHeaders(List.of("Authorization", "Content-Type", "Accept", "X-XSRF-TOKEN", "X-CSRF-TOKEN", "X-Request-Id", "X-Requested-With"));
        config.setExposedHeaders(List.of("Location", "X-Request-Id", "Retry-After"));
        config.setAllowCredentials(true);
        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
