package vn.tripmate.ai.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.ai.entity.AiItineraryVersion;

import java.util.List;
import java.util.Optional;

public interface AiItineraryVersionRepository extends JpaRepository<AiItineraryVersion, String> {
    List<AiItineraryVersion> findByItineraryIdAndUserIdOrderByVersionNumberDesc(String itineraryId, Long userId);

    Optional<AiItineraryVersion> findByItineraryIdAndUserIdAndVersionNumber(String itineraryId, Long userId, int versionNumber);
}
