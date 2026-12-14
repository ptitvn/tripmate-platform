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
import vn.tripmate.ai.dto.Phase03CustomizationDtos.*;
import vn.tripmate.ai.provider.LlmClient;
import vn.tripmate.ai.provider.LlmCompletionResult;
import vn.tripmate.ai.service.AiDetailedItineraryService;
import vn.tripmate.ai.service.AiItineraryCustomizationService;
import vn.tripmate.ai.service.AiOptionPlannerService;
import vn.tripmate.ai.service.AiUsageService;
import vn.tripmate.exception.BusinessException;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@SpringBootTest
@ActiveProfiles("test")
class AiItineraryCustomizationTest {

    @Autowired private AccountService accounts;
    @Autowired private AiOptionPlannerService optionPlanner;
    @Autowired private AiDetailedItineraryService itineraryService;
    @Autowired private AiItineraryCustomizationService customService;
    @Autowired private AiUsageService usageService;

    @MockitoBean private LlmClient llmClient;

    private Long userAId;
    private Long userBId;
    private AiItineraryResponse baseItinerary;

    @BeforeEach
    void setUp() {
        Mockito.reset(llmClient);
        String suffix = UUID.randomUUID().toString().substring(0, 8);
        UserDto a = accounts.register(new RegisterRequest("Phase3 User A", "p3a-" + suffix + "@tripmate.local", "Pass12345!"));
        UserDto b = accounts.register(new RegisterRequest("Phase3 User B", "p3b-" + suffix + "@tripmate.local", "Pass12345!"));
        this.userAId = a.id();
        this.userBId = b.id();
        this.baseItinerary = seedItinerary(userAId);
    }

