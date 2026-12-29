package vn.tripmate.ai.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.ai.entity.AiCreditTransaction;
import java.util.List;

public interface AiCreditTransactionRepository extends JpaRepository<AiCreditTransaction, String> {
    List<AiCreditTransaction> findTop50ByUserIdOrderByCreatedAtDesc(Long userId);
    boolean existsByUserIdAndTransactionTypeAndReferenceId(Long userId, String transactionType, String referenceId);
}
