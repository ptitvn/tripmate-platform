package vn.tripmate.ai;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import vn.tripmate.account.AccountService;
import vn.tripmate.account.RegisterRequest;
import vn.tripmate.account.UserDto;
import vn.tripmate.ai.action.AiActionDtos;
import vn.tripmate.ai.action.AiActionDtos.*;
import vn.tripmate.ai.action.AiActionService;
import vn.tripmate.ai.dto.GlobalAiAssistantDtos.*;
import vn.tripmate.ai.entity.AiActionProposal;
import vn.tripmate.ai.provider.LlmClient;
import vn.tripmate.ai.provider.LlmCompletionResult;
import vn.tripmate.ai.repository.AiActionProposalRepository;
import vn.tripmate.ai.service.GlobalAiAssistantService;
import vn.tripmate.exception.BusinessException;
import vn.tripmate.member.MemberRepository;
import vn.tripmate.member.TripMember;
import vn.tripmate.trip.Trip;
import vn.tripmate.trip.TripRepository;
import vn.tripmate.trip.TripRequest;
import vn.tripmate.trip.dto.Phase04TripDtos.*;
import vn.tripmate.trip.service.TripManagementService;
import vn.tripmate.utilities.dto.Phase06cDtos.ChecklistBoardDto;
import vn.tripmate.utilities.service.TripUtilitiesService;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@TestPropertySource(properties = "spring.datasource.url=jdbc:h2:mem:tripmate_phase12_test;MODE=PostgreSQL;DB_CLOSE_DELAY=-1")
class Phase12AiAgentActionTest {

    static final AtomicInteger LLM_CALLS = new AtomicInteger(0);

    @TestConfiguration
    static class MockPhase12LlmConfig {
        @Bean
        @Primary
        LlmClient mockLlmClient() {
            return (systemInstruction, userPrompt) -> {
                LLM_CALLS.incrementAndGet();
                return new LlmCompletionResult(
                    """
                    {
                      "reply": "Bạn nên mang theo áo mưa mỏng để phòng mưa bất chợt nhé.",
                      "suggestions": ["Thêm áo mưa vào checklist"],
                      "activeConstraints": [],
                      "titleSuggestion": "Tư vấn hành lý",
                      "summaryUpdate": "Tư vấn mang áo mưa",
                      "navActions": []
                    }
                    """,
                    "mock", "gemini-3.5-flash-lite", 100, 60, 50L
                );
            };
        }
    }

    @Autowired private AccountService accountService;
    @Autowired private TripRepository tripRepo;
    @Autowired private MemberRepository memberRepo;
    @Autowired private TripManagementService tripManagementService;
    @Autowired private TripUtilitiesService tripUtilitiesService;
    @Autowired private GlobalAiAssistantService assistantService;
    @Autowired private AiActionService actionService;
    @Autowired private AiActionProposalRepository proposalRepo;

    @BeforeEach
    void reset() {
        LLM_CALLS.set(0);
    }

    private UserDto register(String prefix) {
        return accountService.register(new RegisterRequest(
            prefix + " User",
            prefix + "+" + UUID.randomUUID().toString().substring(0, 8) + "@tripmate.test",
            "TripMateQa!2026"
        ));
    }

    private Trip createTrip(Long ownerId, String title, String destination) {
        LocalDate start = LocalDate.now().plusDays(5);
        Trip trip = tripRepo.saveAndFlush(new Trip(
            ownerId,
            new TripRequest(title, destination, start, start.plusDays(2), 5_000_000L)
        ));
        memberRepo.saveAndFlush(new TripMember(trip.getId(), "Owner", ownerId));
        return trip;
    }

