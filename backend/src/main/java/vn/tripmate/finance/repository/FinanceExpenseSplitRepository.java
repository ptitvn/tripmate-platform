package vn.tripmate.finance.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.finance.entity.FinanceExpenseSplit;

import java.util.List;

public interface FinanceExpenseSplitRepository extends JpaRepository<FinanceExpenseSplit, Long> {
    List<FinanceExpenseSplit> findByExpenseIdOrderByMemberIdAsc(Long expenseId);
    List<FinanceExpenseSplit> findByExpenseIdInOrderByExpenseIdAscMemberIdAsc(List<Long> expenseIds);
    void deleteByExpenseId(Long expenseId);
}
