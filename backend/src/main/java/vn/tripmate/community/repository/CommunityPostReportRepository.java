package vn.tripmate.community.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.community.entity.CommunityPostReport;

public interface CommunityPostReportRepository extends JpaRepository<CommunityPostReport, Long> {
    boolean existsByPostIdAndReporterUserId(Long postId, Long reporterUserId);
}
