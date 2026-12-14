package vn.tripmate.finance.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "trip_budgets")
public class TripBudget {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "trip_id", nullable = false, unique = true)
    private Long tripId;

    @Column(name = "total_budget_vnd", nullable = false)
    private long totalBudgetVnd;

    @Column(name = "ai_baseline_budget_vnd", nullable = false)
    private long aiBaselineBudgetVnd;

    @Column(name = "reserve_budget_vnd", nullable = false)
    private long reserveBudgetVnd;

    @Column(nullable = false, length = 10)
    private String currency = "VND";

    @Version
    @Column(nullable = false)
    private long version;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected TripBudget() {}

    public TripBudget(Long tripId, long totalBudgetVnd, long aiBaselineBudgetVnd, long reserveBudgetVnd, String currency) {
        this.tripId = tripId;
        this.totalBudgetVnd = Math.max(0L, totalBudgetVnd);
        this.aiBaselineBudgetVnd = Math.max(0L, aiBaselineBudgetVnd);
        this.reserveBudgetVnd = Math.max(0L, reserveBudgetVnd);
        this.currency = (currency == null || currency.isBlank()) ? "VND" : currency.trim().toUpperCase();
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    public void update(long totalBudgetVnd, long reserveBudgetVnd) {
        this.totalBudgetVnd = Math.max(0L, totalBudgetVnd);
        this.reserveBudgetVnd = Math.max(0L, reserveBudgetVnd);
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public Long getTripId() { return tripId; }
    public long getTotalBudgetVnd() { return totalBudgetVnd; }
    public long getAiBaselineBudgetVnd() { return aiBaselineBudgetVnd; }
    public long getReserveBudgetVnd() { return reserveBudgetVnd; }
    public String getCurrency() { return currency; }
    public long getVersion() { return version; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
