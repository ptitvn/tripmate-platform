package vn.tripmate.utilities.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.utilities.entity.NotificationPreference;

import java.util.Optional;

public interface NotificationPreferenceRepository extends JpaRepository<NotificationPreference, Long> {
    Optional<NotificationPreference> findByUserId(Long userId);
}
