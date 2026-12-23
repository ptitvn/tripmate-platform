package vn.tripmate.community.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "community_moderation_actions")
public class CommunityModerationAction {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "post_id", nullable = false)
    private Long postId;

    @Column(name = "author_user_id", nullable = false)
    private Long authorUserId;

    @Column(name = "admin_user_id", nullable = false)
    private Long adminUserId;

    @Column(name = "action_type", nullable = false, length = 40)
    private String actionType;

    @Column(name = "violation_category", length = 40)
    private String violationCategory;

    @Column(name = "previous_post_status", length = 20)
    private String previousPostStatus;

    @Column(name = "new_post_status", length = 20)
    private String newPostStatus;

    @Column(name = "previous_report_status", length = 20)
    private String previousReportStatus;

    @Column(name = "new_report_status", length = 20)
    private String newReportStatus;

    @Column(name = "affected_report_ids", length = 500)
    private String affectedReportIds;

    @Column(name = "public_reason", nullable = false, length = 400)
    private String publicReason;

    @Column(name = "internal_note", length = 500)
    private String internalNote;

    @Column(name = "violation_confirmed", nullable = false)
    private boolean violationConfirmed;

    @Column(name = "idempotency_key", length = 80)
    private String idempotencyKey;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected CommunityModerationAction() {}

    public CommunityModerationAction(
        Long postId,
        Long authorUserId,
        Long adminUserId,
        String actionType,
        String violationCategory,
        String previousPostStatus,
        String newPostStatus,
        String previousReportStatus,
        String newReportStatus,
        String affectedReportIds,
        String publicReason,
        String internalNote,
        boolean violationConfirmed,
        String idempotencyKey
    ) {
        this.postId = postId;
        this.authorUserId = authorUserId;
        this.adminUserId = adminUserId;
        this.actionType = actionType;
        this.violationCategory = violationCategory;
        this.previousPostStatus = previousPostStatus;
        this.newPostStatus = newPostStatus;
        this.previousReportStatus = previousReportStatus;
        this.newReportStatus = newReportStatus;
        this.affectedReportIds = affectedReportIds;
        this.publicReason = publicReason;
        this.internalNote = internalNote;
        this.violationConfirmed = violationConfirmed;
        this.idempotencyKey = (idempotencyKey == null || idempotencyKey.isBlank()) ? null : idempotencyKey.trim();
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public Long getPostId() { return postId; }
    public Long getAuthorUserId() { return authorUserId; }
    public Long getAdminUserId() { return adminUserId; }
    public String getActionType() { return actionType; }
    public String getViolationCategory() { return violationCategory; }
    public String getPreviousPostStatus() { return previousPostStatus; }
    public String getNewPostStatus() { return newPostStatus; }
    public String getPreviousReportStatus() { return previousReportStatus; }
    public String getNewReportStatus() { return newReportStatus; }
    public String getAffectedReportIds() { return affectedReportIds; }
    public String getPublicReason() { return publicReason; }
    public String getInternalNote() { return internalNote; }
    public boolean isViolationConfirmed() { return violationConfirmed; }
    public String getIdempotencyKey() { return idempotencyKey; }
    public Instant getCreatedAt() { return createdAt; }
}
