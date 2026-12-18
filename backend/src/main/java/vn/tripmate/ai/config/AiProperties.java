package vn.tripmate.ai.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Component
public class AiProperties {
    private final String provider;
    private final String apiKey;
    private final String model;
    private final String url;
    private volatile boolean enabled;
    private final int timeoutSeconds;
    private volatile int maxOutputTokens;
    private volatile int dailyRequestLimit;
    private volatile int globalDailyLimit;
    private volatile int globalRpmLimit;
    private final String quotaResetZone;
    private final int defaultCredits;
    private volatile int maxTripDays;
    private volatile boolean chatEnabled;
    private volatile int chatCreditCost;
    private volatile int chatDailyLimit;

    public AiProperties(
        @Value("${AI_PROVIDER:gemini}") String provider,
        @Value("${AI_API_KEY:${TRIPMATE_AI_KEY:}}") String apiKey,
        @Value("${AI_MODEL:${TRIPMATE_AI_MODEL:gemini-3.5-flash-lite}}") String model,
        @Value("${AI_URL:${TRIPMATE_AI_URL:}}") String url,
        @Value("${AI_ENABLED:true}") boolean enabled,
        @Value("${AI_TIMEOUT_SECONDS:55}") int timeoutSeconds,
        @Value("${AI_MAX_OUTPUT_TOKENS:6000}") int maxOutputTokens,
        @Value("${AI_DAILY_REQUEST_LIMIT:10}") int dailyRequestLimit,
        @Value("${AI_GLOBAL_DAILY_LIMIT:450}") int globalDailyLimit,
        @Value("${AI_GLOBAL_RPM_LIMIT:12}") int globalRpmLimit,
        @Value("${AI_QUOTA_RESET_ZONE:America/Los_Angeles}") String quotaResetZone,
        @Value("${AI_DEFAULT_CREDITS:10}") int defaultCredits,
        @Value("${AI_MAX_TRIP_DAYS:14}") int maxTripDays,
        @Value("${AI_CHAT_ENABLED:true}") boolean chatEnabled,
        @Value("${AI_CHAT_CREDIT_COST:0}") int chatCreditCost,
        @Value("${AI_CHAT_DAILY_LIMIT:10}") int chatDailyLimit
    ) {
        this.provider = provider;
        this.apiKey = apiKey;
        this.model = model;
        this.url = url;
        this.enabled = enabled;
        this.timeoutSeconds = Math.max(10, Math.min(timeoutSeconds, 120));
        this.maxOutputTokens = Math.max(1024, Math.min(maxOutputTokens, 8192));
        this.dailyRequestLimit = Math.max(1, dailyRequestLimit);
        this.globalDailyLimit = Math.max(1, globalDailyLimit);
        this.globalRpmLimit = Math.max(1, Math.min(globalRpmLimit, 60));
        this.quotaResetZone = (quotaResetZone == null || quotaResetZone.isBlank()) ? "America/Los_Angeles" : quotaResetZone.strip();
        this.defaultCredits = Math.max(1, defaultCredits);
        this.maxTripDays = Math.max(1, Math.min(maxTripDays, 30));
        this.chatEnabled = chatEnabled;
        this.chatCreditCost = Math.max(0, Math.min(chatCreditCost, 5));
        this.chatDailyLimit = Math.max(1, Math.min(chatDailyLimit, 200));
    }

    private static Map<String, String> loadDotEnv() {
        Map<String, String> out = new HashMap<>();
        for (Path candidate : List.of(Path.of(".env"), Path.of("..", ".env"), Path.of("TripMate", ".env"))) {
            if (Files.isRegularFile(candidate)) {
                try {
                    for (String raw : Files.readAllLines(candidate, StandardCharsets.UTF_8)) {
                        String line = raw.strip();
                        if (line.isEmpty() || line.startsWith("#")) continue;
                        int eq = line.indexOf('=');
                        if (eq <= 0) continue;
                        String k = line.substring(0, eq).strip();
                        String v = line.substring(eq + 1).strip();
                        if ((v.startsWith("\"") && v.endsWith("\"")) || (v.startsWith("'") && v.endsWith("'"))) {
                            v = v.substring(1, v.length() - 1).strip();
                        }
                        if (!v.isEmpty()) out.putIfAbsent(k, v);
                    }
                } catch (Exception ignored) {
                }
            }
        }
        return out;
    }

    private String resolve(String configured, String... keys) {
        if (configured != null && !configured.isBlank()) return configured.strip();
        Map<String, String> dotEnv = loadDotEnv();
        for (String k : keys) {
            String env = System.getenv(k);
            if (env != null && !env.isBlank()) return env.strip();
            String fromFile = dotEnv.get(k);
            if (fromFile != null && !fromFile.isBlank()) return fromFile.strip();
        }
        return "";
    }

    public String getProvider() {
        String p = resolve(provider, "AI_PROVIDER");
        return p.isEmpty() ? "gemini" : p.toLowerCase();
    }

    public String getApiKey() {
        return resolve(apiKey, "AI_API_KEY", "TRIPMATE_AI_KEY");
    }

    public String getModel() {
        String m = resolve(model, "AI_MODEL", "TRIPMATE_AI_MODEL");
        return m.isEmpty() ? "gemini-3.5-flash-lite" : m;
    }

    public String getUrl() {
        return resolve(url, "AI_URL", "TRIPMATE_AI_URL");
    }

    public boolean isEnabled() { return enabled; }
    public int getTimeoutSeconds() { return timeoutSeconds; }
    public int getMaxOutputTokens() { return maxOutputTokens; }
    public int getDailyRequestLimit() { return dailyRequestLimit; }
    public int getGlobalDailyLimit() { return globalDailyLimit; }
    public int getGlobalRpmLimit() { return globalRpmLimit; }
    public String getQuotaResetZone() { return quotaResetZone; }
    public int getDefaultCredits() { return defaultCredits; }
    public int getMaxTripDays() { return maxTripDays; }
    public boolean isChatEnabled() { return chatEnabled; }
    public int getChatCreditCost() { return chatCreditCost; }
    public int getChatDailyLimit() { return chatDailyLimit; }

    public void setEnabledRuntime(boolean enabled) { this.enabled = enabled; }
    public void setChatEnabledRuntime(boolean chatEnabled) { this.chatEnabled = chatEnabled; }
    public void setChatCreditCostRuntime(int chatCreditCost) { this.chatCreditCost = Math.max(0, Math.min(chatCreditCost, 5)); }
    public void setChatDailyLimitRuntime(int chatDailyLimit) { this.chatDailyLimit = Math.max(1, Math.min(chatDailyLimit, 200)); }
    public void setMaxOutputTokensRuntime(int maxOutputTokens) {
        this.maxOutputTokens = Math.max(1024, Math.min(maxOutputTokens, 8192));
    }
    public void setDailyRequestLimitRuntime(int dailyRequestLimit) {
        this.dailyRequestLimit = Math.max(1, Math.min(dailyRequestLimit, 500));
    }
    public void setGlobalDailyLimitRuntime(int globalDailyLimit) {
        this.globalDailyLimit = Math.max(1, Math.min(globalDailyLimit, 50_000));
    }
    public void setGlobalRpmLimitRuntime(int globalRpmLimit) {
        this.globalRpmLimit = Math.max(1, Math.min(globalRpmLimit, 60));
    }
    public void setMaxTripDaysRuntime(int maxTripDays) {
        this.maxTripDays = Math.max(1, Math.min(maxTripDays, 30));
    }
}
