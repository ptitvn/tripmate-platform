package vn.tripmate.finance.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.finance.entity.FinanceAuditLog;

import java.util.List;

public interface FinanceAuditLogRepository extends JpaRepository<FinanceAuditLog, Long> {
    List<FinanceAuditLog> findTop50ByTripIdOrderByCreatedAtDescIdDesc(Long tripId);
}
