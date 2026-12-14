package vn.tripmate.finance.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "finance_settlements")
public class FinanceSettlement {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "trip_id", nullable = false)
    private Long tripId;

    @Column(name = "from_member_id", nullable = false)
    private Long fromMemberId;

    @Column(name = "to_member_id", nullable = false)
    private Long toMemberId;

    @Column(name = "amount_vnd", nullable = false)
    private long amountVnd;

    @Column(nullable = false, length = 10)
    private String currency = "VND";

    @Column(name = "payment_method", nullable = false, length = 24)
    private String paymentMethod = "BANK_TRANSFER";

    @Column(name = "payment_reference", length = 160)
    private String paymentReference;

    @Column(length = 400)
    private String notes;

    @Column(nullable = false, length = 20)
    private String status = "PENDING";

    @Column(name = "idempotency_key", length = 80)
    private String idempotencyKey;

    @Column(name = "created_by_user_id", nullable = false)
    private Long createdByUserId;

    @Column(name = "confirmed_by_user_id")
    private Long confirmedByUserId;

    @Column(name = "paid_at")
    private Instant paidAt;

    @Column(name = "confirmed_at")
    private Instant confirmedAt;

    @Version
    @Column(nullable = false)
    private long version;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected FinanceSettlement() {}

    public FinanceSettlement(
        Long tripId, Long fromMemberId, Long toMemberId, long amountVnd, String currency,
        String paymentMethod, String paymentReference, String notes,
        String idempotencyKey, Long createdByUserId
    ) {
        this.tripId = tripId;
        this.fromMemberId = fromMemberId;
        this.toMemberId = toMemberId;
        this.amountVnd = amountVnd;
        this.currency = (currency == null || currency.isBlank()) ? "VND" : currency.trim().toUpperCase();
        this.paymentMethod = paymentMethod;
        this.paymentReference = paymentReference;
        this.notes = notes;
        this.status = "PENDING";
        this.idempotencyKey = idempotencyKey;
        this.createdByUserId = createdByUserId;
        Instant now = Instant.now();
        this.paidAt = now;
        this.createdAt = now;
        this.updatedAt = now;
    }

    public void markConfirmed(Long confirmerUserId) {
        this.status = "CONFIRMED";
        this.confirmedByUserId = confirmerUserId;
        Instant now = Instant.now();
        this.confirmedAt = now;
        this.updatedAt = now;
    }

    public void markRejected(Long actorUserId) {
        this.status = "REJECTED";
        this.confirmedByUserId = actorUserId;
        this.updatedAt = Instant.now();
    }

    public void markCancelled() {
        this.status = "CANCELLED";
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public Long getTripId() { return tripId; }
    public Long getFromMemberId() { return fromMemberId; }
    public Long getToMemberId() { return toMemberId; }
    public long getAmountVnd() { return amountVnd; }
    public String getCurrency() { return currency; }
    public String getPaymentMethod() { return paymentMethod; }
    public String getPaymentReference() { return paymentReference; }
    public String getNotes() { return notes; }
    public String getStatus() { return status; }
    public String getIdempotencyKey() { return idempotencyKey; }
    public Long getCreatedByUserId() { return createdByUserId; }
    public Long getConfirmedByUserId() { return confirmedByUserId; }
    public Instant getPaidAt() { return paidAt; }
    public Instant getConfirmedAt() { return confirmedAt; }
    public long getVersion() { return version; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
