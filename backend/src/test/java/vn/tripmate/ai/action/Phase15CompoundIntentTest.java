package vn.tripmate.ai.action;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import vn.tripmate.account.AccountService;
import vn.tripmate.account.RegisterRequest;
import vn.tripmate.account.UserDto;
import vn.tripmate.ai.action.AiActionService.ActionTurnOutcome;
import vn.tripmate.ai.entity.AiActionProposal;
import vn.tripmate.ai.entity.AiAssistantConversation;
import vn.tripmate.ai.repository.AiActionProposalRepository;
import vn.tripmate.ai.repository.AiAssistantConversationRepository;
import vn.tripmate.exception.BusinessException;
import vn.tripmate.member.MemberRepository;
import vn.tripmate.member.TripMember;
import vn.tripmate.trip.Trip;
import vn.tripmate.trip.TripRepository;
import vn.tripmate.trip.TripRequest;

import java.time.LocalDate;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;

/**
 * Phase 15 AI Tests (H2 PostgreSQL mode, 0 live Gemini calls):
 * - Compound multi-intent splitting ("Thêm áo mưa vào Checklist và thêm Hồ Xuân Hương vào chiều ngày 2")
 * - Preserves checklist item merging ("Thêm áo mưa và kem chống nắng vào checklist")
 * - Partial unsupported clause ("Thêm áo mưa vào checklist và thanh toán tiền phòng") keeps valid action
 * - Cancels pending proposal cleanly via natural Vietnamese ("bỏ yêu cầu")
 * - Follow-up turn connects time ("15 giờ, khoảng một tiếng") to pending activity proposal
 * - Second-account isolation blocks reading/cancelling another user's proposal
 */
@SpringBootTest
@ActiveProfiles("test")
@TestPropertySource(properties = "spring.datasource.url=jdbc:h2:mem:tripmate_phase15_test;MODE=PostgreSQL;DB_CLOSE_DELAY=-1")
class Phase15CompoundIntentTest {

    @Autowired private AiActionService actionService;
    @Autowired private AiActionProposalRepository proposalRepo;
    @Autowired private AiAssistantConversationRepository conversationRepo;
    @Autowired private AccountService accountService;
    @Autowired private TripRepository tripRepo;
    @Autowired private MemberRepository memberRepo;

    private UserDto newUser() {
        return accountService.register(new RegisterRequest(
            "Phase 15 QA",
            "p15-" + UUID.randomUUID().toString().substring(0, 8) + "@tripmate.local",
            "TripMateQa!2026"
        ));
    }

    private Trip newTrip(Long ownerId) {
        Trip trip = tripRepo.saveAndFlush(new Trip(
            ownerId,
            new TripRequest(
                "Đà Lạt 3N2Đ",
                "Đà Lạt",
                LocalDate.now().plusDays(10),
                LocalDate.now().plusDays(12),
                4_000_000L
            )
        ));
        memberRepo.saveAndFlush(new TripMember(trip.getId(), "Bạn", ownerId));
        return trip;
    }

    private String newConversation(Long userId, Long tripId) {
        String id = UUID.randomUUID().toString();
        conversationRepo.saveAndFlush(new AiAssistantConversation(
            id, userId, "TRIP", String.valueOf(tripId), "Phase 15 QA", "/app/trips/" + tripId
        ));
        return id;
    }

    @Test
    void splitsCompoundChecklistAndActivityWithoutDroppingSecondAction() {
        String[] parts = AiActionService.splitCompoundClauses(
            "Thêm áo mưa vào Checklist và thêm Hồ Xuân Hương vào chiều ngày 2"
        );
        assertThat(parts).hasSize(2);
        assertThat(parts[0]).contains("áo mưa");
        assertThat(parts[1]).contains("Hồ Xuân Hương");
    }

    @Test
    void doesNotOverSplitSingleChecklistWithMultipleItems() {
        String[] parts = AiActionService.splitCompoundClauses(
            "Thêm áo mưa và kem chống nắng vào checklist"
        );
        assertThat(parts).hasSize(1);
    }

    @Test
    void compoundChecklistAndActivityCreatesPrimaryProposalAndListsSecondary() {
        UserDto u = newUser();
        Trip t = newTrip(u.id());
        String convId = newConversation(u.id(), t.getId());

        ActionTurnOutcome outcome = actionService.tryHandleActionIntent(
            u.id(), convId, "TRIP", String.valueOf(t.getId()), 2,
            "Thêm áo mưa vào Checklist và thêm Hồ Xuân Hương vào chiều ngày 2"
        );

        assertThat(outcome.handled()).isTrue();
        assertThat(outcome.proposal()).isNotNull();
        assertThat(outcome.proposal().status()).isEqualTo("PENDING");
        assertThat(outcome.reply()).contains("tách yêu cầu");
        assertThat(outcome.reply()).contains("Việc 2");
        assertThat(outcome.suggestions()).anyMatch(s -> s.contains("Hồ Xuân Hương"));
    }

