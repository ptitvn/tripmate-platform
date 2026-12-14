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
import vn.tripmate.ai.dto.Phase05AiDtos.*;
import vn.tripmate.ai.provider.LlmClient;
import vn.tripmate.ai.provider.LlmCompletionResult;
import vn.tripmate.ai.service.AiDetailedItineraryService;
import vn.tripmate.ai.service.AiOptionPlannerService;
import vn.tripmate.ai.service.AiPhase05Service;
import vn.tripmate.ai.service.AiUsageService;
import vn.tripmate.exception.BusinessException;
import vn.tripmate.trip.dto.Phase04TripDtos.ApplyAiItineraryRequest;
import vn.tripmate.trip.dto.Phase04TripDtos.ApplyAiItineraryResponse;
import vn.tripmate.trip.service.TripManagementService;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@SpringBootTest
@ActiveProfiles("test")
class Phase05PersonalizationAndCreditsTest {

    @Autowired private AccountService accounts;
    @Autowired private AiPhase05Service phase05Service;
    @Autowired private AiUsageService usageService;
    @Autowired private AiOptionPlannerService optionPlanner;
    @Autowired private AiDetailedItineraryService itineraryService;
    @Autowired private TripManagementService tripMgmt;

    @MockitoBean private LlmClient llmClient;

    private UserDto userA;
    private UserDto userB;

    @BeforeEach
    void setUp() {
        Mockito.reset(llmClient);
        String s = UUID.randomUUID().toString().substring(0, 8);
        userA = accounts.register(new RegisterRequest("Phase5 User A", "p5a-" + s + "@tripmate.local", "Pass12345!"));
        userB = accounts.register(new RegisterRequest("Phase5 User B", "p5b-" + s + "@tripmate.local", "Pass12345!"));
    }

    /** AI-T042 + AI-T043: Personal Travel Preference Profile CRUD & isolation */
    @Test
    void travelPreferenceProfile_crudAndUserIsolation() {
        assertThat(phase05Service.getTravelPreferences(userA.id()).configured()).isFalse();

        TravelPreferenceProfileDto saved = phase05Service.saveTravelPreferences(
            userA.id(),
            new TravelPreferenceUpsertRequest(
                true, "Nghỉ dưỡng", "Hướng nội, ưu tiên yên tĩnh",
                List.of("Thiên nhiên", "Cafe"), "Thư giãn", "Yên tĩnh",
                List.of("Ô tô"), List.of("Homestay"), "Phở, bún bò", false,
                null, null, 7_000_000L, "Đọc sách bên hồ", "Bar ồn ào", "Đà Lạt", ""
            )
        );
        assertThat(saved.configured()).isTrue();
        assertThat(saved.pace()).isEqualTo("Thư giãn");
        assertThat(saved.interests()).containsExactly("Thiên nhiên", "Cafe");
        assertThat(saved.usualBudgetVnd()).isEqualTo(7_000_000L);

        // User B does NOT see User A's profile
        assertThat(phase05Service.getTravelPreferences(userB.id()).configured()).isFalse();

        // Delete resets to unconfigured defaults
        phase05Service.deleteTravelPreferences(userA.id());
        assertThat(phase05Service.getTravelPreferences(userA.id()).configured()).isFalse();
    }

