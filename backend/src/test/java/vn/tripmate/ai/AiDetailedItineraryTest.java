package vn.tripmate.ai;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import vn.tripmate.account.AccountService;
import vn.tripmate.account.RegisterRequest;
import vn.tripmate.account.UserDto;
import vn.tripmate.ai.dto.*;
import vn.tripmate.ai.entity.AiUserQuota;
import vn.tripmate.ai.prompt.PromptBuilder;
import vn.tripmate.ai.provider.LlmClient;
import vn.tripmate.ai.provider.LlmCompletionResult;
import vn.tripmate.ai.repository.AiUserQuotaRepository;
import vn.tripmate.ai.service.AiDetailedItineraryService;
import vn.tripmate.ai.service.AiOptionPlannerService;
import vn.tripmate.ai.service.AiUsageService;
import vn.tripmate.ai.validation.ItineraryValidationService;
import vn.tripmate.exception.BusinessException;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@SpringBootTest
@ActiveProfiles("test")
class AiDetailedItineraryTest {

    @Autowired private AiOptionPlannerService optionPlanner;
    @Autowired private AiDetailedItineraryService itineraryService;
    @Autowired private AiUsageService usageService;
    @Autowired private AiUserQuotaRepository quotaRepo;
    @Autowired private AccountService accounts;
    @Autowired private PromptBuilder promptBuilder;
    @Autowired private ItineraryValidationService validationService;

    @MockitoBean private LlmClient llmClient;

    private Long userAId;
    private Long userBId;

    @BeforeEach
    void setUp() {
        Mockito.reset(llmClient);
        String suffix = UUID.randomUUID().toString().substring(0, 8);
        UserDto a = accounts.register(new RegisterRequest("Phase2 User A", "p2a-" + suffix + "@tripmate.local", "Pass12345!"));
        UserDto b = accounts.register(new RegisterRequest("Phase2 User B", "p2b-" + suffix + "@tripmate.local", "Pass12345!"));
        this.userAId = a.id();
        this.userBId = b.id();
    }

    /** Case 1: Người dùng thích không gian yên tĩnh (Đà Lạt 3N2Đ, 2 người, 6M VND) + Reuse 0 credit + Anti double-counting */
    @Test
    void case1_quietDalatItinerary_validatesDatesBudgetAntiDoubleCountAndReusesSaved() {
        TravelPreferencesRequest req = buildPrefs("Đà Lạt", LocalDate.of(2026, 7, 10), LocalDate.of(2026, 7, 12), 2, 6_000_000L, 0, "Thư giãn", "Yên tĩnh", null);
        AiOptionsResponse gen = createMockPhase1Generation(userAId, req, "Đà Lạt", 5_600_000L);

        when(llmClient.generateJson(anyString(), anyString()))
            .thenReturn(new LlmCompletionResult(mock3DayDalatItineraryJson(false), "gemini", "gemini-2.5-flash", 480, 1200, 950L));

        AiItineraryResponse created = itineraryService.generateDetailedItinerary(
            userAId,
            new GenerateItineraryRequest(gen.generationId(), "opt-1", "idem-c1", false)
        );

        assertThat(created.reusedExisting()).isFalse();
        assertThat(created.durationDays()).isEqualTo(3);
        assertThat(created.days()).hasSize(3);
        assertThat(created.days().get(0).date()).isEqualTo("2026-07-10");
        assertThat(created.days().get(2).date()).isEqualTo("2026-07-12");
        // Accommodation (1,800,000) is NOT double-counted even though Day 1 has a "Lưu trú" check-in activity with 900,000
        assertThat(created.budgetBreakdown().accommodation()).isEqualTo(1_800_000L);
        assertThat(created.budgetBreakdown().overBudget()).isFalse();
        assertThat(created.estimatedTotalCost()).isEqualTo(
            created.budgetBreakdown().accommodation()
                + created.budgetBreakdown().outboundTransport()
                + created.budgetBreakdown().localTransport()
                + created.budgetBreakdown().food()
                + created.budgetBreakdown().attractions()
                + created.budgetBreakdown().entertainment()
                + created.budgetBreakdown().shopping()
                + created.budgetBreakdown().other()
                + created.budgetBreakdown().reserve()
        );
        // No fabricated coordinates
        assertThat(created.days().get(0).activities().get(0).latitude()).isNull();
        assertThat(created.days().get(0).activities().get(0).verificationStatus()).isEqualTo("UNVERIFIED");
        // 10 default - 1 (Phase 1) - 2 (Phase 2) = 7 credits
        assertThat(created.creditsRemaining()).isEqualTo(7);

        // Second call without regenerate -> reuses saved itinerary with 0 extra credit & 0 extra LLM call
        AiItineraryResponse reused = itineraryService.generateDetailedItinerary(
            userAId,
            new GenerateItineraryRequest(gen.generationId(), "opt-1", "idem-c1-second", false)
        );
        assertThat(reused.reusedExisting()).isTrue();
        assertThat(reused.itineraryId()).isEqualTo(created.itineraryId());
        assertThat(usageService.getQuotaStatus(userAId).creditsRemaining()).isEqualTo(7);

        // Read endpoints (0 credit)
        assertThat(itineraryService.getItinerary(userAId, created.itineraryId()).title()).isEqualTo(created.title());
        assertThat(itineraryService.listByGeneration(userAId, gen.generationId())).hasSize(1);
    }

