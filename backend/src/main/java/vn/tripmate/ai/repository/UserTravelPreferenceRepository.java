package vn.tripmate.ai.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.ai.entity.UserTravelPreference;

public interface UserTravelPreferenceRepository extends JpaRepository<UserTravelPreference, Long> {}