    /** AI-T022 + AI-T026 + AI-T027 + AI-T028 + AI-T029: Manual CRUD, Lock, Reorder, Mix & Match, Overlap, Budget, Undo/Redo (ALL 0 Credit) */
    @Test
    void manualCustomizationReorderMixMatchConflictsAndUndoRedo_costZeroCredits() {
        int creditsBefore = usageService.getQuotaStatus(userAId).creditsRemaining();
        long initialTotal = baseItinerary.estimatedTotalCost();

        // 1. Add custom activity (0 Credit) -> triggers TIME_OVERLAP with d1-a1 (09:00-11:00)
        AiItineraryResponse afterAdd = customService.addActivity(
            userAId,
            baseItinerary.itineraryId(),
            new ActivityUpsertRequest(
                1, "Cafe tùy chỉnh", "Ăn uống", "Quán quen của người dùng", "Tiệm Cafe Của Tôi",
                "Trung tâm", "10:00", "11:30", 90, 250_000L, "PER_GROUP", "Đi bộ", 5, "", true, baseItinerary.version()
            )
        );
        assertThat(afterAdd.version()).isEqualTo(2);
        assertThat(afterAdd.estimatedTotalCost()).isEqualTo(initialTotal + 250_000L);
        assertThat(afterAdd.warnings().stream().map(AiItineraryWarningDto::code)).contains("TIME_OVERLAP");
        String addedId = afterAdd.days().get(0).activities().get(1).activityId();

        // 2. Locked activity cannot be deleted -> 409 ACTIVITY_LOCKED
        assertThatThrownBy(() -> customService.deleteActivity(userAId, baseItinerary.itineraryId(), addedId, afterAdd.version()))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getCode()).isEqualTo("ACTIVITY_LOCKED"));

        // 3. Reorder within Day 1 (0 Credit)
        AiItineraryResponse afterReorder = customService.reorderActivity(
            userAId,
            baseItinerary.itineraryId(),
            new ActivityReorderRequest(addedId, 1, 0, afterAdd.version())
        );
        assertThat(afterReorder.days().get(0).activities().get(0).activityId()).isEqualTo(addedId);

        // 4. Mix & Match from opt-2 into Day 2 (0 Credit, brand-new ID)
        AiItineraryResponse afterMix = customService.mixAndMatch(
            userAId,
            baseItinerary.itineraryId(),
            new MixAndMatchRequest("OPTION_SUGGESTION", "opt-2", "Chợ đêm ẩm thực", "Ăn uống", "Chợ đêm", "Kết hợp từ opt-2", 2, "19:00", "21:00", 300_000L, afterReorder.version())
        );
        assertThat(afterMix.days().get(1).activities()).hasSize(2);
        assertThat(afterMix.estimatedTotalCost()).isEqualTo(initialTotal + 550_000L);

        // 5. Version History & Undo (Restore v1, 0 Credit)
        List<ItineraryVersionSummaryDto> versions = customService.listVersions(userAId, baseItinerary.itineraryId());
        assertThat(versions.size()).isGreaterThanOrEqualTo(4);

        AiItineraryResponse restored = customService.restoreVersion(userAId, baseItinerary.itineraryId(), 1);
        assertThat(restored.estimatedTotalCost()).isEqualTo(initialTotal);
        assertThat(restored.days().get(0).activities()).hasSize(1);

        // Zero credits spent & zero LLM calls for all manual/reorder/mix/undo operations!
        assertThat(usageService.getQuotaStatus(userAId).creditsRemaining()).isEqualTo(creditsBefore);
        verifyNoInteractions(llmClient);
    }

    /** AI-T023 + AI-T029: AI Activity Replacement (1 Credit propose, 0 Credit apply) + Stale Version Conflict (409) */
    @Test
    void aiActivityReplacement_proposesAppliesAndDetectsVersionConflict() {
        int creditsBefore = usageService.getQuotaStatus(userAId).creditsRemaining();
        String targetActId = baseItinerary.days().get(0).activities().get(0).activityId();

        String sugJson = """
            {
              "suggestions": [
                {"suggestionId":"sug-1","activityName":"Cafe yên tĩnh ven hồ","category":"Ăn uống","description":"Ít khách","placeName":"Cafe Ven Hồ","address":"","durationMinutes":90,"estimatedCost":150000,"estimatedTravelTime":10,"recommendationReason":"Yên tĩnh hơn","advantages":["Rẻ hơn"],"tradeOffs":["Xa trung tâm 2km"],"warnings":["Kiểm tra giờ mở cửa"],"verificationStatus":"UNVERIFIED"},
                {"suggestionId":"sug-2","activityName":"Bảo tàng nghệ thuật","category":"Hoạt động văn hóa","description":"Trong nhà","placeName":"Bảo tàng địa phương","address":"","durationMinutes":120,"estimatedCost":120000,"estimatedTravelTime":15,"recommendationReason":"Tránh nắng","advantages":["Trong nhà"],"tradeOffs":["Đóng cửa thứ 2"],"warnings":[],"verificationStatus":"UNVERIFIED"}
              ]
            }
            """;
        when(llmClient.generateJson(anyString(), anyString()))
            .thenReturn(new LlmCompletionResult(sugJson, "gemini", "gemini-2.5-flash", 220, 340, 450L));

        ActivitySuggestionProposalResponse prop = customService.proposeActivityReplacement(
            userAId, baseItinerary.itineraryId(), targetActId,
            new ActivitySuggestionRequest("Tìm nơi yên tĩnh hơn", "Giá dưới 200k", "idem-rep-1")
        );
        assertThat(prop.suggestions()).hasSize(2);
        assertThat(prop.creditsRemaining()).isEqualTo(creditsBefore - 1);

        // Idempotency check: same key returns same proposal without charging again
        ActivitySuggestionProposalResponse propDup = customService.proposeActivityReplacement(
            userAId, baseItinerary.itineraryId(), targetActId,
            new ActivitySuggestionRequest("Tìm nơi yên tĩnh hơn", "Giá dưới 200k", "idem-rep-1")
        );
        assertThat(propDup.proposalId()).isEqualTo(prop.proposalId());
        assertThat(usageService.getQuotaStatus(userAId).creditsRemaining()).isEqualTo(creditsBefore - 1);

        // Apply proposal (0 Credit)
        AiItineraryResponse applied = customService.applyActivitySuggestion(
            userAId, baseItinerary.itineraryId(), targetActId,
            new ApplyActivitySuggestionRequest(prop.proposalId(), "sug-1", baseItinerary.version())
        );
        assertThat(applied.days().get(0).activities().get(0).title()).isEqualTo("Cafe yên tĩnh ven hồ");
        assertThat(usageService.getQuotaStatus(userAId).creditsRemaining()).isEqualTo(creditsBefore - 1);

        // Now create a second proposal on v2, mutate manually to v3, then try to apply stale proposal -> 409 VERSION_CONFLICT!
        ActivitySuggestionProposalResponse staleProp = customService.proposeActivityReplacement(
            userAId, baseItinerary.itineraryId(), targetActId,
            new ActivitySuggestionRequest("Đổi nữa", "", "idem-rep-2")
        );
        customService.addActivity(
            userAId, baseItinerary.itineraryId(),
            new ActivityUpsertRequest(2, "Hoạt động chen ngang", "Tham quan", "", "Điểm mới", "", "15:00", "16:00", 60, 0L, "PER_GROUP", "", null, "", false, applied.version())
        );
        assertThatThrownBy(() -> customService.applyActivitySuggestion(
            userAId, baseItinerary.itineraryId(), targetActId,
            new ApplyActivitySuggestionRequest(staleProp.proposalId(), "sug-2", null)
        ))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getCode()).isEqualTo("VERSION_CONFLICT"));
    }

    /** AI-T024: AI Regenerate Single Day preserves locked activities & leaves Day 2 untouched */
    @Test
    void aiRegenerateSingleDay_preservesLockedActivitiesAndOtherDays() {
        String d1ActId = baseItinerary.days().get(0).activities().get(0).activityId();
        AiItineraryResponse lockedItin = customService.updateActivity(
            userAId, baseItinerary.itineraryId(), d1ActId,
            new ActivityUpsertRequest(1, "Hồ Tuyền Lâm (Đã khóa)", "Tham quan", "", "Hồ Tuyền Lâm", "", "08:30", "10:30", 120, 100_000L, "PER_GROUP", "", null, "", true, baseItinerary.version())
        );

        // Even if LLM forgets to include the locked activity, backend validator MUST preserve it!
        String regenJson = """
            {
              "dayNumber": 1,
              "date": "2026-07-10",
              "title": "Ngày 1 phiên bản nghỉ dưỡng mới",
              "description": "Nhẹ nhàng hơn",
              "accommodationSuggestion": "Homestay",
              "transportationSummary": "Taxi",
              "activities": [
                {"activityId":"d1-r1","title":"Trà chiều đồi thông","category":"Ăn uống","description":"Thư giãn","placeName":"Tiệm Trà","address":"","latitude":null,"longitude":null,"startTime":"15:00","endTime":"17:00","durationMinutes":120,"estimatedCost":180000,"costBasis":"PER_GROUP","transportationSuggestion":"Taxi","travelTimeMinutes":10,"recommendationReason":"Nhẹ nhàng","preparationNotes":"","verificationStatus":"UNVERIFIED","alternativeSuggestions":[]}
              ]
            }
            """;
        when(llmClient.generateJson(anyString(), anyString()))
            .thenReturn(new LlmCompletionResult(regenJson, "gemini", "gemini-2.5-flash", 250, 410, 520L));

        DayRegenerationProposalResponse prop = customService.proposeDayRegeneration(
            userAId, baseItinerary.itineraryId(), 1,
            new DayRegenerateRequest("Tăng thời gian nghỉ ngơi", "Giữ buổi sáng nhẹ nhàng", "idem-day1")
        );
        // Locked activity preserved in proposedDay!
        assertThat(prop.proposedDay().activities().stream().map(AiItineraryActivityDto::activityId)).contains(d1ActId);

        AiItineraryResponse applied = customService.applyDayRegeneration(
            userAId, baseItinerary.itineraryId(), 1,
            new ApplyDayRegenerationRequest(prop.proposalId(), lockedItin.version())
        );
        assertThat(applied.days().get(0).title()).isEqualTo("Ngày 1 phiên bản nghỉ dưỡng mới");
        assertThat(applied.days().get(0).activities().stream().map(AiItineraryActivityDto::activityId)).contains(d1ActId);
        // Day 2 completely untouched!
        assertThat(applied.days().get(1).title()).isEqualTo(baseItinerary.days().get(1).title());
    }

    /** AI-T025 + AI-T030: Natural Language Scoped Adjustment + Ownership 404 + Invalid AI Output Credit Refund */
    @Test
    void naturalLanguageAdjustmentOwnershipAndInvalidOutputRefund() {
        String adjJson = """
            {
              "summary": "Thêm quán cafe buổi tối ngày 1",
              "operations": [
                {"operation":"ADD_ACTIVITY","dayNumber":1,"targetActivityId":null,"targetDayNumber":1,"title":"Cafe acoustic nhẹ nhàng","category":"Ăn uống","placeName":"Quán Cafe Tối","description":"Nhạc nhẹ","startTime":"19:30","endTime":"21:00","estimatedCost":160000,"reason":"Phù hợp yêu cầu buổi tối"}
              ]
            }
            """;
        when(llmClient.generateJson(anyString(), anyString()))
            .thenReturn(new LlmCompletionResult(adjJson, "gemini", "gemini-2.5-flash", 210, 290, 400L));

        AdjustmentProposalResponse prop = customService.proposeNaturalLanguageAdjustment(
            userAId, baseItinerary.itineraryId(),
            new NaturalLanguageAdjustmentRequest("Thêm quán cafe yên tĩnh buổi tối ngày 1", 1, null, "idem-adj-1")
        );
        assertThat(prop.operations()).hasSize(1);
        AiItineraryResponse applied = customService.applyNaturalLanguageAdjustment(
            userAId, baseItinerary.itineraryId(), prop.proposalId(), new ApplyAdjustmentRequest(baseItinerary.version())
        );
        assertThat(applied.days().get(0).activities()).hasSize(2);

        // Cross-user IDOR protection -> 404
        assertThatThrownBy(() -> customService.listVersions(userBId, baseItinerary.itineraryId()))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getStatus()).isEqualTo(HttpStatus.NOT_FOUND));

        // Invalid LLM JSON refunds 1 credit completely
        int creditsBeforeFail = usageService.getQuotaStatus(userAId).creditsRemaining();
        when(llmClient.generateJson(anyString(), anyString()))
            .thenReturn(new LlmCompletionResult("BROKEN JSON", "gemini", "gemini-2.5-flash", 100, 10, 120L));
        assertThatThrownBy(() -> customService.proposeNaturalLanguageAdjustment(
            userAId, baseItinerary.itineraryId(),
            new NaturalLanguageAdjustmentRequest("Đổi gì đó", 1, null, "idem-adj-fail")
        ))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getCode()).isEqualTo("AI_ADJUSTMENT_INVALID"));
        assertThat(usageService.getQuotaStatus(userAId).creditsRemaining()).isEqualTo(creditsBeforeFail);
    }

    private AiItineraryResponse seedItinerary(Long userId) {
        TravelPreferencesRequest prefs = new TravelPreferencesRequest(
            "TP. Hồ Chí Minh", "Đà Lạt", false,
            LocalDate.of(2026, 7, 10), LocalDate.of(2026, 7, 11),
            2, 5_000_000L, 2_500_000L, "Bạn bè", 0, 0, "Linh hoạt",
            List.of("Thiên nhiên", "Cafe"), null, "Thư giãn", "Yên tĩnh", "", "Cân đối",
            List.of("Lưu trú"), true, List.of("Homestay"), List.of("Ô tô"), "", false, null, null, null, null, null,
            "seed-p1-" + UUID.randomUUID().toString().substring(0, 8)
        );
        String optsJson = """
            {"destination":"Đà Lạt","options":[
              {"optionId":"opt-1","title":"Nghỉ dưỡng","description":"Nhẹ nhàng","travelStyle":"Nghỉ dưỡng","pace":"Thư giãn","restLevel":"Cao","highlights":["Hồ"],"budgetBreakdown":{"accommodation":1200000,"transportation":600000,"food":800000,"attractions":300000,"entertainment":100000,"shopping":100000,"other":100000,"reserve":300000},"suggestedActivities":["Dạo hồ"],"dailyOverview":["N1","N2"],"advantages":["Êm"],"tradeOffs":["Ít điểm"],"matchingReasons":["Hợp"],"warnings":[]},
              {"optionId":"opt-2","title":"Ẩm thực","description":"Ăn ngon","travelStyle":"Ẩm thực","pace":"Cân bằng","restLevel":"Vừa","highlights":["Chợ đêm"],"budgetBreakdown":{"accommodation":1200000,"transportation":600000,"food":1200000,"attractions":300000,"entertainment":100000,"shopping":100000,"other":100000,"reserve":300000},"suggestedActivities":["Chợ đêm ẩm thực"],"dailyOverview":["N1","N2"],"advantages":["Ngon"],"tradeOffs":["Đông"],"matchingReasons":["Hợp"],"warnings":[]},
              {"optionId":"opt-3","title":"Văn hóa","description":"Bảo tàng","travelStyle":"Văn hóa","pace":"Cân bằng","restLevel":"Vừa","highlights":["Bảo tàng"],"budgetBreakdown":{"accommodation":1000000,"transportation":500000,"food":700000,"attractions":400000,"entertainment":100000,"shopping":100000,"other":100000,"reserve":200000},"suggestedActivities":["Bảo tàng"],"dailyOverview":["N1","N2"],"advantages":["Rẻ"],"tradeOffs":["Ít cafe"],"matchingReasons":["Hợp"],"warnings":[]}
            ]}
            """;
        when(llmClient.generateJson(anyString(), anyString()))
            .thenReturn(new LlmCompletionResult(optsJson, "gemini", "gemini-2.5-flash", 200, 400, 300L));
        AiOptionsResponse gen = optionPlanner.generateThreeOptions(userId, prefs);

        String itinJson = """
            {
              "title": "Đà Lạt 2N1Đ Thư giãn",
              "description": "Nhẹ nhàng",
              "budget": {"accommodation": 1200000, "outboundTransport": 600000, "localTransport": 200000, "reserve": 300000},
              "days": [
                {"dayNumber":1,"date":"2026-07-10","title":"Ngày 1","description":"Dạo hồ","accommodationSuggestion":"Homestay","transportationSummary":"Taxi","activities":[{"activityId":"d1-a1","title":"Dạo Hồ Tuyền Lâm","category":"Tham quan","description":"Yên tĩnh","placeName":"Hồ Tuyền Lâm","address":"","latitude":null,"longitude":null,"startTime":"09:00","endTime":"11:00","durationMinutes":120,"estimatedCost":100000,"costBasis":"PER_GROUP","transportationSuggestion":"Taxi","travelTimeMinutes":15,"recommendationReason":"Yên tĩnh","preparationNotes":"","verificationStatus":"UNVERIFIED","alternativeSuggestions":[]}]},
                {"dayNumber":2,"date":"2026-07-11","title":"Ngày 2","description":"Mua quà","accommodationSuggestion":"Trả phòng","transportationSummary":"Taxi","activities":[{"activityId":"d2-a1","title":"Ăn sáng đặc sản","category":"Ăn uống","description":"Bánh mì xíu mại","placeName":"Quán Sáng","address":"","latitude":null,"longitude":null,"startTime":"08:30","endTime":"10:00","durationMinutes":90,"estimatedCost":150000,"costBasis":"PER_GROUP","transportationSuggestion":"Đi bộ","travelTimeMinutes":5,"recommendationReason":"Đặc sản","preparationNotes":"","verificationStatus":"UNVERIFIED","alternativeSuggestions":[]}]}
              ],
              "warnings": []
            }
            """;
        when(llmClient.generateJson(anyString(), anyString()))
            .thenReturn(new LlmCompletionResult(itinJson, "gemini", "gemini-2.5-flash", 300, 500, 400L));
        AiItineraryResponse itin = itineraryService.generateDetailedItinerary(
            userId, new GenerateItineraryRequest(gen.generationId(), "opt-1", "seed-p2-" + UUID.randomUUID().toString().substring(0, 8), false)
        );
        Mockito.reset(llmClient);
        return itin;
    }
}
