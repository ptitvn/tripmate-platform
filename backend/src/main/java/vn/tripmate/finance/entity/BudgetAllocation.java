package vn.tripmate.finance.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "trip_budget_allocations")
public class BudgetAllocation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "trip_budget_id", nullable = false)
    private Long tripBudgetId;

    @Column(nullable = false, length = 40)
    private String category;

    @Column(name = "allocated_amount_vnd", nullable = false)
    private long allocatedAmountVnd;

    @Column(length = 300)
    private String notes;

    protected BudgetAllocation() {}

    public BudgetAllocation(Long tripBudgetId, String category, long allocatedAmountVnd, String notes) {
        this.tripBudgetId = tripBudgetId;
        this.category = category;
        this.allocatedAmountVnd = Math.max(0L, allocatedAmountVnd);
        this.notes = notes;
    }

    public void update(long allocatedAmountVnd, String notes) {
        this.allocatedAmountVnd = Math.max(0L, allocatedAmountVnd);
        this.notes = notes;
    }

    public Long getId() { return id; }
    public Long getTripBudgetId() { return tripBudgetId; }
    public String getCategory() { return category; }
    public long getAllocatedAmountVnd() { return allocatedAmountVnd; }
    public String getNotes() { return notes; }
}
