package vn.tripmate.itinerary;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "trip_activities", indexes = @Index(name = "idx_activity_trip", columnList = "trip_id"))
public class TripActivity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "trip_id", nullable = false)
    private Long tripId;

    @Column(name = "activity_date", nullable = false)
    private LocalDate activityDate;

    @Column(name = "start_time", nullable = false, length = 5)
    private String startTime;

    @Column(nullable = false, length = 120)
    private String title;

    @Column(nullable = false, length = 150)
    private String place;

    @Column(nullable = false, length = 500)
    private String note;

    @Column(name = "end_time", length = 5)
    private String endTime;

    @Column(name = "duration_minutes", nullable = false)
    private int durationMinutes = 60;

    @Column(nullable = false, length = 50)
    private String category = "Tham quan";

    @Column(length = 200)
    private String address;

    @Column(name = "estimated_cost_vnd", nullable = false)
    private long estimatedCostVnd = 0L;

    @Column(name = "cost_basis", nullable = false, length = 30)
    private String costBasis = "PER_GROUP";

    @Column(length = 120)
    private String transportation;

    @Column(name = "display_order", nullable = false)
    private int displayOrder = 0;

    @Column(nullable = false)
    private boolean locked = false;

    @Column(nullable = false, length = 20)
    private String status = "PLANNED"; // PLANNED | DONE | SKIPPED

    @Column(name = "source_ai_activity_id", length = 64)
    private String sourceAiActivityId;

    protected TripActivity() {}

    public TripActivity(Long tripId, ActivityRequest req) {
        this.tripId = tripId;
        update(req);
    }

    public TripActivity(Long tripId, LocalDate date, String time, String title, String place, String note) {
        this.tripId = tripId;
        this.activityDate = date;
        this.startTime = time.strip();
        this.title = title.strip();
        this.place = place == null ? "" : place.strip();
        this.note = note == null ? "" : note.strip();
    }

    public void update(ActivityRequest req) {
        this.activityDate = req.date();
        this.startTime = req.time().strip();
        this.title = req.title().strip();
        this.place = req.place() == null ? "" : req.place().strip();
        this.note = req.note() == null ? "" : req.note().strip();
    }

    public void configureExtended(
        String endTime,
        int durationMinutes,
        String category,
        String address,
        long estimatedCostVnd,
        String costBasis,
        String transportation,
        int displayOrder,
        boolean locked,
        String status,
        String sourceAiActivityId
    ) {
        this.endTime = endTime;
        this.durationMinutes = Math.max(5, durationMinutes);
        if (category != null && !category.isBlank()) this.category = category.strip();
        this.address = address;
        this.estimatedCostVnd = Math.max(0L, estimatedCostVnd);
        if (costBasis != null && !costBasis.isBlank()) this.costBasis = costBasis.strip();
        this.transportation = transportation;
        this.displayOrder = Math.max(0, displayOrder);
        this.locked = locked;
        if (status != null && !status.isBlank()) this.status = status.strip();
        this.sourceAiActivityId = sourceAiActivityId;
    }

    public void updateDateAndOrder(LocalDate date, int displayOrder) {
        this.activityDate = date;
        this.displayOrder = Math.max(0, displayOrder);
    }

    public void setLocked(boolean locked) { this.locked = locked; }
    public void setStatus(String status) { this.status = status; }

    public Long getId() { return id; }
    public Long getTripId() { return tripId; }
    public LocalDate getActivityDate() { return activityDate; }
    public String getStartTime() { return startTime; }
    public String getEndTime() { return endTime; }
    public int getDurationMinutes() { return durationMinutes; }
    public String getTitle() { return title; }
    public String getCategory() { return category; }
    public String getPlace() { return place; }
    public String getAddress() { return address; }
    public String getNote() { return note; }
    public long getEstimatedCostVnd() { return estimatedCostVnd; }
    public String getCostBasis() { return costBasis; }
    public String getTransportation() { return transportation; }
    public int getDisplayOrder() { return displayOrder; }
    public boolean isLocked() { return locked; }
    public String getStatus() { return status; }
    public String getSourceAiActivityId() { return sourceAiActivityId; }
}
