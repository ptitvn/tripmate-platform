package vn.tripmate.ai.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "ai_itinerary_proposals")
public class AiItineraryProposal {
    @Id
    @Column(length = 36)
    private String id;

    @Column(name = "itinerary_id", nullable = false, length = 36)
    private String itineraryId;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "proposal_type", nullable = false, length = 40)
    private String proposalType; // ACTIVITY_REPLACEMENT | DAY_REGENERATION | AI_ADJUSTMENT

    @Column(name = "target_day_number")
    private Integer targetDayNumber;

    @Column(name = "target_activity_id", length = 64)
    private String targetActivityId;

    @Column(name = "base_version", nullable = false)
    private int baseVersion;

    @Column(name = "idempotency_key", length = 80)
    private String idempotencyKey;

    @Column(name = "user_instruction", columnDefinition = "TEXT")
    private String userInstruction;

    @Column(name = "proposal_json", columnDefinition = "TEXT")
    private String proposalJson;

    @Column(nullable = false, length = 30)
    private String status; // PENDING | SUCCEEDED | APPLIED | FAILED

    @Column(nullable = false, length = 40)
    private String provider;

    @Column(nullable = false, length = 80)
    private String model;

    @Column(name = "prompt_version", nullable = false, length = 50)
    private String promptVersion;

    @Column(name = "input_tokens")
    private Integer inputTokens;

    @Column(name = "output_tokens")
    private Integer outputTokens;

    @Column(name = "latency_ms")
    private Long latencyMs;

    @Column(name = "credit_cost", nullable = false)
    private int creditCost = 1;

    @Column(name = "error_code", length = 80)
    private String errorCode;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "applied_at")
    private Instant appliedAt;

    protected AiItineraryProposal() {}

    public AiItineraryProposal(
        String id,
        String itineraryId,
        Long userId,
        String proposalType,
        Integer targetDayNumber,
        String targetActivityId,
        int baseVersion,
        String idempotencyKey,
        String userInstruction,
        String provider,
        String model,
        String promptVersion,
        int creditCost
    ) {
        this.id = id;
        this.itineraryId = itineraryId;
        this.userId = userId;
        this.proposalType = proposalType;
        this.targetDayNumber = targetDayNumber;
        this.targetActivityId = targetActivityId;
        this.baseVersion = baseVersion;
        this.idempotencyKey = idempotencyKey;
        this.userInstruction = userInstruction;
        this.status = "PENDING";
        this.provider = provider;
        this.model = model;
        this.promptVersion = promptVersion;
        this.creditCost = creditCost;
        this.createdAt = Instant.now();
    }

    public void markSucceeded(String proposalJson, Integer inputTokens, Integer outputTokens, Long latencyMs) {
        this.proposalJson = proposalJson;
        this.inputTokens = inputTokens;
        this.outputTokens = outputTokens;
        this.latencyMs = latencyMs;
        this.status = "SUCCEEDED";
        this.errorCode = null;
    }

    public void markApplied() {
        this.status = "APPLIED";
        this.appliedAt = Instant.now();
    }

    public void markFailed(String errorCode, Long latencyMs) {
        this.status = "FAILED";
        this.errorCode = errorCode;
        this.latencyMs = latencyMs;
        this.creditCost = 0;
    }

    public void resetForRetry(int baseVersion, String userInstruction, int creditCost) {
        this.baseVersion = baseVersion;
        this.userInstruction = userInstruction;
        this.creditCost = creditCost;
        this.status = "PENDING";
        this.errorCode = null;
    }

    public String getId() { return id; }
    public String getItineraryId() { return itineraryId; }
    public Long getUserId() { return userId; }
    public String getProposalType() { return proposalType; }
    public Integer getTargetDayNumber() { return targetDayNumber; }
    public String getTargetActivityId() { return targetActivityId; }
    public int getBaseVersion() { return baseVersion; }
    public String getIdempotencyKey() { return idempotencyKey; }
    public String getUserInstruction() { return userInstruction; }
    public String getProposalJson() { return proposalJson; }
    public String getStatus() { return status; }
    public String getProvider() { return provider; }
    public String getModel() { return model; }
    public String getPromptVersion() { return promptVersion; }
    public Integer getInputTokens() { return inputTokens; }
    public Integer getOutputTokens() { return outputTokens; }
    public Long getLatencyMs() { return latencyMs; }
    public int getCreditCost() { return creditCost; }
    public String getErrorCode() { return errorCode; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getAppliedAt() { return appliedAt; }
}
