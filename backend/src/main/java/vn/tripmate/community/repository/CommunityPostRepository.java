package vn.tripmate.community.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.community.entity.CommunityPost;

import java.util.List;

public interface CommunityPostRepository extends JpaRepository<CommunityPost, Long> {
    List<CommunityPost> findAllByStatusOrderByCreatedAtDescIdDesc(String status);
    List<CommunityPost> findAllByAuthorIdAndStatusNotOrderByCreatedAtDescIdDesc(Long authorId, String excludedStatus);
}
