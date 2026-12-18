package vn.tripmate.ai.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.ai.entity.AiChatProposal;

import java.util.List;
import java.util.Optional;

public interface AiChatProposalRepository extends JpaRepository<AiChatProposal, String> {
    Optional<AiChatProposal> findByIdAndUserId(String id, Long userId);

    Optional<AiChatProposal> findByUserIdAndGenerationIdAndApplyIdempotencyKey(
        Long userId, String generationId, String applyIdempotencyKey
    );

    List<AiChatProposal> findByThreadIdAndStatus(String threadId, String status);
}
