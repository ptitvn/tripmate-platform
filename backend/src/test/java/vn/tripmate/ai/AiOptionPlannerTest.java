package vn.tripmate.ai;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.ActiveProfiles;
import vn.tripmate.account.AccountService;
import vn.tripmate.account.RegisterRequest;
import vn.tripmate.account.UserDto;
import vn.tripmate.ai.dto.AiOptionsResponse;
import vn.tripmate.ai.dto.TravelPreferencesRequest;
import vn.tripmate.ai.prompt.PromptBuilder;
import vn.tripmate.ai.provider.LlmClient;
import vn.tripmate.ai.provider.LlmCompletionResult;
import vn.tripmate.ai.service.AiOptionPlannerService;
import vn.tripmate.ai.service.AiUsageService;
import vn.tripmate.ai.validation.AiResponseValidator;
import vn.tripmate.exception.BusinessException;
import vn.tripmate.exception.ResourceNotFoundException;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
class AiOptionPlannerTest {

    static final AtomicBoolean FAIL_NEXT_LLM = new AtomicBoolean(false);
    static final AtomicInteger LLM_CALL_COUNT = new AtomicInteger(0);

    @TestConfiguration
    static class MockLlmConfig {
        @Bean
        @Primary
        LlmClient mockLlmClient() {
            return (systemInstruction, userPrompt) -> {
                LLM_CALL_COUNT.incrementAndGet();
                if (FAIL_NEXT_LLM.compareAndSet(true, false)) {
                    throw new BusinessException(HttpStatus.BAD_GATEWAY, "AI_PROVIDER_ERROR", "Simulated LLM error");
                }
                String json = """
                    {
                      "destination": "Ninh Bình",
                      "options": [
                        {
                          "optionId": "opt-1",
                          "title": "Nghỉ dưỡng yên tĩnh bên sông Ngô Đồng",
                          "description": "Hành trình chậm rãi, tránh đám đông, ưu tiên thiên nhiên.",
                          "travelStyle": "Nghỉ dưỡng & Chữa lành",
                          "pace": "Thư giãn",
                          "restLevel": "Nhiều thời gian nghỉ (4h/ngày)",
                          "highlights": ["Tam Cốc sáng sớm", "Homestay ven đồng lúa", "Trà chiều ngắm hoàng hôn"],
                          "budgetBreakdown": {
                            "accommodation": 1600000,
                            "transportation": 600000,
                            "food": 900000,
                            "attractions": 400000,
                            "entertainment": 100000,
                            "shopping": 150000,
                            "other": 100000,
                            "reserve": 350000
                          },
                          "suggestedActivities": ["Đi thuyền Tam Cốc", "Đạp xe làng quê", "Thưởng thức cơm cháy"],
                          "dailyOverview": ["Ngày 1: Đến Ninh Bình nhận phòng và nghỉ ngơi", "Ngày 2: Khám phá Tam Cốc sáng sớm", "Ngày 3: Cà phê thư giãn và trở về"],
                          "advantages": ["Yên tĩnh đúng gu hướng nội", "Chi phí hợp lý"],
                          "tradeOffs": ["Ít điểm check-in sôi động"],
                          "matchingReasons": ["Khớp sở thích thiên nhiên và nhịp độ thư giãn"],
                          "warnings": ["Chi phí chỉ mang tính ước tính tham khảo"]
                        },
                        {
                          "optionId": "opt-2",
                          "title": "Khám phá di sản Tràng An & Hang Múa",
                          "description": "Cân bằng giữa văn hóa lịch sử và cảnh quan núi đá vôi.",
                          "travelStyle": "Khám phá & Văn hóa",
                          "pace": "Cân bằng",
                          "restLevel": "Nghỉ trưa linh hoạt",
                          "highlights": ["Quần thể Tràng An", "Cố đô Hoa Lư", "Hang Múa chiều muộn"],
                          "budgetBreakdown": {
                            "accommodation": 1800000,
                            "transportation": 700000,
                            "food": 1100000,
                            "attractions": 700000,
                            "entertainment": 200000,
                            "shopping": 200000,
                            "other": 100000,
                            "reserve": 400000
                          },
                          "suggestedActivities": ["Thuyền Tràng An", "Tham quan Hoa Lư", "Leo đỉnh Hang Múa"],
                          "dailyOverview": ["Ngày 1: Cố đô Hoa Lư", "Ngày 2: Tràng An & Hang Múa", "Ngày 3: Chợ địa phương và về"],
                          "advantages": ["Trải nghiệm trọn vẹn di sản", "Lịch trình hợp lý"],
                          "tradeOffs": ["Di chuyển nhiều hơn phương án 1"],
                          "matchingReasons": ["Phù hợp nhóm thích thiên nhiên kết hợp văn hóa"],
                          "warnings": ["Nên kiểm tra giờ mở cửa bến thuyền trước khi đi"]
                        },
                        {
                          "optionId": "opt-3",
                          "title": "Ẩm thực bản địa & Eco-Retreat cao cấp",
                          "description": "Tập trung trải nghiệm resort xanh và ẩm thực đặc sản địa phương.",
                          "travelStyle": "Ẩm thực & Nghỉ dưỡng cao cấp",
                          "pace": "Thư giãn",
                          "restLevel": "Nghỉ dưỡng tối đa",
                          "highlights": ["Eco-Resort biệt lập", "Đặc sản dê núi & ẩm thực quê", "Spa thảo mộc"],
                          "budgetBreakdown": {
                            "accommodation": 3600000,
                            "transportation": 900000,
                            "food": 1500000,
                            "attractions": 400000,
                            "entertainment": 500000,
                            "shopping": 300000,
                            "other": 200000,
                            "reserve": 600000
                          },
                          "suggestedActivities": ["Nghỉ dưỡng resort", "Food tour đặc sản", "Đạp xe chiều"],
                          "dailyOverview": ["Ngày 1: Check-in resort & ẩm thực tối", "Ngày 2: Đầm Vân Long & spa", "Ngày 3: Brunch và trở về"],
                          "advantages": ["Chất lượng lưu trú cao", "Không gian riêng tư"],
                          "tradeOffs": ["Chi phí cao hơn ngân sách mục tiêu"],
                          "matchingReasons": ["Phù hợp ưu tiên nghỉ dưỡng và ẩm thực"],
                          "warnings": ["Dự kiến vượt ngân sách 6.000.000 VND"]
                        }
                      ]
                    }
                    """;
                return new LlmCompletionResult(json, "mock-gemini", "gemini-2.5-flash", 420, 980, 120L);
            };
        }
    }

