package vn.tripmate.utilities.repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.utilities.entity.AdminNotificationCampaign;

public interface AdminNotificationCampaignRepository extends JpaRepository<AdminNotificationCampaign, Long> {
    List<AdminNotificationCampaign> findAllByOrderByCreatedAtDescIdDesc();
    List<AdminNotificationCampaign> findAllByStatusAndScheduledAtLessThanEqual(String status, Instant now);
    Optional<AdminNotificationCampaign> findByIdempotencyKey(String idempotencyKey);
}