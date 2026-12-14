package vn.tripmate.ai.repository;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import vn.tripmate.ai.entity.AiUserQuota;

import java.util.Optional;

public interface AiUserQuotaRepository extends JpaRepository<AiUserQuota, Long> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT q FROM AiUserQuota q WHERE q.userId = :userId")
    Optional<AiUserQuota> findByUserIdForUpdate(@Param("userId") Long userId);
}
