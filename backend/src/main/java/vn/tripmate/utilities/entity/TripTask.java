package vn.tripmate.utilities.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "trip_tasks")
public class TripTask {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "trip_id", nullable = false)
    private Long tripId;

    @Column(nullable = false, length = 160)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "assigned_member_id")
    private Long assignedMemberId;

    @Column(nullable = false, length = 20)
    private String priority = "MEDIUM";

    @Column(nullable = false, length = 20)
    private String status = "TODO";

    @Column(name = "due_date")
    private LocalDate dueDate;

    @Column(name = "completed_at")
    private Instant completedAt;

    @Column(name = "created_by_user_id", nullable = false)
    private Long createdByUserId;

    @Version
    @Column(nullable = false)
    private long version;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected TripTask() {}

    public TripTask(
        Long tripId, String title, String description, Long assignedMemberId,
        String priority, String status, LocalDate dueDate, Long createdByUserId
    ) {
        this.tripId = tripId;
        this.title = title;
        this.description = description;
        this.assignedMemberId = assignedMemberId;
        this.priority = priority;
        this.status = status;
        this.dueDate = dueDate;
        this.createdByUserId = createdByUserId;
        Instant now = Instant.now();
        this.completedAt = "DONE".equals(status) ? now : null;
        this.createdAt = now;
        this.updatedAt = now;
    }

    public void update(String title, String description, Long assignedMemberId, String priority, String status, LocalDate dueDate) {
        if (title != null && !title.isBlank()) this.title = title.trim();
        this.description = description;
        this.assignedMemberId = assignedMemberId;
        if (priority != null && !priority.isBlank()) this.priority = priority;
        if (status != null && !status.isBlank()) {
            this.status = status;
            this.completedAt = "DONE".equals(status) ? Instant.now() : null;
        }
        this.dueDate = dueDate;
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public Long getTripId() { return tripId; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public Long getAssignedMemberId() { return assignedMemberId; }
    public String getPriority() { return priority; }
    public String getStatus() { return status; }
    public LocalDate getDueDate() { return dueDate; }
    public Instant getCompletedAt() { return completedAt; }
    public Long getCreatedByUserId() { return createdByUserId; }
    public long getVersion() { return version; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
