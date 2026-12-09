package vn.tripmate.stay;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;

public interface StayRepository extends JpaRepository<Stay, Long> {
    List<Stay> findAllByTrip_IdOrderByCheckInAscIdAsc(Long tripId);
    Optional<Stay> findByIdAndTrip_Id(Long id, Long tripId);
    void deleteAllByTrip_Id(Long tripId);
}
