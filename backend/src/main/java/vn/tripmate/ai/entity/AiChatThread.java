package vn.tripmate.ai.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(
    name = "ai_chat_threads",
    uniqueConstraints = @UniqueConstraint(name = "uk_ai_chat_thread_scope", columnNames = {"user_id", "generation_id", "scope"}),
    indexes = @Index(name = "idx_ai_chat_threads_user_gen", columnList = "user_id, generation_id")
)
public class AiChatThread {
    @Id
    @Column(length = 36)
    private String id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "generation_id", nullable = false, length = 36)
    private String generationId;

    @Column(nullable = false, length = 64)
    private String scope;

    @Column(name = "summary_text", columnDefinition = "TEXT")
    private String summaryText;

    @Column(name = "constraints_json", columnDefinition = "TEXT")
    private String constraintsJson;

    @Column(name = "pending_proposal_id", length = 36)
    private String pendingProposalId;

    @Column(name = "last_applied_snapshot_json", columnDefinition = "TEXT")
    private String lastAppliedSnapshotJson;

    @Column(name = "last_undo_token", length = 36)
    private String lastUndoToken;

    @Column(name = "last_undo_applied_at")
    private Instant lastUndoAppliedAt;

    @Column(name = "version_number", nullable = false)
    private int versionNumber = 1;

    @Column(name = "deleted_by_user", nullable = false)
    private boolean deletedByUser = false;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected AiChatThread() {}

    public AiChatThread(String id, Long userId, String generationId, String scope) {
        this.id = id;
        this.userId = userId;
        this.generationId = generationId;
        this.scope = scope;
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    public void updateConversationState(String summaryText, String constraintsJson, String pendingProposalId) {
        if (summaryText != null) this.summaryText = summaryText;
        if (constraintsJson != null) this.constraintsJson = constraintsJson;
        this.pendingProposalId = pendingProposalId;
        this.deletedByUser = false;
        this.versionNumber++;
        this.updatedAt = Instant.now();
    }

    public void markProposalApplied(String snapshotJson, String undoToken) {
        this.pendingProposalId = null;
        this.lastAppliedSnapshotJson = snapshotJson;
        this.lastUndoToken = undoToken;
        this.lastUndoAppliedAt = null;
        this.versionNumber++;
        this.updatedAt = Instant.now();
    }

    public void clearPendingProposal() {
        this.pendingProposalId = null;
        this.versionNumber++;
        this.updatedAt = Instant.now();
    }

    public void markUndone() {
        this.pendingProposalId = null;
        this.lastAppliedSnapshotJson = null;
        this.lastUndoToken = null;
        this.lastUndoAppliedAt = Instant.now();
        this.versionNumber++;
        this.updatedAt = Instant.now();
    }

    public void markDeletedByUser() {
        this.deletedByUser = true;
        this.pendingProposalId = null;
        this.lastAppliedSnapshotJson = null;
        this.lastUndoToken = null;
        this.updatedAt = Instant.now();
    }

    public void restoreForUser() {
        this.deletedByUser = false;
        this.updatedAt = Instant.now();
    }

    public String getId() { return id; }
    public Long getUserId() { return userId; }
    public String getGenerationId() { return generationId; }
    public String getScope() { return scope; }
    public String getSummaryText() { return summaryText; }
    public String getConstraintsJson() { return constraintsJson; }
    public String getPendingProposalId() { return pendingProposalId; }
    public String getLastAppliedSnapshotJson() { return lastAppliedSnapshotJson; }
    public String getLastUndoToken() { return lastUndoToken; }
    public Instant getLastUndoAppliedAt() { return lastUndoAppliedAt; }
    public int getVersionNumber() { return versionNumber; }
    public boolean isDeletedByUser() { return deletedByUser; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
