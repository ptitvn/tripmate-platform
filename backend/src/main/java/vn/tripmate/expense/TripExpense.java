package vn.tripmate.expense;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "trip_expenses", indexes = @Index(name = "idx_expense_trip", columnList = "trip_id"))
public class TripExpense {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "trip_id", nullable = false)
    private Long tripId;

    @Column(nullable = false, length = 120)
    private String title;

    @Column(name = "amount_vnd", nullable = false)
    private long amountVnd;

    @Column(name = "payer_member_id", nullable = false)
    private Long payerMemberId;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "trip_expense_participants", joinColumns = @JoinColumn(name = "expense_id"))
    @OrderColumn(name = "pos")
    @Column(name = "member_id", nullable = false)
    private List<Long> participantMemberIds = new ArrayList<>();

    protected TripExpense() {}

    public TripExpense(Long tripId, String title, long amountVnd, Long payerMemberId, List<Long> participantMemberIds) {
        this.tripId = tripId;
        update(title, amountVnd, payerMemberId, participantMemberIds);
    }

    public void update(String title, long amountVnd, Long payerMemberId, List<Long> participantMemberIds) {
        this.title = title.strip();
        this.amountVnd = amountVnd;
        this.payerMemberId = payerMemberId;
        this.participantMemberIds = new ArrayList<>(participantMemberIds);
    }

    public Long getId() { return id; }
    public Long getTripId() { return tripId; }
    public String getTitle() { return title; }
    public long getAmountVnd() { return amountVnd; }
    public Long getPayerMemberId() { return payerMemberId; }
    public List<Long> getParticipantMemberIds() { return List.copyOf(participantMemberIds); }
}
