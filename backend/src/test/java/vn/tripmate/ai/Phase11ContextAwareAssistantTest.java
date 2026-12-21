package vn.tripmate.ai;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import vn.tripmate.account.AccountService;
import vn.tripmate.account.RegisterRequest;
import vn.tripmate.account.UserDto;
import vn.tripmate.ai.dto.GlobalAiAssistantDtos.*;
import vn.tripmate.ai.provider.LlmClient;
import vn.tripmate.ai.provider.LlmCompletionResult;
import vn.tripmate.ai.service.GlobalAiAssistantService;
import vn.tripmate.finance.dto.Phase06bFinanceDtos.*;
import vn.tripmate.finance.service.TripFinanceService;
import vn.tripmate.member.MemberRepository;
import vn.tripmate.member.TripMember;
import vn.tripmate.trip.Trip;
import vn.tripmate.trip.TripRepository;
import vn.tripmate.trip.TripRequest;
import vn.tripmate.trip.dto.Phase04TripDtos.*;
import vn.tripmate.trip.service.TripManagementService;
import vn.tripmate.utilities.dto.Phase06cDtos.ChecklistItemCreateRequest;
import vn.tripmate.utilities.service.TripUtilitiesService;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@TestPropertySource(properties = "spring.datasource.url=jdbc:h2:mem:tripmate_phase11_test;MODE=PostgreSQL;DB_CLOSE_DELAY=-1")
class Phase11ContextAwareAssistantTest {

    static final AtomicInteger LLM_CALL_COUNT = new AtomicInteger(0);
    static final AtomicReference<String> LAST_PROMPT = new AtomicReference<>("");

    @TestConfiguration
    static class MockPhase11LlmConfig {
        @Bean
        @Primary
        LlmClient mockLlmClient() {
            return (systemInstruction, userPrompt) -> {
                LLM_CALL_COUNT.incrementAndGet();
                LAST_PROMPT.set(userPrompt);
                return new LlmCompletionResult(
                    """
                    {
                      "reply": "Chi tiêu hiện tại đang trong ngưỡng an toàn. Bạn nên giữ phần dự phòng cho các bữa ăn tối ngày cuối.",
                      "suggestions": ["Còn bao nhiêu tiền?", "Checklist còn thiếu gì?"],
                      "activeConstraints": [],
                      "titleSuggestion": "Phân tích chi tiêu",
                      "summaryUpdate": "Phân tích chi tiêu chuyến đi",
                      "navActions": [{"label": "Mở Ngân sách", "href": "/app/budget"}]
                    }
                    """,
                    "mock", "gemini-3.5-flash-lite", 200, 110, 90L
                );
            };
        }
    }

    @Autowired private AccountService accountService;
    @Autowired private TripRepository tripRepo;
    @Autowired private MemberRepository memberRepo;
    @Autowired private TripManagementService tripManagementService;
    @Autowired private TripFinanceService tripFinanceService;
    @Autowired private TripUtilitiesService tripUtilitiesService;
    @Autowired private GlobalAiAssistantService assistantService;

    @BeforeEach
    void reset() {
        LLM_CALL_COUNT.set(0);
        LAST_PROMPT.set("");
    }

    private UserDto register(String prefix) {
        return accountService.register(new RegisterRequest(
            prefix + " User",
            prefix + "+" + UUID.randomUUID().toString().substring(0, 8) + "@tripmate.test",
            "TripMateQa!2026"
        ));
    }

    private Trip createTripWithOwner(Long ownerId, String title, String destination, long budgetVnd) {
        LocalDate start = LocalDate.now().plusDays(1);
        Trip trip = tripRepo.saveAndFlush(new Trip(
            ownerId,
            new TripRequest(title, destination, start, start.plusDays(2), budgetVnd)
        ));
        memberRepo.saveAndFlush(new TripMember(trip.getId(), "Owner", ownerId));
        if (budgetVnd > 0) {
            tripFinanceService.updateBudget(ownerId, trip.getId(), new TripBudgetUpdateRequest(budgetVnd, 0L, "VND"));
        }
        return trip;
    }

