package vn.tripmate.billing.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "payment_orders")
public class PaymentOrder {

    @Id
    @Column(length = 36)
    private String id;

    @Column(name = "order_code", nullable = false, unique = true, length = 50)
    private String orderCode;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "package_code", nullable = false, length = 40)
    private String packageCode;

    @Column(name = "package_name", nullable = false, length = 120)
    private String packageName;

    @Column(nullable = false)
    private int credits;

    @Column(name = "amount_vnd", nullable = false)
    private long amountVnd;

    @Column(nullable = false, length = 10)
    private String currency = "VND";

    @Column(nullable = false, length = 40)
    private String provider = "SANDBOX_TEST";

    @Column(name = "payment_method", nullable = false, length = 40)
    private String paymentMethod = "SANDBOX_QR";

    @Column(nullable = false, length = 30)
    private String status = "PENDING"; // PENDING | PAID | FAILED | CANCELLED | EXPIRED

    @Column(name = "sandbox_mode", nullable = false)
    private boolean sandboxMode = true;

    @Column(name = "idempotency_key", length = 120)
    private String idempotencyKey;

    @Column(name = "signature_hash", nullable = false, length = 128)
    private String signatureHash;

    @Column(name = "credit_transaction_id", length = 36)
    private String creditTransactionId;

    @Column(name = "failure_reason", length = 300)
    private String failureReason;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "paid_at")
    private Instant paidAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected PaymentOrder() {}

    public PaymentOrder(
        String id,
        String orderCode,
        Long userId,
        String packageCode,
        String packageName,
        int credits,
        long amountVnd,
        String paymentMethod,
        String idempotencyKey,
        String signatureHash
    ) {
        this.id = id;
        this.orderCode = orderCode;
        this.userId = userId;
        this.packageCode = packageCode;
        this.packageName = packageName;
        this.credits = credits;
        this.amountVnd = amountVnd;
        this.currency = "VND";
        this.provider = "SANDBOX_TEST";
        this.paymentMethod = paymentMethod;
        this.status = "PENDING";
        this.sandboxMode = true;
        this.idempotencyKey = idempotencyKey;
        this.signatureHash = signatureHash;
        this.createdAt = Instant.now();
        this.updatedAt = Instant.now();
    }

    public void markPaid(String creditTransactionId) {
        this.status = "PAID";
        this.creditTransactionId = creditTransactionId;
        this.paidAt = Instant.now();
        this.updatedAt = Instant.now();
    }

    public void markFailed(String status, String reason) {
        this.status = status;
        this.failureReason = reason;
        this.updatedAt = Instant.now();
    }

    public String getId() { return id; }
    public String getOrderCode() { return orderCode; }
    public Long getUserId() { return userId; }
    public String getPackageCode() { return packageCode; }
    public String getPackageName() { return packageName; }
    public int getCredits() { return credits; }
    public long getAmountVnd() { return amountVnd; }
    public String getCurrency() { return currency; }
    public String getProvider() { return provider; }
    public String getPaymentMethod() { return paymentMethod; }
    public String getStatus() { return status; }
    public boolean isSandboxMode() { return sandboxMode; }
    public String getIdempotencyKey() { return idempotencyKey; }
    public String getSignatureHash() { return signatureHash; }
    public String getCreditTransactionId() { return creditTransactionId; }
    public String getFailureReason() { return failureReason; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getPaidAt() { return paidAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
