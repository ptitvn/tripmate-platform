package vn.tripmate.community.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "community_posts")
public class CommunityPost {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "author_id", nullable = false)
    private Long authorId;

    @Column(name = "source_trip_id")
    private Long sourceTripId;

    @Column(nullable = false, length = 180)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false, length = 120)
    private String destination;

    @Column(name = "itinerary_snapshot_json", nullable = false, columnDefinition = "TEXT")
    private String itinerarySnapshotJson;

    @Column(name = "cover_image_url", length = 500)
    private String coverImageUrl;

    @Column(nullable = false, length = 20)
    private String visibility = "PUBLIC";

    @Column(name = "allow_copy", nullable = false)
    private boolean allowCopy = true;

    @Column(name = "ai_assisted", nullable = false)
    private boolean aiAssisted = false;

    @Column(nullable = false, length = 20)
    private String status = "PUBLISHED"; // DRAFT | PUBLISHED | HIDDEN | REMOVED

    @Column(name = "report_count", nullable = false)
    private int reportCount = 0;

    @Column(name = "active_report_count", nullable = false)
    private int activeReportCount = 0;

    @Column(name = "hidden_source", length = 24)
    private String hiddenSource; // AUTHOR | AUTO_REPORT | ADMIN

    @Column(name = "removed_source", length = 24)
    private String removedSource; // AUTHOR | ADMIN

    @Column(name = "moderation_state", nullable = false, length = 24)
    private String moderationState = "CLEAN"; // CLEAN | PENDING_REVIEW | REVIEWING | WARNED | ACTIONED | DISMISSED

    @Column(name = "moderation_cycle", nullable = false)
    private int moderationCycle = 1;

    @Column(name = "last_reported_at")
    private Instant lastReportedAt;

    @Column(name = "last_violation_category", length = 40)
    private String lastViolationCategory;

    @Version
    @Column(name = "version", nullable = false)
    private long version = 0L;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected CommunityPost() {}

    public CommunityPost(
        Long authorId, Long sourceTripId, String title, String description, String destination,
        String itinerarySnapshotJson, String coverImageUrl, boolean allowCopy, boolean aiAssisted, String status
    ) {
        this.authorId = authorId;
        this.sourceTripId = sourceTripId;
        this.title = title;
        this.description = description;
        this.destination = destination;
        this.itinerarySnapshotJson = itinerarySnapshotJson;
        this.coverImageUrl = coverImageUrl;
        this.visibility = "PUBLIC";
        this.allowCopy = allowCopy;
        this.aiAssisted = aiAssisted;
        this.status = (status == null || status.isBlank()) ? "PUBLISHED" : status;
        this.moderationState = "CLEAN";
        this.moderationCycle = 1;
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    public void update(String title, String description, Boolean allowCopy, String status, String newSnapshotJson) {
        if (title != null && !title.isBlank()) this.title = title.trim();
        if (description != null) this.description = description.trim();
        if (allowCopy != null) this.allowCopy = allowCopy;
        if (status != null && !status.isBlank()) this.status = status;
        if (newSnapshotJson != null) this.itinerarySnapshotJson = newSnapshotJson;
        this.updatedAt = Instant.now();
    }

    public void markAuthorHidden() {
        this.status = "HIDDEN";
        this.hiddenSource = "AUTHOR";
        this.updatedAt = Instant.now();
    }

    public void markAuthorPublished() {
        this.status = "PUBLISHED";
        if ("AUTHOR".equals(this.hiddenSource)) {
            this.hiddenSource = null;
        }
        this.updatedAt = Instant.now();
    }

    public void markRemoved() {
        markAuthorRemoved();
    }

    public void markAuthorRemoved() {
        this.status = "REMOVED";
        this.removedSource = "AUTHOR";
        this.updatedAt = Instant.now();
    }

    /**
     * Records a newly validated report and auto-hides ONLY when active reports in the current
     * moderation cycle reach {@code autoHideThreshold} (never permanently removes).
     * Returns {@code true} if this report caused an automatic transition to HIDDEN.
     */
    public boolean applyValidReportCounts(int totalValidReports, int currentCycleActiveReports, String category, int autoHideThreshold) {
        this.reportCount = Math.max(0, totalValidReports);
        this.activeReportCount = Math.max(0, currentCycleActiveReports);
        this.lastReportedAt = Instant.now();
        if (category != null && !category.isBlank()) {
            this.lastViolationCategory = category;
        }
        if ("CLEAN".equals(this.moderationState) || "DISMISSED".equals(this.moderationState)) {
            this.moderationState = "PENDING_REVIEW";
        }
        boolean autoHiddenNow = false;
        int threshold = Math.max(1, autoHideThreshold);
        if (this.activeReportCount >= threshold && "PUBLISHED".equals(this.status)) {
            this.status = "HIDDEN";
            this.hiddenSource = "AUTO_REPORT";
            autoHiddenNow = true;
        }
        this.updatedAt = Instant.now();
        return autoHiddenNow;
    }

    public void markAdminReviewing() {
        this.moderationState = "REVIEWING";
        this.updatedAt = Instant.now();
    }

    public void markReportsDismissed(boolean restoreIfAutoHidden) {
        this.activeReportCount = 0;
        this.moderationCycle = Math.max(1, this.moderationCycle) + 1;
        this.moderationState = "DISMISSED";
        if (restoreIfAutoHidden && "HIDDEN".equals(this.status) && "AUTO_REPORT".equals(this.hiddenSource)) {
            this.status = "PUBLISHED";
            this.hiddenSource = null;
        }
        this.updatedAt = Instant.now();
    }

    public void markAdminWarned(boolean closeOpenCycle) {
        this.moderationState = "WARNED";
        if (closeOpenCycle && this.activeReportCount > 0) {
            this.activeReportCount = 0;
            this.moderationCycle = Math.max(1, this.moderationCycle) + 1;
        }
        this.updatedAt = Instant.now();
    }

    public void markAdminHidden() {
        this.status = "HIDDEN";
        this.hiddenSource = "ADMIN";
        this.moderationState = "ACTIONED";
        if (this.activeReportCount > 0) {
            this.activeReportCount = 0;
            this.moderationCycle = Math.max(1, this.moderationCycle) + 1;
        }
        this.updatedAt = Instant.now();
    }

    public void markAdminRemoved() {
        this.status = "REMOVED";
        this.removedSource = "ADMIN";
        this.moderationState = "ACTIONED";
        if (this.activeReportCount > 0) {
            this.activeReportCount = 0;
            this.moderationCycle = Math.max(1, this.moderationCycle) + 1;
        }
        this.updatedAt = Instant.now();
    }

    public void markAdminRestored() {
        this.status = "PUBLISHED";
        this.hiddenSource = null;
        this.removedSource = null;
        this.moderationState = "CLEAN";
        if (this.activeReportCount > 0) {
            this.activeReportCount = 0;
            this.moderationCycle = Math.max(1, this.moderationCycle) + 1;
        }
        this.updatedAt = Instant.now();
    }

    public boolean isLockedByModeration() {
        if ("REMOVED".equals(this.status)) return true;
        if ("REVIEWING".equals(this.moderationState)) return true;
        return "HIDDEN".equals(this.status)
            && ("ADMIN".equals(this.hiddenSource) || "AUTO_REPORT".equals(this.hiddenSource));
    }

    public Long getId() { return id; }
    public Long getAuthorId() { return authorId; }
    public Long getSourceTripId() { return sourceTripId; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public String getDestination() { return destination; }
    public String getItinerarySnapshotJson() { return itinerarySnapshotJson; }
    public String getCoverImageUrl() { return coverImageUrl; }
    public String getVisibility() { return visibility; }
    public boolean isAllowCopy() { return allowCopy; }
    public boolean isAiAssisted() { return aiAssisted; }
    public String getStatus() { return status; }
    public int getReportCount() { return reportCount; }
    public int getActiveReportCount() { return activeReportCount; }
    public String getHiddenSource() { return hiddenSource; }
    public String getRemovedSource() { return removedSource; }
    public String getModerationState() { return moderationState; }
    public int getModerationCycle() { return moderationCycle; }
    public Instant getLastReportedAt() { return lastReportedAt; }
    public String getLastViolationCategory() { return lastViolationCategory; }
    public long getVersion() { return version; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
