package vn.tripmate.billing.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.billing.entity.CreditPackage;

public interface CreditPackageRepository extends JpaRepository<CreditPackage, String> {
    List<CreditPackage> findByActiveTrueOrderBySortOrderAsc();
    List<CreditPackage> findAllByOrderBySortOrderAsc();
}
