package vn.tripmate.utilities.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.utilities.entity.TripNote;

import java.util.List;
import java.util.Optional;

public interface TripNoteRepository extends JpaRepository<TripNote, Long> {
    List<TripNote> findAllByTripIdOrderByPinnedDescUpdatedAtDescIdDesc(Long tripId);
    Optional<TripNote> findByIdAndTripId(Long id, Long tripId);
}
