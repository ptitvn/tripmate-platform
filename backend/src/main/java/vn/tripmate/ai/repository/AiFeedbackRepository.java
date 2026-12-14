package vn.tripmate.ai.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.ai.entity.AiFeedback;
import java.util.List;

public interface AiFeedbackRepository extends JpaRepository<AiFeedback, String> {
    List<AiFeedback> findTop30ByUserIdOrderByCreatedAtDesc(Long userId);
}
