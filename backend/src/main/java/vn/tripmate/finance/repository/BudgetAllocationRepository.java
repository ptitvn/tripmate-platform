package vn.tripmate.finance.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.finance.entity.BudgetAllocation;

import java.util.List;

public interface BudgetAllocationRepository extends JpaRepository<BudgetAllocation, Long> {
    List<BudgetAllocation> findByTripBudgetIdOrderByCategoryAsc(Long tripBudgetId);
    void deleteByTripBudgetId(Long tripBudgetId);
}
