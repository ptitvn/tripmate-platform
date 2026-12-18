package vn.tripmate.ai.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(
    name = "ai_chat_proposals",
    indexes = {
        @Index(name = "idx_ai_chat_prop_thread_status", columnList = "thread_id, status"),
        @Index(name = "idx_ai_chat_prop_user_gen", columnList = "user_id, generation_id")
    }
)
public class AiChatProposal {
    @Id
    @Column(length = 36)
    private String id;

    @Column(name = "thread_id", nullable = false, length = 36)
    private String threadId;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "generation_id", nullable = false, length = 36)
    private String generationId;

    @Column(nullable = false, length = 64)
    private String scope;

    @Column(name = "target_option_id", length = 64)
    private String targetOptionId;

    @Column(name = "base_options_version", nullable = false)
    private int baseOptionsVersion;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String summary;

    @Column(columnDefinition = "TEXT")
    private String reasoning;

    @Column(name = "changes_json", nullable = false, columnDefinition = "TEXT")
    private String changesJson;

    @Column(name = "preserved_json", columnDefinition = "TEXT")
    private String preservedJson;

    @Column(name = "warnings_json", columnDefinition = "TEXT")
    private String warningsJson;

    @Column(name = "constraints_json", columnDefinition = "TEXT")
    private String constraintsJson;

    @Column(name = "before_total_vnd")
    private Long beforeTotalVnd;

    @Column(name = "after_total_vnd", nullable = false)
    private long afterTotalVnd;

    @Column(name = "delta_vnd")
    private Long deltaVnd;

    @Column(name = "proposed_option_json", nullable = false, columnDefinition = "TEXT")
    private String proposedOptionJson;

    @Column(nullable = false, length = 20)
    private String status = "PENDING";

    @Column(name = "apply_idempotency_key", length = 80)
    private String applyIdempotencyKey;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected AiChatProposal() {}

    public AiChatProposal(
        String id,
        String threadId,
        Long userId,
        String generationId,
        String scope,
        String targetOptionId,
        int baseOptionsVersion,
        String title,
        String summary,
        String reasoning,
        String changesJson,
        String preservedJson,
        String warningsJson,
        String constraintsJson,
        Long beforeTotalVnd,
        long afterTotalVnd,
        Long deltaVnd,
        String proposedOptionJson
    ) {
        this.id = id;
        this.threadId = threadId;
        this.userId = userId;
        this.generationId = generationId;
        this.scope = scope;
        this.targetOptionId = targetOptionId;
        this.baseOptionsVersion = baseOptionsVersion;
        this.title = title;
        this.summary = summary;
        this.reasoning = reasoning;
        this.changesJson = changesJson;
        this.preservedJson = preservedJson;
        this.warningsJson = warningsJson;
        this.constraintsJson = constraintsJson;
        this.beforeTotalVnd = beforeTotalVnd;
        this.afterTotalVnd = afterTotalVnd;
        this.deltaVnd = deltaVnd;
        this.proposedOptionJson = proposedOptionJson;
        this.status = "PENDING";
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    public void markApplied(String applyIdempotencyKey, String appliedTargetOptionId) {
        this.status = "APPLIED";
        this.applyIdempotencyKey = applyIdempotencyKey;
        if (appliedTargetOptionId != null) {
            this.targetOptionId = appliedTargetOptionId;
        }
        this.updatedAt = Instant.now();
    }

    public void markDiscarded() {
        this.status = "DISCARDED";
        this.updatedAt = Instant.now();
    }

    public void markSuperseded() {
        this.status = "SUPERSEDED";
        this.updatedAt = Instant.now();
    }

    public String getId() { return id; }
    public String getThreadId() { return threadId; }
    public Long getUserId() { return userId; }
    public String getGenerationId() { return generationId; }
    public String getScope() { return scope; }
    public String getTargetOptionId() { return targetOptionId; }
    public int getBaseOptionsVersion() { return baseOptionsVersion; }
    public String getTitle() { return title; }
    public String getSummary() { return summary; }
    public String getReasoning() { return reasoning; }
    public String getChangesJson() { return changesJson; }
    public String getPreservedJson() { return preservedJson; }
    public String getWarningsJson() { return warningsJson; }
    public String getConstraintsJson() { return constraintsJson; }
    public Long getBeforeTotalVnd() { return beforeTotalVnd; }
    public long getAfterTotalVnd() { return afterTotalVnd; }
    public Long getDeltaVnd() { return deltaVnd; }
    public String getProposedOptionJson() { return proposedOptionJson; }
    public String getStatus() { return status; }
    public String getApplyIdempotencyKey() { return applyIdempotencyKey; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
