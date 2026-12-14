package vn.tripmate.ai.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "ai_usage_logs")
public class AiUsageLog {
    @Id
    @Column(length = 36)
    private String id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "request_id", length = 80)
    private String requestId;

    @Column(name = "operation_type", nullable = false, length = 40)
    private String operationType;

    @Column(nullable = false, length = 40)
    private String provider;

    @Column(nullable = false, length = 80)
    private String model;

    @Column(name = "prompt_version", length = 50)
    private String promptVersion;

    @Column(name = "input_tokens")
    private Integer inputTokens;

    @Column(name = "output_tokens")
    private Integer outputTokens;

    @Column(name = "cached_tokens")
    private Integer cachedTokens;

    @Column(name = "total_tokens")
    private Integer totalTokens;

    @Column(name = "estimated_cost_usd", precision = 12, scale = 6)
    private BigDecimal estimatedCostUsd;

    @Column(nullable = false, length = 10)
    private String currency = "USD";

    @Column(name = "duration_ms")
    private Long durationMs;

    @Column(nullable = false, length = 30)
    private String status; // SUCCEEDED | FAILED | RATE_LIMITED

    @Column(name = "error_category", length = 80)
    private String errorCategory;

    @Column(name = "credit_consumed", nullable = false)
    private int creditConsumed;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected AiUsageLog() {}

    public AiUsageLog(
        String id,
        Long userId,
        String requestId,
        String operationType,
        String provider,
        String model,
        String promptVersion,
        Integer inputTokens,
        Integer outputTokens,
        Integer cachedTokens,
        BigDecimal estimatedCostUsd,
        Long durationMs,
        String status,
        String errorCategory,
        int creditConsumed
    ) {
        this.id = id;
        this.userId = userId;
        this.requestId = requestId;
        this.operationType = operationType;
        this.provider = provider;
        this.model = model;
        this.promptVersion = promptVersion;
        this.inputTokens = inputTokens;
        this.outputTokens = outputTokens;
        this.cachedTokens = cachedTokens;
        this.totalTokens = (inputTokens != null || outputTokens != null)
            ? (inputTokens != null ? inputTokens : 0) + (outputTokens != null ? outputTokens : 0)
            : null;
        this.estimatedCostUsd = estimatedCostUsd;
        this.currency = "USD";
        this.durationMs = durationMs;
        this.status = status;
        this.errorCategory = errorCategory;
        this.creditConsumed = creditConsumed;
        this.createdAt = Instant.now();
    }

    public String getId() { return id; }
    public Long getUserId() { return userId; }
    public String getRequestId() { return requestId; }
    public String getOperationType() { return operationType; }
    public String getProvider() { return provider; }
    public String getModel() { return model; }
    public String getPromptVersion() { return promptVersion; }
    public Integer getInputTokens() { return inputTokens; }
    public Integer getOutputTokens() { return outputTokens; }
    public Integer getCachedTokens() { return cachedTokens; }
    public Integer getTotalTokens() { return totalTokens; }
    public BigDecimal getEstimatedCostUsd() { return estimatedCostUsd; }
    public String getCurrency() { return currency; }
    public Long getDurationMs() { return durationMs; }
    public String getStatus() { return status; }
    public String getErrorCategory() { return errorCategory; }
    public int getCreditConsumed() { return creditConsumed; }
    public Instant getCreatedAt() { return createdAt; }
}
