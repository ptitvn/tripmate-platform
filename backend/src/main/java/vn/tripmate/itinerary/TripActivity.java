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

    public Long getId() { return id; }
    public Long getTripId() { return tripId; }
    public LocalDate getActivityDate() { return activityDate; }
    public String getStartTime() { return startTime; }
    public String getTitle() { return title; }
    public String getPlace() { return place; }
    public String getNote() { return note; }
}
