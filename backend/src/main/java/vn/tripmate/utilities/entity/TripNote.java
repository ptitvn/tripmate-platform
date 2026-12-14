package vn.tripmate.utilities.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "trip_notes")
public class TripNote {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "trip_id", nullable = false)
    private Long tripId;

    @Column(nullable = false, length = 160)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(nullable = false, length = 20)
    private String visibility = "SHARED";

    @Column(nullable = false)
    private boolean pinned = false;

    @Column(name = "created_by_user_id", nullable = false)
    private Long createdByUserId;

    @Version
    @Column(nullable = false)
    private long version;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected TripNote() {}

    public TripNote(Long tripId, String title, String content, String visibility, boolean pinned, Long createdByUserId) {
        this.tripId = tripId;
        this.title = title;
        this.content = content;
        this.visibility = visibility;
        this.pinned = pinned;
        this.createdByUserId = createdByUserId;
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    public void update(String title, String content, String visibility, Boolean pinned) {
        if (title != null && !title.isBlank()) this.title = title.trim();
        if (content != null) this.content = content;
        if (visibility != null && !visibility.isBlank()) this.visibility = visibility;
        if (pinned != null) this.pinned = pinned;
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public Long getTripId() { return tripId; }
    public String getTitle() { return title; }
    public String getContent() { return content; }
    public String getVisibility() { return visibility; }
    public boolean isPinned() { return pinned; }
    public Long getCreatedByUserId() { return createdByUserId; }
    public long getVersion() { return version; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
