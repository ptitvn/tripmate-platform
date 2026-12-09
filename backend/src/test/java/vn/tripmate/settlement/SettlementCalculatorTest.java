package vn.tripmate.settlement;

import org.junit.jupiter.api.Test;
import vn.tripmate.expense.TripExpense;
import vn.tripmate.member.MemberDto;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class SettlementCalculatorTest {
    @Test
    void splitsSample900kEvenlyAcrossThreeMembers() {
        List<MemberDto> members = List.of(
            new MemberDto(1L, "Bạn"),
            new MemberDto(2L, "Minh"),
            new MemberDto(3L, "Linh")
        );
        List<TripExpense> expenses = List.of(
            new TripExpense(10L, "Chi phí di chuyển mẫu", 900_000L, 1L, List.of(1L, 2L, 3L))
        );

        SettlementSummaryDto res = SettlementCalculator.calculate(9_000_000L, members, expenses);
        assertEquals(900_000L, res.totalSpentVnd());
        assertEquals(8_100_000L, res.remainingVnd());
        assertEquals(600_000L, res.balances().get(0).balanceVnd());
        assertEquals(-300_000L, res.balances().get(1).balanceVnd());
        assertEquals(-300_000L, res.balances().get(2).balanceVnd());
        assertEquals(2, res.transfers().size());
        assertEquals(300_000L, res.transfers().get(0).amountVnd());
        assertEquals(300_000L, res.transfers().get(1).amountVnd());
    }

    @Test
    void handlesRemainder100VndDividedByThreeWithZeroNetSum() {
        List<MemberDto> members = List.of(
            new MemberDto(1L, "A"),
            new MemberDto(2L, "B"),
            new MemberDto(3L, "C")
        );
        List<TripExpense> expenses = List.of(
            new TripExpense(10L, "Khoản lẻ", 100L, 1L, List.of(1L, 2L, 3L))
        );

        SettlementSummaryDto res = SettlementCalculator.calculate(1000L, members, expenses);
        long netSum = res.balances().stream().mapToLong(MemberBalanceDto::balanceVnd).sum();
        assertEquals(0L, netSum);
        assertEquals(66L, res.balances().get(0).balanceVnd());  // +100 - 34
        assertEquals(-33L, res.balances().get(1).balanceVnd()); // -33
        assertEquals(-33L, res.balances().get(2).balanceVnd()); // -33
    }
}
