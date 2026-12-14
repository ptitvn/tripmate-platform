package vn.tripmate.trip.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.trip.entity.TripDay;
import java.util.List;

public interface TripDayRepository extends JpaRepository<TripDay, Long> {
    List<TripDay> findAllByTripIdOrderByDayNumberAsc(Long tripId);
    void deleteAllByTripId(Long tripId);
}
