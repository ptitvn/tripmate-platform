package vn.tripmate.checklist;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "trip_checklist_items", indexes = @Index(name = "idx_checklist_trip", columnList = "trip_id"))
public class ChecklistItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "trip_id", nullable = false)
    private Long tripId;

    @Column(nullable = false, length = 120)
    private String title;

    @Column(nullable = false)
    private boolean done;

    @Column(length = 400)
    private String description;

    @Column(nullable = false, length = 60)
    private String category = "Vật dụng khác";

    @Column(nullable = false)
    private int quantity = 1;

    @Column(nullable = false, length = 20)
    private String priority = "RECOMMENDED";

    @Column(name = "assigned_member_id")
    private Long assignedMemberId;

    @Column(nullable = false, length = 20)
    private String visibility = "SHARED";

    @Column(name = "source_type", nullable = false, length = 20)
    private String sourceType = "MANUAL";

    @Column(name = "display_order", nullable = false)
    private int displayOrder = 0;

    @Column(name = "created_by_user_id")
    private Long createdByUserId;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    protected ChecklistItem() {}

    public ChecklistItem(Long tripId, String title, boolean done) {
        this.tripId = tripId;
        this.title = title.strip();
        this.done = done;
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    public ChecklistItem(
        Long tripId, String title, String description, String category, int quantity,
        String priority, Long assignedMemberId, String visibility, String sourceType,
        int displayOrder, Long createdByUserId
    ) {
        this.tripId = tripId;
        this.title = title.strip();
        this.done = false;
        this.description = description;
        this.category = (category == null || category.isBlank()) ? "Vật dụng khác" : category.strip();
        this.quantity = Math.max(1, quantity);
        this.priority = (priority == null || priority.isBlank()) ? "RECOMMENDED" : priority.strip().toUpperCase();
        this.assignedMemberId = assignedMemberId;
        this.visibility = (visibility == null || visibility.isBlank()) ? "SHARED" : visibility.strip().toUpperCase();
        this.sourceType = (sourceType == null || sourceType.isBlank()) ? "MANUAL" : sourceType.strip().toUpperCase();
        this.displayOrder = displayOrder;
        this.createdByUserId = createdByUserId;
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    public void update(String title, Boolean done) {
        if (title != null && !title.isBlank()) this.title = title.strip();
        if (done != null) this.done = done;
        this.updatedAt = Instant.now();
    }

    public void updateFull(
        String title, String description, String category, Integer quantity,
        String priority, Boolean done, Long assignedMemberId, String visibility, Integer displayOrder
    ) {
        if (title != null && !title.isBlank()) this.title = title.strip();
        if (description != null) this.description = description.strip().isEmpty() ? null : description.strip();
        if (category != null && !category.isBlank()) this.category = category.strip();
        if (quantity != null && quantity >= 1) this.quantity = quantity;
        if (priority != null && !priority.isBlank()) this.priority = priority.strip().toUpperCase();
        if (done != null) this.done = done;
        this.assignedMemberId = assignedMemberId;
        if (visibility != null && !visibility.isBlank()) this.visibility = visibility.strip().toUpperCase();
        if (displayOrder != null) this.displayOrder = displayOrder;
        this.updatedAt = Instant.now();
    }

    public void toggleDone() {
        this.done = !this.done;
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public Long getTripId() { return tripId; }
    public String getTitle() { return title; }
    public boolean isDone() { return done; }
    public String getDescription() { return description; }
    public String getCategory() { return category; }
    public int getQuantity() { return quantity; }
    public String getPriority() { return priority; }
    public Long getAssignedMemberId() { return assignedMemberId; }
    public String getVisibility() { return visibility; }
    public String getSourceType() { return sourceType; }
    public int getDisplayOrder() { return displayOrder; }
    public Long getCreatedByUserId() { return createdByUserId; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
