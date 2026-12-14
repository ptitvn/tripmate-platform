package vn.tripmate.finance;

import org.junit.jupiter.api.Test;
import vn.tripmate.exception.BusinessException;
import vn.tripmate.finance.dto.Phase06bFinanceDtos.SplitParticipantInput;
import vn.tripmate.finance.service.ExpenseSplitEngine;
import vn.tripmate.finance.service.ExpenseSplitEngine.ComputedSplit;

import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

class ExpenseSplitEngineTest {
    private final ExpenseSplitEngine engine = new ExpenseSplitEngine();
    private final Set<Long> members4 = Set.of(1L, 2L, 3L, 4L);

    @Test
    void case1_equalSplitOneMillionAcrossFour() {
        List<ComputedSplit> splits = engine.compute(1_000_000L, "EQUAL", List.of(
            new SplitParticipantInput(1L, null, null, null),
            new SplitParticipantInput(2L, null, null, null),
            new SplitParticipantInput(3L, null, null, null),
            new SplitParticipantInput(4L, null, null, null)
        ), members4);

        assertEquals(4, splits.size());
        splits.forEach(s -> assertEquals(250_000L, s.owedAmountVnd()));
        assertEquals(1_000_000L, splits.stream().mapToLong(ComputedSplit::owedAmountVnd).sum());
    }

    @Test
    void case2_equalSplit100kAcrossThreeDeterministicRemainder() {
        List<ComputedSplit> splits = engine.compute(100_000L, "EQUAL", List.of(
            new SplitParticipantInput(3L, null, null, null),
            new SplitParticipantInput(1L, null, null, null),
            new SplitParticipantInput(2L, null, null, null)
        ), members4);

        assertEquals(33_334L, splits.get(0).owedAmountVnd()); // member 1
        assertEquals(33_333L, splits.get(1).owedAmountVnd()); // member 2
        assertEquals(33_333L, splits.get(2).owedAmountVnd()); // member 3
        assertEquals(100_000L, splits.stream().mapToLong(ComputedSplit::owedAmountVnd).sum());
    }

    @Test
    void case4_percentageSumNot100Rejected() {
        assertThrows(BusinessException.class, () -> engine.compute(1_000_000L, "PERCENTAGE", List.of(
            new SplitParticipantInput(1L, null, 60.0, null),
            new SplitParticipantInput(2L, null, 30.0, null)
        ), members4));

        List<ComputedSplit> valid = engine.compute(100_000L, "PERCENTAGE", List.of(
            new SplitParticipantInput(1L, null, 33.34, null),
            new SplitParticipantInput(2L, null, 33.33, null),
            new SplitParticipantInput(3L, null, 33.33, null)
        ), members4);
        assertEquals(100_000L, valid.stream().mapToLong(ComputedSplit::owedAmountVnd).sum());
    }

    @Test
    void case5_exactAmountMismatchRejected() {
        assertThrows(BusinessException.class, () -> engine.compute(500_000L, "EXACT_AMOUNT", List.of(
            new SplitParticipantInput(1L, 200_000L, null, null),
            new SplitParticipantInput(2L, 200_000L, null, null)
        ), members4));

        List<ComputedSplit> valid = engine.compute(500_000L, "EXACT_AMOUNT", List.of(
            new SplitParticipantInput(1L, 350_000L, null, null),
            new SplitParticipantInput(2L, 150_000L, null, null)
        ), members4);
        assertEquals(500_000L, valid.stream().mapToLong(ComputedSplit::owedAmountVnd).sum());
    }

    @Test
    void sharesAndValidationGuards() {
        List<ComputedSplit> shares = engine.compute(1_000_000L, "SHARES", List.of(
            new SplitParticipantInput(1L, null, null, 2),
            new SplitParticipantInput(2L, null, null, 1),
            new SplitParticipantInput(3L, null, null, 1)
        ), members4);
        assertEquals(500_000L, shares.get(0).owedAmountVnd());
        assertEquals(250_000L, shares.get(1).owedAmountVnd());
        assertEquals(250_000L, shares.get(2).owedAmountVnd());

        // Invalid cases
        assertThrows(BusinessException.class, () -> engine.compute(0L, "EQUAL", List.of(new SplitParticipantInput(1L, null, null, null)), members4));
        assertThrows(BusinessException.class, () -> engine.compute(100_000L, "EQUAL", List.of(), members4));
        assertThrows(BusinessException.class, () -> engine.compute(100_000L, "EQUAL", List.of(
            new SplitParticipantInput(1L, null, null, null),
            new SplitParticipantInput(1L, null, null, null)
        ), members4));
        assertThrows(BusinessException.class, () -> engine.compute(100_000L, "EQUAL", List.of(
            new SplitParticipantInput(999L, null, null, null)
        ), members4));
    }
}
