package vn.tripmate.trip;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface TripRepository extends JpaRepository<Trip, Long> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT t FROM Trip t WHERE t.id = :id")
    Optional<Trip> findByIdForUpdate(@Param("id") Long id);

    List<Trip> findAllByOwnerIdOrderByIdDesc(Long ownerId);

    Optional<Trip> findByIdAndOwnerId(Long id, Long ownerId);

    Optional<Trip> findByOwnerIdAndApplyIdempotencyKey(Long ownerId, String applyIdempotencyKey);

    List<Trip> findAllByIdInOrderByIdDesc(Collection<Long> ids);

    boolean existsByDestinationIgnoreCase(String destination);
}
