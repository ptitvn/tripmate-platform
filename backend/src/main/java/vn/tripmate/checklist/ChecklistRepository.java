package vn.tripmate.checklist;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ChecklistRepository extends JpaRepository<ChecklistItem, Long> {
    List<ChecklistItem> findAllByTripIdOrderByIdAsc(Long tripId);
    Optional<ChecklistItem> findByIdAndTripId(Long id, Long tripId);
    long countByTripId(Long tripId);
    void deleteAllByTripId(Long tripId);
}
