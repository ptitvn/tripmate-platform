package vn.tripmate.finance.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "finance_expense_splits")
public class FinanceExpenseSplit {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "expense_id", nullable = false)
    private Long expenseId;

    @Column(name = "member_id", nullable = false)
    private Long memberId;

    @Column(name = "owed_amount_vnd", nullable = false)
    private long owedAmountVnd;

    @Column(name = "percentage_bps")
    private Integer percentageBps;

    @Column
    private Integer shares;

    protected FinanceExpenseSplit() {}

    public FinanceExpenseSplit(Long expenseId, Long memberId, long owedAmountVnd, Integer percentageBps, Integer shares) {
        this.expenseId = expenseId;
        this.memberId = memberId;
        this.owedAmountVnd = owedAmountVnd;
        this.percentageBps = percentageBps;
        this.shares = shares;
    }

    public Long getId() { return id; }
    public Long getExpenseId() { return expenseId; }
    public Long getMemberId() { return memberId; }
    public long getOwedAmountVnd() { return owedAmountVnd; }
    public Integer getPercentageBps() { return percentageBps; }
    public Integer getShares() { return shares; }
}
