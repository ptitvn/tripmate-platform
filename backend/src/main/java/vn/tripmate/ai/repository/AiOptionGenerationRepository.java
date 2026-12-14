package vn.tripmate.ai.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.ai.entity.AiOptionGeneration;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface AiOptionGenerationRepository extends JpaRepository<AiOptionGeneration, String> {
    Optional<AiOptionGeneration> findByIdAndUserId(String id, Long userId);

    Optional<AiOptionGeneration> findByUserIdAndIdempotencyKey(Long userId, String idempotencyKey);

    List<AiOptionGeneration> findTop10ByUserIdAndStatusOrderByCreatedAtDesc(Long userId, String status);

    long countByUserIdAndCreatedAtAfterAndStatusIn(Long userId, Instant since, List<String> statuses);

    long countByCreatedAtAfterAndStatusIn(Instant since, List<String> statuses);
}
