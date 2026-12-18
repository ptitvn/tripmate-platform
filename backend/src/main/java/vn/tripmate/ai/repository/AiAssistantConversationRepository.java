package vn.tripmate.ai.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.ai.entity.AiAssistantConversation;

import java.util.List;
import java.util.Optional;

public interface AiAssistantConversationRepository extends JpaRepository<AiAssistantConversation, String> {
    Optional<AiAssistantConversation> findByIdAndUserIdAndDeletedByUserFalse(String id, Long userId);

    List<AiAssistantConversation> findTop20ByUserIdAndDeletedByUserFalseOrderByUpdatedAtDesc(Long userId);

    Optional<AiAssistantConversation> findFirstByUserIdAndScopeTypeAndScopeIdAndDeletedByUserFalseOrderByUpdatedAtDesc(
        Long userId, String scopeType, String scopeId
    );
}
