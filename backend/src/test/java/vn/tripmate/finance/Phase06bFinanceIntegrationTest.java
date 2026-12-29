package vn.tripmate.finance;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.ActiveProfiles;
import vn.tripmate.account.AccountService;
import vn.tripmate.account.RegisterRequest;
import vn.tripmate.account.UserAccount;
import vn.tripmate.exception.BusinessException;
import vn.tripmate.finance.dto.Phase06bFinanceDtos.*;
import vn.tripmate.finance.service.TripFinanceService;
import vn.tripmate.member.MemberRepository;
import vn.tripmate.member.TripMember;
import vn.tripmate.stay.Stay;
import vn.tripmate.stay.StayRepository;
import vn.tripmate.stay.StayRequest;
import vn.tripmate.trip.Trip;
import vn.tripmate.trip.TripRepository;
import vn.tripmate.trip.TripRequest;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
class Phase06bFinanceIntegrationTest {

    @Autowired private AccountService accounts;
    @Autowired private TripRepository tripRepo;
    @Autowired private MemberRepository memberRepo;
    @Autowired private StayRepository stayRepo;
    @Autowired private TripFinanceService finance;

    private UserAccount createUser(String prefix) {
        String email = prefix + "-" + UUID.randomUUID() + "@tripmate.vn";
        accounts.register(new RegisterRequest(prefix, email, "StrongPass123!"));
        return accounts.getByEmail(email);
    }

