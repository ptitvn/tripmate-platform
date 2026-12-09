package vn.tripmate.expense;

import java.util.List;
import java.util.Map;

public record ExpenseDto(Long id, String title, long amountVnd, Long payerMemberId, String payerName, List<Long> participantMemberIds) {
    public static ExpenseDto from(TripExpense e, Map<Long, String> memberNames) {
        return new ExpenseDto(
            e.getId(),
            e.getTitle(),
            e.getAmountVnd(),
            e.getPayerMemberId(),
            memberNames.getOrDefault(e.getPayerMemberId(), "?"),
            e.getParticipantMemberIds()
        );
    }
}
