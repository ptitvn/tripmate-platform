package vn.tripmate.finance.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import vn.tripmate.finance.entity.FinanceSettlement;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface FinanceSettlementRepository extends JpaRepository<FinanceSettlement, Long> {
    List<FinanceSettlement> findByTripIdOrderByCreatedAtDescIdDesc(Long tripId);
    List<FinanceSettlement> findByTripIdAndStatusOrderByCreatedAtDescIdDesc(Long tripId, String status);
    Optional<FinanceSettlement> findByIdAndTripId(Long id, Long tripId);
    Optional<FinanceSettlement> findByTripIdAndIdempotencyKey(Long tripId, String idempotencyKey);
    boolean existsByTripIdAndStatus(Long tripId, String status);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("UPDATE FinanceSettlement s SET s.status = 'CONFIRMED', s.confirmedByUserId = :confirmerId, s.confirmedAt = :now, s.updatedAt = :now, s.version = s.version + 1 WHERE s.id = :id AND s.tripId = :tripId AND s.status = 'PENDING'")
    int confirmAtomicallyIfPending(
        @Param("id") Long id,
        @Param("tripId") Long tripId,
        @Param("confirmerId") Long confirmerId,
        @Param("now") Instant now
    );
}
