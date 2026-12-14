package vn.tripmate.analytics.repository;

import java.time.Instant;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.analytics.entity.AnalyticsEvent;

public interface AnalyticsEventRepository extends JpaRepository<AnalyticsEvent, Long> {
    List<AnalyticsEvent> findByCreatedAtGreaterThanEqualOrderByCreatedAtAsc(Instant since);
    boolean existsBySessionKeyAndEventNameAndRoutePathAndCreatedAtGreaterThanEqual(
        String sessionKey, String eventName, String routePath, Instant since
    );
    long deleteByCreatedAtBefore(Instant cutoff);
}
