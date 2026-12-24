package vn.tripmate.utilities.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import vn.tripmate.utilities.entity.UserNotification;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface UserNotificationRepository extends JpaRepository<UserNotification, Long>, JpaSpecificationExecutor<UserNotification> {
    List<UserNotification> findTop100ByUserIdOrderByCreatedAtDescIdDesc(Long userId);
    List<UserNotification> findAllByUserIdAndReadAtIsNull(Long userId);
    long countByUserIdAndReadAtIsNull(Long userId);

    @Query("""
        SELECT COUNT(n) FROM UserNotification n
        WHERE n.userId = :userId
          AND n.readAt IS NULL
          AND n.archivedAt IS NULL
          AND n.deletedAt IS NULL
          AND (n.expiresAt IS NULL OR n.expiresAt > :now)
        """)
    long countActiveUnread(@Param("userId") Long userId, @Param("now") Instant now);

    @Query("""
        SELECT n FROM UserNotification n
        WHERE n.userId = :userId
          AND n.readAt IS NULL
          AND n.deletedAt IS NULL
          AND n.archivedAt IS NULL
        """)
    List<UserNotification> findAllActiveUnread(@Param("userId") Long userId);

    Optional<UserNotification> findByIdAndUserId(Long id, Long userId);
    boolean existsByUserIdAndDedupeKey(Long userId, String dedupeKey);

    long countByReferenceTypeAndReferenceIdAndReadAtIsNotNull(String referenceType, String referenceId);
}