    @Test
    void exactFinancialMathLiveRefreshAndSettlementDoesNotDoubleCount() {
        UserDto owner = register("finowner");
        UserDto friend = register("finfriend");
        Trip trip = createTripWithOwner(owner.id(), "Đà Lạt 3N2Đ", "Đà Lạt", 4_000_000L);

        // Invite friend as EDITOR
        InvitationCreatedResponse inv = tripManagementService.createInvitation(
            owner.id(), trip.getId(), new CreateInvitationRequest(friend.email(), "EDITOR", 7)
        );
        tripManagementService.acceptInvitation(friend.id(), friend.email(), new AcceptInvitationRequest(inv.inviteToken()));

        TripMember friendMember = memberRepo.saveAndFlush(new TripMember(trip.getId(), "Friend", friend.id()));
        List<TripMember> members = memberRepo.findAllByTripIdOrderByIdAsc(trip.getId());
        Long ownerMemberId = members.stream().filter(m -> owner.id().equals(m.getUserId())).findFirst().orElseThrow().getId();
        Long friendMemberId = friendMember.getId();

        // 1. Add 1,250,000 VND expense -> remaining MUST be 2,750,000 VND (0 LLM call!)
        tripFinanceService.createExpense(owner.id(), trip.getId(), new ExpenseUpsertRequest(
            "Khách sạn Đà Lạt", "2 đêm", "ACCOMMODATION", 1_250_000L, "VND",
            ownerMemberId, LocalDate.now(), "EQUAL",
            List.of(
                new SplitParticipantInput(ownerMemberId, null, null, null),
                new SplitParticipantInput(friendMemberId, null, null, null)
            ),
            null, null, null, UUID.randomUUID().toString()
        ));

        GlobalChatTurnResponseDto q1 = assistantService.sendMessage(owner.id(), new SendGlobalMessageRequest(
            null, "TRIP", String.valueOf(trip.getId()), "/app/trips/" + trip.getId(), 1,
            "Còn bao nhiêu tiền?", UUID.randomUUID().toString()
        ));
        assertEquals("DATA", q1.sourceType());
        assertFalse(q1.usedLlm());
        assertEquals(0, LLM_CALL_COUNT.get());
        assertTrue(q1.reply().contains("2.750.000"), "Expected 2.750.000 VND remaining, got: " + q1.reply());
        assertFalse(q1.dataCards().isEmpty());

        // 2. Add 100,000 VND expense -> remaining MUST immediately refresh to 2,650,000 VND!
        tripFinanceService.createExpense(owner.id(), trip.getId(), new ExpenseUpsertRequest(
            "Cà phê sáng", null, "FOOD", 100_000L, "VND",
            ownerMemberId, LocalDate.now(), "EQUAL",
            List.of(
                new SplitParticipantInput(ownerMemberId, null, null, null),
                new SplitParticipantInput(friendMemberId, null, null, null)
            ),
            null, null, null, UUID.randomUUID().toString()
        ));

        GlobalChatTurnResponseDto q2 = assistantService.sendMessage(owner.id(), new SendGlobalMessageRequest(
            q1.conversationId(), "TRIP", String.valueOf(trip.getId()), "/app/trips/" + trip.getId(), 1,
            "Còn bao nhiêu tiền?", UUID.randomUUID().toString()
        ));
        assertTrue(q2.reply().contains("2.650.000"), "Expected 2.650.000 VND remaining after new expense, got: " + q2.reply());

        // 3. Add a confirmed debt settlement -> remaining MUST STILL be 2,650,000 VND (NEVER double-counted!)
        SettlementDto stl = tripFinanceService.createSettlement(friend.id(), trip.getId(), new SettlementCreateRequest(
            friendMemberId, ownerMemberId, 500_000L, "VND", "BANK_TRANSFER", "CK01", "Trả tiền phòng", UUID.randomUUID().toString()
        ));
        tripFinanceService.confirmSettlement(owner.id(), trip.getId(), stl.id());

        GlobalChatTurnResponseDto q3 = assistantService.sendMessage(owner.id(), new SendGlobalMessageRequest(
            q1.conversationId(), "TRIP", String.valueOf(trip.getId()), "/app/trips/" + trip.getId(), 1,
            "Còn bao nhiêu tiền?", UUID.randomUUID().toString()
        ));
        assertTrue(q3.reply().contains("2.650.000"), "Settlement must not double-count as trip expense: " + q3.reply());
    }