    @Test
    void compoundWithUnsupportedClauseKeepsValidProposalAndWarnsUser() {
        UserDto u = newUser();
        Trip t = newTrip(u.id());
        String convId = newConversation(u.id(), t.getId());

        ActionTurnOutcome outcome = actionService.tryHandleActionIntent(
            u.id(), convId, "TRIP", String.valueOf(t.getId()), 1,
            "Thêm áo mưa vào checklist và thanh toán tiền phòng"
        );

        assertThat(outcome.handled()).isTrue();
        assertThat(outcome.proposal()).isNotNull();
        assertThat(outcome.reply()).contains("Chưa hỗ trợ tự động");
        assertThat(outcome.reply()).contains("thanh toán tiền phòng");
    }

    @Test
    void cancelPendingCommandCancelsActiveProposalWithoutMutatingTrip() {
        UserDto u = newUser();
        Trip t = newTrip(u.id());
        String convId = newConversation(u.id(), t.getId());

        ActionTurnOutcome first = actionService.tryHandleActionIntent(
            u.id(), convId, "TRIP", String.valueOf(t.getId()), 1,
            "Thêm áo mưa vào checklist"
        );
        assertThat(first.proposal()).isNotNull();
        String proposalId = first.proposal().proposalId();

        ActionTurnOutcome cancelled = actionService.tryHandleActionIntent(
            u.id(), convId, "TRIP", String.valueOf(t.getId()), 1,
            "bỏ yêu cầu"
        );
        assertThat(cancelled.handled()).isTrue();
        assertThat(cancelled.proposal()).isNull();
        assertThat(cancelled.reply()).contains("Đã bỏ yêu cầu");

        AiActionProposal reloaded = proposalRepo.findByIdAndUserId(proposalId, u.id()).orElseThrow();
        assertThat(reloaded.getStatus()).isEqualTo("CANCELLED");
    }

    @Test
    void missingTimeAsksShortClarifyingQuestionWithSuggestionChips() {
        UserDto u = newUser();
        Trip t = newTrip(u.id());
        String convId = newConversation(u.id(), t.getId());

        ActionTurnOutcome first = actionService.tryHandleActionIntent(
            u.id(), convId, "TRIP", String.valueOf(t.getId()), 2,
            "Thêm quán cà phê vào ngày 2"
        );
        assertThat(first.handled()).isTrue();
        assertThat(first.proposal()).isNull();
        assertThat(first.reply()).contains("buổi sáng, buổi chiều hay buổi tối");
        assertThat(first.suggestions()).anyMatch(s -> s.contains("15:00"));
    }

    @Test
    void followUpTimeTurnConnectsToPendingActivityProposal() {
        UserDto u = newUser();
        Trip t = newTrip(u.id());
        String convId = newConversation(u.id(), t.getId());

        ActionTurnOutcome first = actionService.tryHandleActionIntent(
            u.id(), convId, "TRIP", String.valueOf(t.getId()), 2,
            "Thêm quán cà phê vào buổi chiều ngày 2"
        );
        assertThat(first.handled()).isTrue();
        assertThat(first.proposal()).isNotNull();
        String firstId = first.proposal().proposalId();

        ActionTurnOutcome refined = actionService.tryHandleActionIntent(
            u.id(), convId, "TRIP", String.valueOf(t.getId()), 2,
            "15 giờ, khoảng một tiếng"
        );
        assertThat(refined.handled()).isTrue();
        assertThat(refined.proposal()).isNotNull();
        assertThat(refined.proposal().activity()).isNotNull();
        assertThat(refined.proposal().activity().startTime()).isEqualTo("15:00");
        assertThat(proposalRepo.findByIdAndUserId(firstId, u.id()).orElseThrow().getStatus())
            .isEqualTo("SUPERSEDED");
    }

    @Test
    void secondUserCannotReadOrCancelFirstUsersProposal() {
        UserDto owner = newUser();
        UserDto intruder = newUser();
        Trip t = newTrip(owner.id());
        String convId = newConversation(owner.id(), t.getId());

        ActionTurnOutcome created = actionService.tryHandleActionIntent(
            owner.id(), convId, "TRIP", String.valueOf(t.getId()), 1,
            "Thêm áo mưa vào checklist"
        );
        assertThat(created.proposal()).isNotNull();
        String proposalId = created.proposal().proposalId();

        assertThat(actionService.findProposalDto(intruder.id(), proposalId)).isEmpty();
        assertThrows(BusinessException.class, () -> actionService.cancelProposal(intruder.id(), proposalId));
    }
}
