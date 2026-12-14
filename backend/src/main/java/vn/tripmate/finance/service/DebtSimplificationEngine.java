package vn.tripmate.finance.service;

import org.springframework.stereotype.Component;
import vn.tripmate.finance.dto.Phase06bFinanceDtos.DebtTransferSuggestionDto;
import vn.tripmate.finance.dto.Phase06bFinanceDtos.MemberFinanceBalanceDto;
import vn.tripmate.finance.entity.FinanceExpense;
import vn.tripmate.finance.entity.FinanceExpenseSplit;
import vn.tripmate.finance.entity.FinanceSettlement;
import vn.tripmate.member.TripMember;

import java.util.*;

/**
 * Deterministic Java Net Balance & Greedy Debt Simplification Engine (T066).
 *
 * Formula per member:
 *   Net Balance = Total Paid - Total Owed + Confirmed Settlements Paid - Confirmed Settlements Received
 *
 * Positive => creditor (needs to receive money)
 * Negative => debtor (needs to pay money)
 * Zero     => settled
 *
 * Invariant: sum(Net Balance across all members) == 0.
 * Simplification uses a Greedy creditor/debtor matching (clearly disclosed as debt simplification,
 * not claimed to be NP-hard global minimum in all edge cases).
 */
@Component
public class DebtSimplificationEngine {

    public record BalanceComputationResult(
        long totalActiveExpensesVnd,
        long netBalanceCheckSumVnd,
        List<MemberFinanceBalanceDto> memberBalances,
        List<DebtTransferSuggestionDto> suggestions
    ) {}

    public BalanceComputationResult compute(
        List<TripMember> members,
        List<FinanceExpense> activeExpenses,
        List<FinanceExpenseSplit> activeSplits,
        List<FinanceSettlement> confirmedSettlements,
        String currency
    ) {
        Map<Long, TripMember> memberById = new LinkedHashMap<>();
        List<TripMember> sortedMembers = members.stream()
            .sorted(Comparator.comparing(TripMember::getId))
            .toList();
        for (TripMember m : sortedMembers) {
            memberById.put(m.getId(), m);
        }

        Map<Long, Long> paidMap = new HashMap<>();
        Map<Long, Long> owedMap = new HashMap<>();
        Map<Long, Long> settlePaidMap = new HashMap<>();
        Map<Long, Long> settleRecvMap = new HashMap<>();
        for (TripMember m : sortedMembers) {
            paidMap.put(m.getId(), 0L);
            owedMap.put(m.getId(), 0L);
            settlePaidMap.put(m.getId(), 0L);
            settleRecvMap.put(m.getId(), 0L);
        }

        long totalActiveExpenses = 0L;
        Set<Long> activeExpenseIds = new HashSet<>();
        for (FinanceExpense e : activeExpenses) {
            if (!"ACTIVE".equals(e.getStatus())) continue;
            activeExpenseIds.add(e.getId());
            totalActiveExpenses += e.getAmountVnd();
            paidMap.merge(e.getPaidByMemberId(), e.getAmountVnd(), Long::sum);
        }

        for (FinanceExpenseSplit sp : activeSplits) {
            if (!activeExpenseIds.contains(sp.getExpenseId())) continue;
            owedMap.merge(sp.getMemberId(), sp.getOwedAmountVnd(), Long::sum);
        }

        for (FinanceSettlement s : confirmedSettlements) {
            if (!"CONFIRMED".equals(s.getStatus())) continue;
            settlePaidMap.merge(s.getFromMemberId(), s.getAmountVnd(), Long::sum);
            settleRecvMap.merge(s.getToMemberId(), s.getAmountVnd(), Long::sum);
        }

        List<MemberFinanceBalanceDto> balances = new ArrayList<>(sortedMembers.size());
        long netCheckSum = 0L;
        for (TripMember m : sortedMembers) {
            long id = m.getId();
            long paid = paidMap.getOrDefault(id, 0L);
            long owed = owedMap.getOrDefault(id, 0L);
            long sPaid = settlePaidMap.getOrDefault(id, 0L);
            long sRecv = settleRecvMap.getOrDefault(id, 0L);
            long net = paid - owed + sPaid - sRecv;
            netCheckSum += net;
            String standing = net > 0 ? "CREDITOR" : (net < 0 ? "DEBTOR" : "SETTLED");
            balances.add(new MemberFinanceBalanceDto(
                id, m.getName(), m.getUserId(), paid, owed, sPaid, sRecv, net, standing
            ));
        }

        List<DebtTransferSuggestionDto> suggestions = simplifyDebts(balances, currency);
        return new BalanceComputationResult(totalActiveExpenses, netCheckSum, balances, suggestions);
    }

    private static final class Entry {
        final Long memberId;
        final String memberName;
        long amount;

        Entry(Long memberId, String memberName, long amount) {
            this.memberId = memberId;
            this.memberName = memberName;
            this.amount = amount;
        }
    }

    private List<DebtTransferSuggestionDto> simplifyDebts(List<MemberFinanceBalanceDto> balances, String currency) {
        PriorityQueue<Entry> creditors = new PriorityQueue<>((a, b) -> {
            int cmp = Long.compare(b.amount, a.amount);
            return cmp != 0 ? cmp : Long.compare(a.memberId, b.memberId);
        });
        PriorityQueue<Entry> debtors = new PriorityQueue<>((a, b) -> {
            int cmp = Long.compare(b.amount, a.amount);
            return cmp != 0 ? cmp : Long.compare(a.memberId, b.memberId);
        });

        for (MemberFinanceBalanceDto b : balances) {
            if (b.netBalanceVnd() > 0) {
                creditors.add(new Entry(b.memberId(), b.memberName(), b.netBalanceVnd()));
            } else if (b.netBalanceVnd() < 0) {
                debtors.add(new Entry(b.memberId(), b.memberName(), -b.netBalanceVnd()));
            }
        }

        List<DebtTransferSuggestionDto> transfers = new ArrayList<>();
        while (!creditors.isEmpty() && !debtors.isEmpty()) {
            Entry cred = creditors.poll();
            Entry debt = debtors.poll();
            long transfer = Math.min(cred.amount, debt.amount);
            if (transfer > 0 && !cred.memberId.equals(debt.memberId)) {
                transfers.add(new DebtTransferSuggestionDto(
                    debt.memberId, debt.memberName,
                    cred.memberId, cred.memberName,
                    transfer, currency
                ));
            }
            cred.amount -= transfer;
            debt.amount -= transfer;
            if (cred.amount > 0) creditors.add(cred);
            if (debt.amount > 0) debtors.add(debt);
        }
        return transfers;
    }
}
