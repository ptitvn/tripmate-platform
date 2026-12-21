package vn.tripmate.finance.service;

import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import vn.tripmate.finance.entity.TripBudget;
import vn.tripmate.finance.repository.TripBudgetRepository;

/**
 * Concurrency-safe initializer for TripBudget.
 * Runs fallback lazy creation in REQUIRES_NEW so that if two requests race on a legacy trip
 * without a budget row, a UK_TRIP_BUDGET_TRIP violation rolls back only the inner transaction
 * (critical on PostgreSQL, which aborts the entire enclosing transaction on constraint errors).
 */
@Component
public class TripBudgetInitializer {

    public static final String SUPPORTED_CURRENCY = "VND";

    private final TripBudgetRepository budgetRepo;

    public TripBudgetInitializer(TripBudgetRepository budgetRepo) {
        this.budgetRepo = budgetRepo;
    }

    /**
     * Call inside the trip-creation transaction so Trip and TripBudget commit atomically.
     */
    public TripBudget initializeInCurrentTx(Long tripId, long initialTotalVnd, long aiBaselineVnd) {
        return budgetRepo.findByTripId(tripId).orElseGet(() ->
            budgetRepo.save(new TripBudget(
                tripId,
                Math.max(0L, initialTotalVnd),
                Math.max(0L, aiBaselineVnd),
                0L,
                SUPPORTED_CURRENCY
            ))
        );
    }

    /**
     * Keep TripBudget total_budget_vnd synchronized whenever Trip.budgetVnd is edited
     * from Trip Management or Trip Settings (preserving reserveBudgetVnd safely).
     */
    public void syncTotalBudgetInCurrentTx(Long tripId, long newTotalBudgetVnd) {
        long safeTotal = Math.max(0L, newTotalBudgetVnd);
        budgetRepo.findByTripId(tripId).ifPresentOrElse(
            b -> {
                long safeReserve = Math.min(Math.max(0L, b.getReserveBudgetVnd()), safeTotal);
                b.update(safeTotal, safeReserve);
                budgetRepo.save(b);
            },
            () -> budgetRepo.save(new TripBudget(tripId, safeTotal, 0L, 0L, SUPPORTED_CURRENCY))
        );
    }

    /**
     * Concurrency-safe fallback for legacy trips that were created before eager budget initialization.
     * Intentionally lets DataIntegrityViolationException propagate out of REQUIRES_NEW so Spring
     * rolls back only the inner transaction cleanly; the caller catches it and re-reads the winner row.
     */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public TripBudget createInNewTx(Long tripId, long initialTotalVnd, long aiBaselineVnd) {
        return budgetRepo.findByTripId(tripId).orElseGet(() ->
            budgetRepo.saveAndFlush(new TripBudget(
                tripId,
                Math.max(0L, initialTotalVnd),
                Math.max(0L, aiBaselineVnd),
                0L,
                SUPPORTED_CURRENCY
            ))
        );
    }
}
