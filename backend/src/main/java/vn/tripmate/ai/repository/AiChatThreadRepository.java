package vn.tripmate.ai.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.ai.entity.AiChatThread;

import java.util.List;
import java.util.Optional;

public interface AiChatThreadRepository extends JpaRepository<AiChatThread, String> {
    Optional<AiChatThread> findByUserIdAndGenerationIdAndScope(Long userId, String generationId, String scope);

    List<AiChatThread> findByUserIdAndGenerationIdAndDeletedByUserFalseOrderByUpdatedAtDesc(Long userId, String generationId);

    List<AiChatThread> findByUserIdAndGenerationId(Long userId, String generationId);
}
