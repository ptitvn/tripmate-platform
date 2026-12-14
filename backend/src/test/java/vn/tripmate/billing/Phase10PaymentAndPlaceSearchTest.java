package vn.tripmate.billing;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.web.server.ResponseStatusException;
import vn.tripmate.account.UserAccount;
import vn.tripmate.account.UserRepository;
import vn.tripmate.ai.entity.AiUserQuota;
import vn.tripmate.ai.repository.AiUserQuotaRepository;
import vn.tripmate.billing.service.PaymentSandboxService;
import vn.tripmate.destination.service.PlaceSearchService;

@SpringBootTest(properties = {
    "tripmate.places.external-enabled=false",
    "tripmate.payment.sandbox-enabled=true"
})
@ActiveProfiles("test")
class Phase10PaymentAndPlaceSearchTest {

    @Autowired private PlaceSearchService placeSearchService;
    @Autowired private PaymentSandboxService paymentSandboxService;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private AiUserQuotaRepository quotaRepository;

    @Test
    void globalPlaceSearchSupportsDiacriticInsensitiveQueryAndFallbackUrl() {
        PlaceSearchService.GlobalSearchResponse res = placeSearchService.search("da lat", "ALL", 20);
        assertThat(res.query()).isEqualTo("da lat");
        assertThat(res.googleMapsSearchUrl()).contains("google.com/maps/search");
        assertThat(res.databaseResults()).isNotNull();

        PlaceSearchService.GlobalSearchResponse externalQuery = placeSearchService.search("đài tưởng niệm tuyên quang", "ALL", 10);
        assertThat(externalQuery.googleMapsSearchUrl()).contains("google.com/maps/search");
    }

    @Test
    void sandboxPaymentCheckoutEnforcesSignatureOwnershipAndIdempotentCreditGrant() {
        UserAccount buyer = ensureUser("buyer-p10@tripmate.test");
        UserAccount other = ensureUser("other-p10@tripmate.test");
        int initialCredits = quotaRepository.findById(buyer.getId()).map(AiUserQuota::getCreditsRemaining).orElse(20);

        List<PaymentSandboxService.CreditPackageDto> packages = paymentSandboxService.listActivePackages();
        assertThat(packages).hasSize(3);

        // 1. Create order with idempotency key (server-side price/credits lookup)
        PaymentSandboxService.PaymentOrderDto order =
            paymentSandboxService.createOrder(buyer.getId(), "PACK_SMALL", "SANDBOX_QR", "p10-idemp-001");
        assertThat(order.credits()).isEqualTo(15);
        assertThat(order.amountVnd()).isEqualTo(19000L);
        assertThat(order.status()).isEqualTo("PENDING");
        assertThat(order.sandboxMode()).isTrue();

        // 2. Duplicate create with same idempotency key returns identical orderCode
        PaymentSandboxService.PaymentOrderDto duplicate =
            paymentSandboxService.createOrder(buyer.getId(), "PACK_SMALL", "SANDBOX_QR", "p10-idemp-001");
        assertThat(duplicate.orderCode()).isEqualTo(order.orderCode());

        // 3. Other user cannot confirm buyer's order -> 403 FORBIDDEN
        assertThatThrownBy(() ->
            paymentSandboxService.confirmSandboxPayment(other.getId(), order.orderCode(), "SUCCESS", order.signatureHash()))
            .isInstanceOf(ResponseStatusException.class)
            .satisfies(ex -> assertThat(((ResponseStatusException) ex).getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN));

        // 4. Forged HMAC signature rejected -> 400 BAD_REQUEST
        assertThatThrownBy(() ->
            paymentSandboxService.confirmSandboxPayment(buyer.getId(), order.orderCode(), "SUCCESS", "forged-signature"))
            .isInstanceOf(ResponseStatusException.class)
            .satisfies(ex -> assertThat(((ResponseStatusException) ex).getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST));

        // 5. Valid confirmation grants +15 credits atomically
        PaymentSandboxService.PaymentOrderDto paid =
            paymentSandboxService.confirmSandboxPayment(buyer.getId(), order.orderCode(), "SUCCESS", order.signatureHash());
        assertThat(paid.status()).isEqualTo("PAID");
        assertThat(paid.creditTransactionId()).isNotBlank();

        int afterFirstConfirm = quotaRepository.findById(buyer.getId()).orElseThrow().getCreditsRemaining();
        assertThat(afterFirstConfirm).isEqualTo(initialCredits + 15);

        // 6. Replay confirmation does NOT double-credit
        PaymentSandboxService.PaymentOrderDto replay =
            paymentSandboxService.confirmSandboxPayment(buyer.getId(), order.orderCode(), "SUCCESS", order.signatureHash());
        assertThat(replay.status()).isEqualTo("PAID");
        int afterReplay = quotaRepository.findById(buyer.getId()).orElseThrow().getCreditsRemaining();
        assertThat(afterReplay).isEqualTo(initialCredits + 15);

        // 7. Failed order grants 0 credits & Admin billing keeps realRevenueVnd == 0
        PaymentSandboxService.PaymentOrderDto failOrder =
            paymentSandboxService.createOrder(buyer.getId(), "PACK_STANDARD", "SANDBOX_CARD", "p10-idemp-fail");
        PaymentSandboxService.PaymentOrderDto failed =
            paymentSandboxService.confirmSandboxPayment(buyer.getId(), failOrder.orderCode(), "FAILED", failOrder.signatureHash());
        assertThat(failed.status()).isEqualTo("FAILED");
        assertThat(quotaRepository.findById(buyer.getId()).orElseThrow().getCreditsRemaining()).isEqualTo(initialCredits + 15);

        PaymentSandboxService.AdminBillingSummaryDto summary = paymentSandboxService.adminGetBillingSummary("ALL", "");
        assertThat(summary.realRevenueVnd()).isZero();
        assertThat(summary.totalPaidSandboxOrders()).isGreaterThanOrEqualTo(1L);
    }

    private UserAccount ensureUser(String email) {
        return userRepository.findByEmail(email).orElseGet(() -> {
            UserAccount u = new UserAccount("Buyer P10", email, passwordEncoder.encode("Password123!"));
            return userRepository.save(u);
        });
    }
}
