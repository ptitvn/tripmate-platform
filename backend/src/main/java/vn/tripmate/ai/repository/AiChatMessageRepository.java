package vn.tripmate.ai.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.ai.entity.AiChatMessage;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface AiChatMessageRepository extends JpaRepository<AiChatMessage, String> {
    List<AiChatMessage> findByThreadIdOrderByCreatedAtAsc(String threadId);

    Optional<AiChatMessage> findByThreadIdAndRoleAndRequestId(String threadId, String role, String requestId);

    long countByUserIdAndUsedLlmTrueAndCreatedAtAfter(Long userId, Instant after);

    long countByUsedLlmTrueAndCreatedAtAfter(Instant after);
}
