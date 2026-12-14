package vn.tripmate.admin.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.admin.entity.AdminAuditLog;

import java.util.List;

public interface AdminAuditLogRepository extends JpaRepository<AdminAuditLog, Long> {
    List<AdminAuditLog> findTop200ByOrderByCreatedAtDescIdDesc();
}
