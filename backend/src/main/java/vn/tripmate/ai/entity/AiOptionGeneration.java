package vn.tripmate.ai.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(
    name = "ai_option_generations",
    uniqueConstraints = @UniqueConstraint(name = "uk_ai_gen_user_idem", columnNames = {"user_id", "idempotency_key"}),
    indexes = {
        @Index(name = "idx_ai_gen_user_created", columnList = "user_id, created_at"),
        @Index(name = "idx_ai_gen_created_status", columnList = "created_at, status")
    }
)
public class AiOptionGeneration {
    @Id
    @Column(length = 36)
    private String id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "idempotency_key", length = 80)
    private String idempotencyKey;

    @Column(nullable = false, length = 160)
    private String destination;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "end_date", nullable = false)
    private LocalDate endDate;

    @Column(name = "duration_days", nullable = false)
    private int durationDays;

    @Column(name = "traveler_count", nullable = false)
    private int travelerCount;

    @Column(name = "requested_budget_vnd", nullable = false)
    private long requestedBudgetVnd;

    @Column(name = "preferences_json", nullable = false, columnDefinition = "TEXT")
    private String preferencesJson;

    @Column(name = "result_json", columnDefinition = "TEXT")
    private String resultJson;

    @Column(name = "original_result_json", columnDefinition = "TEXT")
    private String originalResultJson;

    @Column(name = "custom_options_json", columnDefinition = "TEXT")
    private String customOptionsJson;

    @Column(name = "option_constraints_json", columnDefinition = "TEXT")
    private String optionConstraintsJson;

    @Column(name = "options_version", nullable = false)
    private int optionsVersion = 1;

    @Column(name = "selected_option_id", length = 60)
    private String selectedOptionId;

    @Column(name = "prompt_version", nullable = false, length = 32)
    private String promptVersion;

    @Column(nullable = false, length = 40)
    private String provider;

    @Column(nullable = false, length = 80)
    private String model;

    @Column(nullable = false, length = 20)
    private String status;

    @Column(name = "input_tokens")
    private Integer inputTokens;

    @Column(name = "output_tokens")
    private Integer outputTokens;

    @Column(name = "credits_charged", nullable = false)
    private int creditsCharged;

    @Column(name = "latency_ms")
    private Long latencyMs;

    @Column(name = "error_code", length = 60)
    private String errorCode;

    @Column(name = "deleted_by_user", nullable = false)
    private boolean deletedByUser = false;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected AiOptionGeneration() {}

    public AiOptionGeneration(
        String id,
        Long userId,
        String idempotencyKey,
        String destination,
        LocalDate startDate,
        LocalDate endDate,
        int durationDays,
        int travelerCount,
        long requestedBudgetVnd,
        String preferencesJson,
        String promptVersion,
        String provider,
        String model,
        int creditsCharged
    ) {
        this.id = id;
        this.userId = userId;
        this.idempotencyKey = idempotencyKey;
        this.destination = destination;
        this.startDate = startDate;
        this.endDate = endDate;
        this.durationDays = durationDays;
        this.travelerCount = travelerCount;
        this.requestedBudgetVnd = requestedBudgetVnd;
        this.preferencesJson = preferencesJson;
        this.promptVersion = promptVersion;
        this.provider = provider;
        this.model = model;
        this.status = "PENDING";
        this.creditsCharged = creditsCharged;
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    public void markSucceeded(String destination, String resultJson, Integer inputTokens, Integer outputTokens, long latencyMs) {
        if (destination != null && !destination.isBlank()) this.destination = destination;
        this.resultJson = resultJson;
        this.inputTokens = inputTokens;
        this.outputTokens = outputTokens;
        this.latencyMs = latencyMs;
        this.status = "SUCCEEDED";
        this.errorCode = null;
        this.updatedAt = Instant.now();
    }

    public void markFailed(String errorCode, long latencyMs) {
        this.status = "FAILED";
        this.errorCode = errorCode;
        this.creditsCharged = 0;
        this.latencyMs = latencyMs;
        this.updatedAt = Instant.now();
    }

    public void resetForRetry(
        String destination, LocalDate startDate, LocalDate endDate, int durationDays,
        int travelerCount, long requestedBudgetVnd, String preferencesJson,
        String promptVersion, String provider, String model, int creditsCharged
    ) {
        this.destination = destination;
        this.startDate = startDate;
        this.endDate = endDate;
        this.durationDays = durationDays;
        this.travelerCount = travelerCount;
        this.requestedBudgetVnd = requestedBudgetVnd;
        this.preferencesJson = preferencesJson;
        this.promptVersion = promptVersion;
        this.provider = provider;
        this.model = model;
        this.creditsCharged = creditsCharged;
        this.status = "PENDING";
        this.errorCode = null;
        this.updatedAt = Instant.now();
    }

    public void selectOption(String optionId) {
        this.selectedOptionId = optionId;
        this.updatedAt = Instant.now();
    }

    public void ensureOriginalSnapshot() {
        if (this.originalResultJson == null && this.resultJson != null) {
            this.originalResultJson = this.resultJson;
        }
    }

    public void updateOptionsState(String newResultJson, String newCustomOptionsJson, String newConstraintsJson) {
        ensureOriginalSnapshot();
        if (newResultJson != null) {
            this.resultJson = newResultJson;
        }
        this.customOptionsJson = newCustomOptionsJson;
        this.optionConstraintsJson = newConstraintsJson;
        this.optionsVersion = this.optionsVersion + 1;
        this.updatedAt = Instant.now();
    }

    public String getId() { return id; }
    public Long getUserId() { return userId; }
    public String getIdempotencyKey() { return idempotencyKey; }
    public String getDestination() { return destination; }
    public LocalDate getStartDate() { return startDate; }
    public LocalDate getEndDate() { return endDate; }
    public int getDurationDays() { return durationDays; }
    public int getTravelerCount() { return travelerCount; }
    public long getRequestedBudgetVnd() { return requestedBudgetVnd; }
    public String getPreferencesJson() { return preferencesJson; }
    public String getResultJson() { return resultJson; }
    public String getOriginalResultJson() { return originalResultJson; }
    public String getCustomOptionsJson() { return customOptionsJson; }
    public String getOptionConstraintsJson() { return optionConstraintsJson; }
    public int getOptionsVersion() { return optionsVersion; }
    public String getSelectedOptionId() { return selectedOptionId; }
    public String getPromptVersion() { return promptVersion; }
    public String getProvider() { return provider; }
    public String getModel() { return model; }
    public String getStatus() { return status; }
    public Integer getInputTokens() { return inputTokens; }
    public Integer getOutputTokens() { return outputTokens; }
    public int getCreditsCharged() { return creditsCharged; }
    public Long getLatencyMs() { return latencyMs; }
    public void markDeletedByUser() {
        this.deletedByUser = true;
        this.updatedAt = Instant.now();
    }

    public boolean isDeletedByUser() { return deletedByUser; }
    public String getErrorCode() { return errorCode; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
