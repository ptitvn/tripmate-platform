package vn.tripmate.round2;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import vn.tripmate.account.AccountService;
import vn.tripmate.account.RegisterRequest;
import vn.tripmate.account.UserDto;
import vn.tripmate.ai.config.AiProperties;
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
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

@SpringBootTest
@ActiveProfiles("test")
class G2AiDailyLimitConcurrencyTest {

    @Autowired private AccountService accounts;
    @Autowired private AiOptionPlannerService planner;
    @Autowired private AiOptionGenerationRepository generationRepo;
    @Autowired private AiUsageService usageService;
    @Autowired private AiProperties props;
    @MockitoBean private LlmClient llmClient;

    private static final String VALID_OPTIONS_JSON = """
        {"destination":"Đà Lạt","options":[
          {"optionId":"opt-1","title":"Nghỉ dưỡng","description":"Nhẹ nhàng","travelStyle":"Nghỉ dưỡng","pace":"Thư giãn","restLevel":"Cao","highlights":["Hồ"],"budgetBreakdown":{"accommodation":1200000,"transportation":600000,"food":800000,"attractions":300000,"entertainment":100000,"shopping":100000,"other":100000,"reserve":300000},"suggestedActivities":["Dạo hồ"],"dailyOverview":["N1","N2"],"advantages":["Êm"],"tradeOffs":["Ít điểm"],"matchingReasons":["Hợp"],"warnings":[]},
          {"optionId":"opt-2","title":"Ẩm thực","description":"Ăn ngon","travelStyle":"Ẩm thực","pace":"Cân bằng","restLevel":"Vừa","highlights":["Chợ đêm"],"budgetBreakdown":{"accommodation":1200000,"transportation":600000,"food":1200000,"attractions":300000,"entertainment":100000,"shopping":100000,"other":100000,"reserve":300000},"suggestedActivities":["Chợ đêm"],"dailyOverview":["N1","N2"],"advantages":["Ngon"],"tradeOffs":["Đông"],"matchingReasons":["Hợp"],"warnings":[]},
          {"optionId":"opt-3","title":"Văn hóa","description":"Bảo tàng","travelStyle":"Văn hóa","pace":"Cân bằng","restLevel":"Vừa","highlights":["Bảo tàng"],"budgetBreakdown":{"accommodation":1000000,"transportation":500000,"food":700000,"attractions":400000,"entertainment":100000,"shopping":100000,"other":100000,"reserve":200000},"suggestedActivities":["Bảo tàng"],"dailyOverview":["N1","N2"],"advantages":["Rẻ"],"tradeOffs":["Ít cafe"],"matchingReasons":["Hợp"],"warnings":[]}
        ]}
        """;

    @Test
    void parallelRequestsWithOneRemainingDailySlotAllowOnlyOne() throws Exception {
        String email = "g2-" + UUID.randomUUID().toString().substring(0, 8) + "@tripmate.test";
        UserDto user = accounts.register(new RegisterRequest("G2 User", email, "StrongPass!2026"));

        int limit = props.getDailyRequestLimit();
        // Seed (limit - 1) existing records so EXACTLY 1 daily slot remains
        for (int i = 0; i < limit - 1; i++) {
            AiOptionGeneration g = new AiOptionGeneration(
                UUID.randomUUID().toString(), user.id(), "seed-" + i, "Đà Lạt",
                LocalDate.now().plusDays(5), LocalDate.now().plusDays(6), 2, 2, 5_000_000L,
                "{}", "v1", "gemini", "gemini-2.5-flash", 1
            );
            g.markSucceeded("Đà Lạt", "{}", 10, 10, 50L);
            generationRepo.saveAndFlush(g);
        }

        when(llmClient.generateJson(anyString(), anyString())).thenAnswer(inv -> {
            Thread.sleep(150);
            return new LlmCompletionResult(VALID_OPTIONS_JSON, "gemini", "gemini-2.5-flash", 100, 200, 150L);
        });

        int initialCredits = usageService.getQuotaStatus(user.id()).creditsRemaining();
        int threads = 5;
        ExecutorService pool = Executors.newFixedThreadPool(threads);
        CountDownLatch ready = new CountDownLatch(threads);
        CountDownLatch go = new CountDownLatch(1);
        AtomicInteger succeeded = new AtomicInteger(0);
        AtomicInteger rateLimited = new AtomicInteger(0);

        List<Future<?>> futures = new java.util.ArrayList<>();
        for (int i = 0; i < threads; i++) {
            String key = "g2-conc-" + i + "-" + UUID.randomUUID();
            futures.add(pool.submit(() -> {
                ready.countDown();
                try { go.await(5, TimeUnit.SECONDS); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
                try {
                    planner.generateThreeOptions(user.id(), new TravelPreferencesRequest(
                        "TP. Hồ Chí Minh", "Đà Lạt", false,
                        LocalDate.now().plusDays(10), LocalDate.now().plusDays(11),
                        2, 5_000_000L, 2_500_000L, "Bạn bè", 0, 0, "Linh hoạt",
                        List.of("Thiên nhiên"), null, "Thư giãn", "Yên tĩnh", "", "Cân đối",
                        List.of("Lưu trú"), true, List.of("Homestay"), List.of("Ô tô"), "", false, null, null, null, null, null,
                        key
                    ));
                    succeeded.incrementAndGet();
                } catch (BusinessException ex) {
                    if ("AI_DAILY_LIMIT_EXCEEDED".equals(ex.getCode())) {
                        rateLimited.incrementAndGet();
                    }
                }
            }));
        }
        ready.await(5, TimeUnit.SECONDS);
        go.countDown();
        for (Future<?> f : futures) f.get(15, TimeUnit.SECONDS);
        pool.shutdown();

        assertThat(succeeded.get()).isEqualTo(1);
        assertThat(rateLimited.get()).isEqualTo(threads - 1);
        assertThat(usageService.getQuotaStatus(user.id()).creditsRemaining()).isEqualTo(initialCredits - 1);
    }
}
