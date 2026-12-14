package vn.tripmate.trip.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "trip_shares")
public class TripShare {
    @Id
    @Column(length = 36)
    private String id;

    @Column(name = "trip_id", nullable = false)
    private Long tripId;

    @Column(name = "created_by_user_id", nullable = false)
    private Long createdByUserId;

    @Column(name = "token_hash", nullable = false, unique = true, length = 64)
    private String tokenHash;

    @Column(nullable = false)
    private boolean active = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "revoked_at")
    private Instant revokedAt;

    protected TripShare() {}

    public TripShare(String id, Long tripId, Long createdByUserId, String tokenHash) {
        this.id = id;
        this.tripId = tripId;
        this.createdByUserId = createdByUserId;
        this.tokenHash = tokenHash;
        this.active = true;
        this.createdAt = Instant.now();
    }

    public void revoke() {
        this.active = false;
        this.revokedAt = Instant.now();
    }

    public String getId() { return id; }
    public Long getTripId() { return tripId; }
    public Long getCreatedByUserId() { return createdByUserId; }
    public String getTokenHash() { return tokenHash; }
    public boolean isActive() { return active; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getRevokedAt() { return revokedAt; }
}
