package vn.tripmate.billing.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "credit_packages")
public class CreditPackage {

    @Id
    @Column(length = 40)
    private String code;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false)
    private int credits;

    @Column(name = "price_vnd", nullable = false)
    private long priceVnd;

    @Column(length = 500)
    private String description;

    @Column(name = "target_audience", length = 250)
    private String targetAudience;

    @Column(nullable = false)
    private boolean active = true;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder = 0;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected CreditPackage() {}

    public String getCode() { return code; }
    public String getName() { return name; }
    public int getCredits() { return credits; }
    public long getPriceVnd() { return priceVnd; }
    public String getDescription() { return description; }
    public String getTargetAudience() { return targetAudience; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public int getSortOrder() { return sortOrder; }
    public Instant getCreatedAt() { return createdAt; }
}
