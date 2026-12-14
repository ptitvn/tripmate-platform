package vn.tripmate.trip.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.trip.entity.TripCollaborator;
import java.util.List;
import java.util.Optional;

public interface TripCollaboratorRepository extends JpaRepository<TripCollaborator, Long> {
    List<TripCollaborator> findAllByTripIdOrderByIdAsc(Long tripId);
    List<TripCollaborator> findAllByUserIdAndStatus(Long userId, String status);
    Optional<TripCollaborator> findByTripIdAndUserId(Long tripId, Long userId);
    long countByTripId(Long tripId);
    void deleteAllByTripId(Long tripId);
}
