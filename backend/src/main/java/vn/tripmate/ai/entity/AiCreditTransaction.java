package vn.tripmate.ai.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "ai_credit_transactions")
public class AiCreditTransaction {
    @Id
    @Column(length = 36)
    private String id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "request_id", length = 80)
    private String requestId;

    @Column(name = "transaction_type", nullable = false, length = 30)
    private String transactionType; // GRANT | RESERVE | CONSUME | RELEASE | REFUND | EXPIRE | ADJUSTMENT

    @Column(nullable = false)
    private int amount;

    @Column(name = "balance_before", nullable = false)
    private int balanceBefore;

    @Column(name = "balance_after", nullable = false)
    private int balanceAfter;

    @Column(length = 300)
    private String description;

    @Column(name = "reference_id", length = 80)
    private String referenceId;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected AiCreditTransaction() {}

    public AiCreditTransaction(
        String id,
        Long userId,
        String requestId,
        String transactionType,
        int amount,
        int balanceBefore,
        int balanceAfter,
        String description,
        String referenceId
    ) {
        this.id = id;
        this.userId = userId;
        this.requestId = requestId;
        this.transactionType = transactionType;
        this.amount = amount;
        this.balanceBefore = balanceBefore;
        this.balanceAfter = balanceAfter;
        this.description = description;
        this.referenceId = referenceId;
        this.createdAt = Instant.now();
    }

    public String getId() { return id; }
    public Long getUserId() { return userId; }
    public String getRequestId() { return requestId; }
    public String getTransactionType() { return transactionType; }
    public int getAmount() { return amount; }
    public int getBalanceBefore() { return balanceBefore; }
    public int getBalanceAfter() { return balanceAfter; }
    public String getDescription() { return description; }
    public String getReferenceId() { return referenceId; }
    public Instant getCreatedAt() { return createdAt; }
}
