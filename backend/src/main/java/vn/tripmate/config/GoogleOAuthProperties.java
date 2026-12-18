package vn.tripmate.config;

import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "tripmate.oauth")
public class GoogleOAuthProperties {
    private static final Logger log = LoggerFactory.getLogger(GoogleOAuthProperties.class);

    private boolean googleEnabled = false;
    private String googleClientId = "";
    private String googleClientSecret = "";
    private String googleRedirectUri = "{baseUrl}/login/oauth2/code/{registrationId}";

    @PostConstruct
    void logStartupStatus() {
        boolean hasClientId = googleClientId != null && !googleClientId.isBlank();
        boolean hasClientSecret = googleClientSecret != null && !googleClientSecret.isBlank();
        if (isConfigured()) {
            log.info("Google OAuth2 status: ENABLED (redirectUri={})", googleRedirectUri);
        } else {
            log.warn(
                "Google OAuth2 status: DISABLED (googleEnabled={}, clientIdPresent={}, clientSecretPresent={})",
                googleEnabled,
                hasClientId,
                hasClientSecret
            );
        }
    }

    public boolean isConfigured() {
        return googleEnabled
            && googleClientId != null && !googleClientId.isBlank()
            && googleClientSecret != null && !googleClientSecret.isBlank();
    }

    public boolean isGoogleEnabled() { return googleEnabled; }
    public void setGoogleEnabled(boolean googleEnabled) { this.googleEnabled = googleEnabled; }
    public String getGoogleClientId() { return googleClientId; }
    public void setGoogleClientId(String googleClientId) { this.googleClientId = googleClientId; }
    public String getGoogleClientSecret() { return googleClientSecret; }
    public void setGoogleClientSecret(String googleClientSecret) { this.googleClientSecret = googleClientSecret; }
    public String getGoogleRedirectUri() { return googleRedirectUri; }
    public void setGoogleRedirectUri(String googleRedirectUri) { this.googleRedirectUri = googleRedirectUri; }
}
