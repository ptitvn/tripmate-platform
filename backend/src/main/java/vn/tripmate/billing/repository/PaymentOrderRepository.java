package vn.tripmate.billing.repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import vn.tripmate.billing.entity.PaymentOrder;

public interface PaymentOrderRepository extends JpaRepository<PaymentOrder, String> {
    Optional<PaymentOrder> findByOrderCode(String orderCode);
    Optional<PaymentOrder> findByUserIdAndIdempotencyKey(Long userId, String idempotencyKey);
    List<PaymentOrder> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<PaymentOrder> findAllByOrderByCreatedAtDesc();
    long countByUserIdAndStatusAndPaidAtAfter(Long userId, String status, Instant after);
    long countByUserIdAndStatus(Long userId, String status);
}
