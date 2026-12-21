package vn.tripmate.destination.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "destination_image_history")
public class DestinationImageHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "destination_id", nullable = false)
    private Long destinationId;

    @Column(name = "image_id")
    private Long imageId;

    @Column(name = "admin_user_id")
    private Long adminUserId;

    @Column(name = "action_type", nullable = false, length = 40)
    private String actionType;

    @Column(name = "old_cover_url", length = 500)
    private String oldCoverUrl;

    @Column(name = "new_cover_url", length = 500)
    private String newCoverUrl;

    @Column(length = 500)
    private String note;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    protected DestinationImageHistory() {}

    public DestinationImageHistory(
        Long destinationId,
        Long imageId,
        Long adminUserId,
        String actionType,
        String oldCoverUrl,
        String newCoverUrl,
        String note
    ) {
        this.destinationId = destinationId;
        this.imageId = imageId;
        this.adminUserId = adminUserId;
        this.actionType = actionType;
        this.oldCoverUrl = oldCoverUrl;
        this.newCoverUrl = newCoverUrl;
        this.note = note != null && note.length() > 500 ? note.substring(0, 500) : note;
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public Long getDestinationId() { return destinationId; }
    public Long getImageId() { return imageId; }
    public Long getAdminUserId() { return adminUserId; }
    public String getActionType() { return actionType; }
    public String getOldCoverUrl() { return oldCoverUrl; }
    public String getNewCoverUrl() { return newCoverUrl; }
    public String getNote() { return note; }
    public Instant getCreatedAt() { return createdAt; }
}