    @Test
    void checklistAddSingleMultiDuplicateCancelIdempotencyUndoAndAdvisoryDistinction() {
        UserDto owner = register("chkowner");
        Trip trip = createTrip(owner.id(), "Đà Lạt Cuối Tuần", "Đà Lạt");

        // Question vs Command: "Có nên mang áo mưa không?" -> Advisory only, NO actionProposal!
        GlobalChatTurnResponseDto advice = assistantService.sendMessage(owner.id(), new SendGlobalMessageRequest(
            null, "TRIP", String.valueOf(trip.getId()), "/app/trips/" + trip.getId(), 1,
            "Có nên mang áo mưa không?", UUID.randomUUID().toString()
        ));
        assertNull(advice.actionProposal());

        // T01: Add single item ("Thêm áo mưa vào checklist") -> PENDING proposal, DB untouched before confirm
        int llmBefore = LLM_CALLS.get();
        GlobalChatTurnResponseDto prop1 = assistantService.sendMessage(owner.id(), new SendGlobalMessageRequest(
            advice.conversationId(), "TRIP", String.valueOf(trip.getId()), "/app/trips/" + trip.getId(), 1,
            "Thêm áo mưa vào checklist", UUID.randomUUID().toString()
        ));
        assertNotNull(prop1.actionProposal());
        assertEquals(AiActionDtos.TOOL_ADD_CHECKLIST, prop1.actionProposal().actionType());
        assertEquals(0, tripUtilitiesService.getChecklist(owner.id(), trip.getId(), null, null, null, null).items().size());

        // T10 & T16: Confirm twice with same idempotencyKey -> creates ONLY 1 DB item, 0 Gemini calls!
        String idem = UUID.randomUUID().toString();
        ExecuteActionResponseDto exec1 = actionService.confirmProposal(owner.id(), prop1.actionProposal().proposalId(), new ConfirmActionRequest(idem, null));
        ExecuteActionResponseDto exec1Replay = actionService.confirmProposal(owner.id(), prop1.actionProposal().proposalId(), new ConfirmActionRequest(idem, null));
        assertFalse(exec1.idempotentReplay());
        assertTrue(exec1Replay.idempotentReplay());
        assertEquals(1, exec1.itemsCreated());
        assertEquals(llmBefore, LLM_CALLS.get());
        assertEquals(1, tripUtilitiesService.getChecklist(owner.id(), trip.getId(), null, null, null, null).items().size());

        // T02 & T03: Add multiple items including duplicate "Áo mưa" + "Kem chống nắng" + "Kính râm"
        GlobalChatTurnResponseDto prop2 = assistantService.sendMessage(owner.id(), new SendGlobalMessageRequest(
            advice.conversationId(), "TRIP", String.valueOf(trip.getId()), "/app/trips/" + trip.getId(), 1,
            "Thêm áo mưa, kem chống nắng và kính râm vào checklist", UUID.randomUUID().toString()
        ));
        assertNotNull(prop2.actionProposal());
        assertEquals(3, prop2.actionProposal().checklistItems().size());
        assertTrue(prop2.actionProposal().checklistItems().get(0).duplicate());
        assertFalse(prop2.actionProposal().checklistItems().get(0).selected());
        assertFalse(prop2.actionProposal().warnings().isEmpty());

        // Confirm selecting only index 1 ("Kem chống nắng")
        ExecuteActionResponseDto exec2 = actionService.confirmProposal(
            owner.id(), prop2.actionProposal().proposalId(),
            new ConfirmActionRequest(UUID.randomUUID().toString(), List.of(1))
        );
        assertEquals(1, exec2.itemsCreated());
        ChecklistBoardDto afterAdd = tripUtilitiesService.getChecklist(owner.id(), trip.getId(), null, null, null, null);
        assertEquals(2, afterAdd.items().size());

        // T09: Undo exec2 -> removes ONLY "Kem chống nắng", keeping "Áo mưa"!
        UndoActionResponseDto undone = actionService.undoProposal(owner.id(), prop2.actionProposal().proposalId());
        assertEquals("UNDONE", undone.status());
        assertEquals(1, undone.itemsRemoved());
        assertEquals(1, tripUtilitiesService.getChecklist(owner.id(), trip.getId(), null, null, null, null).items().size());

        // T04: Cancel proposal leaves DB untouched
        GlobalChatTurnResponseDto prop3 = assistantService.sendMessage(owner.id(), new SendGlobalMessageRequest(
            advice.conversationId(), "TRIP", String.valueOf(trip.getId()), "/app/trips/" + trip.getId(), 1,
            "Thêm pin dự phòng vào checklist", UUID.randomUUID().toString()
        ));
        actionService.cancelProposal(owner.id(), prop3.actionProposal().proposalId());
        assertEquals(1, tripUtilitiesService.getChecklist(owner.id(), trip.getId(), null, null, null, null).items().size());
    }

