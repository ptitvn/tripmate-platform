package vn.tripmate.finance.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.finance.entity.TripBudget;

import java.util.Optional;

public interface TripBudgetRepository extends JpaRepository<TripBudget, Long> {
    Optional<TripBudget> findByTripId(Long tripId);
}
