package vn.tripmate.ai.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(
    name = "ai_action_proposals",
    indexes = {
        @Index(name = "idx_ai_action_prop_conv_status", columnList = "user_id, conversation_id, status"),
        @Index(name = "idx_ai_action_prop_trip", columnList = "trip_id, status"),
        @Index(name = "idx_ai_action_prop_idem", columnList = "user_id, idempotency_key")
    }
)
public class AiActionProposal {
    @Id
    @Column(length = 36)
    private String id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "conversation_id", nullable = false, length = 36)
    private String conversationId;

    @Column(name = "trip_id", nullable = false)
    private Long tripId;

    @Column(name = "action_type", nullable = false, length = 40)
    private String actionType;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String summary;

    @Column(name = "payload_json", nullable = false, columnDefinition = "TEXT")
    private String payloadJson;

    @Column(name = "warnings_json", columnDefinition = "TEXT")
    private String warningsJson;

    @Column(name = "source_version", nullable = false)
    private int sourceVersion = 1;

    @Column(nullable = false, length = 20)
    private String status = "PENDING";

    @Column(name = "idempotency_key", length = 80)
    private String idempotencyKey;

    @Column(name = "executed_result_json", columnDefinition = "TEXT")
    private String executedResultJson;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    @Column(name = "executed_at")
    private Instant executedAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected AiActionProposal() {}

    public AiActionProposal(
        String id,
        Long userId,
        String conversationId,
        Long tripId,
        String actionType,
        String title,
        String summary,
        String payloadJson,
        String warningsJson,
        int sourceVersion,
        Instant now,
        Instant expiresAt
    ) {
        this.id = id;
        this.userId = userId;
        this.conversationId = conversationId;
        this.tripId = tripId;
        this.actionType = actionType;
        this.title = title;
        this.summary = summary;
        this.payloadJson = payloadJson;
        this.warningsJson = warningsJson;
        this.sourceVersion = sourceVersion;
        this.status = "PENDING";
        this.createdAt = now;
        this.expiresAt = expiresAt;
        this.updatedAt = now;
    }

    public void markExecuted(String idempotencyKey, String executedResultJson, Instant now) {
        this.status = "EXECUTED";
        this.idempotencyKey = idempotencyKey;
        this.executedResultJson = executedResultJson;
        this.executedAt = now;
        this.updatedAt = now;
    }

    public void markCancelled(Instant now) {
        this.status = "CANCELLED";
        this.updatedAt = now;
    }

    public void markSuperseded(Instant now) {
        this.status = "SUPERSEDED";
        this.updatedAt = now;
    }

    public void markExpired(Instant now) {
        this.status = "EXPIRED";
        this.updatedAt = now;
    }

    public void markFailed(Instant now) {
        this.status = "FAILED";
        this.updatedAt = now;
    }

    public void markUndone(Instant now) {
        this.status = "UNDONE";
        this.updatedAt = now;
    }

    public String getId() { return id; }
    public Long getUserId() { return userId; }
    public String getConversationId() { return conversationId; }
    public Long getTripId() { return tripId; }
    public String getActionType() { return actionType; }
    public String getTitle() { return title; }
    public String getSummary() { return summary; }
    public String getPayloadJson() { return payloadJson; }
    public String getWarningsJson() { return warningsJson; }
    public int getSourceVersion() { return sourceVersion; }
    public String getStatus() { return status; }
    public String getIdempotencyKey() { return idempotencyKey; }
    public String getExecutedResultJson() { return executedResultJson; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getExpiresAt() { return expiresAt; }
    public Instant getExecutedAt() { return executedAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
