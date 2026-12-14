package vn.tripmate.finance.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "finance_expenses")
public class FinanceExpense {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "trip_id", nullable = false)
    private Long tripId;

    @Column(nullable = false, length = 160)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false, length = 40)
    private String category;

    @Column(name = "amount_vnd", nullable = false)
    private long amountVnd;

    @Column(nullable = false, length = 10)
    private String currency = "VND";

    @Column(name = "paid_by_member_id", nullable = false)
    private Long paidByMemberId;

    @Column(name = "expense_date", nullable = false)
    private LocalDate expenseDate;

    @Column(name = "split_method", nullable = false, length = 24)
    private String splitMethod = "EQUAL";

    @Column(name = "related_activity_id")
    private Long relatedActivityId;

    @Column(name = "related_accommodation_id")
    private Long relatedAccommodationId;

    @Column(name = "receipt_url", length = 500)
    private String receiptUrl;

    @Column(name = "idempotency_key", length = 80)
    private String idempotencyKey;

    @Column(nullable = false, length = 20)
    private String status = "ACTIVE";

    @Column(name = "created_by_user_id", nullable = false)
    private Long createdByUserId;

    @Version
    @Column(nullable = false)
    private long version;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected FinanceExpense() {}

    public FinanceExpense(
        Long tripId, String title, String description, String category, long amountVnd,
        String currency, Long paidByMemberId, LocalDate expenseDate, String splitMethod,
        Long relatedActivityId, Long relatedAccommodationId, String receiptUrl,
        String idempotencyKey, Long createdByUserId
    ) {
        this.tripId = tripId;
        this.title = title;
        this.description = description;
        this.category = category;
        this.amountVnd = amountVnd;
        this.currency = (currency == null || currency.isBlank()) ? "VND" : currency.trim().toUpperCase();
        this.paidByMemberId = paidByMemberId;
        this.expenseDate = expenseDate;
        this.splitMethod = splitMethod;
        this.relatedActivityId = relatedActivityId;
        this.relatedAccommodationId = relatedAccommodationId;
        this.receiptUrl = receiptUrl;
        this.idempotencyKey = idempotencyKey;
        this.status = "ACTIVE";
        this.createdByUserId = createdByUserId;
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    public void updateFields(
        String title, String description, String category, long amountVnd,
        Long paidByMemberId, LocalDate expenseDate, String splitMethod, String receiptUrl
    ) {
        this.title = title;
        this.description = description;
        this.category = category;
        this.amountVnd = amountVnd;
        this.paidByMemberId = paidByMemberId;
        this.expenseDate = expenseDate;
        this.splitMethod = splitMethod;
        this.receiptUrl = receiptUrl;
        this.updatedAt = Instant.now();
    }

    public void cancel() {
        this.status = "CANCELLED";
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public Long getTripId() { return tripId; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public String getCategory() { return category; }
    public long getAmountVnd() { return amountVnd; }
    public String getCurrency() { return currency; }
    public Long getPaidByMemberId() { return paidByMemberId; }
    public LocalDate getExpenseDate() { return expenseDate; }
    public String getSplitMethod() { return splitMethod; }
    public Long getRelatedActivityId() { return relatedActivityId; }
    public Long getRelatedAccommodationId() { return relatedAccommodationId; }
    public String getReceiptUrl() { return receiptUrl; }
    public String getIdempotencyKey() { return idempotencyKey; }
    public String getStatus() { return status; }
    public Long getCreatedByUserId() { return createdByUserId; }
    public long getVersion() { return version; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
