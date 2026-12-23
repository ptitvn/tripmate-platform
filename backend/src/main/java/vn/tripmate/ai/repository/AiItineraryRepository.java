package vn.tripmate.ai.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.ai.entity.AiItinerary;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface AiItineraryRepository extends JpaRepository<AiItinerary, String> {
    Optional<AiItinerary> findByIdAndUserId(String id, Long userId);

    Optional<AiItinerary> findByUserIdAndIdempotencyKey(Long userId, String idempotencyKey);

    Optional<AiItinerary> findFirstByUserIdAndGenerationIdAndSelectedOptionIdAndStatusOrderByCreatedAtDesc(
        Long userId,
        String generationId,
        String selectedOptionId,
        String status
    );

    Optional<AiItinerary> findFirstByUserIdAndGenerationIdAndSelectedOptionIdAndOptionVersionAndStatusOrderByCreatedAtDesc(
        Long userId,
        String generationId,
        String selectedOptionId,
        int optionVersion,
        String status
    );

    List<AiItinerary> findByUserIdAndGenerationIdAndStatusOrderByCreatedAtDesc(
        Long userId,
        String generationId,
        String status
    );

    List<AiItinerary> findTop20ByUserIdAndStatusOrderByCreatedAtDesc(Long userId, String status);

    long countByUserIdAndCreatedAtAfterAndStatusIn(Long userId, Instant since, Collection<String> statuses);

    long countByCreatedAtAfterAndStatusIn(Instant since, Collection<String> statuses);

    boolean existsByDestinationIgnoreCase(String destination);
}
