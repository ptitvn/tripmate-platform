package vn.tripmate.ai.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "ai_user_quotas")
public class AiUserQuota {
    @Id
    @Column(name = "user_id")
    private Long userId;

    @Column(name = "credits_remaining", nullable = false)
    private int creditsRemaining;

    @Column(name = "total_credits_used", nullable = false)
    private int totalCreditsUsed;

    @Column(name = "reserved_credits", nullable = false)
    private int reservedCredits = 0;

    @Column(name = "plan_code", nullable = false, length = 30)
    private String planCode = "FREE";

    @Version
    @Column(name = "version_number", nullable = false)
    private long versionNumber = 0L;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected AiUserQuota() {}

    public AiUserQuota(Long userId, int initialCredits) {
        this.userId = userId;
        this.creditsRemaining = initialCredits;
        this.totalCreditsUsed = 0;
        this.reservedCredits = 0;
        this.planCode = "FREE";
        this.updatedAt = Instant.now();
    }

    public void charge(int credits) {
        this.creditsRemaining -= credits;
        this.totalCreditsUsed += credits;
        this.updatedAt = Instant.now();
    }

    public void refund(int credits) {
        this.creditsRemaining += credits;
        this.totalCreditsUsed = Math.max(0, this.totalCreditsUsed - credits);
        this.updatedAt = Instant.now();
    }

    public void adjustCredits(int delta) {
        int next = this.creditsRemaining + delta;
        if (next < 0) {
            throw new IllegalArgumentException("Credit balance cannot become negative");
        }
        this.creditsRemaining = next;
        this.updatedAt = Instant.now();
    }

    public Long getUserId() { return userId; }
    public int getCreditsRemaining() { return creditsRemaining; }
    public int getTotalCreditsUsed() { return totalCreditsUsed; }
    public int getReservedCredits() { return reservedCredits; }
    public String getPlanCode() { return planCode; }
    public long getVersionNumber() { return versionNumber; }
    public Instant getUpdatedAt() { return updatedAt; }
}