    @Test
    void activityMultiTurnRefinementLockedProtectionExpiryPermissionsAndRevocation() {
        UserDto owner = register("actowner");
        UserDto viewer = register("actviewer");
        UserDto editor = register("acteditor");
        Trip trip = createTrip(owner.id(), "Đà Lạt 3N2Đ", "Đà Lạt");

        // Add locked activity on Day 2 (15:00-16:30)
        LocalDate day2Date = trip.getStartDate().plusDays(1);
        tripManagementService.addTripActivity(owner.id(), trip.getId(), 2, new TripActivityUpsertRequest(
            day2Date, "15:00", "16:30", 90, "Check-in Resort Đã Khóa", "Lưu trú", "Resort Đà Lạt",
            null, 0L, "FIXED", null, "Cố định", true, "PLANNED", null
        ));

        // T07 & T08: Propose activity overlapping locked activity at 15:00 -> lockedConflict = true -> confirm blocked!
        GlobalChatTurnResponseDto propConflict = assistantService.sendMessage(owner.id(), new SendGlobalMessageRequest(
            null, "TRIP", String.valueOf(trip.getId()), "/app/trips/" + trip.getId(), 2,
            "Thêm quán cà phê vào ngày 2 lúc 15:00", UUID.randomUUID().toString()
        ));
        assertNotNull(propConflict.actionProposal());
        assertTrue(propConflict.actionProposal().activity().lockedConflict());
        BusinessException lockEx = assertThrows(BusinessException.class, () ->
            actionService.confirmProposal(owner.id(), propConflict.actionProposal().proposalId(), new ConfirmActionRequest(UUID.randomUUID().toString(), null))
        );
        assertEquals("LOCKED_ACTIVITY_CONFLICT", lockEx.getCode());

        // T05: Multi-turn refinement ("Muộn hơn 1 tiếng đi") -> supersedes old proposal, shifts to 16:00-17:30 -> still overlaps 16:30, shift 1 more hour -> 17:00-18:30 (clean!)
        GlobalChatTurnResponseDto shift1 = assistantService.sendMessage(owner.id(), new SendGlobalMessageRequest(
            propConflict.conversationId(), "TRIP", String.valueOf(trip.getId()), "/app/trips/" + trip.getId(), 2,
            "Muộn hơn 2 tiếng đi", UUID.randomUUID().toString()
        ));
        assertEquals("SUPERSEDED", proposalRepo.findById(propConflict.actionProposal().proposalId()).orElseThrow().getStatus());
        assertNotNull(shift1.actionProposal());
        assertEquals("17:00", shift1.actionProposal().activity().startTime());
        assertFalse(shift1.actionProposal().activity().lockedConflict());

        // T06: Confirm shifted activity -> added cleanly to Day 2, then Undo removes it!
        ExecuteActionResponseDto added = actionService.confirmProposal(
            owner.id(), shift1.actionProposal().proposalId(), new ConfirmActionRequest(UUID.randomUUID().toString(), null)
        );
        assertEquals(1, added.itemsCreated());
        assertEquals(2, tripManagementService.getTripItinerary(owner.id(), trip.getId()).days().get(1).activities().size());

        UndoActionResponseDto undoneAct = actionService.undoProposal(owner.id(), shift1.actionProposal().proposalId());
        assertEquals(1, undoneAct.itemsRemoved());
        assertEquals(1, tripManagementService.getTripItinerary(owner.id(), trip.getId()).days().get(1).activities().size());

        // T11: Expired proposal rejected with 409 PROPOSAL_EXPIRED
        Instant past = Instant.now().minusSeconds(60);
        AiActionProposal expired = proposalRepo.saveAndFlush(new AiActionProposal(
            UUID.randomUUID().toString(), owner.id(), shift1.conversationId(), trip.getId(),
            AiActionDtos.TOOL_ADD_CHECKLIST, "Expired", "Expired", "[]", "[]", 1, past.minusSeconds(900), past
        ));
        BusinessException expEx = assertThrows(BusinessException.class, () ->
            actionService.confirmProposal(owner.id(), expired.getId(), new ConfirmActionRequest(UUID.randomUUID().toString(), null))
        );
        assertEquals("PROPOSAL_EXPIRED", expEx.getCode());

        // T12: VIEWER cannot propose checklist add
        InvitationCreatedResponse vInv = tripManagementService.createInvitation(owner.id(), trip.getId(), new CreateInvitationRequest(viewer.email(), "VIEWER", 7));
        tripManagementService.acceptInvitation(viewer.id(), viewer.email(), new AcceptInvitationRequest(vInv.inviteToken()));
        GlobalChatTurnResponseDto viewerTry = assistantService.sendMessage(viewer.id(), new SendGlobalMessageRequest(
            null, "TRIP", String.valueOf(trip.getId()), "/app/trips/" + trip.getId(), 1,
            "Thêm áo mưa vào checklist", UUID.randomUUID().toString()
        ));
        assertNull(viewerTry.actionProposal());
        assertTrue(viewerTry.reply().contains("không có quyền chỉnh sửa"));

        // T13: EDITOR creates proposal, then permission revoked before confirm -> rejected with 403!
        InvitationCreatedResponse eInv = tripManagementService.createInvitation(owner.id(), trip.getId(), new CreateInvitationRequest(editor.email(), "EDITOR", 7));
        CollaboratorDto editorCollab = tripManagementService.acceptInvitation(editor.id(), editor.email(), new AcceptInvitationRequest(eInv.inviteToken()));
        GlobalChatTurnResponseDto editorProp = assistantService.sendMessage(editor.id(), new SendGlobalMessageRequest(
            null, "TRIP", String.valueOf(trip.getId()), "/app/trips/" + trip.getId(), 1,
            "Thêm áo mưa vào checklist", UUID.randomUUID().toString()
        ));
        assertNotNull(editorProp.actionProposal());

        tripManagementService.removeCollaborator(owner.id(), trip.getId(), editorCollab.id());
        BusinessException revokedEx = assertThrows(BusinessException.class, () ->
            actionService.confirmProposal(editor.id(), editorProp.actionProposal().proposalId(), new ConfirmActionRequest(UUID.randomUUID().toString(), null))
        );
        assertTrue(revokedEx.getStatus() == HttpStatus.FORBIDDEN || revokedEx.getStatus() == HttpStatus.NOT_FOUND);

        // Forbidden out-of-scope action ("Xóa chuyến đi") refused cleanly
        GlobalChatTurnResponseDto forbidden = assistantService.sendMessage(owner.id(), new SendGlobalMessageRequest(
            shift1.conversationId(), "TRIP", String.valueOf(trip.getId()), "/app/trips/" + trip.getId(), 1,
            "Xóa chuyến đi này giúp tôi", UUID.randomUUID().toString()
        ));
        assertNull(forbidden.actionProposal());
        assertTrue(forbidden.reply().contains("không thực hiện"));
    }

