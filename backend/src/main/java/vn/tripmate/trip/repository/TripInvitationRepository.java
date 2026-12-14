package vn.tripmate.trip.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.trip.entity.TripInvitation;
import java.util.List;
import java.util.Optional;

public interface TripInvitationRepository extends JpaRepository<TripInvitation, String> {
    List<TripInvitation> findAllByTripIdOrderByCreatedAtDesc(Long tripId);
    Optional<TripInvitation> findByTokenHash(String tokenHash);
    Optional<TripInvitation> findByIdAndTripId(String id, Long tripId);
    void deleteAllByTripId(Long tripId);
}
