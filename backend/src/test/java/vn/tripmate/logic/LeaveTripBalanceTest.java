package vn.tripmate.logic;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.ActiveProfiles;
import vn.tripmate.account.AccountService;
import vn.tripmate.account.RegisterRequest;
import vn.tripmate.account.UserDto;
import vn.tripmate.exception.BusinessException;
import vn.tripmate.finance.dto.Phase06bFinanceDtos.*;
import vn.tripmate.finance.service.TripFinanceService;
import vn.tripmate.member.MemberRepository;
import vn.tripmate.member.TripMember;
import vn.tripmate.trip.TripDto;
import vn.tripmate.trip.TripRequest;
import vn.tripmate.trip.TripService;
import vn.tripmate.trip.dto.Phase04TripDtos.*;
import vn.tripmate.trip.service.TripManagementService;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest
@ActiveProfiles("test")
class LeaveTripBalanceTest {

    @Autowired private AccountService accounts;
    @Autowired private TripService tripService;
    @Autowired private TripManagementService tripMgmt;
    @Autowired private TripFinanceService finance;
    @Autowired private MemberRepository memberRepo;

    private UserDto register(String prefix) {
        return accounts.register(new RegisterRequest(
            prefix,
            prefix + "-" + UUID.randomUUID().toString().substring(0, 8) + "@tripmate.test",
            "StrongPass!2026"
        ));
    }

    @Test
    void leaveBlockedWhenBalanceNonZeroAllowedWhenSettledAndReinviteReattachesExistingMember() {
        UserDto owner = register("lv-owner");
        UserDto friend = register("lv-friend");

        TripDto trip = tripService.create(owner.id(), new TripRequest(
            "Sapa Rời Nhóm", "Sa Pa", LocalDate.now().plusDays(6), LocalDate.now().plusDays(8), 3_000_000L
        ));
        var inv1 = tripMgmt.createInvitation(owner.id(), trip.id(), new CreateInvitationRequest(friend.email(), "EDITOR", 7));
        tripMgmt.acceptInvitation(friend.id(), friend.email(), new AcceptInvitationRequest(inv1.inviteToken()));

        List<TripMember> members = memberRepo.findAllByTripIdOrderByIdAsc(trip.id());
        TripMember mOwner = members.stream().filter(m -> owner.id().equals(m.getUserId())).findFirst().orElseThrow();
        TripMember mFriend = members.stream().filter(m -> friend.id().equals(m.getUserId())).findFirst().orElseThrow();

        // Owner pays 400k split equally -> Friend owes 200k
        finance.createExpense(owner.id(), trip.id(), new ExpenseUpsertRequest(
            "Vé tàu", null, "TRANSPORTATION", 400_000L, "VND",
            mOwner.getId(), LocalDate.now(), "EQUAL",
            List.of(
                new SplitParticipantInput(mOwner.getId(), null, null, null),
                new SplitParticipantInput(mFriend.getId(), null, null, null)
            ),
            null, null, null, null
        ));

        // 1. Leave blocked with 409 LEAVE_BLOCKED_OUTSTANDING_BALANCE
        assertThatThrownBy(() -> tripMgmt.leaveTrip(friend.id(), trip.id()))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> {
                BusinessException be = (BusinessException) ex;
                assertThat(be.getStatus()).isEqualTo(HttpStatus.CONFLICT);
                assertThat(be.getCode()).isEqualTo("LEAVE_BLOCKED_OUTSTANDING_BALANCE");
            });

        // 2. Settle debt -> leave succeeds
        SettlementDto st = finance.createSettlement(friend.id(), trip.id(), new SettlementCreateRequest(
            mFriend.getId(), mOwner.getId(), 200_000L, "VND", "BANK_TRANSFER", null, null, null
        ));
        finance.confirmSettlement(owner.id(), trip.id(), st.id());

        tripMgmt.leaveTrip(friend.id(), trip.id());

        // 3. After leaving, friend cannot view trip anymore
        assertThatThrownBy(() -> tripMgmt.getTripItinerary(friend.id(), trip.id()))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getStatus()).isEqualTo(HttpStatus.NOT_FOUND));

        // 4. Re-inviting friend re-attaches existing TripMember without duplicate error
        var inv2 = tripMgmt.createInvitation(owner.id(), trip.id(), new CreateInvitationRequest(friend.email(), "EDITOR", 7));
        tripMgmt.acceptInvitation(friend.id(), friend.email(), new AcceptInvitationRequest(inv2.inviteToken()));

        List<TripMember> afterRejoin = memberRepo.findAllByTripIdOrderByIdAsc(trip.id());
        assertThat(afterRejoin.stream().filter(m -> friend.id().equals(m.getUserId())).count()).isEqualTo(1);
        assertThat(afterRejoin.stream().filter(m -> friend.id().equals(m.getUserId())).findFirst().orElseThrow().getId())
            .isEqualTo(mFriend.getId());

        // 5. Removing collaborator with non-zero balance keeps TripMember as guest & returns warning
        finance.createExpense(owner.id(), trip.id(), new ExpenseUpsertRequest(
            "Ăn tối", null, "FOOD", 300_000L, "VND",
            mOwner.getId(), LocalDate.now(), "EQUAL",
            List.of(
                new SplitParticipantInput(mOwner.getId(), null, null, null),
                new SplitParticipantInput(mFriend.getId(), null, null, null)
            ),
            null, null, null, null
        ));
        Long friendCollabId = tripMgmt.listCollaborators(owner.id(), trip.id()).stream()
            .filter(c -> friend.id().equals(c.userId())).findFirst().orElseThrow().id();
        String msg = tripMgmt.removeCollaboratorWithNotice(owner.id(), trip.id(), friendCollabId);
        assertThat(msg).contains("khách").contains("150,000");
        assertThat(memberRepo.findByIdAndTripId(mFriend.getId(), trip.id())).isPresent();
    }
}