    @Test
    void checklistActionReturnsTripSpecificLinkAndOnlyMutatesTargetTripWithSingleUndo() {
        UserDto owner = register("twotrips");
        Trip hue = createTrip(owner.id(), "Huế 3N2Đ", "Huế");
        Trip daLat = createTrip(owner.id(), "Đà Lạt 3N2Đ", "Đà Lạt");

        GlobalChatTurnResponseDto turn = assistantService.sendMessage(owner.id(), new SendGlobalMessageRequest(
            null, "TRIP", String.valueOf(hue.getId()), "/app/trips/" + hue.getId(), 1,
            "Thêm áo mưa vào checklist", UUID.randomUUID().toString()
        ));
        assertNotNull(turn.actionProposal());
        assertEquals(hue.getId(), turn.actionProposal().tripId());
        assertTrue(turn.navActions().stream().anyMatch(a -> ("/app/checklist?tripId=" + hue.getId()).equals(a.href())));

        ExecuteActionResponseDto exec = actionService.confirmProposal(
            owner.id(), turn.actionProposal().proposalId(), new ConfirmActionRequest(UUID.randomUUID().toString(), null)
        );
        assertEquals("/app/checklist?tripId=" + hue.getId(), exec.viewHref());
        assertEquals(1, tripUtilitiesService.getChecklist(owner.id(), hue.getId(), null, null, null, null).items().size());
        assertEquals(0, tripUtilitiesService.getChecklist(owner.id(), daLat.getId(), null, null, null, null).items().size());

        UndoActionResponseDto firstUndo = actionService.undoProposal(owner.id(), turn.actionProposal().proposalId());
        assertEquals(1, firstUndo.itemsRemoved());
        assertEquals(0, tripUtilitiesService.getChecklist(owner.id(), hue.getId(), null, null, null, null).items().size());

        UndoActionResponseDto secondUndo = actionService.undoProposal(owner.id(), turn.actionProposal().proposalId());
        assertEquals(0, secondUndo.itemsRemoved());
    }