    @Test
    void fullBudgetSplitDebtSimplificationPartialSettlementAndInvariantChecks() {
        UserAccount owner = createUser("fin-owner");
        UserAccount stranger = createUser("fin-stranger");

        Trip trip = tripRepo.save(new Trip(
            owner.getId(),
            new TripRequest("Đà Lạt Nhóm 4 Người", "Đà Lạt", LocalDate.now().plusDays(10), LocalDate.now().plusDays(13), 5_000_000L)
        ));
        TripMember mA = memberRepo.save(new TripMember(trip.getId(), "A", owner.getId()));
        TripMember mB = memberRepo.save(new TripMember(trip.getId(), "B"));
        TripMember mC = memberRepo.save(new TripMember(trip.getId(), "C"));
        TripMember mD = memberRepo.save(new TripMember(trip.getId(), "D"));

        // 1. Budget & Allocation + Reserve not counted as expense
        finance.updateBudget(owner.getId(), trip.getId(), new TripBudgetUpdateRequest(5_000_000L, 500_000L, "VND"));
        finance.updateAllocations(owner.getId(), trip.getId(), new BudgetAllocationsUpdateRequest(List.of(
            new BudgetAllocationItemRequest("FOOD", 2_000_000L, "Ăn uống"),
            new BudgetAllocationItemRequest("ACCOMMODATION", 2_000_000L, "Khách sạn")
        )));

        // 2. Prompt example: A paid 2.4M, B paid 800k, C paid 400k, D paid 0; equal split across 4 (900k each)
        List<SplitParticipantInput> all4 = List.of(
            new SplitParticipantInput(mA.getId(), null, null, null),
            new SplitParticipantInput(mB.getId(), null, null, null),
            new SplitParticipantInput(mC.getId(), null, null, null),
            new SplitParticipantInput(mD.getId(), null, null, null)
        );
        FinanceExpenseDto expA = finance.createExpense(owner.getId(), trip.getId(), new ExpenseUpsertRequest(
            "Khách sạn 3 đêm", "Thanh toán tiền phòng", "ACCOMMODATION", 2_400_000L, "VND",
            mA.getId(), LocalDate.now(), "EQUAL", all4, null, null, null, "idem-exp-a"
        ));
        finance.createExpense(owner.getId(), trip.getId(), new ExpenseUpsertRequest(
            "Ăn uống chung", "=SUM(A1)", "FOOD", 800_000L, "VND",
            mB.getId(), LocalDate.now(), "EQUAL", all4, null, null, null, "idem-exp-b"
        ));
        finance.createExpense(owner.getId(), trip.getId(), new ExpenseUpsertRequest(
            "Thuê xe máy", null, "TRANSPORTATION", 400_000L, "VND",
            mC.getId(), LocalDate.now(), "EQUAL", all4, null, null, null, "idem-exp-c"
        ));

        // Verify Budget Summary: actual = 3.6M, ACCOMMODATION overbudget by 400k, reserve not counted as actual
        BudgetSummaryDto sum = finance.getBudgetSummary(owner.getId(), trip.getId());
        assertEquals(3_600_000L, sum.actualExpensesVnd());
        assertEquals(1_400_000L, sum.remainingBudgetVnd());
        assertTrue(sum.overbudgetCategories().contains("ACCOMMODATION"));

        // Verify Net Balances & Debt Simplification
        TripBalancesResponse bal = finance.getBalances(owner.getId(), trip.getId());
        assertEquals(0L, bal.netBalanceCheckSumVnd());
        assertEquals(1_500_000L, bal.members().stream().filter(m -> m.memberId().equals(mA.getId())).findFirst().orElseThrow().netBalanceVnd());
        assertEquals(-100_000L, bal.members().stream().filter(m -> m.memberId().equals(mB.getId())).findFirst().orElseThrow().netBalanceVnd());
        assertEquals(-500_000L, bal.members().stream().filter(m -> m.memberId().equals(mC.getId())).findFirst().orElseThrow().netBalanceVnd());
        assertEquals(-900_000L, bal.members().stream().filter(m -> m.memberId().equals(mD.getId())).findFirst().orElseThrow().netBalanceVnd());
        assertEquals(3, bal.suggestions().size());

        // Case 7: Partial settlement (D pays A 400k of 900k)
        SettlementDto st = finance.createSettlement(owner.getId(), trip.getId(), new SettlementCreateRequest(
            mD.getId(), mA.getId(), 400_000L, "VND", "BANK_TRANSFER", "FT123", "Trả trước một phần", "idem-set-1"
        ));
        // Duplicate settlement with same idempotencyKey returns same record
        SettlementDto stReplay = finance.createSettlement(owner.getId(), trip.getId(), new SettlementCreateRequest(
            mD.getId(), mA.getId(), 400_000L, "VND", "BANK_TRANSFER", "FT123", "Trả trước một phần", "idem-set-1"
        ));
        assertEquals(st.id(), stReplay.id());

        // Pending settlement does NOT change balances yet
        assertEquals(-900_000L, finance.getBalances(owner.getId(), trip.getId()).members().stream()
            .filter(m -> m.memberId().equals(mD.getId())).findFirst().orElseThrow().netBalanceVnd());

        // Confirm settlement -> D now owes -500k, A owed +1.1M, sum still 0
        SettlementDto confirmed = finance.confirmSettlement(owner.getId(), trip.getId(), st.id());
        assertEquals("CONFIRMED", confirmed.status());
        TripBalancesResponse afterConfirm = finance.getBalances(owner.getId(), trip.getId());
        assertEquals(0L, afterConfirm.netBalanceCheckSumVnd());
        assertEquals(-500_000L, afterConfirm.members().stream().filter(m -> m.memberId().equals(mD.getId())).findFirst().orElseThrow().netBalanceVnd());
        assertEquals(1_100_000L, afterConfirm.members().stream().filter(m -> m.memberId().equals(mA.getId())).findFirst().orElseThrow().netBalanceVnd());

        // Case 8 (F3): After confirmed settlement, balance-affecting edits are locked (409 EXPENSE_LOCKED_BY_SETTLEMENT)
        // while metadata-only edits remain allowed and keep net balance sum == 0
        BusinessException locked = assertThrows(BusinessException.class, () -> finance.updateExpense(
            owner.getId(), trip.getId(), expA.id(), new ExpenseUpsertRequest(
                "Khách sạn 3 đêm (điều chỉnh)", "Cập nhật giá", "ACCOMMODATION", 2_000_000L, "VND",
                mA.getId(), LocalDate.now(), "EQUAL", all4, null, null, null, null
            )
        ));
        assertEquals(HttpStatus.CONFLICT, locked.getStatus());
        assertEquals("EXPENSE_LOCKED_BY_SETTLEMENT", locked.getCode());

        FinanceExpenseDto updatedMeta = finance.updateExpense(owner.getId(), trip.getId(), expA.id(), new ExpenseUpsertRequest(
            "Khách sạn 3 đêm (cập nhật ghi chú)", "Cập nhật mô tả", "ACCOMMODATION", 2_400_000L, "VND",
            mA.getId(), LocalDate.now(), "EQUAL", all4, null, null, null, null
        ));
        assertNotNull(updatedMeta.settlementAdjustmentWarning());
        assertEquals(0L, finance.getBalances(owner.getId(), trip.getId()).netBalanceCheckSumVnd());

        // CSV Export sanitizes CSV Injection (=SUM(A1) -> '=SUM(A1))
        String csv = finance.exportExpensesCsv(owner.getId(), trip.getId());
        assertTrue(csv.contains("\"'=SUM(A1)\""));

        // Case 10: Stranger unauthorized access blocked
        BusinessException crossUser = assertThrows(BusinessException.class, () -> finance.getBalances(stranger.getId(), trip.getId()));
        assertEquals(HttpStatus.NOT_FOUND, crossUser.getStatus());

        // Currency manipulation & bad receipt URL blocked
        assertThrows(BusinessException.class, () -> finance.createExpense(owner.getId(), trip.getId(), new ExpenseUpsertRequest(
            "USD test", null, "OTHER", 100L, "USD", mA.getId(), LocalDate.now(), "EQUAL", all4, null, null, null, null
        )));
        assertThrows(BusinessException.class, () -> finance.createExpense(owner.getId(), trip.getId(), new ExpenseUpsertRequest(
            "XSS receipt", null, "OTHER", 100L, "VND", mA.getId(), LocalDate.now(), "EQUAL", all4, null, null, "javascript:alert(1)", null
        )));

        // AI Financial Context (0 Credit, aggregate only)
        AiFinancialContextDto aiCtx = finance.getAiFinancialContext(owner.getId(), trip.getId());
        assertEquals(5_000_000L, aiCtx.totalBudgetVnd());
        assertEquals(3_600_000L, aiCtx.actualExpensesVnd());
        assertEquals(1_400_000L, aiCtx.availableBudgetVnd());
    }

