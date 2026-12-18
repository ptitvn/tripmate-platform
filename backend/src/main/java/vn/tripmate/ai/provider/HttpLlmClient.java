package vn.tripmate.ai.provider;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.json.JsonParser;
import org.springframework.boot.json.JsonParserFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import vn.tripmate.ai.config.AiProperties;
import vn.tripmate.ai.service.AiCostGuardService;
import vn.tripmate.exception.BusinessException;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.http.HttpTimeoutException;
import java.time.Duration;
import java.util.List;
import java.util.Map;

@Component
public class HttpLlmClient implements LlmClient {
    private static final Logger log = LoggerFactory.getLogger(HttpLlmClient.class);
    private static final int MAX_ATTEMPTS = 3; // 1 initial + 1 backoff retry + 1 fallback-model attempt on 503
    private static final String FALLBACK_FREE_GEMINI_MODEL = "gemini-3-flash-preview";

    private final AiProperties props;
    private final AiCostGuardService costGuard;

    public HttpLlmClient(AiProperties props, AiCostGuardService costGuard) {
        this.props = props;
        this.costGuard = costGuard;
    }

    @Override
    public LlmCompletionResult generateJson(String systemInstruction, String userPrompt) {
        if (!props.isEnabled()) {
            throw new BusinessException(HttpStatus.SERVICE_UNAVAILABLE, "AI_DISABLED", "Dịch vụ AI tạm thời đang tắt.");
        }

        String apiKey = props.getApiKey();
        if (apiKey == null || apiKey.isBlank()) {
            throw new BusinessException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "AI_NOT_CONFIGURED",
                "Chưa cấu hình AI_API_KEY / TRIPMATE_AI_KEY phía server."
            );
        }

        String model = props.getModel();
        String provider = props.getProvider();
        String url = props.getUrl();

        String providerNorm = provider == null ? "gemini" : provider.trim().toLowerCase();
        boolean isVertexProvider = "vertex".equals(providerNorm) || "vertex-ai".equals(providerNorm);
        boolean isGeminiDeveloper = !isVertexProvider && ("gemini".equals(providerNorm) || "gemini-developer".equals(providerNorm) || "google".equals(providerNorm) || providerNorm.isBlank());
        boolean nativeGemini = isGeminiDeveloper || isVertexProvider
            || (url != null && (url.contains("generativelanguage.googleapis.com") || url.contains("aiplatform.googleapis.com") || url.contains(":generateContent")));

        // Ưu tiên Gemini Developer API Free Tier; không tự động chuyển sang dịch vụ trả phí
        boolean usingDefaultGeminiDevUrl = (url == null || url.isBlank()) && !isVertexProvider;
        if (url == null || url.isBlank()) {
            if (isVertexProvider) {
                url = "https://aiplatform.googleapis.com/v1/publishers/google/models/" + model + ":generateContent";
            } else {
                url = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent";
                nativeGemini = true;
            }
        }

        URI primaryEndpoint;
        try {
            primaryEndpoint = URI.create(url.strip());
        } catch (IllegalArgumentException e) {
            throw new BusinessException(HttpStatus.INTERNAL_SERVER_ERROR, "AI_CONFIG_INVALID", "Cấu hình AI endpoint không hợp lệ.");
        }
        if (!"https".equalsIgnoreCase(primaryEndpoint.getScheme())) {
            throw new BusinessException(HttpStatus.INTERNAL_SERVER_ERROR, "AI_CONFIG_INVALID", "AI endpoint bắt buộc sử dụng HTTPS.");
        }

        HttpClient client = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