    @Test
    void conversationReloadRestoresActionProposalAndLiveStatusWithoutDuplicateExecution() {
        UserDto owner = register("reloadprop");
        Trip hue = createTrip(owner.id(), "Huế Reload Test", "Huế");

        GlobalChatTurnResponseDto turn = assistantService.sendMessage(owner.id(), new SendGlobalMessageRequest(
            null, "TRIP", String.valueOf(hue.getId()), "/app/trips/" + hue.getId(), 1,
            "Thêm ô che nắng vào checklist", UUID.randomUUID().toString()
        ));
        assertNotNull(turn.actionProposal());
        String convId = turn.conversationId();
        String propId = turn.actionProposal().proposalId();

        // Reload while PENDING
        var detailPending = assistantService.getConversation(owner.id(), convId);
        var lastPendingMsg = detailPending.messages().getLast();
        assertNotNull(lastPendingMsg.actionProposal(), "PENDING proposal must be restored on reload");
        assertEquals(propId, lastPendingMsg.actionProposal().proposalId());
        assertEquals("PENDING", lastPendingMsg.actionProposal().status());

        // Confirm once
        String confirmIdem = UUID.randomUUID().toString();
        ExecuteActionResponseDto exec1 = actionService.confirmProposal(owner.id(), propId, new ConfirmActionRequest(confirmIdem, null));
        assertEquals("EXECUTED", exec1.status());

        // Duplicate confirm must be idempotent
        ExecuteActionResponseDto exec2 = actionService.confirmProposal(owner.id(), propId, new ConfirmActionRequest(confirmIdem, null));
        assertTrue(exec2.idempotentReplay());
        assertEquals(1, tripUtilitiesService.getChecklist(owner.id(), hue.getId(), null, null, null, null).items().size());

        // Reload while EXECUTED
        var detailExecuted = assistantService.getConversation(owner.id(), convId);
        assertEquals("EXECUTED", detailExecuted.messages().getLast().actionProposal().status());

        // Undo once and reload while UNDONE
        actionService.undoProposal(owner.id(), propId);
        var detailUndone = assistantService.getConversation(owner.id(), convId);
        assertEquals("UNDONE", detailUndone.messages().getLast().actionProposal().status());
        assertEquals(0, tripUtilitiesService.getChecklist(owner.id(), hue.getId(), null, null, null, null).items().size());
    }
}
