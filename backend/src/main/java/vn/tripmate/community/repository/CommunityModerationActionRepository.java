package vn.tripmate.community.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.community.entity.CommunityModerationAction;

public interface CommunityModerationActionRepository extends JpaRepository<CommunityModerationAction, Long> {
    List<CommunityModerationAction> findAllByPostIdOrderByCreatedAtDescIdDesc(Long postId);
    List<CommunityModerationAction> findTop15ByAuthorUserIdOrderByCreatedAtDescIdDesc(Long authorUserId);
    long countByAuthorUserIdAndViolationConfirmedTrue(Long authorUserId);
    Optional<CommunityModerationAction> findByIdempotencyKey(String idempotencyKey);
}
