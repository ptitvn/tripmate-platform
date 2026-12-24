package vn.tripmate.community.repository;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import vn.tripmate.community.entity.CommunityPostReport;

public interface CommunityPostReportRepository extends JpaRepository<CommunityPostReport, Long> {
    boolean existsByPostIdAndReporterUserId(Long postId, Long reporterUserId);

    boolean existsByPostIdAndReporterUserIdAndModerationCycle(Long postId, Long reporterUserId, int moderationCycle);

    long countByPostIdAndStatusNot(Long postId, String excludedStatus);

    long countByPostIdAndModerationCycleAndStatusIn(Long postId, int moderationCycle, Collection<String> statuses);

    long countByReporterUserIdAndCreatedAtAfter(Long reporterUserId, Instant since);

    long countByStatus(String status);

    @Query("SELECT COUNT(DISTINCT r.postId) FROM CommunityPostReport r")
    long countDistinctReportedPosts();

    @Query("SELECT COUNT(DISTINCT r.postId) FROM CommunityPostReport r WHERE r.status = :status")
    long countDistinctPostIdByStatus(@Param("status") String status);

    List<CommunityPostReport> findAllByPostIdOrderByCreatedAtDescIdDesc(Long postId);

    List<CommunityPostReport> findAllByPostIdInOrderByCreatedAtDescIdDesc(Collection<Long> postIds);

    List<CommunityPostReport> findAllByReporterUserIdOrderByCreatedAtDescIdDesc(Long reporterUserId);
}
