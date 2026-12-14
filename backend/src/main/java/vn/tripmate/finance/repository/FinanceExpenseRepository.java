package vn.tripmate.finance.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.finance.entity.FinanceExpense;

import java.util.List;
import java.util.Optional;

public interface FinanceExpenseRepository extends JpaRepository<FinanceExpense, Long> {
    List<FinanceExpense> findByTripIdOrderByExpenseDateDescIdDesc(Long tripId);
    List<FinanceExpense> findByTripIdAndStatusOrderByExpenseDateDescIdDesc(Long tripId, String status);
    Optional<FinanceExpense> findByIdAndTripId(Long id, Long tripId);
    Optional<FinanceExpense> findByTripIdAndIdempotencyKey(Long tripId, String idempotencyKey);
    boolean existsByTripIdAndRelatedAccommodationIdAndStatus(Long tripId, Long relatedAccommodationId, String status);
}
