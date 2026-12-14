package vn.tripmate.admin.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.admin.entity.SystemRuntimeConfig;

public interface SystemRuntimeConfigRepository extends JpaRepository<SystemRuntimeConfig, String> {
}
