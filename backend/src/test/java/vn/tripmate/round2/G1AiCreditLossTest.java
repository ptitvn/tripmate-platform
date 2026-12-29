package vn.tripmate.round2;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import vn.tripmate.account.AccountService;
import vn.tripmate.account.RegisterRequest;
import vn.tripmate.account.UserDto;
import vn.tripmate.ai.dto.TravelPreferencesRequest;
import vn.tripmate.ai.entity.AiOptionGeneration;
import vn.tripmate.ai.provider.LlmClient;
import vn.tripmate.ai.provider.LlmCompletionResult;
import vn.tripmate.ai.repository.AiOptionGenerationRepository;
import vn.tripmate.ai.service.AiOptionPlannerService;
import vn.tripmate.ai.service.AiUsageService;
import vn.tripmate.exception.BusinessException;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

@SpringBootTest
@ActiveProfiles("test")
class G1AiCreditLossTest {

    @Autowired private AccountService accounts;
    @Autowired private AiOptionPlannerService planner;
    @Autowired private AiUsageService usageService;
    @Autowired private AiOptionGenerationRepository generationRepo;
    @MockitoBean private LlmClient llmClient;

    private static final String VALID_OPTIONS_JSON = """
        {"destination":"Đà Lạt","options":[
          {"optionId":"opt-1","title":"Nghỉ dưỡng","description":"Nhẹ nhàng","travelStyle":"Nghỉ dưỡng","pace":"Thư giãn","restLevel":"Cao","highlights":["Hồ"],"budgetBreakdown":{"accommodation":1200000,"transportation":600000,"food":800000,"attractions":300000,"entertainment":100000,"shopping":100000,"other":100000,"reserve":300000},"suggestedActivities":["Dạo hồ"],"dailyOverview":["N1","N2"],"advantages":["Êm"],"tradeOffs":["Ít điểm"],"matchingReasons":["Hợp"],"warnings":[]},
          {"optionId":"opt-2","title":"Ẩm thực","description":"Ăn ngon","travelStyle":"Ẩm thực","pace":"Cân bằng","restLevel":"Vừa","highlights":["Chợ đêm"],"budgetBreakdown":{"accommodation":1200000,"transportation":600000,"food":1200000,"attractions":300000,"entertainment":100000,"shopping":100000,"other":100000,"reserve":300000},"suggestedActivities":["Chợ đêm"],"dailyOverview":["N1","N2"],"advantages":["Ngon"],"tradeOffs":["Đông"],"matchingReasons":["Hợp"],"warnings":[]},
          {"optionId":"opt-3","title":"Văn hóa","description":"Bảo tàng","travelStyle":"Văn hóa","pace":"Cân bằng","restLevel":"Vừa","highlights":["Bảo tàng"],"budgetBreakdown":{"accommodation":1000000,"transportation":500000,"food":700000,"attractions":400000,"entertainment":100000,"shopping":100000,"other":100000,"reserve":200000},"suggestedActivities":["Bảo tàng"],"dailyOverview":["N1","N2"],"advantages":["Rẻ"],"tradeOffs":["Ít cafe"],"matchingReasons":["Hợp"],"warnings":[]}
        ]}
        """;

    private UserDto register(String prefix) {
        return accounts.register(new RegisterRequest(
            prefix, prefix + "-" + UUID.randomUUID().toString().substring(0, 8) + "@tripmate.test", "StrongPass!2026"
        ));
    }

    private TravelPreferencesRequest req(String idemKey) {
        return new TravelPreferencesRequest(
            "TP. Hồ Chí Minh", "Đà Lạt", false,
            LocalDate.now().plusDays(10), LocalDate.now().plusDays(11),
            2, 5_000_000L, 2_500_000L, "Bạn bè", 0, 0, "Linh hoạt",
            List.of("Thiên nhiên"), null, "Thư giãn", "Yên tĩnh", "", "Cân đối",
            List.of("Lưu trú"), true, List.of("Homestay"), List.of("Ô tô"), "", false, null, null, null, null, null,
            idemKey
        );
    }

    @Test
    void retryingFailedIdempotencyKeyMustNeverLoseCreditOrThrowConstraintError() {
        UserDto user = register("g1-retry");
        int initial = usageService.getQuotaStatus(user.id()).creditsRemaining();
        String idemKey = "g1-fail-" + UUID.randomUUID();

        java.util.concurrent.atomic.AtomicBoolean shouldFail = new java.util.concurrent.atomic.AtomicBoolean(true);
        when(llmClient.generateJson(anyString(), anyString())).thenAnswer(inv -> {
            if (shouldFail.get()) throw new RuntimeException("Simulated provider outage");
            return new LlmCompletionResult(VALID_OPTIONS_JSON, "gemini", "gemini-2.5-flash", 100, 200, 150L);
        });

        // First call fails and refunds
        assertThatThrownBy(() -> planner.generateThreeOptions(user.id(), req(idemKey)))
            .isInstanceOf(BusinessException.class);
        assertThat(usageService.getQuotaStatus(user.id()).creditsRemaining()).isEqualTo(initial);

        // Second call with SAME idempotencyKey succeeds -> MUST NOT lose extra credit or crash on unique constraint!
        shouldFail.set(false);

        var res = planner.generateThreeOptions(user.id(), req(idemKey));
        assertThat(res.options()).hasSize(3);
        assertThat(usageService.getQuotaStatus(user.id()).creditsRemaining()).isEqualTo(initial - 1);
    }

    @Test
    void pendingSameIdempotencyKeyReturns409WithoutChargingCredit() {
        UserDto user = register("g1-pend");
        int initial = usageService.getQuotaStatus(user.id()).creditsRemaining();
        String idemKey = "g1-pending-" + UUID.randomUUID();

        generationRepo.saveAndFlush(new AiOptionGeneration(
            UUID.randomUUID().toString(), user.id(), idemKey, "Đà Lạt",
            LocalDate.now().plusDays(10), LocalDate.now().plusDays(11), 2, 2, 5_000_000L,
            "{}", "v1", "gemini", "gemini-2.5-flash", 1
        ));

        assertThatThrownBy(() -> planner.generateThreeOptions(user.id(), req(idemKey)))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getCode()).isEqualTo("AI_REQUEST_IN_PROGRESS"));
        assertThat(usageService.getQuotaStatus(user.id()).creditsRemaining()).isEqualTo(initial);
    }

    @Test
    void refundCreditIsIdempotentPerReferenceId() {
        UserDto user = register("g1-refund");
        int initial = usageService.getQuotaStatus(user.id()).creditsRemaining();
        String refId = "g1-ref-" + UUID.randomUUID();

        usageService.reserveCreditOrThrow(user.id(), 1, refId);
        assertThat(usageService.getQuotaStatus(user.id()).creditsRemaining()).isEqualTo(initial - 1);

        usageService.refundCredit(user.id(), 1, refId);
        usageService.refundCredit(user.id(), 1, refId); // duplicate refund MUST no-op

        assertThat(usageService.getQuotaStatus(user.id()).creditsRemaining()).isEqualTo(initial);
        long refundCount = usageService.listTransactions(user.id()).stream()
            .filter(tx -> "REFUND".equals(tx.transactionType()) && refId.equals(tx.referenceId()))
            .count();
        assertThat(refundCount).isEqualTo(1);
    }
}