    @Test
    void enforcesRolePrivacyRevokedAccessUnsetBudgetEmptyDayAndReadOnlyGuard() {
        UserDto owner = register("privowner");
        UserDto viewer = register("privviewer");
        UserDto outsider = register("privoutsider");

        // Trip with NO budget set (0 VND)
        Trip trip = createTripWithOwner(owner.id(), "Phú Quốc Thư Giãn", "Phú Quốc", 0L);
        InvitationCreatedResponse inv = tripManagementService.createInvitation(
            owner.id(), trip.getId(), new CreateInvitationRequest(viewer.email(), "VIEWER", 7)
        );
        CollaboratorDto viewerCollab = tripManagementService.acceptInvitation(
            viewer.id(), viewer.email(), new AcceptInvitationRequest(inv.inviteToken())
        );

        // Owner adds 1 SHARED item and 1 PRIVATE item
        tripUtilitiesService.addChecklistItem(owner.id(), trip.getId(), new ChecklistItemCreateRequest(
            "Kem chống nắng", null, "Đồ đi biển", 1, "ESSENTIAL", null, "SHARED", 1
        ));
        tripUtilitiesService.addChecklistItem(owner.id(), trip.getId(), new ChecklistItemCreateRequest(
            "Hồ sơ mật của chủ chuyến", null, "Giấy tờ cá nhân", 1, "ESSENTIAL", null, "PERSONAL", 2
        ));

        // 1. Viewer sees SHARED item, NEVER sees owner's PRIVATE item!
        GlobalChatTurnResponseDto viewerChecklist = assistantService.sendMessage(viewer.id(), new SendGlobalMessageRequest(
            null, "TRIP", String.valueOf(trip.getId()), "/app/trips/" + trip.getId(), 1,
            "Checklist còn thiếu gì?", UUID.randomUUID().toString()
        ));
        assertTrue(viewerChecklist.reply().contains("Kem chống nắng"));
        assertFalse(viewerChecklist.reply().contains("Hồ sơ mật của chủ chuyến"));

        // 2. Unset budget explains clearly it cannot compute remaining
        GlobalChatTurnResponseDto unsetBudget = assistantService.sendMessage(owner.id(), new SendGlobalMessageRequest(
            null, "TRIP", String.valueOf(trip.getId()), "/app/trips/" + trip.getId(), 1,
            "Còn bao nhiêu tiền?", UUID.randomUUID().toString()
        ));
        assertTrue(unsetBudget.reply().contains("chưa đặt tổng ngân sách"));

        // 3. Empty tomorrow schedule displays concrete date
        GlobalChatTurnResponseDto emptyTomorrow = assistantService.sendMessage(owner.id(), new SendGlobalMessageRequest(
            null, "TRIP", String.valueOf(trip.getId()), "/app/trips/" + trip.getId(), 1,
            "Ngày mai có lịch gì?", UUID.randomUUID().toString()
        ));
        assertTrue(emptyTomorrow.reply().contains("chưa có hoạt động"));

        // 4. Outsider cannot access trip data
        GlobalChatTurnResponseDto outsiderAttempt = assistantService.sendMessage(outsider.id(), new SendGlobalMessageRequest(
            null, "TRIP", String.valueOf(trip.getId()), "/app/trips/" + trip.getId(), 1,
            "Checklist còn thiếu gì?", UUID.randomUUID().toString()
        ));
        assertFalse(outsiderAttempt.reply().contains("Kem chống nắng"));
        assertTrue(outsiderAttempt.reply().contains("không còn quyền xem"));

        // 5. Revoke viewer access -> viewer immediately loses trip context
        tripManagementService.removeCollaborator(owner.id(), trip.getId(), viewerCollab.id());
        GlobalChatTurnResponseDto afterRevoke = assistantService.sendMessage(viewer.id(), new SendGlobalMessageRequest(
            null, "TRIP", String.valueOf(trip.getId()), "/app/trips/" + trip.getId(), 1,
            "Checklist còn thiếu gì?", UUID.randomUUID().toString()
        ));
        assertFalse(afterRevoke.reply().contains("Kem chống nắng"));
        assertTrue(afterRevoke.reply().contains("không còn quyền xem"));

        // 6. Out-of-scope mutation ("Xóa khoản chi") stays blocked without modifying DB
        GlobalChatTurnResponseDto mutation = assistantService.sendMessage(owner.id(), new SendGlobalMessageRequest(
            null, "TRIP", String.valueOf(trip.getId()), "/app/trips/" + trip.getId(), 1,
            "Xóa khoản chi khách sạn giúp mình", UUID.randomUUID().toString()
        ));
        assertEquals("DATA", mutation.sourceType());
        assertFalse(mutation.usedLlm());
        assertTrue(mutation.reply().contains("chưa thay đổi"));

        // 7. Analytical question uses Gemini with sanitized <untrusted_trip_data>
        GlobalChatTurnResponseDto analysis = assistantService.sendMessage(owner.id(), new SendGlobalMessageRequest(
            null, "TRIP", String.valueOf(trip.getId()), "/app/trips/" + trip.getId(), 1,
            "Phân tích chi tiêu chuyến này giúp mình", UUID.randomUUID().toString()
        ));
        assertEquals("ANALYSIS", analysis.sourceType());
        assertTrue(analysis.usedLlm());
        assertTrue(LAST_PROMPT.get().contains("<untrusted_trip_data>"));
        assertFalse(analysis.dataCards().isEmpty());
    }
}