    /** AI-T044 + AI-T045 + AI-T046 + AI-T047 + AI-T049: Full Ledger, History Safe Delete, Usage/Cost, Plans & Feedback Security */
    @Test
    void fullPhase05Lifecycle_ledgerHistorySafeDeleteUsageAndFeedbackSecurity() {
        // 1. Wallet initial GRANT ledger
        CreditWalletDto walletBefore = usageService.getWallet(userA.id());
        assertThat(walletBefore.availableCredits()).isEqualTo(10);
        assertThat(walletBefore.planCode()).isEqualTo("FREE");
        assertThat(usageService.listTransactions(userA.id()))
            .extracting(CreditTransactionDto::transactionType)
            .contains("GRANT");

        // 2. Policy & Plans (no fake payments)
        CreditPolicyDto policy = usageService.getCreditPolicy();
        assertThat(policy.generateThreeOptions()).isEqualTo(1);
        assertThat(policy.generateDetailedItinerary()).isEqualTo(2);
        assertThat(policy.manualEdit()).isZero();
        assertThat(phase05Service.getServicePlans(userA.id())).allMatch(p -> !p.paymentEnabled());

        // 3. Run Phase 01 + Phase 02 + Phase 04 (1 Cr + 2 Cr + 0 Cr = 3 Cr total)
        String optsJson = """
            {"destination":"Đà Lạt","options":[
              {"optionId":"opt-1","title":"Nghỉ dưỡng","description":"Nhẹ nhàng","travelStyle":"Nghỉ dưỡng","pace":"Thư giãn","restLevel":"Cao","highlights":["Hồ"],"budgetBreakdown":{"accommodation":1200000,"transportation":600000,"food":800000,"attractions":300000,"entertainment":100000,"shopping":100000,"other":100000,"reserve":300000},"suggestedActivities":["Dạo hồ"],"dailyOverview":["N1","N2"],"advantages":["Êm"],"tradeOffs":["Ít điểm"],"matchingReasons":["Hợp"],"warnings":[]},
              {"optionId":"opt-2","title":"Ẩm thực","description":"Ăn ngon","travelStyle":"Ẩm thực","pace":"Cân bằng","restLevel":"Vừa","highlights":["Chợ đêm"],"budgetBreakdown":{"accommodation":1200000,"transportation":600000,"food":1200000,"attractions":300000,"entertainment":100000,"shopping":100000,"other":100000,"reserve":300000},"suggestedActivities":["Chợ đêm"],"dailyOverview":["N1","N2"],"advantages":["Ngon"],"tradeOffs":["Đông"],"matchingReasons":["Hợp"],"warnings":[]},
              {"optionId":"opt-3","title":"Văn hóa","description":"Bảo tàng","travelStyle":"Văn hóa","pace":"Cân bằng","restLevel":"Vừa","highlights":["Bảo tàng"],"budgetBreakdown":{"accommodation":1000000,"transportation":500000,"food":700000,"attractions":400000,"entertainment":100000,"shopping":100000,"other":100000,"reserve":200000},"suggestedActivities":["Bảo tàng"],"dailyOverview":["N1","N2"],"advantages":["Rẻ"],"tradeOffs":["Ít cafe"],"matchingReasons":["Hợp"],"warnings":[]}
            ]}
            """;
        when(llmClient.generateJson(anyString(), anyString()))
            .thenReturn(new LlmCompletionResult(optsJson, "gemini", "gemini-2.5-flash", 250, 500, 400L));
        AiOptionsResponse gen = optionPlanner.generateThreeOptions(userA.id(), new TravelPreferencesRequest(
            "TP. Hồ Chí Minh", "Đà Lạt", false, LocalDate.of(2026, 7, 10), LocalDate.of(2026, 7, 11),
            2, 5_000_000L, 2_500_000L, "Bạn bè", 0, 0, "Linh hoạt", List.of("Thiên nhiên"), null,
            "Thư giãn", "Yên tĩnh", "", "Cân đối", List.of("Lưu trú"), true, List.of("Homestay"),
            List.of("Ô tô"), "", false, null, null, null, null, null, "p5-opt-" + UUID.randomUUID().toString().substring(0, 8)
        ));

        String itinJson = """
            {"title":"Đà Lạt 2N1Đ","description":"Nhẹ nhàng","budget":{"accommodation":1200000,"outboundTransport":600000,"localTransport":200000,"reserve":300000},"days":[
              {"dayNumber":1,"date":"2026-07-10","title":"Ngày 1","description":"","accommodationSuggestion":"Homestay","transportationSummary":"Taxi","activities":[{"activityId":"d1-a1","title":"Dạo hồ","category":"Tham quan","description":"","placeName":"Hồ Tuyền Lâm","address":"","latitude":null,"longitude":null,"startTime":"09:00","endTime":"11:00","durationMinutes":120,"estimatedCost":100000,"costBasis":"PER_GROUP","transportationSuggestion":"Taxi","travelTimeMinutes":10,"recommendationReason":"Yên tĩnh","preparationNotes":"","verificationStatus":"UNVERIFIED","alternativeSuggestions":[]}]},
              {"dayNumber":2,"date":"2026-07-11","title":"Ngày 2","description":"","accommodationSuggestion":"Trả phòng","transportationSummary":"Taxi","activities":[{"activityId":"d2-a1","title":"Cafe sáng","category":"Ăn uống","description":"","placeName":"Quán Cafe","address":"","latitude":null,"longitude":null,"startTime":"08:30","endTime":"10:00","durationMinutes":90,"estimatedCost":150000,"costBasis":"PER_GROUP","transportationSuggestion":"Đi bộ","travelTimeMinutes":5,"recommendationReason":"Yên tĩnh","preparationNotes":"","verificationStatus":"UNVERIFIED","alternativeSuggestions":[]}]}
            ],"warnings":[]}
            """;
        when(llmClient.generateJson(anyString(), anyString()))
            .thenReturn(new LlmCompletionResult(itinJson, "gemini", "gemini-2.5-flash", 350, 700, 600L));
        AiItineraryResponse itin = itineraryService.generateDetailedItinerary(
            userA.id(), new GenerateItineraryRequest(gen.generationId(), "opt-1", "p5-itin-" + UUID.randomUUID().toString().substring(0, 8), false)
        );
        ApplyAiItineraryResponse trip = tripMgmt.applyAiItineraryToTrip(
            userA.id(), itin.itineraryId(),
            new ApplyAiItineraryRequest("CREATE_NEW", "Trip từ Phase 05", "", null, null, "PLANNED", false, "p5-trip-1", null)
        );

        // 4. Verify Credit Wallet & Immutable Ledger (10 - 1 - 2 = 7)
        assertThat(usageService.getWallet(userA.id()).availableCredits()).isEqualTo(7);
        List<CreditTransactionDto> txs = usageService.listTransactions(userA.id());
        assertThat(txs).hasSizeGreaterThanOrEqualTo(3);

        // 5. Verify Unified History links to active Trip & Safe Delete preserves Trip & Ledger!
        List<AiHistoryItemDto> history = phase05Service.listHistory(userA.id(), "ALL", "ALL", null);
        assertThat(history.stream().anyMatch(h -> trip.tripId().equals(h.linkedTripId()))).isTrue();

        phase05Service.deleteHistoryItem(userA.id(), gen.generationId());
        // Generation hidden from display history, BUT Trip and Credit Ledger remain 100% intact!
        assertThat(phase05Service.listHistory(userA.id(), "OPTIONS", "ALL", null))
            .noneMatch(h -> gen.generationId().equals(h.id()));
        assertThat(tripMgmt.getTripItinerary(userA.id(), trip.tripId()).trip().title()).isEqualTo("Trip từ Phase 05");
        assertThat(usageService.listTransactions(userA.id())).hasSize(txs.size());

        // 6. Token Usage & Model Cost Calculation (known model vs unknown model returning null)
        UserUsageSummaryDto myUsage = phase05Service.getMyUsageSummary(userA.id());
        assertThat(myUsage.totalInputTokens()).isEqualTo(600L);
        assertThat(myUsage.totalOutputTokens()).isEqualTo(1200L);
        assertThat(myUsage.estimatedCostUsd()).isGreaterThan(BigDecimal.ZERO);
        assertThat(AiUsageService.estimateModelCostUsd("unknown-custom-model", 1000, 1000)).isNull();
        assertThat(phase05Service.getAdminMonitoringSummary().totalRequests()).isGreaterThanOrEqualTo(2);

        // 7. Feedback Validation & Ownership Security
        AiFeedbackDto fb = phase05Service.submitFeedback(
            userA.id(), new AiFeedbackRequest(null, itin.itineraryId(), "HELPFUL", 5, "Sát nhu cầu", "Rất ổn")
        );
        assertThat(fb.feedbackType()).isEqualTo("HELPFUL");

        // User B cannot submit feedback on User A's itinerary -> 404
        assertThatThrownBy(() -> phase05Service.submitFeedback(
            userB.id(), new AiFeedbackRequest(null, itin.itineraryId(), "HELPFUL", 5, "", "")
        ))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getStatus()).isEqualTo(HttpStatus.NOT_FOUND));
    }
}
