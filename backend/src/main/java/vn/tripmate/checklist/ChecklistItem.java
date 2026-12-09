package vn.tripmate.checklist;

import jakarta.persistence.*;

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

    protected ChecklistItem() {}

    public ChecklistItem(Long tripId, String title, boolean done) {
        this.tripId = tripId;
        this.title = title.strip();
        this.done = done;
    }

    public void update(String title, Boolean done) {
        if (title != null && !title.isBlank()) this.title = title.strip();
        if (done != null) this.done = done;
    }

    public Long getId() { return id; }
    public Long getTripId() { return tripId; }
    public String getTitle() { return title; }
    public boolean isDone() { return done; }
}