        long startMs = System.currentTimeMillis();
        String activeModel = model;
        URI activeEndpoint = primaryEndpoint;
        for (int attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
            // Đếm mọi lượt gọi thực tế (kể cả retry) vào hạn mức 450/ngày và 12/phút
            costGuard.acquireUpstreamAttemptOrThrow();
            String payload = buildPayload(nativeGemini, activeModel, systemInstruction, userPrompt, props.getMaxOutputTokens());
            try {
                HttpRequest.Builder reqBuilder = HttpRequest.newBuilder(activeEndpoint)
                    .timeout(Duration.ofSeconds(props.getTimeoutSeconds()))
                    .header("Content-Type", "application/json");
                if (nativeGemini) {
                    reqBuilder.header("x-goog-api-key", apiKey);
                } else {
                    reqBuilder.header("Authorization", "Bearer " + apiKey);
                }

                HttpResponse<String> res = client.send(
                    reqBuilder.POST(HttpRequest.BodyPublishers.ofString(payload)).build(),
                    HttpResponse.BodyHandlers.ofString()
                );

                long latencyMs = System.currentTimeMillis() - startMs;
                int status = res.statusCode();

                // Tuyệt đối không retry liên tục khi gặp HTTP 429 — kích hoạt cooldown ngay lập tức
                if (status == 429) {
                    Integer retryAfter = parseRetryAfterSeconds(res.headers().firstValue("Retry-After").orElse(null));
                    costGuard.recordProvider429(retryAfter);
                    throw new BusinessException(
                        HttpStatus.TOO_MANY_REQUESTS,
                        "AI_PROVIDER_RATE_LIMIT",
                        "Hệ thống AI tạm thời vượt giới hạn tốc độ của gói miễn phí. Vui lòng thử lại sau khoảng 1 phút; các chức năng quản lý chuyến đi, bản đồ và lịch trình đã lưu vẫn hoạt động bình thường."
                    );
                }

                if (status >= 500 && status <= 504 && attempt < MAX_ATTEMPTS) {
                    long backoffMs = attempt == 1 ? 1200L : 1800L;
                    if (status == 503 && attempt == MAX_ATTEMPTS - 1 && usingDefaultGeminiDevUrl
                        && !FALLBACK_FREE_GEMINI_MODEL.equalsIgnoreCase(activeModel)) {
                        log.warn("LLM provider returned HTTP 503 twice on model={}, switching to fallback free model={} after {}ms",
                            activeModel, FALLBACK_FREE_GEMINI_MODEL, backoffMs);
                        activeModel = FALLBACK_FREE_GEMINI_MODEL;
                        activeEndpoint = URI.create("https://generativelanguage.googleapis.com/v1beta/models/" + activeModel + ":generateContent");
                    } else {
                        log.warn("LLM provider returned transient HTTP {}, retrying attempt {}/{} after {}ms (provider={}, model={})",
                            status, attempt + 1, MAX_ATTEMPTS, backoffMs, provider, activeModel);
                    }
                    Thread.sleep(backoffMs);
                    continue;
                }

                if (status < 200 || status >= 300) {
                    String bodySnippet = res.body() != null ? res.body() : "";
                    boolean serviceDisabled = status == 403 && bodySnippet.contains("SERVICE_DISABLED");
                    log.warn("LLM provider HTTP error {} (provider={}, model={}, serviceDisabled={})", status, provider, activeModel, serviceDisabled);
                    String userMsg;
                    if (serviceDisabled) {
                        userMsg = "Dịch vụ AI trả về HTTP 403 (SERVICE_DISABLED): Google Cloud Project chưa bật Vertex AI API (aiplatform.googleapis.com) hoặc cần dùng Google AI Studio API Key (AIza...).";
                    } else if (status == 502 || status == 503 || status == 504) {
                        userMsg = "Máy chủ Gemini AI đang quá tải tạm thời (HTTP " + status + "). Hệ thống đã tự động thử lại nhưng chưa nhận được phản hồi — vui lòng bấm Thử lại sau vài giây (AI Credit của bạn chưa bị trừ).";
                    } else if (status == 401 || status == 403) {
                        userMsg = "Khóa xác thực AI (AI_API_KEY) không hợp lệ hoặc chưa có quyền truy cập model " + activeModel + " (HTTP " + status + ").";
                    } else {
                        userMsg = "Dịch vụ AI trả về lỗi HTTP " + status + ". Vui lòng thử lại sau.";
                    }
                    throw new BusinessException(HttpStatus.BAD_GATEWAY, "AI_PROVIDER_ERROR", userMsg);
                }

                return parseProviderResponse(res.body(), nativeGemini, provider, activeModel, latencyMs);
            } catch (BusinessException ex) {
                throw ex;
            } catch (HttpTimeoutException ex) {
                if (attempt < MAX_ATTEMPTS) {
                    log.warn("LLM provider request timed out on attempt {}, retrying once", attempt);
                    continue;
                }
                throw new BusinessException(
                    HttpStatus.GATEWAY_TIMEOUT,
                    "AI_TIMEOUT",
                    "Yêu cầu tạo phương án AI vượt quá thời gian chờ. Vui lòng thử lại."
                );
            } catch (IOException ex) {
                if (attempt < MAX_ATTEMPTS) {
                    log.warn("Transient IO error calling LLM provider on attempt {}, retrying once", attempt);
                    continue;
                }
                throw new BusinessException(
                    HttpStatus.BAD_GATEWAY,
                    "AI_UNAVAILABLE",
                    "Không thể kết nối tới nhà cung cấp AI. Vui lòng kiểm tra kết nối mạng."
                );
            } catch (InterruptedException ex) {
                Thread.currentThread().interrupt();
                throw new BusinessException(HttpStatus.BAD_GATEWAY, "AI_INTERRUPTED", "Yêu cầu AI bị gián đoạn.");
            }
        }

