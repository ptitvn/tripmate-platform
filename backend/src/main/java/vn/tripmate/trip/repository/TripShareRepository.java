package vn.tripmate.trip.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.trip.entity.TripShare;
import java.util.List;
import java.util.Optional;

public interface TripShareRepository extends JpaRepository<TripShare, String> {
    List<TripShare> findAllByTripIdAndActiveTrue(Long tripId);
    Optional<TripShare> findByTokenHashAndActiveTrue(String tokenHash);
    void deleteAllByTripId(Long tripId);
}