    @Autowired private AccountService accountService;
    @Autowired private AiOptionPlannerService optionPlanner;
    @Autowired private AiUsageService usageService;
    @Autowired private PromptBuilder promptBuilder;
    @Autowired private AiResponseValidator validator;

    private TravelPreferencesRequest sampleRequest(String idemKey) {
        return new TravelPreferencesRequest(
            "Hà Nội",
            "Ninh Bình",
            false,
            LocalDate.of(2026, 12, 20),
            LocalDate.of(2026, 12, 22),
            2,
            6_000_000L,
            3_000_000L,
            "Người yêu",
            0,
            0,
            "Hướng nội, ưu tiên yên tĩnh",
            List.of("Thiên nhiên", "Ẩm thực", "Nghỉ dưỡng"),
            "",
            "Thư giãn",
            "Yên tĩnh",
            "Ưu tiên nghỉ trưa",
            "Cân đối",
            List.of("Lưu trú", "Ẩm thực"),
            true,
            List.of("Homestay", "Resort"),
            List.of("Ô tô"),
            "Cơm cháy, đặc sản địa phương",
            false,
            "",
            "",
            "Tam Cốc",
            "Nơi quá ồn ào",
            "Muốn không gian riêng tư",
            idemKey
        );
    }

    private UserDto createTestUser() {
        String unique = UUID.randomUUID().toString().substring(0, 8);
        return accountService.register(new RegisterRequest("Tester " + unique, "user_" + unique + "@tripmate.vn", "Password123!"));
    }

    @Test
    void promptBuilderPersonalizesAndIsolatesUserInput() {
        TravelPreferencesRequest req = sampleRequest("idem-prompt");
        String sys = promptBuilder.buildSystemInstructions();
        String usr = promptBuilder.buildUserPrompt(req);

        assertTrue(sys.contains("ĐÚNG 3 phương án"));
        assertTrue(sys.contains("<user_input>"));
        assertTrue(usr.contains("Ninh Bình"));
        assertTrue(usr.contains("Hướng nội, ưu tiên yên tĩnh"));
        assertTrue(usr.contains("Tam Cốc"));
        assertTrue(usr.contains("Nơi quá ồn ào"));
    }

    @Test
    void validationFailureDoesNotConsumeCredits() {
        UserDto user = createTestUser();
        int before = usageService.getQuotaStatus(user.id()).creditsRemaining();

        TravelPreferencesRequest invalid = new TravelPreferencesRequest(
            "Hà Nội", "Đà Lạt", false,
            LocalDate.of(2026, 12, 25), LocalDate.of(2026, 12, 20), // reversed dates
            2, 5_000_000L, 2_500_000L,
            "Bạn bè", 0, 0, null, List.of(), null, null, null, null, null,
            List.of(), false, List.of(), List.of(), null, false, null, null, null, null, null, null
        );

        BusinessException ex = assertThrows(BusinessException.class, () -> optionPlanner.generateThreeOptions(user.id(), invalid));
        assertEquals("INVALID_DATES", ex.getCode());
        assertEquals(before, usageService.getQuotaStatus(user.id()).creditsRemaining());
    }

