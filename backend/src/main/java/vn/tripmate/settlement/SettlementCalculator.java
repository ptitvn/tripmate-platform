package vn.tripmate.settlement;

import vn.tripmate.expense.TripExpense;
import vn.tripmate.member.MemberDto;
import java.util.*;

public final class SettlementCalculator {
    private SettlementCalculator() {}

    public static SettlementSummaryDto calculate(long budgetVnd, List<MemberDto> members, List<TripExpense> expenses) {
        Map<Long, Long> balances = new LinkedHashMap<>();
        Map<Long, String> names = new HashMap<>();
        for (MemberDto m : members) {
            balances.put(m.id(), 0L);
            names.put(m.id(), m.name());
        }

        long total = 0L;
        for (TripExpense e : expenses) {
            List<Long> people = e.getParticipantMemberIds();
            if (people.isEmpty()) continue;
            long amount = e.getAmountVnd();
            total += amount;
            balances.computeIfPresent(e.getPayerMemberId(), (k, v) -> v + amount);
            int n = people.size();
            long q = amount / n;
            long r = amount % n;
            for (int i = 0; i < n; i++) {
                long share = q + (i < r ? 1L : 0L);
                balances.computeIfPresent(people.get(i), (k, v) -> v - share);
            }
        }

        List<MemberBalanceDto> balanceList = members.stream()
            .map(m -> new MemberBalanceDto(m.id(), m.name(), balances.getOrDefault(m.id(), 0L)))
            .toList();

        List<long[]> debts = new ArrayList<>();
        List<long[]> credits = new ArrayList<>();
        for (MemberDto m : members) {
            long val = balances.getOrDefault(m.id(), 0L);
            if (val < 0) debts.add(new long[]{m.id(), -val});
            else if (val > 0) credits.add(new long[]{m.id(), val});
        }

        List<SettlementTransferDto> transfers = new ArrayList<>();
        int i = 0, j = 0;
        while (i < debts.size() && j < credits.size()) {
            long amount = Math.min(debts.get(i)[1], credits.get(j)[1]);
            long fromId = debts.get(i)[0];
            long toId = credits.get(j)[0];
            transfers.add(new SettlementTransferDto(
                fromId, names.getOrDefault(fromId, "?"),
                toId, names.getOrDefault(toId, "?"),
                amount
            ));
            debts.get(i)[1] -= amount;
            credits.get(j)[1] -= amount;
            if (debts.get(i)[1] == 0) i++;
            if (credits.get(j)[1] == 0) j++;
        }

        return new SettlementSummaryDto(total, budgetVnd - total, balanceList, transfers);
    }
}
