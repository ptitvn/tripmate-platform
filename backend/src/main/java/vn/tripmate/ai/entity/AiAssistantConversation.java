package vn.tripmate.ai.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(
    name = "ai_assistant_conversations",
    indexes = {
        @Index(name = "idx_ai_asst_conv_user_updated", columnList = "user_id, deleted_by_user, updated_at"),
        @Index(name = "idx_ai_asst_conv_user_scope", columnList = "user_id, scope_type, scope_id")
    }
)
public class AiAssistantConversation {
    @Id
    @Column(length = 36)
    private String id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "scope_type", nullable = false, length = 24)
    private String scopeType = "GENERAL";

    @Column(name = "scope_id", length = 64)
    private String scopeId;

    @Column(nullable = false, length = 180)
    private String title;

    @Column(name = "summary_text", columnDefinition = "TEXT")
    private String summaryText;

    @Column(name = "constraints_json", columnDefinition = "TEXT")
    private String constraintsJson;

    @Column(name = "last_page_path", length = 160)
    private String lastPagePath;

    @Column(name = "deleted_by_user", nullable = false)
    private boolean deletedByUser = false;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected AiAssistantConversation() {}

    public AiAssistantConversation(
        String id,
        Long userId,
        String scopeType,
        String scopeId,
        String title,
        String lastPagePath
    ) {
        this.id = id;
        this.userId = userId;
        this.scopeType = scopeType != null && !scopeType.isBlank() ? scopeType : "GENERAL";
        this.scopeId = scopeId;
        this.title = title != null && !title.isBlank() ? title : "Cuộc trò chuyện mới";
        this.lastPagePath = lastPagePath;
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    public void updateMemory(String newTitle, String summaryText, String constraintsJson, String lastPagePath) {
        if (newTitle != null && !newTitle.isBlank()) {
            this.title = newTitle.length() > 180 ? newTitle.substring(0, 180) : newTitle;
        }
        if (summaryText != null) this.summaryText = summaryText;
        if (constraintsJson != null) this.constraintsJson = constraintsJson;
        if (lastPagePath != null && !lastPagePath.isBlank()) {
            this.lastPagePath = lastPagePath.length() > 160 ? lastPagePath.substring(0, 160) : lastPagePath;
        }
        this.updatedAt = Instant.now();
    }

    public void markDeletedByUser() {
        this.deletedByUser = true;
        this.updatedAt = Instant.now();
    }

    public String getId() { return id; }
    public Long getUserId() { return userId; }
    public String getScopeType() { return scopeType; }
    public String getScopeId() { return scopeId; }
    public String getTitle() { return title; }
    public String getSummaryText() { return summaryText; }
    public String getConstraintsJson() { return constraintsJson; }
    public String getLastPagePath() { return lastPagePath; }
    public boolean isDeletedByUser() { return deletedByUser; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
