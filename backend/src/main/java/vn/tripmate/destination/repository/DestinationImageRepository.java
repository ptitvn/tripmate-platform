package vn.tripmate.destination.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.destination.entity.DestinationImage;

public interface DestinationImageRepository extends JpaRepository<DestinationImage, Long> {
    List<DestinationImage> findByDestinationIdOrderByIsCoverDescIdAsc(Long destinationId);
    List<DestinationImage> findAllByOrderByDestinationIdAscIdAsc();
}
