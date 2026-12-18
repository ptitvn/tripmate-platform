package vn.tripmate.ai.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.ai.entity.AiActionProposal;

import java.util.List;
import java.util.Optional;

public interface AiActionProposalRepository extends JpaRepository<AiActionProposal, String> {
    Optional<AiActionProposal> findByIdAndUserId(String id, Long userId);

    List<AiActionProposal> findByUserIdAndConversationIdAndStatusOrderByCreatedAtDesc(
        Long userId, String conversationId, String status
    );

    Optional<AiActionProposal> findByUserIdAndIdempotencyKey(Long userId, String idempotencyKey);
}
