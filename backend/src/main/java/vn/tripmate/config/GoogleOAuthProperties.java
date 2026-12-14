package vn.tripmate.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "tripmate.oauth")
public class GoogleOAuthProperties {
    private boolean googleEnabled = false;
    private String googleClientId = "";
    private String googleClientSecret = "";
    private String googleRedirectUri = "{baseUrl}/login/oauth2/code/{registrationId}";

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
