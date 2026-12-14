package vn.tripmate.admin.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.admin.entity.DestinationCategory;

import java.util.List;
import java.util.Optional;

public interface DestinationCategoryRepository extends JpaRepository<DestinationCategory, Long> {
    List<DestinationCategory> findAllByOrderByDisplayOrderAscIdAsc();
    Optional<DestinationCategory> findByNameIgnoreCase(String name);
}
