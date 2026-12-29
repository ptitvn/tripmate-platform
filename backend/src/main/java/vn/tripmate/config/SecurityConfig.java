package vn.tripmate.config;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Locale;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.oauth2.client.CommonOAuth2Provider;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.client.registration.ClientRegistration;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.oauth2.client.registration.InMemoryClientRegistrationRepository;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.header.writers.ReferrerPolicyHeaderWriter;
import org.springframework.security.web.header.writers.StaticHeadersWriter;
import vn.tripmate.account.GoogleOAuthAccountService;
import vn.tripmate.account.GoogleOAuthAccountService.GoogleOidcClaims;
import vn.tripmate.account.GoogleOAuthAccountService.OAuthLoginOutcome;
import vn.tripmate.account.LoginProtectionService;
import vn.tripmate.account.UserAccount;
import vn.tripmate.account.UserRepository;
import vn.tripmate.security.RateLimitFilter;

@Configuration
public class SecurityConfig {
    private static final int REMEMBER_ME_SESSION_SECONDS = 14 * 24 * 60 * 60; // 14 days

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }

    @Bean
    UserDetailsService userDetailsService(UserRepository users) {
        return email -> users.findByEmail(email.trim().toLowerCase(Locale.ROOT))
            .map(u -> User.withUsername(u.getEmail())
                .password(u.getPasswordHash())
                .roles(u.getRole())
                .disabled(!u.isActive())
                .accountLocked("SUSPENDED".equalsIgnoreCase(u.getStatus()))
                .build())
            .orElseThrow(() -> new UsernameNotFoundException("Tài khoản không tồn tại"));
    }

    @Bean
    ClientRegistrationRepository clientRegistrationRepository(GoogleOAuthProperties oauthProps) {
        if (!oauthProps.isConfigured()) {
            return registrationId -> null;
        }
        ClientRegistration google = CommonOAuth2Provider.GOOGLE.getBuilder("google")
            .clientId(oauthProps.getGoogleClientId().strip())
            .clientSecret(oauthProps.getGoogleClientSecret().strip())
            .scope("openid", "email", "profile")
            .redirectUri(oauthProps.getGoogleRedirectUri())
            .build();
        return new InMemoryClientRegistrationRepository(google);
    }

    @Bean
    AuthenticationProvider timingSafeLockoutProvider(LoginProtectionService loginProtection) {
        return new AuthenticationProvider() {
            @Override
            public Authentication authenticate(Authentication authentication) throws AuthenticationException {
                String email = authentication.getName();
                String password = authentication.getCredentials() == null ? "" : String.valueOf(authentication.getCredentials());
                UserAccount user = loginProtection.authenticate(email, password);
                String role = user.getRole() == null || user.getRole().isBlank() ? "USER" : user.getRole().toUpperCase(Locale.ROOT);
                UsernamePasswordAuthenticationToken token = new UsernamePasswordAuthenticationToken(
                    user.getEmail(), null, List.of(new SimpleGrantedAuthority("ROLE_" + role))
                );
                token.setDetails(user.getPasswordChangedAt() != null ? user.getPasswordChangedAt().toEpochMilli() : 0L);
                return token;
            }

            @Override
            public boolean supports(Class<?> authentication) {
                return UsernamePasswordAuthenticationToken.class.isAssignableFrom(authentication);
            }
        };
    }

    @Bean
    SecurityFilterChain securityFilterChain(
        HttpSecurity http,
        ActiveAccountStatusFilter activeAccountStatusFilter,
        AuthenticationProvider timingSafeLockoutProvider,
        GoogleOAuthProperties oauthProps,
        ObjectProvider<GoogleOAuthAccountService> googleOAuthAccountServiceProvider,
        ObjectProvider<RateLimitFilter> rateLimitFilterProvider,
        @Value("${tripmate.frontend.url:http://localhost:3000}") String frontendUrl
    ) throws Exception {
        String safeFrontendBase = normalizeFrontendBase(frontendUrl);
        HttpSessionSecurityContextRepository contextRepo = new HttpSessionSecurityContextRepository();

        http.cors(Customizer.withDefaults())
            .authenticationProvider(timingSafeLockoutProvider)
            .headers(headers -> headers
                .contentTypeOptions(Customizer.withDefaults())
                .frameOptions(frame -> frame.sameOrigin())
                .referrerPolicy(ref -> ref.policy(ReferrerPolicyHeaderWriter.ReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN))
                .httpStrictTransportSecurity(hsts -> hsts.includeSubDomains(true).maxAgeInSeconds(31536000))
                .addHeaderWriter(new StaticHeadersWriter("Permissions-Policy", "camera=(), microphone=(), geolocation=(self)"))
                .addHeaderWriter(new StaticHeadersWriter("Cross-Origin-Opener-Policy", "same-origin-allow-popups"))
                .addHeaderWriter(new StaticHeadersWriter("Content-Security-Policy-Report-Only",
                    "default-src 'self'; img-src 'self' data: https://upload.wikimedia.org https://*.googleusercontent.com; style-src 'self' 'unsafe-inline'; script-src 'self'; frame-ancestors 'self'"))
            )
            .addFilterAfter(activeAccountStatusFilter, UsernamePasswordAuthenticationFilter.class)
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/community/posts/reports/my").authenticated()
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/v1/health",
                    "/api/health",
                    "/api/health/**",
                    "/actuator/health",
                    "/actuator/health/**",
                    "/actuator/info",
                    "/api/auth/csrf",
                    "/api/auth/providers",
                    "/api/public/trips/**",
                    "/api/destinations/**",
                    "/api/media/**",
                    "/api/places/**",
                    "/api/billing/config",
                    "/api/billing/packages",
                    "/api/destination-categories",
                    "/api/regions",
                    "/api/provinces",
                    "/api/community/posts",
                    "/api/community/posts/**",
                    "/api/ai/assistant/public-guide",
                    "/oauth2/**",
                    "/login/oauth2/**"
                ).permitAll()
                .requestMatchers(
                    HttpMethod.POST,
                    "/api/ai/assistant/public-guide/ask",
                    "/api/auth/register",
                    "/api/auth/login",
                    "/api/auth/oauth/link",
                    "/api/auth/forgot-password",
                    "/api/auth/reset-password",
                    "/api/auth/verify-email",
                    "/api/auth/resend-verification",
                    "/api/analytics/events"
                ).permitAll()
                .requestMatchers("/api/admin/**", "/api/v1/admin/**").hasRole("ADMIN")
                .anyRequest().authenticated())
            .formLogin(form -> form.loginProcessingUrl("/api/auth/login")
                .successHandler((req, res, auth) -> {
                    RateLimitFilter rl = rateLimitFilterProvider.getIfAvailable();
                    if (rl != null) {
                        rl.resetLoginEmailCounter(auth.getName());
                    }
                    HttpSession session = req.getSession(false);
                    if (session != null) {
                        if ("true".equalsIgnoreCase(req.getParameter("rememberMe"))) {
                            session.setMaxInactiveInterval(REMEMBER_ME_SESSION_SECONDS);
                        }
                        if (auth.getDetails() instanceof Long pwdMs) {
                            session.setAttribute(ActiveAccountStatusFilter.SESSION_PWD_CHANGED_ATTR, pwdMs);
                        }
                    }
                    res.setContentType("application/json;charset=UTF-8");
                    res.getWriter().write("{\"authenticated\":true}");
                })
                .failureHandler((req, res, ex) -> {
                    res.setStatus(401);
                    res.setContentType("application/json;charset=UTF-8");
                    res.getWriter().write("{\"success\":false,\"code\":\"UNAUTHORIZED\",\"message\":\"Email hoặc mật khẩu không đúng.\"}");
                }))
            .logout(logout -> logout.logoutUrl("/api/auth/logout").invalidateHttpSession(true).deleteCookies("JSESSIONID")
                .logoutSuccessHandler((req, res, auth) -> res.setStatus(204)))
            .exceptionHandling(errors -> errors
                .authenticationEntryPoint((req, res, ex) -> {
                    res.setStatus(401);
                    res.setContentType("application/json;charset=UTF-8");
                    res.getWriter().write("{\"success\":false,\"code\":\"UNAUTHORIZED\",\"message\":\"Vui lòng đăng nhập.\"}");
                })
                .accessDeniedHandler((req, res, ex) -> {
                    res.setStatus(403);
                    res.setContentType("application/json;charset=UTF-8");
                    res.getWriter().write("{\"success\":false,\"code\":\"FORBIDDEN\",\"message\":\"Không có quyền hoặc phiên xác thực hết hạn.\"}");
                }))
            .requestCache(cache -> cache.disable());

        if (oauthProps.isConfigured()) {
            http.oauth2Login(oauth2 -> oauth2
                .successHandler((req, res, auth) -> handleOAuth2Success(
                    req, res, auth, googleOAuthAccountServiceProvider.getObject(), contextRepo, safeFrontendBase
                ))
                .failureHandler((req, res, ex) -> {
                    SecurityContextHolder.clearContext();
                    String errParam = ex != null && ex.getMessage() != null && ex.getMessage().toLowerCase(Locale.ROOT).contains("access_denied")
                        ? "cancelled"
                        : "oauth_failed";
                    res.sendRedirect(safeFrontendBase + "/login?oauth_error=" + errParam);
                })
            );
        }

        return http.build();
    }

    private static void handleOAuth2Success(
        HttpServletRequest req,
        HttpServletResponse res,
        Authentication auth,
        GoogleOAuthAccountService oauthAccountService,
        HttpSessionSecurityContextRepository contextRepo,
        String safeFrontendBase
    ) throws IOException {
        GoogleOidcClaims claims = extractClaims(auth);
        if (claims == null) {
            clearSessionAuth(req, res, contextRepo);
            res.sendRedirect(safeFrontendBase + "/login?oauth_error=invalid_claims");
            return;
        }

        OAuthLoginOutcome outcome = oauthAccountService.handleGoogleOidcLogin(claims);
        if ("AUTHENTICATED".equals(outcome.status()) && outcome.user() != null) {
            UserAccount user = outcome.user();
            String role = user.getRole() == null || user.getRole().isBlank() ? "USER" : user.getRole().toUpperCase(Locale.ROOT);
            UsernamePasswordAuthenticationToken sessionAuth = new UsernamePasswordAuthenticationToken(
                user.getEmail(),
                null,
                List.of(new SimpleGrantedAuthority("ROLE_" + role))
            );
            SecurityContext context = SecurityContextHolder.createEmptyContext();
            context.setAuthentication(sessionAuth);
            SecurityContextHolder.setContext(context);
            HttpSession session = req.getSession(true);
            if (!session.isNew()) {
                req.changeSessionId();
            }
            session.setAttribute(
                ActiveAccountStatusFilter.SESSION_PWD_CHANGED_ATTR,
                user.getPasswordChangedAt() != null ? user.getPasswordChangedAt().toEpochMilli() : 0L
            );
            contextRepo.saveContext(context, req, res);
            res.sendRedirect(safeFrontendBase + "/app/dashboard?auth=google_success");
            return;
        }

        clearSessionAuth(req, res, contextRepo);
        if ("REQUIRES_LINKING".equals(outcome.status()) && outcome.linkChallengeToken() != null) {
            String encodedToken = URLEncoder.encode(outcome.linkChallengeToken(), StandardCharsets.UTF_8);
            String encodedEmail = URLEncoder.encode(outcome.emailHint() != null ? outcome.emailHint() : "", StandardCharsets.UTF_8);
            res.sendRedirect(safeFrontendBase + "/login?oauth_link=" + encodedToken + "&email=" + encodedEmail);
            return;
        }

        String code = outcome.errorCode() != null ? outcome.errorCode() : "oauth_failed";
        res.sendRedirect(safeFrontendBase + "/login?oauth_error=" + URLEncoder.encode(code, StandardCharsets.UTF_8));
    }

    private static void clearSessionAuth(
        HttpServletRequest req,
        HttpServletResponse res,
        HttpSessionSecurityContextRepository contextRepo
    ) {
        SecurityContext empty = SecurityContextHolder.createEmptyContext();
        SecurityContextHolder.setContext(empty);
        contextRepo.saveContext(empty, req, res);
    }

    private static GoogleOidcClaims extractClaims(Authentication auth) {
        if (auth == null || auth.getPrincipal() == null) return null;
        if (auth.getPrincipal() instanceof OidcUser oidc) {
            String issuer = oidc.getIssuer() != null ? oidc.getIssuer().toString() : "https://accounts.google.com";
            boolean emailVerified = Boolean.TRUE.equals(oidc.getEmailVerified());
            return new GoogleOidcClaims(
                issuer,
                oidc.getSubject(),
                oidc.getEmail(),
                emailVerified,
                oidc.getFullName() != null ? oidc.getFullName() : oidc.getAttribute("name"),
                oidc.getPicture()
            );
        }
        if (auth.getPrincipal() instanceof OAuth2User oauthUser) {
            Object sub = oauthUser.getAttribute("sub");
            Object email = oauthUser.getAttribute("email");
            Object verified = oauthUser.getAttribute("email_verified");
            Object name = oauthUser.getAttribute("name");
            Object picture = oauthUser.getAttribute("picture");
            Object iss = oauthUser.getAttribute("iss");
            return new GoogleOidcClaims(
                iss != null ? String.valueOf(iss) : "https://accounts.google.com",
                sub != null ? String.valueOf(sub) : null,
                email != null ? String.valueOf(email) : null,
                Boolean.TRUE.equals(verified) || "true".equalsIgnoreCase(String.valueOf(verified)),
                name != null ? String.valueOf(name) : null,
                picture != null ? String.valueOf(picture) : null
            );
        }
        return null;
    }

    private static String normalizeFrontendBase(String url) {
        if (url == null || url.isBlank()) return "http://localhost:3000";
        String trimmed = url.strip();
        if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
            return "http://localhost:3000";
        }
        return trimmed.endsWith("/") ? trimmed.substring(0, trimmed.length() - 1) : trimmed;
    }
}
