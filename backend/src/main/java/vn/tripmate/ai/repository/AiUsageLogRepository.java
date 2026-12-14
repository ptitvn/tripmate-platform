package vn.tripmate.ai.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.ai.entity.AiUsageLog;
import java.util.List;

public interface AiUsageLogRepository extends JpaRepository<AiUsageLog, String> {
    List<AiUsageLog> findTop50ByUserIdOrderByCreatedAtDesc(Long userId);
}
