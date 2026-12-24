package vn.tripmate.ai.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.ai.entity.AiAssistantMessage;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface AiAssistantMessageRepository extends JpaRepository<AiAssistantMessage, String> {
    List<AiAssistantMessage> findByConversationIdOrderByCreatedAtAsc(String conversationId);

    List<AiAssistantMessage> findByConversationIdInOrderByCreatedAtDesc(List<String> conversationIds);

    Optional<AiAssistantMessage> findByConversationIdAndRoleAndRequestId(String conversationId, String role, String requestId);

    long countByUserIdAndUsedLlmTrueAndCreatedAtAfter(Long userId, Instant after);

    long countByUsedLlmTrueAndCreatedAtAfter(Instant after);
}