    @Test
    void generatesThreeValidatedOptionsRecalculatesBudgetSupportsIdempotencyAndSelection() {
        UserDto userA = createTestUser();
        UserDto userB = createTestUser();
        int initialCredits = usageService.getQuotaStatus(userA.id()).creditsRemaining();

        String idemKey = "idem-" + UUID.randomUUID();
        int callsBefore = LLM_CALL_COUNT.get();

        AiOptionsResponse res = optionPlanner.generateThreeOptions(userA.id(), sampleRequest(idemKey));

        assertNotNull(res.generationId());
        assertEquals(3, res.options().size());
        assertEquals("VND", res.currency());
        assertEquals(3, res.durationDays());
        assertEquals(2, res.travelerCount());
        // Recalculated integer VND sums:
        // opt-1: 1600k + 600k + 900k + 400k + 100k + 150k + 100k + 350k = 4,200,000
        assertEquals(4_200_000L, res.options().get(0).estimatedTotalCost());
        assertEquals(2_100_000L, res.options().get(0).estimatedCostPerPerson());
        // opt-3: 3600k + 900k + 1500k + 400k + 500k + 300k + 200k + 600k = 8,000,000 > 6,000,000 -> budgetExceeded=true
        assertEquals(8_000_000L, res.options().get(2).estimatedTotalCost());
        assertTrue(res.budgetExceeded());
        assertNotNull(res.budgetWarning());
        assertEquals(initialCredits - 1, usageService.getQuotaStatus(userA.id()).creditsRemaining());

        // Idempotency: calling again with same key returns cached result with 0 extra LLM call and 0 extra credit
        AiOptionsResponse dup = optionPlanner.generateThreeOptions(userA.id(), sampleRequest(idemKey));
        assertEquals(res.generationId(), dup.generationId());
        assertEquals(callsBefore + 1, LLM_CALL_COUNT.get());
        assertEquals(initialCredits - 1, usageService.getQuotaStatus(userA.id()).creditsRemaining());

        // Select favorite option
        AiOptionsResponse selected = optionPlanner.selectOption(userA.id(), res.generationId(), "opt-2");
        assertEquals("opt-2", selected.selectedOptionId());

        // Authorization: User B cannot view or select User A's generation
        assertThrows(ResourceNotFoundException.class, () -> optionPlanner.getGeneration(userB.id(), res.generationId()));
        assertThrows(ResourceNotFoundException.class, () -> optionPlanner.selectOption(userB.id(), res.generationId(), "opt-1"));
    }

    @Test
    void providerErrorRefundsReservedCredit() {
        UserDto user = createTestUser();
        int before = usageService.getQuotaStatus(user.id()).creditsRemaining();

        FAIL_NEXT_LLM.set(true);
        BusinessException ex = assertThrows(
            BusinessException.class,
            () -> optionPlanner.generateThreeOptions(user.id(), sampleRequest("idem-fail-" + UUID.randomUUID()))
        );
        assertEquals("AI_PROVIDER_ERROR", ex.getCode());
        assertEquals(before, usageService.getQuotaStatus(user.id()).creditsRemaining());
    }

    @Test
    void concurrentCreditReservationsAreConsistent() throws Exception {
        UserDto user = createTestUser();
        int before = usageService.getQuotaStatus(user.id()).creditsRemaining();

        ExecutorService pool = Executors.newFixedThreadPool(3);
        try {
            List<Callable<Integer>> tasks = List.of(
                () -> usageService.reserveCreditOrThrow(user.id()),
                () -> usageService.reserveCreditOrThrow(user.id()),
                () -> usageService.reserveCreditOrThrow(user.id())
            );
            List<Future<Integer>> futures = pool.invokeAll(tasks);
            for (Future<Integer> f : futures) {
                assertNotNull(f.get());
            }
        } finally {
            pool.shutdownNow();
        }

        assertEquals(before - 3, usageService.getQuotaStatus(user.id()).creditsRemaining());
    }

    @Test
    void validatorRejectsInvalidOptionCount() {
        String twoOptions = "{\"destination\":\"Đà Lạt\",\"options\":[{\"optionId\":\"1\",\"title\":\"A\",\"budgetBreakdown\":{\"food\":100000}}]}";
        BusinessException ex = assertThrows(
            BusinessException.class,
            () -> validator.parseAndValidate(twoOptions, sampleRequest(null), 3)
        );
        assertEquals("AI_INVALID_OPTIONS_COUNT", ex.getCode());
    }
}
