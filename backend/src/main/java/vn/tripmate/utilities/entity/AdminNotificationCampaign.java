package vn.tripmate.utilities.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.Locale;

@Entity
@Table(name = "admin_notification_campaigns")
public class AdminNotificationCampaign {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "created_by_user_id", nullable = false)
    private Long createdByUserId;

    @Column(nullable = false, length = 160)
    private String title;

    @Column(nullable = false, length = 500)
    private String message;

    @Column(nullable = false, length = 32)
    private String category = "SYSTEM";

    @Column(nullable = false, length = 16)
    private String priority = "NORMAL";

    @Column(name = "target_audience", nullable = false, length = 32)
    private String targetAudience = "ALL_USERS";

    @Column(name = "target_role", length = 24)
    private String targetRole;

    @Column(name = "target_user_ids", columnDefinition = "TEXT")
    private String targetUserIds;

    @Column(name = "action_url", length = 300)
    private String actionUrl;

    @Column(nullable = false, length = 24)
    private String status = "DRAFT"; // DRAFT | SCHEDULED | SENT | CANCELLED

    @Column(name = "scheduled_at")
    private Instant scheduledAt;

    @Column(name = "sent_at")
    private Instant sentAt;

    @Column(name = "expires_at")
    private Instant expiresAt;

    @Column(name = "recipient_count", nullable = false)
    private int recipientCount = 0;

    @Column(name = "idempotency_key", length = 80, unique = true)
    private String idempotencyKey;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    protected AdminNotificationCampaign() {}

    public AdminNotificationCampaign(
        Long createdByUserId, String title, String message, String category, String priority,
        String targetAudience, String targetRole, String targetUserIds, String actionUrl,
        Instant scheduledAt, Instant expiresAt, String idempotencyKey
    ) {
        this.createdByUserId = createdByUserId;
        this.title = title;
        this.message = message;
        this.category = category == null || category.isBlank() ? "SYSTEM" : category.trim().toUpperCase(Locale.ROOT);
        this.priority = priority == null || priority.isBlank() ? "NORMAL" : priority.trim().toUpperCase(Locale.ROOT);
        this.targetAudience = targetAudience == null || targetAudience.isBlank() ? "ALL_USERS" : targetAudience.trim().toUpperCase(Locale.ROOT);
        this.targetRole = targetRole == null || targetRole.isBlank() ? null : targetRole.trim().toUpperCase(Locale.ROOT);
        this.targetUserIds = targetUserIds;
        this.actionUrl = actionUrl;
        this.scheduledAt = scheduledAt;
        this.expiresAt = expiresAt;
        this.idempotencyKey = idempotencyKey;
        this.status = scheduledAt != null ? "SCHEDULED" : "DRAFT";
        this.createdAt = Instant.now();
        this.updatedAt = Instant.now();
    }

    public void markSent(int recipientCount) {
        this.status = "SENT";
        this.sentAt = Instant.now();
        this.recipientCount = Math.max(0, recipientCount);
        this.updatedAt = Instant.now();
    }

    public void cancel() {
        this.status = "CANCELLED";
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public Long getCreatedByUserId() { return createdByUserId; }
    public String getTitle() { return title; }
    public String getMessage() { return message; }
    public String getCategory() { return category; }
    public String getPriority() { return priority; }
    public String getTargetAudience() { return targetAudience; }
    public String getTargetRole() { return targetRole; }
    public String getTargetUserIds() { return targetUserIds; }
    public String getActionUrl() { return actionUrl; }
    public String getStatus() { return status; }
    public Instant getScheduledAt() { return scheduledAt; }
    public Instant getSentAt() { return sentAt; }
    public Instant getExpiresAt() { return expiresAt; }
    public int getRecipientCount() { return recipientCount; }
    public String getIdempotencyKey() { return idempotencyKey; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}