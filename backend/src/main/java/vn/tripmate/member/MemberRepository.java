package vn.tripmate.member;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface MemberRepository extends JpaRepository<TripMember, Long> {
    List<TripMember> findAllByTripIdOrderByIdAsc(Long tripId);
    Optional<TripMember> findByIdAndTripId(Long id, Long tripId);
    Optional<TripMember> findByTripIdAndUserId(Long tripId, Long userId);
    long countByTripId(Long tripId);
    void deleteAllByTripId(Long tripId);
}
