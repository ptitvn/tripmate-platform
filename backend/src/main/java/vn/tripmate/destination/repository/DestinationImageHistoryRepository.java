package vn.tripmate.destination.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.destination.entity.DestinationImageHistory;

public interface DestinationImageHistoryRepository extends JpaRepository<DestinationImageHistory, Long> {
    List<DestinationImageHistory> findTop50ByDestinationIdOrderByCreatedAtDescIdDesc(Long destinationId);
}
