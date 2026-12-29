package vn.tripmate.finance.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.tripmate.finance.dto.Phase06bFinanceDtos.MemberFinanceBalanceDto;
import vn.tripmate.finance.entity.FinanceExpense;
import vn.tripmate.finance.entity.FinanceExpenseSplit;
import vn.tripmate.finance.entity.FinanceSettlement;
import vn.tripmate.finance.repository.FinanceExpenseRepository;
import vn.tripmate.finance.repository.FinanceExpenseSplitRepository;
import vn.tripmate.finance.repository.FinanceSettlementRepository;
import vn.tripmate.member.MemberRepository;
import vn.tripmate.member.TripMember;

import java.util.List;

/**
 * G5: Service tra cứu số dư ròng chỉ đọc, dùng chung giữa TripFinanceService và TripManagementService
 * để tránh vòng phụ thuộc và loại bỏ @Autowired(required = false).
 */
@Service
public class TripBalanceQueryService {
    private static final String DEFAULT_CURRENCY = "VND";

    private final MemberRepository memberRepo;
    private final FinanceExpenseRepository expenseRepo;
    private final FinanceExpenseSplitRepository splitRepo;
    private final FinanceSettlementRepository settlementRepo;
    private final DebtSimplificationEngine debtEngine;

    public TripBalanceQueryService(
        MemberRepository memberRepo,
        FinanceExpenseRepository expenseRepo,
        FinanceExpenseSplitRepository splitRepo,
        FinanceSettlementRepository settlementRepo,
        DebtSimplificationEngine debtEngine
    ) {
        this.memberRepo = memberRepo;
        this.expenseRepo = expenseRepo;
        this.splitRepo = splitRepo;
        this.settlementRepo = settlementRepo;
        this.debtEngine = debtEngine;
    }

    @Transactional(readOnly = true)
    public long getMemberNetBalanceIfActiveExpenses(Long tripId, Long targetUserId) {
        if (targetUserId == null) return 0L;
        if (memberRepo.findByTripIdAndUserId(tripId, targetUserId).isEmpty()) return 0L;

        List<FinanceExpense> activeExpenses = expenseRepo.findByTripIdAndStatusOrderByExpenseDateDescIdDesc(tripId, "ACTIVE");
        if (activeExpenses.isEmpty()) return 0L;

        List<TripMember> members = memberRepo.findAllByTripIdOrderByIdAsc(tripId);
        List<Long> expIds = activeExpenses.stream().map(FinanceExpense::getId).toList();
        List<FinanceExpenseSplit> splits = splitRepo.findByExpenseIdInOrderByExpenseIdAscMemberIdAsc(expIds);
        List<FinanceSettlement> confirmed = settlementRepo.findByTripIdAndStatusOrderByCreatedAtDescIdDesc(tripId, "CONFIRMED");

        DebtSimplificationEngine.BalanceComputationResult res = debtEngine.compute(
            members, activeExpenses, splits, confirmed, DEFAULT_CURRENCY
        );
        return res.memberBalances().stream()
            .filter(m -> targetUserId.equals(m.linkedUserId()))
            .findFirst()
            .map(MemberFinanceBalanceDto::netBalanceVnd)
            .orElse(0L);
    }
}
