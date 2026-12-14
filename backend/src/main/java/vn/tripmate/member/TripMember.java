package vn.tripmate.member;

import jakarta.persistence.*;

@Entity
@Table(name = "trip_members", indexes = @Index(name = "idx_member_trip", columnList = "trip_id"))
public class TripMember {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "trip_id", nullable = false)
    private Long tripId;

    @Column(nullable = false, length = 60)
    private String name;

    @Column(name = "user_id")
    private Long userId;

    protected TripMember() {}

    public TripMember(Long tripId, String name) {
        this.tripId = tripId;
        this.name = name.strip();
    }

    public TripMember(Long tripId, String name, Long userId) {
        this.tripId = tripId;
        this.name = name.strip();
        this.userId = userId;
    }

    public void rename(String name) {
        this.name = name.strip();
    }

    public Long getId() { return id; }
    public Long getTripId() { return tripId; }
    public String getName() { return name; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
}
