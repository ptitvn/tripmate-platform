package vn.tripmate.round2;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.web.server.ResponseStatusException;
import vn.tripmate.account.AccountService;
import vn.tripmate.account.RegisterRequest;
import vn.tripmate.account.UserDto;
import vn.tripmate.billing.service.PaymentSandboxService;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest(properties = {
    "tripmate.payment.sandbox-enabled=true",
    "PAYMENT_SANDBOX_MAX_PAID_ORDERS_PER_DAY=2",
    "PAYMENT_SANDBOX_MAX_PENDING_ORDERS=3"
})
@ActiveProfiles("test")
class G7PaymentSandboxConcurrencyTest {

    @Autowired private AccountService accounts;
    @Autowired private PaymentSandboxService paymentService;

    private UserDto register(String prefix) {
        return accounts.register(new RegisterRequest(
            prefix, prefix + "-" + UUID.randomUUID().toString().substring(0, 8) + "@tripmate.test", "StrongPass!2026"
        ));
    }

    @Test
    void pendingOrdersExceedingLimitReturn429() {
        UserDto user = register("g7-pend");
        paymentService.createOrder(user.id(), "PACK_SMALL", "SANDBOX_QR", "p1-" + UUID.randomUUID());
        paymentService.createOrder(user.id(), "PACK_SMALL", "SANDBOX_QR", "p2-" + UUID.randomUUID());
        paymentService.createOrder(user.id(), "PACK_SMALL", "SANDBOX_QR", "p3-" + UUID.randomUUID());

        assertThatThrownBy(() -> paymentService.createOrder(user.id(), "PACK_SMALL", "SANDBOX_QR", "p4-" + UUID.randomUUID()))
            .isInstanceOf(ResponseStatusException.class)
            .satisfies(ex -> assertThat(((ResponseStatusException) ex).getStatusCode()).isEqualTo(HttpStatus.TOO_MANY_REQUESTS));
    }

    @Test
    void concurrentConfirmRespectsDailyPaidOrderCapAtomically() throws Exception {
        UserDto user = register("g7-conc");
        var o1 = paymentService.createOrder(user.id(), "PACK_SMALL", "SANDBOX_QR", "c1-" + UUID.randomUUID());
        var o2 = paymentService.createOrder(user.id(), "PACK_SMALL", "SANDBOX_QR", "c2-" + UUID.randomUUID());
        var o3 = paymentService.createOrder(user.id(), "PACK_SMALL", "SANDBOX_QR", "c3-" + UUID.randomUUID());

        List<PaymentSandboxService.PaymentOrderDto> orders = List.of(o1, o2, o3);
        ExecutorService pool = Executors.newFixedThreadPool(3);
        CountDownLatch ready = new CountDownLatch(3);
        CountDownLatch go = new CountDownLatch(1);
        AtomicInteger paid = new AtomicInteger(0);
        AtomicInteger limited = new AtomicInteger(0);

        List<Future<?>> futures = new ArrayList<>();
        for (var o : orders) {
            futures.add(pool.submit(() -> {
                ready.countDown();
                try { go.await(5, TimeUnit.SECONDS); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
                try {
                    var res = paymentService.confirmSandboxPayment(user.id(), o.orderCode(), "SUCCESS", o.signatureHash());
                    if ("PAID".equals(res.status())) paid.incrementAndGet();
                } catch (ResponseStatusException ex) {
                    if (ex.getStatusCode() == HttpStatus.TOO_MANY_REQUESTS) limited.incrementAndGet();
                }
            }));
        }
        ready.await(5, TimeUnit.SECONDS);
        go.countDown();
        for (Future<?> f : futures) f.get(15, TimeUnit.SECONDS);
        pool.shutdown();

        assertThat(paid.get()).isEqualTo(2);
        assertThat(limited.get()).isEqualTo(1);
    }
}
