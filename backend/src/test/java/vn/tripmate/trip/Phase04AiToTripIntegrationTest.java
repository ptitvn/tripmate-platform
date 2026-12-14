package vn.tripmate.trip;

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
import vn.tripmate.ai.provider.LlmClient;
import vn.tripmate.ai.provider.LlmCompletionResult;
import vn.tripmate.ai.service.AiDetailedItineraryService;
import vn.tripmate.ai.service.AiOptionPlannerService;
import vn.tripmate.ai.service.AiUsageService;
import vn.tripmate.exception.BusinessException;
import vn.tripmate.trip.dto.Phase04TripDtos.*;
import vn.tripmate.trip.service.TripManagementService;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@SpringBootTest
@ActiveProfiles("test")
class Phase04AiToTripIntegrationTest {

    @Autowired private AccountService accounts;
    @Autowired private AiOptionPlannerService optionPlanner;
    @Autowired private AiDetailedItineraryService aiItineraryService;
    @Autowired private AiUsageService aiUsageService;
    @Autowired private TripManagementService tripMgmt;

    @MockitoBean private LlmClient llmClient;

    private UserDto owner;
    private UserDto editor;
    private UserDto viewer;
    private UserDto stranger;

    @BeforeEach
    void setUp() {
        Mockito.reset(llmClient);
        String s = UUID.randomUUID().toString().substring(0, 8);
        owner = accounts.register(new RegisterRequest("Owner P4", "own-" + s + "@tripmate.local", "Pass12345!"));
        editor = accounts.register(new RegisterRequest("Editor P4", "edt-" + s + "@tripmate.local", "Pass12345!"));
        viewer = accounts.register(new RegisterRequest("Viewer P4", "vwr-" + s + "@tripmate.local", "Pass12345!"));
        stranger = accounts.register(new RegisterRequest("Stranger P4", "str-" + s + "@tripmate.local", "Pass12345!"));
    }

    /** Full E2E: AI 3 options -> Detailed Itinerary -> Convert to Active Trip (0 Credit, Idempotent, Independent) -> Dashboard -> CRUD -> Duplicate */
    @Test
    void fullAiToTripConversion_dashboardCrudAndDuplicate_workAndCostZeroCredits() {
        AiItineraryResponse aiItin = seedAiItinerary(owner.id());
        int creditsBeforeConvert = aiUsageService.getQuotaStatus(owner.id()).creditsRemaining();

        // 1. Convert AI Itinerary -> Active Trip (0 Credit)
        ApplyAiItineraryResponse applied = tripMgmt.applyAiItineraryToTrip(
            owner.id(),
            aiItin.itineraryId(),
            new ApplyAiItineraryRequest("CREATE_NEW", "Chuyến đi Đà Lạt từ AI", "Mô tả mới", null, null, "PLANNED", false, "idem-apply-1", null)
        );
        assertThat(applied.idempotentReplay()).isFalse();
        assertThat(applied.sourceType()).isEqualTo("AI_GENERATED");
        assertThat(applied.sourceAiItineraryId()).isEqualTo(aiItin.itineraryId());
        assertThat(applied.daysCopied()).isEqualTo(2);
        assertThat(applied.activitiesCopied()).isEqualTo(2);
        assertThat(aiUsageService.getQuotaStatus(owner.id()).creditsRemaining()).isEqualTo(creditsBeforeConvert);

        // 2. Idempotency replay does NOT create a duplicate Trip
        ApplyAiItineraryResponse replay = tripMgmt.applyAiItineraryToTrip(
            owner.id(),
            aiItin.itineraryId(),
            new ApplyAiItineraryRequest("CREATE_NEW", "Chuyến đi Đà Lạt từ AI", "Mô tả mới", null, null, "PLANNED", false, "idem-apply-1", null)
        );
        assertThat(replay.idempotentReplay()).isTrue();
        assertThat(replay.tripId()).isEqualTo(applied.tripId());

        // 3. Real User Dashboard reflects real Trip & AI counts
        DashboardSummaryDto dash = tripMgmt.getDashboardSummary(owner.id());
        assertThat(dash.totalTrips()).isGreaterThanOrEqualTo(1);
        assertThat(dash.aiItinerariesCount()).isGreaterThanOrEqualTo(1);
        assertThat(dash.aiCreditsRemaining()).isEqualTo(creditsBeforeConvert);

        // 4. Edit Trip Activity does NOT mutate original AI Itinerary!
        TripItineraryViewDto view = tripMgmt.getTripItinerary(owner.id(), applied.tripId());
        Long actId = view.days().get(0).activities().get(0).id();
        TripItineraryViewDto afterEdit = tripMgmt.updateTripActivity(
            owner.id(), applied.tripId(), actId,
            new TripActivityUpsertRequest(LocalDate.of(2026, 7, 10), "10:00", "12:00", 120, "Hoạt động đã sửa trong Trip", "Tham quan", "Hồ Xuân Hương", "", 200_000L, "PER_GROUP", "", "", false, "DONE", view.trip().version())
        );
        assertThat(afterEdit.days().get(0).activities().get(0).title()).isEqualTo("Hoạt động đã sửa trong Trip");
        // Original AI Itinerary untouched!
        AiItineraryResponse reloadedAi = aiItineraryService.getItinerary(owner.id(), aiItin.itineraryId());
        assertThat(reloadedAi.days().get(0).activities().get(0).title()).isEqualTo("Dạo Hồ Tuyền Lâm");

        // 5. Archive & Restore & Duplicate (PRIVATE, 0 Credit)
        assertThat(tripMgmt.archiveTrip(owner.id(), applied.tripId()).status()).isEqualTo("ARCHIVED");
        assertThat(tripMgmt.restoreTrip(owner.id(), applied.tripId()).status()).isEqualTo("PLANNED");

        TripWorkspaceSummaryDto dup = tripMgmt.duplicateTrip(owner.id(), applied.tripId());
        assertThat(dup.id()).isNotEqualTo(applied.tripId());
        assertThat(dup.visibility()).isEqualTo("PRIVATE");
        assertThat(dup.status()).isEqualTo("DRAFT");
        assertThat(dup.sourceType()).isEqualTo("COPIED");
        assertThat(aiUsageService.getQuotaStatus(owner.id()).creditsRemaining()).isEqualTo(creditsBeforeConvert);
    }

