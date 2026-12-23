package vn.tripmate.itinerary;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ActivityRepository extends JpaRepository<TripActivity, Long> {
    List<TripActivity> findAllByTripIdOrderByActivityDateAscStartTimeAscIdAsc(Long tripId);
    Optional<TripActivity> findByIdAndTripId(Long id, Long tripId);
    long countByTripId(Long tripId);
    void deleteAllByTripId(Long tripId);
    boolean existsByPlaceIgnoreCase(String place);
}
