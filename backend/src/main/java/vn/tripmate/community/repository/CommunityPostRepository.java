package vn.tripmate.community.repository;

import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import vn.tripmate.community.entity.CommunityPost;

public interface CommunityPostRepository extends JpaRepository<CommunityPost, Long>, JpaSpecificationExecutor<CommunityPost> {
    List<CommunityPost> findAllByStatusOrderByCreatedAtDescIdDesc(String status);
    List<CommunityPost> findAllByAuthorIdAndStatusNotOrderByCreatedAtDescIdDesc(Long authorId, String excludedStatus);

    long countByStatus(String status);
    long countByAuthorId(Long authorId);

    boolean existsByDestinationIgnoreCase(String destination);
    boolean existsByItinerarySnapshotJsonContaining(String keyword);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM CommunityPost p WHERE p.id = :id")
    Optional<CommunityPost> findByIdForUpdate(@Param("id") Long id);
}
