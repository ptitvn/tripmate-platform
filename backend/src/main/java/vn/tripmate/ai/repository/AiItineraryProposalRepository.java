package vn.tripmate.ai.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.ai.entity.AiItineraryProposal;

import java.time.Instant;
import java.util.Collection;
import java.util.Optional;

public interface AiItineraryProposalRepository extends JpaRepository<AiItineraryProposal, String> {
    Optional<AiItineraryProposal> findByIdAndUserId(String id, Long userId);

    Optional<AiItineraryProposal> findByUserIdAndIdempotencyKey(Long userId, String idempotencyKey);

    long countByUserIdAndCreatedAtAfterAndStatusIn(Long userId, Instant since, Collection<String> statuses);

    long countByCreatedAtAfterAndStatusIn(Instant since, Collection<String> statuses);
}