    /** Case 2: Nhóm bạn sôi động (Đà Nẵng 4N3Đ, 4 người, 12M VND) */
    @Test
    void case2_livelyGroupDanang_calculatesGroupAndPerPersonCostAccurately() {
        TravelPreferencesRequest req = buildPrefs("Đà Nẵng", LocalDate.of(2026, 8, 1), LocalDate.of(2026, 8, 4), 4, 12_000_000L, 0, "Năng động", "Náo nhiệt", null);
        AiOptionsResponse gen = createMockPhase1Generation(userAId, req, "Đà Nẵng", 11_500_000L);

        when(llmClient.generateJson(anyString(), anyString()))
            .thenReturn(new LlmCompletionResult(mock4DayDanangItineraryJson(), "gemini", "gemini-2.5-flash", 520, 1450, 1100L));

        AiItineraryResponse res = itineraryService.generateDetailedItinerary(
            userAId,
            new GenerateItineraryRequest(gen.generationId(), "opt-2", "idem-c2", false)
        );

        assertThat(res.durationDays()).isEqualTo(4);
        assertThat(res.travelerCount()).isEqualTo(4);
        assertThat(res.estimatedCostPerPerson()).isEqualTo(Math.round(res.estimatedTotalCost() / 4.0));
        assertThat(res.budgetBreakdown().dailyTotals()).hasSize(4);
        assertThat(res.budgetBreakdown().categoryBreakdown()).hasSize(9);
    }

    /** Case 3: Gia đình có trẻ em + dị ứng thực phẩm (Nha Trang 3N2Đ) + Phát hiện trùng giờ (Time Overlap) */
    @Test
    void case3_familyWithChildrenAndDietary_emitsSafetyWarningsAndDetectsTimeOverlap() {
        TravelPreferencesRequest req = buildPrefs("Nha Trang", LocalDate.of(2026, 9, 5), LocalDate.of(2026, 9, 7), 4, 14_000_000L, 2, "Thư giãn", "Ít đông đúc", "Dị ứng hải sản có vỏ");
        AiOptionsResponse gen = createMockPhase1Generation(userAId, req, "Nha Trang", 13_000_000L);

        when(llmClient.generateJson(anyString(), anyString()))
            .thenReturn(new LlmCompletionResult(mock3DayDalatItineraryJson(true), "gemini", "gemini-2.5-flash", 500, 1300, 900L));

        AiItineraryResponse res = itineraryService.generateDetailedItinerary(
            userAId,
            new GenerateItineraryRequest(gen.generationId(), "opt-1", "idem-c3", false)
        );

        List<String> warningCodes = res.warnings().stream().map(AiItineraryWarningDto::code).toList();
        assertThat(warningCodes).contains("CHILDREN_ELIGIBILITY_CHECK", "DIETARY_CONFIRMATION_REQUIRED", "TIME_OVERLAP", "UNVERIFIED_EXTERNAL_DATA");
    }

