package vn.tripmate.utilities.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.utilities.entity.TripTask;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface TripTaskRepository extends JpaRepository<TripTask, Long> {
    List<TripTask> findAllByTripIdOrderByDueDateAscIdAsc(Long tripId);
    Optional<TripTask> findByIdAndTripId(Long id, Long tripId);
    List<TripTask> findAllByStatusNotAndDueDateBetween(String excludedStatus, LocalDate from, LocalDate to);
    List<TripTask> findAllByStatusNotAndDueDateIsNotNull(String excludedStatus);
}