    @Test
    void case3_payerExcludedCase6_concurrentConfirmAndAccommodationDoubleCountGuard() throws Exception {
        UserAccount owner = createUser("fin-conc");
        Trip trip = tripRepo.save(new Trip(
            owner.getId(),
            new TripRequest("Phú Quốc Test", "Phú Quốc", LocalDate.now().plusDays(5), LocalDate.now().plusDays(8), 3_000_000L)
        ));
        TripMember mA = memberRepo.save(new TripMember(trip.getId(), "A", owner.getId()));
        TripMember mB = memberRepo.save(new TripMember(trip.getId(), "B"));
        TripMember mC = memberRepo.save(new TripMember(trip.getId(), "C"));

        // Case 3: A pays 500k ONLY for B and C (A excluded)
        finance.createExpense(owner.getId(), trip.getId(), new ExpenseUpsertRequest(
            "Vé cáp treo cho B & C", null, "ATTRACTION", 500_000L, "VND",
            mA.getId(), LocalDate.now(), "EQUAL",
            List.of(new SplitParticipantInput(mB.getId(), null, null, null),
                    new SplitParticipantInput(mC.getId(), null, null, null)),
            null, null, null, null
        ));
        TripBalancesResponse bal = finance.getBalances(owner.getId(), trip.getId());
        assertEquals(500_000L, bal.members().stream().filter(m -> m.memberId().equals(mA.getId())).findFirst().orElseThrow().netBalanceVnd());
        assertEquals(-250_000L, bal.members().stream().filter(m -> m.memberId().equals(mB.getId())).findFirst().orElseThrow().netBalanceVnd());
        assertEquals(-250_000L, bal.members().stream().filter(m -> m.memberId().equals(mC.getId())).findFirst().orElseThrow().netBalanceVnd());
        assertEquals(0L, bal.netBalanceCheckSumVnd());

        // Accommodation double-counting prevention
        Stay stay = stayRepo.save(new Stay(
            trip,
            new StayRequest("Resort Sunset", "Phú Quốc", LocalDate.now().plusDays(5), LocalDate.now().plusDays(7), "BOOKING", "BOOKED", 1_000_000L)
        ));
        finance.createExpense(owner.getId(), trip.getId(), new ExpenseUpsertRequest(
            "Tiền phòng Resort", null, "ACCOMMODATION", 1_000_000L, "VND",
            mA.getId(), LocalDate.now(), "EQUAL",
            List.of(new SplitParticipantInput(mA.getId(), null, null, null),
                    new SplitParticipantInput(mB.getId(), null, null, null)),
            null, stay.getId(), null, null
        ));
        BusinessException dupStay = assertThrows(BusinessException.class, () -> finance.createExpense(
            owner.getId(), trip.getId(), new ExpenseUpsertRequest(
                "Tiền phòng Resort lần 2", null, "ACCOMMODATION", 1_000_000L, "VND",
                mA.getId(), LocalDate.now(), "EQUAL",
                List.of(new SplitParticipantInput(mA.getId(), null, null, null)),
                null, stay.getId(), null, null
            )
        ));
        assertEquals(HttpStatus.CONFLICT, dupStay.getStatus());

        // Case 6: Concurrent confirmation of the same settlement -> only ONE succeeds!
        SettlementDto pending = finance.createSettlement(owner.getId(), trip.getId(), new SettlementCreateRequest(
            mB.getId(), mA.getId(), 250_000L, "VND", "CASH", null, null, "conc-set-1"
        ));

        ExecutorService pool = Executors.newFixedThreadPool(2);
        CountDownLatch ready = new CountDownLatch(2);
        CountDownLatch start = new CountDownLatch(1);
        AtomicInteger successes = new AtomicInteger(0);
        AtomicInteger conflicts = new AtomicInteger(0);

        Callable<Void> task = () -> {
            ready.countDown();
            start.await(5, TimeUnit.SECONDS);
            try {
                finance.confirmSettlement(owner.getId(), trip.getId(), pending.id());
                successes.incrementAndGet();
            } catch (BusinessException ex) {
                if (ex.getStatus() == HttpStatus.CONFLICT) conflicts.incrementAndGet();
            }
            return null;
        };

        Future<Void> f1 = pool.submit(task);
        Future<Void> f2 = pool.submit(task);
        ready.await(5, TimeUnit.SECONDS);
        start.countDown();
        f1.get(10, TimeUnit.SECONDS);
        f2.get(10, TimeUnit.SECONDS);
        pool.shutdown();

        assertEquals(1, successes.get(), "Exactly one concurrent confirmation must succeed");
        assertEquals(1, conflicts.get(), "Second concurrent confirmation must get 409 CONFLICT");
    }
}