    /** Security, RBAC (OWNER/EDITOR/VIEWER), Invitations, Read-Only Sharing & Active Trip AI Credit isolation */
    @Test
    void rbacInvitationsSharingAndActiveTripAiCreditIsolation() {
        AiItineraryResponse aiItin = seedAiItinerary(owner.id());
        Long tripId = tripMgmt.applyAiItineraryToTrip(
            owner.id(), aiItin.itineraryId(),
            new ApplyAiItineraryRequest("CREATE_NEW", "Trip Bảo Mật", null, null, null, "PLANNED", false, "idem-sec", null)
        ).tripId();

        // 1. Private Trip IDOR: Stranger cannot view -> 404
        assertThatThrownBy(() -> tripMgmt.getTripItinerary(stranger.id(), tripId))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getStatus()).isEqualTo(HttpStatus.NOT_FOUND));

        // 2. Owner invites Editor (email-bound) & Viewer (open token)
        InvitationCreatedResponse invEd = tripMgmt.createInvitation(owner.id(), tripId, new CreateInvitationRequest(editor.email(), "EDITOR", 7));
        InvitationCreatedResponse invVw = tripMgmt.createInvitation(owner.id(), tripId, new CreateInvitationRequest(null, "VIEWER", 7));
        InvitationCreatedResponse invRevoked = tripMgmt.createInvitation(owner.id(), tripId, new CreateInvitationRequest(null, "VIEWER", 7));
        tripMgmt.revokeInvitation(owner.id(), tripId, invRevoked.invitationId());

        // Wrong email cannot accept email-bound invite -> 403
        assertThatThrownBy(() -> tripMgmt.acceptInvitation(stranger.id(), stranger.email(), new AcceptInvitationRequest(invEd.inviteToken())))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getCode()).isEqualTo("INVITATION_EMAIL_MISMATCH"));

        // Revoked invite rejected -> 409
        assertThatThrownBy(() -> tripMgmt.acceptInvitation(stranger.id(), stranger.email(), new AcceptInvitationRequest(invRevoked.inviteToken())))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getCode()).isEqualTo("INVITATION_UNAVAILABLE"));

        // Editor & Viewer accept
        tripMgmt.acceptInvitation(editor.id(), editor.email(), new AcceptInvitationRequest(invEd.inviteToken()));
        tripMgmt.acceptInvitation(viewer.id(), viewer.email(), new AcceptInvitationRequest(invVw.inviteToken()));

        // Viewer CAN view, CANNOT add activity (403)
        assertThat(tripMgmt.getTripItinerary(viewer.id(), tripId).trip().myRole()).isEqualTo("VIEWER");
        assertThatThrownBy(() -> tripMgmt.addTripActivity(
            viewer.id(), tripId, 1,
            new TripActivityUpsertRequest(LocalDate.of(2026, 7, 10), "14:00", "15:00", 60, "Hack", "Tham quan", "Place", "", 0L, "PER_GROUP", "", "", false, "PLANNED", null)
        ))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getStatus()).isEqualTo(HttpStatus.FORBIDDEN));

        // Editor CAN add activity, CANNOT archive (Owner only -> 403)
        TripItineraryViewDto edAdded = tripMgmt.addTripActivity(
            editor.id(), tripId, 1,
            new TripActivityUpsertRequest(LocalDate.of(2026, 7, 10), "14:00", "15:00", 60, "Cafe do Editor thêm", "Ăn uống", "Quán Cafe", "", 120_000L, "PER_GROUP", "", "", false, "PLANNED", null)
        );
        assertThat(edAdded.days().get(0).activities()).hasSize(2);
        assertThatThrownBy(() -> tripMgmt.archiveTrip(editor.id(), tripId))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getStatus()).isEqualTo(HttpStatus.FORBIDDEN));

        // Owner cannot leave trip -> 409
        assertThatThrownBy(() -> tripMgmt.leaveTrip(owner.id(), tripId))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getCode()).isEqualTo("OWNER_CANNOT_LEAVE"));

        // 3. Active Trip AI Suggestion: Editor calls AI -> 1 Credit deducted from EDITOR, Owner credits UNCHANGED!
        int ownerCreditsBefore = aiUsageService.getQuotaStatus(owner.id()).creditsRemaining();
        int editorCreditsBefore = aiUsageService.getQuotaStatus(editor.id()).creditsRemaining();
        Long actId = edAdded.days().get(0).activities().get(0).id();
        when(llmClient.generateJson(anyString(), anyString()))
            .thenReturn(new LlmCompletionResult(
                "{\"suggestions\":[{\"suggestionId\":\"s1\",\"activityName\":\"Quán trà chiều\",\"category\":\"Ăn uống\",\"description\":\"Yên tĩnh\",\"placeName\":\"Tiệm Trà\",\"address\":\"\",\"durationMinutes\":90,\"estimatedCost\":150000,\"estimatedTravelTime\":10,\"recommendationReason\":\"Yên tĩnh\",\"advantages\":[],\"tradeOffs\":[],\"warnings\":[],\"verificationStatus\":\"UNVERIFIED\"}]}",
                "gemini", "gemini-2.5-flash", 150, 200, 300L
            ));
        ActiveTripAiSuggestResponse aiSug = tripMgmt.suggestActiveTripActivity(
            editor.id(), tripId, new ActiveTripAiSuggestRequest(actId, "Yên tĩnh hơn", "")
        );
        assertThat(aiSug.suggestions()).hasSize(1);
        assertThat(aiUsageService.getQuotaStatus(editor.id()).creditsRemaining()).isEqualTo(editorCreditsBefore - 1);
        assertThat(aiUsageService.getQuotaStatus(owner.id()).creditsRemaining()).isEqualTo(ownerCreditsBefore);

        // 4. Read-Only Sharing & Revocation
        ShareLinkResponse share = tripMgmt.createShareLink(owner.id(), tripId);
        PublicSharedTripDto pub = tripMgmt.getPublicSharedTrip(share.shareToken());
        assertThat(pub.title()).isEqualTo("Trip Bảo Mật");
        assertThat(pub.days()).hasSize(2);

        tripMgmt.revokeShareLink(owner.id(), tripId);
        assertThatThrownBy(() -> tripMgmt.getPublicSharedTrip(share.shareToken()))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getCode()).isEqualTo("SHARE_LINK_INVALID"));
    }

    private AiItineraryResponse seedAiItinerary(Long userId) {
        TravelPreferencesRequest prefs = new TravelPreferencesRequest(
            "TP. Hồ Chí Minh", "Đà Lạt", false,
            LocalDate.of(2026, 7, 10), LocalDate.of(2026, 7, 11),
            2, 5_000_000L, 2_500_000L, "Bạn bè", 0, 0, "Linh hoạt",
            List.of("Thiên nhiên", "Cafe"), null, "Thư giãn", "Yên tĩnh", "", "Cân đối",
            List.of("Lưu trú"), true, List.of("Homestay"), List.of("Ô tô"), "", false, null, null, null, null, null,
            "p4-seed-" + UUID.randomUUID().toString().substring(0, 8)
        );
        String optsJson = """
            {"destination":"Đà Lạt","options":[
              {"optionId":"opt-1","title":"Nghỉ dưỡng","description":"Nhẹ nhàng","travelStyle":"Nghỉ dưỡng","pace":"Thư giãn","restLevel":"Cao","highlights":["Hồ"],"budgetBreakdown":{"accommodation":1200000,"transportation":600000,"food":800000,"attractions":300000,"entertainment":100000,"shopping":100000,"other":100000,"reserve":300000},"suggestedActivities":["Dạo hồ"],"dailyOverview":["N1","N2"],"advantages":["Êm"],"tradeOffs":["Ít điểm"],"matchingReasons":["Hợp"],"warnings":[]},
              {"optionId":"opt-2","title":"Ẩm thực","description":"Ăn ngon","travelStyle":"Ẩm thực","pace":"Cân bằng","restLevel":"Vừa","highlights":["Chợ đêm"],"budgetBreakdown":{"accommodation":1200000,"transportation":600000,"food":1200000,"attractions":300000,"entertainment":100000,"shopping":100000,"other":100000,"reserve":300000},"suggestedActivities":["Chợ đêm"],"dailyOverview":["N1","N2"],"advantages":["Ngon"],"tradeOffs":["Đông"],"matchingReasons":["Hợp"],"warnings":[]},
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
        AiItineraryResponse itin = aiItineraryService.generateDetailedItinerary(
            userId, new GenerateItineraryRequest(gen.generationId(), "opt-1", "p4-itin-" + UUID.randomUUID().toString().substring(0, 8), false)
        );
        Mockito.reset(llmClient);
        return itin;
    }
}