    /** Case 4: Ngân sách không khả thi -> Cảnh báo OVER_BUDGET và giữ nguyên giá trị thật */
    @Test
    void case4_infeasibleBudget_flagsOverBudgetWarningWithoutFakingCosts() {
        TravelPreferencesRequest req = buildPrefs("Phú Quốc", LocalDate.of(2026, 10, 1), LocalDate.of(2026, 10, 3), 2, 1_500_000L, 0, "Cân bằng", "Không yêu cầu", null);
        AiOptionsResponse gen = createMockPhase1Generation(userAId, req, "Phú Quốc", 4_500_000L);

        when(llmClient.generateJson(anyString(), anyString()))
            .thenReturn(new LlmCompletionResult(mock3DayDalatItineraryJson(false), "gemini", "gemini-2.5-flash", 490, 1180, 880L));

        AiItineraryResponse res = itineraryService.generateDetailedItinerary(
            userAId,
            new GenerateItineraryRequest(gen.generationId(), "opt-1", "idem-c4", false)
        );

        assertThat(res.budgetBreakdown().overBudget()).isTrue();
        assertThat(res.budgetBreakdown().remainingBudget()).isNegative();
        assertThat(res.warnings().stream().map(AiItineraryWarningDto::code)).contains("OVER_BUDGET");
    }

    /** Case 5: Dữ liệu AI không hợp lệ -> Tối đa 1 lần repair, trả lỗi 502 và hoàn đủ 2 Credits */
    @Test
    void case5_invalidAiJson_attemptsAtMostOneRepairAndRefundsTwoCredits() {
        TravelPreferencesRequest req = buildPrefs("Huế", LocalDate.of(2026, 11, 1), LocalDate.of(2026, 11, 3), 2, 6_000_000L, 0, "Cân bằng", "Yên tĩnh", null);
        AiOptionsResponse gen = createMockPhase1Generation(userAId, req, "Huế", 5_500_000L);
        int creditsBefore = usageService.getQuotaStatus(userAId).creditsRemaining();

        when(llmClient.generateJson(anyString(), anyString()))
            .thenReturn(new LlmCompletionResult("NOT VALID JSON {{{", "gemini", "gemini-2.5-flash", 300, 50, 200L));

        assertThatThrownBy(() -> itineraryService.generateDetailedItinerary(
            userAId,
            new GenerateItineraryRequest(gen.generationId(), "opt-1", "idem-c5", false)
        ))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> {
                BusinessException be = (BusinessException) ex;
                assertThat(be.getStatus()).isEqualTo(HttpStatus.BAD_GATEWAY);
                assertThat(be.getCode()).isEqualTo("AI_ITINERARY_INVALID_RESPONSE");
            });