        throw new BusinessException(HttpStatus.BAD_GATEWAY, "AI_UNAVAILABLE", "Không thể hoàn tất yêu cầu AI.");
    }

    private String buildPayload(boolean nativeGemini, String model, String systemInstruction, String userPrompt, int maxTokens) {
        if (nativeGemini) {
            return "{"
                + "\"systemInstruction\":{\"parts\":[{\"text\":" + quote(systemInstruction) + "}]},"
                + "\"contents\":[{\"role\":\"user\",\"parts\":[{\"text\":" + quote(userPrompt) + "}]}],"
                + "\"generationConfig\":{\"responseMimeType\":\"application/json\",\"temperature\":0.6,\"maxOutputTokens\":" + maxTokens + "}"
                + "}";
        }
        return "{"
            + "\"model\":" + quote(model) + ","
            + "\"response_format\":{\"type\":\"json_object\"},"
            + "\"temperature\":0.6,"
            + "\"max_tokens\":" + maxTokens + ","
            + "\"messages\":["
            + "{\"role\":\"system\",\"content\":" + quote(systemInstruction) + "},"
            + "{\"role\":\"user\",\"content\":" + quote(userPrompt) + "}"
            + "]}";
    }

    private LlmCompletionResult parseProviderResponse(String rawBody, boolean nativeGemini, String provider, String model, long latencyMs) {
        if (rawBody == null || rawBody.isBlank() || rawBody.length() > 400_000) {
            throw new BusinessException(HttpStatus.BAD_GATEWAY, "AI_INVALID_RESPONSE", "Phản hồi từ nhà cung cấp AI không hợp lệ.");
        }
        JsonParser parser = JsonParserFactory.getJsonParser();
        Map<String, Object> outer = parser.parseMap(rawBody);
        String content = null;
        Integer inputTokens = null;
        Integer outputTokens = null;

        if (nativeGemini) {
            if (outer.get("candidates") instanceof List<?> cands && !cands.isEmpty()
                && cands.get(0) instanceof Map<?, ?> firstCand
                && firstCand.get("content") instanceof Map<?, ?> contentMap
                && contentMap.get("parts") instanceof List<?> parts && !parts.isEmpty()
                && parts.get(0) instanceof Map<?, ?> firstPart
                && firstPart.get("text") instanceof String text) {
                content = text;
            }
            if (outer.get("usageMetadata") instanceof Map<?, ?> usage) {
                inputTokens = toInt(usage.get("promptTokenCount"));
                outputTokens = toInt(usage.get("candidatesTokenCount"));
            }
        } else {
            if (outer.get("choices") instanceof List<?> choices && !choices.isEmpty()
                && choices.get(0) instanceof Map<?, ?> first
                && first.get("message") instanceof Map<?, ?> msg
                && msg.get("content") instanceof String text) {
                content = text;
            }
            if (outer.get("usage") instanceof Map<?, ?> usage) {
                inputTokens = toInt(usage.get("prompt_tokens"));
                outputTokens = toInt(usage.get("completion_tokens"));
            }
        }

        if (content == null || content.isBlank()) {
            throw new BusinessException(HttpStatus.BAD_GATEWAY, "AI_EMPTY_RESPONSE", "AI không trả về nội dung phương án hợp lệ.");
        }

        return new LlmCompletionResult(content.strip(), provider, model, inputTokens, outputTokens, latencyMs);
    }

    private static Integer parseRetryAfterSeconds(String headerVal) {
        if (headerVal == null || headerVal.isBlank()) return null;
        try {
            return Integer.parseInt(headerVal.trim());
        } catch (NumberFormatException ex) {
            return null;
        }
    }

    private static Integer toInt(Object val) {
        if (val instanceof Number n) return n.intValue();
        return null;
    }

    private static String quote(String str) {
        StringBuilder b = new StringBuilder("\"");
        for (char c : str.toCharArray()) {
            switch (c) {
                case '"' -> b.append("\\\"");
                case '\\' -> b.append("\\\\");
                case '\n' -> b.append("\\n");
                case '\r' -> b.append("\\r");
                case '\t' -> b.append("\\t");
                default -> {
                    if (c < 32) b.append(String.format("\\u%04x", (int) c));
                    else b.append(c);
                }
            }
        }
        return b.append('"').toString();
    }
}
