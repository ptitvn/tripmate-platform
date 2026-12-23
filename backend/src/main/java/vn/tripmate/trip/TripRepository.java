package vn.tripmate.trip;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface TripRepository extends JpaRepository<Trip, Long> {
    List<Trip> findAllByOwnerIdOrderByIdDesc(Long ownerId);

    Optional<Trip> findByIdAndOwnerId(Long id, Long ownerId);

    Optional<Trip> findByOwnerIdAndApplyIdempotencyKey(Long ownerId, String applyIdempotencyKey);

    List<Trip> findAllByIdInOrderByIdDesc(Collection<Long> ids);

    boolean existsByDestinationIgnoreCase(String destination);
}
