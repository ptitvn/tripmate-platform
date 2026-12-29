package vn.tripmate.trip.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "trip_invitations")
public class TripInvitation {
    @Id
    @Column(length = 36)
    private String id;

    @Column(name = "trip_id", nullable = false)
    private Long tripId;

    @Column(name = "invited_by_user_id", nullable = false)
    private Long invitedByUserId;

    @Column(name = "target_email", length = 180)
    private String targetEmail;

    @Column(name = "intended_role", nullable = false, length = 20)
    private String intendedRole; // EDITOR | VIEWER

    @Column(name = "link_member_id")
    private Long linkMemberId;

    @Column(name = "token_hash", nullable = false, unique = true, length = 64)
    private String tokenHash;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    @Column(nullable = false, length = 20)
    private String status = "PENDING"; // PENDING | ACCEPTED | EXPIRED | REVOKED

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected TripInvitation() {}

    public TripInvitation(
        String id,
        Long tripId,
        Long invitedByUserId,
        String targetEmail,
        String intendedRole,
        String tokenHash,
        Instant expiresAt
    ) {
        this(id, tripId, invitedByUserId, targetEmail, intendedRole, tokenHash, expiresAt, null);
    }

    public TripInvitation(
        String id,
        Long tripId,
        Long invitedByUserId,
        String targetEmail,
        String intendedRole,
        String tokenHash,
        Instant expiresAt,
        Long linkMemberId
    ) {
        this.id = id;
        this.tripId = tripId;
        this.invitedByUserId = invitedByUserId;
        this.targetEmail = targetEmail;
        this.intendedRole = intendedRole;
        this.tokenHash = tokenHash;
        this.expiresAt = expiresAt;
        this.linkMemberId = linkMemberId;
        this.status = "PENDING";
        this.createdAt = Instant.now();
    }

    public void markAccepted() { this.status = "ACCEPTED"; }
    public void markRevoked() { this.status = "REVOKED"; }
    public void markExpired() { this.status = "EXPIRED"; }

    public String getId() { return id; }
    public Long getTripId() { return tripId; }
    public Long getInvitedByUserId() { return invitedByUserId; }
    public String getTargetEmail() { return targetEmail; }
    public String getIntendedRole() { return intendedRole; }
    public Long getLinkMemberId() { return linkMemberId; }
    public String getTokenHash() { return tokenHash; }
    public Instant getExpiresAt() { return expiresAt; }
    public String getStatus() { return status; }
    public Instant getCreatedAt() { return createdAt; }
}
