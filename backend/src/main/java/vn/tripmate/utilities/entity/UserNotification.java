package vn.tripmate.utilities.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.Locale;

@Entity
@Table(name = "notifications")
public class UserNotification {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "actor_user_id")
    private Long actorUserId;

    @Column(nullable = false, length = 40)
    private String type;

    @Column(nullable = false, length = 32)
    private String category = "SYSTEM";

    @Column(nullable = false, length = 16)
    private String priority = "NORMAL";

    @Column(nullable = false, length = 160)
    private String title;

    @Column(nullable = false, length = 500)
    private String message;

    @Column(name = "reference_type", length = 40)
    private String referenceType;

    @Column(name = "reference_id", length = 64)
    private String referenceId;

    @Column(name = "action_url", length = 300)
    private String actionUrl;

    @Column(name = "dedupe_key", length = 120)
    private String dedupeKey;

    @Column(name = "read_at")
    private Instant readAt;

    @Column(name = "archived_at")
    private Instant archivedAt;

    @Column(name = "expires_at")
    private Instant expiresAt;

    @Column(name = "deleted_at")
    private Instant deletedAt;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected UserNotification() {}

    public UserNotification(
        Long userId, String type, String title, String message,
        String referenceType, String referenceId, String dedupeKey
    ) {
        this(userId, null, type, inferCategory(type, referenceType), "NORMAL", title, message, referenceType, referenceId, null, dedupeKey, null);
    }

    public UserNotification(
        Long userId, Long actorUserId, String type, String category, String priority,
        String title, String message, String referenceType, String referenceId,
        String actionUrl, String dedupeKey, Instant expiresAt
    ) {
        this.userId = userId;
        this.actorUserId = actorUserId;
        this.type = type;
        this.category = (category == null || category.isBlank()) ? inferCategory(type, referenceType) : category.toUpperCase(Locale.ROOT);
        this.priority = (priority == null || priority.isBlank()) ? "NORMAL" : priority.toUpperCase(Locale.ROOT);
        this.title = title;
        this.message = message;
        this.referenceType = referenceType;
        this.referenceId = referenceId;
        this.actionUrl = actionUrl;
        this.dedupeKey = dedupeKey;
        this.expiresAt = expiresAt;
        this.createdAt = Instant.now();
    }

    public static String inferCategory(String type, String referenceType) {
        String t = type == null ? "" : type.toUpperCase(Locale.ROOT);
        String r = referenceType == null ? "" : referenceType.toUpperCase(Locale.ROOT);
        if (t.contains("SECURITY") || t.contains("PASSWORD") || t.contains("EMAIL_VERIF") || t.contains("OAUTH") || t.contains("ACCOUNT_")) {
            return "SECURITY";
        }
        if (t.contains("COMMUNITY") || r.equals("COMMUNITY_POST") || r.equals("ADMIN_MODERATION")) {
            return "COMMUNITY";
        }
        if (t.contains("AI_") || t.contains("CREDIT")) {
            return "AI";
        }
        if (t.contains("EXPENSE") || t.contains("SETTLE") || t.contains("BUDGET") || t.contains("FINANCE")) {
            return "FINANCE";
        }
        if (t.contains("TASK") || t.contains("CHECKLIST")) {
            return "CHECKLIST";
        }
        if (t.contains("TRIP") || t.contains("INVIT") || t.contains("MEMBER") || t.contains("ITINERARY") || t.contains("DEPARTURE") || t.contains("ACTIVITY") || t.contains("STAY")) {
            return "TRIP";
        }
        return "SYSTEM";
    }

    public void markRead() {
        if (this.readAt == null) this.readAt = Instant.now();
    }

    public void markUnread() {
        this.readAt = null;
    }

    public void archive() {
        if (this.archivedAt == null) this.archivedAt = Instant.now();
    }

    public void restoreFromArchive() {
        this.archivedAt = null;
    }

    public void softDelete() {
        if (this.deletedAt == null) this.deletedAt = Instant.now();
    }

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public Long getActorUserId() { return actorUserId; }
    public String getType() { return type; }
    public String getCategory() { return category; }
    public String getPriority() { return priority; }
    public String getTitle() { return title; }
    public String getMessage() { return message; }
    public String getReferenceType() { return referenceType; }
    public String getReferenceId() { return referenceId; }
    public String getActionUrl() { return actionUrl; }
    public String getDedupeKey() { return dedupeKey; }
    public Instant getReadAt() { return readAt; }
    public Instant getArchivedAt() { return archivedAt; }
    public Instant getExpiresAt() { return expiresAt; }
    public Instant getDeletedAt() { return deletedAt; }
    public Instant getCreatedAt() { return createdAt; }
}