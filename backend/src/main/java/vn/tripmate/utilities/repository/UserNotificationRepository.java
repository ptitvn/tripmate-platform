package vn.tripmate.utilities.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.utilities.entity.UserNotification;

import java.util.List;
import java.util.Optional;

public interface UserNotificationRepository extends JpaRepository<UserNotification, Long> {
    List<UserNotification> findTop100ByUserIdOrderByCreatedAtDescIdDesc(Long userId);
    List<UserNotification> findAllByUserIdAndReadAtIsNull(Long userId);
    long countByUserIdAndReadAtIsNull(Long userId);
    Optional<UserNotification> findByIdAndUserId(Long id, Long userId);
    boolean existsByUserIdAndDedupeKey(Long userId, String dedupeKey);
}
