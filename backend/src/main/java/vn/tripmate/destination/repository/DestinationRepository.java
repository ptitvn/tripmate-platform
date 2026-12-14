package vn.tripmate.destination.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.destination.entity.Destination;

import java.util.List;
import java.util.Optional;

public interface DestinationRepository extends JpaRepository<Destination, Long> {
    Optional<Destination> findBySlugAndStatus(String slug, String status);

    Optional<Destination> findBySlugIgnoreCase(String slug);

    Optional<Destination> findByIdAndStatus(Long id, String status);

    List<Destination> findAllByStatusOrderByProvinceAscNameAsc(String status);

    List<Destination> findAllByProvinceIgnoreCaseAndStatusOrderByNameAsc(String province, String status);
}
