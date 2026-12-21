package vn.tripmate.finance;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import vn.tripmate.account.AccountService;
import vn.tripmate.account.RegisterRequest;
import vn.tripmate.account.UserAccount;
import vn.tripmate.finance.dto.Phase06bFinanceDtos.AiFinancialContextDto;
import vn.tripmate.finance.dto.Phase06bFinanceDtos.BudgetSummaryDto;
import vn.tripmate.finance.entity.TripBudget;
import vn.tripmate.finance.repository.TripBudgetRepository;
import vn.tripmate.finance.service.TripFinanceService;
import vn.tripmate.trip.Trip;
import vn.tripmate.trip.TripDto;
import vn.tripmate.trip.TripRepository;
import vn.tripmate.trip.TripRequest;
import vn.tripmate.trip.TripService;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
class TripBudgetConcurrencyTest {

    @Autowired private AccountService accounts;
    @Autowired private TripService tripService;
    @Autowired private TripRepository tripRepo;
    @Autowired private TripBudgetRepository budgetRepo;
    @Autowired private TripFinanceService finance;

    private UserAccount createUser(String prefix) {
        String email = prefix + "-" + UUID.randomUUID() + "@tripmate.vn";
        accounts.register(new RegisterRequest(prefix, email, "StrongPass123!"));
        return accounts.getByEmail(email);
    }

    @Test
    void concurrentFirstLoadOnLegacyTripWithoutBudgetRowMustNotFailWithUniqueConstraint() throws Exception {
        UserAccount owner = createUser("legacy-budget");
        // Test across 5 fresh legacy trips (no TripBudget pre-created)
        for (int round = 0; round < 5; round++) {
            Trip legacyTrip = tripRepo.save(new Trip(
                owner.getId(),
                new TripRequest(
                    "Chuyến cũ Huế #" + round,
                    "Huế",
                    LocalDate.now().plusDays(5),
                    LocalDate.now().plusDays(8),
                    7_500_000L
                )
            ));
            assertTrue(budgetRepo.findByTripId(legacyTrip.getId()).isEmpty(), "Legacy trip starts with no budget row");

            ExecutorService pool = Executors.newFixedThreadPool(4);
            CyclicBarrier barrier = new CyclicBarrier(4);
            List<Callable<Object>> tasks = List.of(
                () -> { barrier.await(5, TimeUnit.SECONDS); return finance.getBudgetSummary(owner.getId(), legacyTrip.getId()); },
                () -> { barrier.await(5, TimeUnit.SECONDS); return finance.getAiFinancialContext(owner.getId(), legacyTrip.getId()); },
                () -> { barrier.await(5, TimeUnit.SECONDS); return finance.getExpenseSummary(owner.getId(), legacyTrip.getId()); },
                () -> { barrier.await(5, TimeUnit.SECONDS); return finance.listExpenses(owner.getId(), legacyTrip.getId(), null, null, null, null, null, null, false, null, 0, 50); }
            );
            try {
                List<Future<Object>> futures = pool.invokeAll(tasks);
                List<Throwable> errors = new ArrayList<>();
                for (Future<Object> f : futures) {
                    try {
                        assertNotNull(f.get(10, TimeUnit.SECONDS));
                    } catch (Throwable t) {
                        errors.add(t);
                    }
                }
                assertTrue(errors.isEmpty(), "Round " + round + " concurrent finance calls failed: " + errors);
            } finally {
                pool.shutdownNow();
            }

            TripBudget savedBudget = budgetRepo.findByTripId(legacyTrip.getId()).orElseThrow();
            assertEquals(7_500_000L, savedBudget.getTotalBudgetVnd());
        }
    }

    @Test
    void manualTripCreationInitializesBudgetAndConcurrentCallsSucceedImmediately() throws Exception {
        UserAccount owner = createUser("manual-budget");
        TripDto created = tripService.create(owner.getId(), new TripRequest(
            "Đà Lạt 3 ngày",
            "Đà Lạt",
            LocalDate.now().plusDays(10),
            LocalDate.now().plusDays(12),
            6_000_000L
        ));

        // Budget must already exist right after trip creation
        TripBudget budget = budgetRepo.findByTripId(created.id()).orElse(null);
        assertNotNull(budget, "TripBudget should be initialized inside manual trip creation transaction");
        assertEquals(6_000_000L, budget.getTotalBudgetVnd());

        ExecutorService pool = Executors.newFixedThreadPool(4);
        CyclicBarrier barrier = new CyclicBarrier(4);
        try {
            Future<BudgetSummaryDto> f1 = pool.submit(() -> { barrier.await(5, TimeUnit.SECONDS); return finance.getBudgetSummary(owner.getId(), created.id()); });
            Future<AiFinancialContextDto> f2 = pool.submit(() -> { barrier.await(5, TimeUnit.SECONDS); return finance.getAiFinancialContext(owner.getId(), created.id()); });
            Future<Object> f3 = pool.submit(() -> { barrier.await(5, TimeUnit.SECONDS); return finance.getExpenseSummary(owner.getId(), created.id()); });
            Future<Object> f4 = pool.submit(() -> { barrier.await(5, TimeUnit.SECONDS); return finance.listExpenses(owner.getId(), created.id(), null, null, null, null, null, null, false, null, 0, 50); });

            assertEquals(6_000_000L, f1.get(10, TimeUnit.SECONDS).totalBudgetVnd());
            assertEquals(6_000_000L, f2.get(10, TimeUnit.SECONDS).totalBudgetVnd());
            assertNotNull(f3.get(10, TimeUnit.SECONDS));
            assertNotNull(f4.get(10, TimeUnit.SECONDS));
        } finally {
            pool.shutdownNow();
        }
    }

    @Test
    void manualTripCreationPersistsTravelerCountAndDescription() {
        UserAccount owner = createUser("trip-meta");
        TripDto created = tripService.create(owner.getId(), new TripRequest(
            "Hội An 4 người",
            "Hội An",
            LocalDate.now().plusDays(15),
            LocalDate.now().plusDays(17),
            9_500_000L,
            4,
            "Chuyến đi gia đình nghỉ dưỡng cuối tuần"
        ));
        assertEquals(4, created.travelerCount());
        assertEquals("Chuyến đi gia đình nghỉ dưỡng cuối tuần", created.description());

        var detail = tripService.getDetail(owner.getId(), created.id());
        assertEquals(4, detail.travelerCount());
        assertEquals("Chuyến đi gia đình nghỉ dưỡng cuối tuần", detail.description());
        assertEquals(1, detail.members().size(), "Expected travelers (4) stays distinct from actual members (1)");
    }
}
