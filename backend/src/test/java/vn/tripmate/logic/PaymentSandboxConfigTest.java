package vn.tripmate.logic;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.mock.env.MockEnvironment;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.web.server.ResponseStatusException;
import vn.tripmate.account.UserAccount;
import vn.tripmate.account.UserRepository;
import vn.tripmate.ai.config.AiProperties;
import vn.tripmate.ai.service.AiUsageService;
import vn.tripmate.billing.service.PaymentSandboxService;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest(properties = {
    "tripmate.payment.sandbox-enabled=true",
    "PAYMENT_SANDBOX_MAX_PAID_ORDERS_PER_DAY=2"
})
@ActiveProfiles("test")
class PaymentSandboxConfigTest {

    @Autowired private PaymentSandboxService paymentService;
    @Autowired private UserRepository userRepo;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private vn.tripmate.ai.repository.AiUserQuotaRepository quotaRepo;
    @Autowired private AiUsageService aiUsageService;
    @Autowired private AiProperties aiProperties;

    private UserAccount createFreshUserWithoutQuota(String prefix) {
        String email = prefix + "-" + UUID.randomUUID().toString().substring(0, 8) + "@tripmate.test";
        return userRepo.save(new UserAccount(prefix, email, passwordEncoder.encode("StrongPass!2026")));
    }

    @Test
    void newQuotaUsesAiDefaultCreditsNotHardcoded20AndDailyPaidLimitIsEnforced() {
        UserAccount user = createFreshUserWithoutQuota("pay-cfg");
        assertThat(quotaRepo.findById(user.getId())).isEmpty();

        var o1 = paymentService.createOrder(user.getId(), "PACK_SMALL", "SANDBOX_QR", "pay-1-" + UUID.randomUUID());
        paymentService.confirmSandboxPayment(user.getId(), o1.orderCode(), "SUCCESS", o1.signatureHash());

        int expectedAfterFirst = aiProperties.getDefaultCredits() + 15;
        assertThat(quotaRepo.findById(user.getId()).orElseThrow().getCreditsRemaining())
            .isEqualTo(expectedAfterFirst);

        var o2 = paymentService.createOrder(user.getId(), "PACK_SMALL", "SANDBOX_QR", "pay-2-" + UUID.randomUUID());
        paymentService.confirmSandboxPayment(user.getId(), o2.orderCode(), "SUCCESS", o2.signatureHash());

        var o3 = paymentService.createOrder(user.getId(), "PACK_SMALL", "SANDBOX_QR", "pay-3-" + UUID.randomUUID());
        assertThatThrownBy(() -> paymentService.confirmSandboxPayment(user.getId(), o3.orderCode(), "SUCCESS", o3.signatureHash()))
            .isInstanceOf(ResponseStatusException.class)
            .satisfies(ex -> assertThat(((ResponseStatusException) ex).getStatusCode()).isEqualTo(HttpStatus.TOO_MANY_REQUESTS));
    }

    @Test
    void failFastWhenSandboxEnabledWithoutSecretOutsideTestProfile() {
        MockEnvironment prodEnv = new MockEnvironment();
        prodEnv.setActiveProfiles("postgres");
        assertThatThrownBy(() -> new PaymentSandboxService(
            null, null, null, null, null, aiUsageService, prodEnv, true, 5, 10, ""
        )).isInstanceOf(IllegalStateException.class)
          .hasMessageContaining("PAYMENT_SANDBOX_SECRET");
    }

    @Test
    void freeTrialGrantIsCreatedOnceRegardlessOfOrderAiFirstOrBuyFirst() {
        // (a) AI first, then buy
        UserAccount uA = createFreshUserWithoutQuota("g6-ai-first");
        int aiInit = aiUsageService.getQuotaStatus(uA.getId()).creditsRemaining();
        var oA = paymentService.createOrder(uA.getId(), "PACK_SMALL", "SANDBOX_QR", "g6-a-" + UUID.randomUUID());
        paymentService.confirmSandboxPayment(uA.getId(), oA.orderCode(), "SUCCESS", oA.signatureHash());
        assertThat(quotaRepo.findById(uA.getId()).orElseThrow().getCreditsRemaining()).isEqualTo(aiInit + 15);
        assertThat(aiUsageService.listTransactions(uA.getId()).stream()
            .filter(t -> "FREE_TRIAL".equals(t.referenceId())).count()).isEqualTo(1);

        // (b) Buy first, then AI
        UserAccount uB = createFreshUserWithoutQuota("g6-buy-first");
        var oB = paymentService.createOrder(uB.getId(), "PACK_SMALL", "SANDBOX_QR", "g6-b-" + UUID.randomUUID());
        paymentService.confirmSandboxPayment(uB.getId(), oB.orderCode(), "SUCCESS", oB.signatureHash());
        int afterBuy = aiUsageService.getQuotaStatus(uB.getId()).creditsRemaining();
        assertThat(afterBuy).isEqualTo(aiProperties.getDefaultCredits() + 15);
        assertThat(aiUsageService.listTransactions(uB.getId()).stream()
            .filter(t -> "FREE_TRIAL".equals(t.referenceId())).count()).isEqualTo(1);
    }

    @Test
    void exposesSandboxEnabledAndMaxPaidOrdersPerDay() {
        assertThat(paymentService.isSandboxEnabled()).isTrue();
        assertThat(paymentService.getMaxPaidOrdersPerDay()).isEqualTo(2);
    }
}
