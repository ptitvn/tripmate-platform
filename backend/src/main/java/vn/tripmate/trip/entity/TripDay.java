package vn.tripmate.trip.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "trip_days")
public class TripDay {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "trip_id", nullable = false)
    private Long tripId;

    @Column(name = "day_number", nullable = false)
    private int dayNumber;

    @Column(nullable = false)
    private LocalDate date;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "display_order", nullable = false)
    private int displayOrder;

    protected TripDay() {}

    public TripDay(Long tripId, int dayNumber, LocalDate date, String title, String description, int displayOrder) {
        this.tripId = tripId;
        this.dayNumber = dayNumber;
        this.date = date;
        this.title = title;
        this.description = description;
        this.displayOrder = displayOrder;
    }

    public Long getId() { return id; }
    public Long getTripId() { return tripId; }
    public int getDayNumber() { return dayNumber; }
    public LocalDate getDate() { return date; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public int getDisplayOrder() { return displayOrder; }
}
