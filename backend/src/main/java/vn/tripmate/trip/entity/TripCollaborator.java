package vn.tripmate.trip.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "trip_collaborators")
public class TripCollaborator {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "trip_id", nullable = false)
    private Long tripId;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(nullable = false, length = 20)
    private String role; // OWNER | EDITOR | VIEWER

    @Column(nullable = false, length = 20)
    private String status = "ACTIVE";

    @Column(name = "joined_at", nullable = false, updatable = false)
    private Instant joinedAt;

    protected TripCollaborator() {}

    public TripCollaborator(Long tripId, Long userId, String role) {
        this.tripId = tripId;
        this.userId = userId;
        this.role = role;
        this.status = "ACTIVE";
        this.joinedAt = Instant.now();
    }

    public void setRole(String role) { this.role = role; }

    public Long getId() { return id; }
    public Long getTripId() { return tripId; }
    public Long getUserId() { return userId; }
    public String getRole() { return role; }
    public String getStatus() { return status; }
    public Instant getJoinedAt() { return joinedAt; }
}
