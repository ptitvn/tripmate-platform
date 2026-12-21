package vn.tripmate.destination.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.destination.entity.DestinationImage;

public interface DestinationImageRepository extends JpaRepository<DestinationImage, Long> {
    List<DestinationImage> findByDestinationIdOrderByIsCoverDescIdAsc(Long destinationId);
    List<DestinationImage> findByDestinationIdAndIsDeletedFalseOrderByIsCoverDescDisplayOrderAscIdAsc(Long destinationId);
    List<DestinationImage> findByDestinationIdOrderByIsDeletedAscIsCoverDescDisplayOrderAscIdAsc(Long destinationId);
    List<DestinationImage> findAllByOrderByDestinationIdAscIdAsc();
    List<DestinationImage> findAllByIsDeletedFalseOrderByDestinationIdAscIsCoverDescDisplayOrderAscIdAsc();
    List<DestinationImage> findByImageHashAndIsDeletedFalse(String imageHash);
    Optional<DestinationImage> findFirstByDestinationIdAndIsCoverTrueAndIsDeletedFalse(Long destinationId);
}