        // Initial call + 1 repair call = 2 calls max (no infinite retry)
        verify(llmClient, times(2)).generateJson(anyString(), anyString());
        // Full 2-credit refund verified
        assertThat(usageService.getQuotaStatus(userAId).creditsRemaining()).isEqualTo(creditsBefore);
    }

    /** Case 6: Bảo mật & phân quyền + Invalid optionId + Insufficient Credits (<2) + Concurrent Requests */
    @Test
    void case6_securityInvalidOptionInsufficientCreditsAndConcurrency() throws Exception {
        TravelPreferencesRequest req = buildPrefs("Sapa", LocalDate.of(2026, 12, 1), LocalDate.of(2026, 12, 3), 2, 7_000_000L, 0, "Cân bằng", "Yên tĩnh", null);
        AiOptionsResponse genA = createMockPhase1Generation(userAId, req, "Sapa", 6_500_000L);

        // User B cannot generate from User A's generationId -> 404
        assertThatThrownBy(() -> itineraryService.generateDetailedItinerary(
            userBId,
            new GenerateItineraryRequest(genA.generationId(), "opt-1", "idem-cross", false)
        ))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getStatus()).isEqualTo(HttpStatus.NOT_FOUND));

        // Invalid optionId -> 400
        assertThatThrownBy(() -> itineraryService.generateDetailedItinerary(
            userAId,
            new GenerateItineraryRequest(genA.generationId(), "opt-999", "idem-badopt", false)
        ))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getCode()).isEqualTo("INVALID_OPTION_ID"));

        // Insufficient credits (< 2) -> 402
        AiUserQuota quotaB = quotaRepo.findById(userBId).orElseGet(() -> quotaRepo.saveAndFlush(new AiUserQuota(userBId, 1)));
        quotaB.charge(Math.max(0, quotaB.getCreditsRemaining() - 1));
        quotaRepo.saveAndFlush(quotaB);
        assertThatThrownBy(() -> usageService.reserveCreditOrThrow(userBId, AiUsageService.DETAILED_ITINERARY_CREDIT_COST))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getCode()).isEqualTo("AI_INSUFFICIENT_CREDITS"));

        // Concurrent 2-credit reservation: User with 4 credits, 3 concurrent threads -> at most 2 succeed
        AiUserQuota quotaA = quotaRepo.findById(userAId).orElseThrow();
        int toDrain = quotaA.getCreditsRemaining() - 4;
        if (toDrain > 0) {
            quotaA.charge(toDrain);
            quotaRepo.saveAndFlush(quotaA);
        }
        ExecutorService pool = Executors.newFixedThreadPool(3);
        CountDownLatch startGate = new CountDownLatch(1);
        AtomicInteger successes = new AtomicInteger();
        List<Future<?>> futures = List.of(
            pool.submit(() -> tryReserve2(userAId, startGate, successes)),
            pool.submit(() -> tryReserve2(userAId, startGate, successes)),
            pool.submit(() -> tryReserve2(userAId, startGate, successes))
        );
        startGate.countDown();
        for (Future<?> f : futures) f.get(10, TimeUnit.SECONDS);
        pool.shutdown();

        assertThat(successes.get()).isEqualTo(2);
        assertThat(usageService.getQuotaStatus(userAId).creditsRemaining()).isZero();
    }

    private void tryReserve2(Long userId, CountDownLatch gate, AtomicInteger successes) {
        try {
            gate.await();
            usageService.reserveCreditOrThrow(userId, AiUsageService.DETAILED_ITINERARY_CREDIT_COST);
            successes.incrementAndGet();
        } catch (Exception ignored) {
        }
    }

    private AiOptionsResponse createMockPhase1Generation(Long userId, TravelPreferencesRequest req, String dest, long estCost) {
        String optsJson = """
            {
              "destination": "%s",
              "options": [
                {
                  "optionId": "opt-1",
                  "title": "Nghỉ dưỡng & Thiên nhiên yên tĩnh",
                  "description": "Hành trình chậm rãi, ưu tiên nghỉ ngơi",
                  "travelStyle": "Nghỉ dưỡng",
                  "pace": "Thư giãn",
                  "restLevel": "Nhiều thời gian nghỉ",
                  "highlights": ["Rừng thông", "Cafe sáng"],
                  "budgetBreakdown": {"accommodation": 1800000, "transportation": 800000, "food": 1200000, "attractions": 500000, "entertainment": 200000, "shopping": 200000, "other": 100000, "reserve": 400000},
                  "suggestedActivities": ["Dạo hồ", "Thưởng trà"],
                  "dailyOverview": ["Ngày 1", "Ngày 2", "Ngày 3"],
                  "advantages": ["Nhẹ nhàng"],
                  "tradeOffs": ["Ít điểm check-in"],
                  "matchingReasons": ["Khớp sở thích yên tĩnh"],
                  "warnings": ["Giá ước tính"]
                },
                {
                  "optionId": "opt-2",
                  "title": "Khám phá & Ẩm thực địa phương",
                  "description": "Kết hợp tham quan và đặc sản",
                  "travelStyle": "Khám phá",
                  "pace": "Năng động",
                  "restLevel": "Vừa phải",
                  "highlights": ["Biển", "Ẩm thực"],
                  "budgetBreakdown": {"accommodation": 2200000, "transportation": 1000000, "food": 1800000, "attractions": 900000, "entertainment": 600000, "shopping": 400000, "other": 200000, "reserve": 500000},
                  "suggestedActivities": ["Tắm biển", "Chợ đêm"],
                  "dailyOverview": ["Ngày 1", "Ngày 2", "Ngày 3"],
                  "advantages": ["Đa dạng"],
                  "tradeOffs": ["Di chuyển nhiều hơn"],
                  "matchingReasons": ["Hợp nhóm bạn"],
                  "warnings": ["Giá ước tính"]
                },
                {
                  "optionId": "opt-3",
                  "title": "Văn hóa & Trải nghiệm bản địa",
                  "description": "Khám phá lịch sử và đời sống địa phương",
                  "travelStyle": "Văn hóa",
                  "pace": "Cân bằng",
                  "restLevel": "Cân bằng",
                  "highlights": ["Di tích", "Làng nghề"],
                  "budgetBreakdown": {"accommodation": 1600000, "transportation": 700000, "food": 1100000, "attractions": 600000, "entertainment": 200000, "shopping": 300000, "other": 100000, "reserve": 400000},
                  "suggestedActivities": ["Bảo tàng", "Phố cổ"],
                  "dailyOverview": ["Ngày 1", "Ngày 2", "Ngày 3"],
                  "advantages": ["Tiết kiệm"],
                  "tradeOffs": ["Ít giải trí đêm"],
                  "matchingReasons": ["Hợp ngân sách"],
                  "warnings": ["Giá ước tính"]
                }
              ]
            }
            """.formatted(dest);

        when(llmClient.generateJson(anyString(), anyString()))
            .thenReturn(new LlmCompletionResult(optsJson, "gemini", "gemini-2.5-flash", 300, 700, 600L));

        AiOptionsResponse gen = optionPlanner.generateThreeOptions(userId, req);
        Mockito.reset(llmClient);
        return gen;
    }

    private TravelPreferencesRequest buildPrefs(
        String dest, LocalDate start, LocalDate end, int travelers, long budget,
        int children, String pace, String crowd, String dietary
    ) {
        return new TravelPreferencesRequest(
            "TP. Hồ Chí Minh", dest, false, start, end, travelers, budget,
            Math.round(budget / (double) travelers), "Bạn bè", children, 0,
            "Linh hoạt", List.of("Thiên nhiên", "Cafe", "Ẩm thực"), null,
            pace, crowd, "Nghỉ trưa 2 tiếng", "Cân đối", List.of("Lưu trú", "Ẩm thực"),
            true, List.of("Homestay"), List.of("Ô tô"), "Đặc sản địa phương",
            false, dietary, null, null, null, null, "p1-" + UUID.randomUUID().toString().substring(0, 8)
        );
    }

    private String mock3DayDalatItineraryJson(boolean withOverlap) {
        String day2SecondStart = withOverlap ? "10:00" : "11:30";
        return """
            {
              "title": "Lịch trình nghỉ dưỡng nhẹ nhàng 3 ngày 2 đêm",
              "description": "Thiết kế theo nhịp độ thư giãn, ưu tiên thiên nhiên và không gian yên tĩnh.",
              "budget": {
                "accommodation": 1800000,
                "outboundTransport": 800000,
                "localTransport": 300000,
                "reserve": 400000
              },
              "days": [
                {
                  "dayNumber": 1,
                  "date": "2026-07-10",
                  "title": "Đến nơi & Nhận phòng yên tĩnh",
                  "description": "Nghỉ ngơi sau chuyến đi và thưởng thức cafe rừng thông.",
                  "accommodationSuggestion": "Homestay khu vực ven rừng thông",
                  "transportationSummary": "Xe khách/ô tô đến trung tâm + taxi",
                  "activities": [
                    {
                      "activityId": "d1-a1",
                      "title": "Nhận phòng homestay",
                      "category": "Lưu trú",
                      "description": "Gửi hành lý và nghỉ ngơi nhẹ",
                      "placeName": "Homestay Rừng Thông",
                      "address": "Phường 3",
                      "latitude": 11.94,
                      "longitude": 108.44,
                      "startTime": "13:00",
                      "endTime": "14:30",
                      "durationMinutes": 90,
                      "estimatedCost": 900000,
                      "costBasis": "PER_NIGHT",
                      "transportationSuggestion": "Taxi",
                      "travelTimeMinutes": 15,
                      "recommendationReason": "Nghỉ ngơi hồi sức",
                      "preparationNotes": "Kiểm tra giờ check-in với chủ nhà",
                      "verificationStatus": "UNVERIFIED",
                      "alternativeSuggestions": ["Gửi hành lý sớm và uống cafe gần đó"]
                    },
                    {
                      "activityId": "d1-a2",
                      "title": "Thưởng thức cafe ngắm thông chiều",
                      "category": "Ăn uống",
                      "description": "Không gian yên tĩnh, ít đông đúc",
                      "placeName": "Tiệm Cafe Đồi Thông",
                      "address": "Khu vực đồi thông",
                      "latitude": null,
                      "longitude": null,
                      "startTime": "15:30",
                      "endTime": "17:30",
                      "durationMinutes": 120,
                      "estimatedCost": 180000,
                      "costBasis": "PER_GROUP",
                      "transportationSuggestion": "Xe máy",
                      "travelTimeMinutes": 10,
                      "recommendationReason": "Đúng sở thích cafe yên tĩnh",
                      "preparationNotes": "Mang áo khoác mỏng",
                      "verificationStatus": "UNVERIFIED",
                      "alternativeSuggestions": []
                    }
                  ]
                },
                {
                  "dayNumber": 2,
                  "date": "2026-07-11",
                  "title": "Thiên nhiên buổi sáng & Nghỉ trưa",
                  "description": "Dạo hồ sớm và thưởng thức ẩm thực địa phương.",
                  "accommodationSuggestion": "Tiếp tục nghỉ tại homestay",
                  "transportationSummary": "Xe máy / taxi công nghệ",
                  "activities": [
                    {
                      "activityId": "d2-a1",
                      "title": "Dạo bộ quanh hồ buổi sáng",
                      "category": "Tham quan",
                      "description": "Không khí trong lành buổi sớm",
                      "placeName": "Hồ Tuyền Lâm",
                      "address": "Phường 4",
                      "latitude": null,
                      "longitude": null,
                      "startTime": "08:30",
                      "endTime": "11:00",
                      "durationMinutes": 150,
                      "estimatedCost": 100000,
                      "costBasis": "PER_GROUP",
                      "transportationSuggestion": "Xe máy",
                      "travelTimeMinutes": 20,
                      "recommendationReason": "Gần gũi thiên nhiên",
                      "preparationNotes": "Đi giày êm chân",
                      "verificationStatus": "UNVERIFIED",
                      "alternativeSuggestions": []
                    },
                    {
                      "activityId": "d2-a2",
                      "title": "Ăn trưa món địa phương",
                      "category": "Ăn uống",
                      "description": "Quán ăn ấm cúng, không quá đông",
                      "placeName": "Quán Cơm Gia Đình",
                      "address": "Trung tâm",
                      "latitude": null,
                      "longitude": null,
                      "startTime": "%s",
                      "endTime": "13:00",
                      "durationMinutes": 90,
                      "estimatedCost": 350000,
                      "costBasis": "PER_GROUP",
                      "transportationSuggestion": "Xe máy",
                      "travelTimeMinutes": 15,
                      "recommendationReason": "Ẩm thực địa phương hợp khẩu vị",
                      "preparationNotes": "Kiểm tra thực đơn thực tế",
                      "verificationStatus": "UNVERIFIED",
                      "alternativeSuggestions": []
                    }
                  ]
                },
                {
                  "dayNumber": 3,
                  "date": "2026-07-12",
                  "title": "Mua đặc sản & Khởi hành về",
                  "description": "Thong thả buổi sáng trước khi trả phòng.",
                  "accommodationSuggestion": "Trả phòng trước 12:00",
                  "transportationSummary": "Di chuyển ra bến xe/sân bay",
                  "activities": [
                    {
                      "activityId": "d3-a1",
                      "title": "Ăn sáng & Mua quà đặc sản",
                      "category": "Mua sắm",
                      "description": "Trà, mứt và đặc sản địa phương",
                      "placeName": "Cửa hàng đặc sản địa phương",
                      "address": "Trung tâm",
                      "latitude": null,
                      "longitude": null,
                      "startTime": "08:30",
                      "endTime": "10:30",
                      "durationMinutes": 120,
                      "estimatedCost": 300000,
                      "costBasis": "PER_GROUP",
                      "transportationSuggestion": "Taxi",
                      "travelTimeMinutes": 10,
                      "recommendationReason": "Nhẹ nhàng trước giờ về",
                      "preparationNotes": "Hỏi giá trước khi mua",
                      "verificationStatus": "UNVERIFIED",
                      "alternativeSuggestions": []
                    }
                  ]
                }
              ],
              "warnings": []
            }
            """.formatted(day2SecondStart);
    }

    private String mock4DayDanangItineraryJson() {
        return """
            {
              "title": "Đà Nẵng 4 ngày 3 đêm sôi động cho nhóm 4 bạn",
              "description": "Kết hợp biển, ẩm thực và giải trí năng động.",
              "budget": {
                "accommodation": 3600000,
                "outboundTransport": 2400000,
                "localTransport": 800000,
                "reserve": 800000
              },
              "days": [
                {"dayNumber":1,"date":"2026-08-01","title":"Ngày 1 Biển Mỹ Khê","description":"Tắm biển & hải sản","accommodationSuggestion":"Khách sạn gần biển","transportationSummary":"Taxi nhóm","activities":[{"activityId":"d1-a1","title":"Tắm biển Mỹ Khê","category":"Hoạt động ngoài trời","description":"Tắm biển chiều","placeName":"Biển Mỹ Khê","address":"","latitude":null,"longitude":null,"startTime":"15:00","endTime":"17:30","durationMinutes":150,"estimatedCost":200000,"costBasis":"PER_GROUP","transportationSuggestion":"Taxi","travelTimeMinutes":10,"recommendationReason":"Biển đẹp","preparationNotes":"Mang đồ bơi","verificationStatus":"UNVERIFIED","alternativeSuggestions":[]}]},
                {"dayNumber":2,"date":"2026-08-02","title":"Ngày 2 Bán đảo Sơn Trà","description":"Khám phá thiên nhiên","accommodationSuggestion":"Khách sạn gần biển","transportationSummary":"Xe máy","activities":[{"activityId":"d2-a1","title":"Tham quan Bán đảo Sơn Trà","category":"Tham quan","description":"Ngắm cảnh biển từ trên cao","placeName":"Bán đảo Sơn Trà","address":"","latitude":null,"longitude":null,"startTime":"08:30","endTime":"11:30","durationMinutes":180,"estimatedCost":600000,"costBasis":"PER_GROUP","transportationSuggestion":"Xe máy","travelTimeMinutes":25,"recommendationReason":"Hoạt động nhóm thú vị","preparationNotes":"Kiểm tra phanh xe","verificationStatus":"UNVERIFIED","alternativeSuggestions":[]}]},
                {"dayNumber":3,"date":"2026-08-03","title":"Ngày 3 Ẩm thực & Giải trí","description":"Chợ đêm và cầu Rồng","accommodationSuggestion":"Khách sạn gần biển","transportationSummary":"GrabCar 4 chỗ","activities":[{"activityId":"d3-a1","title":"Khám phá ẩm thực địa phương","category":"Ăn uống","description":"Mì Quảng, bánh tráng cuốn","placeName":"Khu ẩm thực trung tâm","address":"","latitude":null,"longitude":null,"startTime":"18:00","endTime":"20:30","durationMinutes":150,"estimatedCost":1200000,"costBasis":"PER_GROUP","transportationSuggestion":"Taxi","travelTimeMinutes":15,"recommendationReason":"Đúng sở thích ẩm thực","preparationNotes":"Hỏi giá theo phần","verificationStatus":"UNVERIFIED","alternativeSuggestions":[]}]},
                {"dayNumber":4,"date":"2026-08-04","title":"Ngày 4 Mua quà & Về","description":"Cafe sáng và ra sân bay","accommodationSuggestion":"Trả phòng","transportationSummary":"Taxi sân bay","activities":[{"activityId":"d4-a1","title":"Mua đặc sản làm quà","category":"Mua sắm","description":"Chả bò, mực rim","placeName":"Chợ Hàn","address":"","latitude":null,"longitude":null,"startTime":"09:00","endTime":"11:00","durationMinutes":120,"estimatedCost":600000,"costBasis":"PER_GROUP","transportationSuggestion":"Taxi","travelTimeMinutes":15,"recommendationReason":"Tiện đường ra sân bay","preparationNotes":"Kiểm tra cân nặng hành lý","verificationStatus":"UNVERIFIED","alternativeSuggestions":[]}]}
              ],
              "warnings": []
            }
            """;
    }
}
