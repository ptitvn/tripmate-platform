package vn.tripmate.expense;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ExpenseRepository extends JpaRepository<TripExpense, Long> {
    List<TripExpense> findAllByTripIdOrderByIdAsc(Long tripId);
    Optional<TripExpense> findByIdAndTripId(Long id, Long tripId);
    long countByTripId(Long tripId);
    void deleteAllByTripId(Long tripId);
}
