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
    private String status = "PUBLISHED";

    @Column(name = "report_count", nullable = false)
    private int reportCount = 0;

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

    public void markRemoved() {
        this.status = "REMOVED";
        this.updatedAt = Instant.now();
    }

    public void incrementReportCount() {
        this.reportCount++;
        if (this.reportCount >= 3 && "PUBLISHED".equals(this.status)) {
            this.status = "HIDDEN";
        }
        this.updatedAt = Instant.now();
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
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
