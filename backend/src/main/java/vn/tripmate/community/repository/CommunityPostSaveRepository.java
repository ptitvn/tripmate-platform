package vn.tripmate.community.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.community.entity.CommunityPostSave;

import java.util.List;
import java.util.Optional;

public interface CommunityPostSaveRepository extends JpaRepository<CommunityPostSave, Long> {
    Optional<CommunityPostSave> findByPostIdAndUserId(Long postId, Long userId);
    List<CommunityPostSave> findAllByUserIdOrderByCreatedAtDesc(Long userId);
    boolean existsByPostIdAndUserId(Long postId, Long userId);
}
