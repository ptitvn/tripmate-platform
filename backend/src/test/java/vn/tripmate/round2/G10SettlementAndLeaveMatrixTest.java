package vn.tripmate.round2;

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
import vn.tripmate.finance.entity.FinanceSettlement;
import vn.tripmate.finance.repository.FinanceSettlementRepository;
import vn.tripmate.finance.service.TripFinanceService;
import vn.tripmate.member.MemberRepository;
import vn.tripmate.member.TripMember;
import vn.tripmate.trip.TripDto;
import vn.tripmate.trip.TripRequest;
import vn.tripmate.trip.TripService;
import vn.tripmate.trip.dto.Phase04TripDtos.*;
import vn.tripmate.trip.service.TripManagementService;
import vn.tripmate.utilities.repository.UserNotificationRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest
@ActiveProfiles("test")
class G10SettlementAndLeaveMatrixTest {

    @Autowired private AccountService accounts;
    @Autowired private TripService tripService;
    @Autowired private TripManagementService tripMgmt;
    @Autowired private TripFinanceService finance;
    @Autowired private MemberRepository memberRepo;
    @Autowired private FinanceSettlementRepository settlementRepo;
    @Autowired private UserNotificationRepository notificationRepo;

    private record Fixture(
        Long tripId, UserDto owner, UserDto friend, UserDto third,
        TripMember mOwner, TripMember mFriend, TripMember mThird, TripMember mGuest,
        FinanceExpenseDto mainExpense
    ) {}

    private UserDto register(String prefix) {
        return accounts.register(new RegisterRequest(
            prefix, prefix + "-" + UUID.randomUUID().toString().substring(0, 8) + "@tripmate.test", "StrongPass!2026"
        ));
    }

    private Fixture setupTripWithGuest() {
        UserDto owner = register("g10-o");
        UserDto friend = register("g10-f");
        UserDto third = register("g10-t");

        TripDto trip = tripService.create(owner.id(), new TripRequest(
            "G10 Matrix", "Đà Lạt", LocalDate.now().plusDays(3), LocalDate.now().plusDays(5), 5_000_000L
        ));
        var i1 = tripMgmt.createInvitation(owner.id(), trip.id(), new CreateInvitationRequest(friend.email(), "EDITOR", 7));
        tripMgmt.acceptInvitation(friend.id(), friend.email(), new AcceptInvitationRequest(i1.inviteToken()));
        var i2 = tripMgmt.createInvitation(owner.id(), trip.id(), new CreateInvitationRequest(third.email(), "EDITOR", 7));
        tripMgmt.acceptInvitation(third.id(), third.email(), new AcceptInvitationRequest(i2.inviteToken()));
        TripMember mGuest = memberRepo.saveAndFlush(new TripMember(trip.id(), "Khách Lẻ"));

        List<TripMember> members = memberRepo.findAllByTripIdOrderByIdAsc(trip.id());
        TripMember mOwner = members.stream().filter(m -> owner.id().equals(m.getUserId())).findFirst().orElseThrow();
        TripMember mFriend = members.stream().filter(m -> friend.id().equals(m.getUserId())).findFirst().orElseThrow();
        TripMember mThird = members.stream().filter(m -> third.id().equals(m.getUserId())).findFirst().orElseThrow();

        // Owner pays 1,200,000 split 4 ways -> Friend, Third, Guest each owe 300k
        FinanceExpenseDto exp = finance.createExpense(owner.id(), trip.id(), new ExpenseUpsertRequest(
            "Khách sạn", null, "ACCOMMODATION", 1_200_000L, "VND", mOwner.getId(), LocalDate.now(), "EQUAL",
            List.of(
                new SplitParticipantInput(mOwner.getId(), null, null, null),
                new SplitParticipantInput(mFriend.getId(), null, null, null),
                new SplitParticipantInput(mThird.getId(), null, null, null),
                new SplitParticipantInput(mGuest.getId(), null, null, null)
            ),
            null, null, null, null
        ));
        return new Fixture(trip.id(), owner, friend, third, mOwner, mFriend, mThird, mGuest, exp);
    }

    @Test
    void onlyPayerCanCreateSettlement() {
        Fixture f = setupTripWithGuest();
        assertThatThrownBy(() -> finance.createSettlement(f.third.id(), f.tripId, new SettlementCreateRequest(
            f.mFriend.getId(), f.mOwner.getId(), 100_000L, "VND", "BANK_TRANSFER", null, null, null
        ))).isInstanceOf(BusinessException.class)
          .satisfies(ex -> assertThat(((BusinessException) ex).getCode()).isEqualTo("ONLY_PAYER_CAN_CREATE_SETTLEMENT"));
    }

    @Test
    void onlyOwnerCanSettleForGuest() {
        Fixture f = setupTripWithGuest();
        assertThatThrownBy(() -> finance.createSettlement(f.friend.id(), f.tripId, new SettlementCreateRequest(
            f.mGuest.getId(), f.mOwner.getId(), 100_000L, "VND", "CASH", null, null, null
        ))).isInstanceOf(BusinessException.class)
          .satisfies(ex -> assertThat(((BusinessException) ex).getCode()).isEqualTo("ONLY_OWNER_CAN_SETTLE_FOR_GUEST"));
    }

    @Test
    void onlyOwnerCanConfirmOrRejectForGuestRecipient() {
        Fixture f = setupTripWithGuest();
        FinanceSettlement guestRecipient = settlementRepo.saveAndFlush(new FinanceSettlement(
            f.tripId, f.mFriend.getId(), f.mGuest.getId(), 100_000L, "VND", "CASH", null, null, null, f.friend.id()
        ));
        assertThatThrownBy(() -> finance.confirmSettlement(f.third.id(), f.tripId, guestRecipient.getId()))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getCode()).isEqualTo("ONLY_OWNER_CAN_CONFIRM_FOR_GUEST"));
        assertThatThrownBy(() -> finance.rejectSettlement(f.third.id(), f.tripId, guestRecipient.getId()))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getCode()).isEqualTo("ONLY_OWNER_CAN_REJECT_FOR_GUEST"));
    }

    @Test
    void onlyCreatorOrOwnerCanCancelSettlement() {
        Fixture f = setupTripWithGuest();
        SettlementDto st = finance.createSettlement(f.friend.id(), f.tripId, new SettlementCreateRequest(
            f.mFriend.getId(), f.mOwner.getId(), 100_000L, "VND", "BANK_TRANSFER", null, null, null
        ));
        assertThatThrownBy(() -> finance.cancelSettlement(f.third.id(), f.tripId, st.id()))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getCode()).isEqualTo("ONLY_CREATOR_OR_OWNER_CAN_CANCEL"));
        assertThat(finance.cancelSettlement(f.friend.id(), f.tripId, st.id()).status()).isEqualTo("CANCELLED");
    }

    @Test
    void payerCannotSelfConfirmOrSelfRejectSettlement() {
        Fixture f = setupTripWithGuest();
        SettlementDto st = finance.createSettlement(f.friend.id(), f.tripId, new SettlementCreateRequest(
            f.mFriend.getId(), f.mOwner.getId(), 100_000L, "VND", "BANK_TRANSFER", null, null, null
        ));
        assertThatThrownBy(() -> finance.confirmSettlement(f.friend.id(), f.tripId, st.id()))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getCode()).isEqualTo("CANNOT_SELF_CONFIRM_SETTLEMENT"));
        assertThatThrownBy(() -> finance.rejectSettlement(f.friend.id(), f.tripId, st.id()))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getCode()).isEqualTo("CANNOT_SELF_CONFIRM_SETTLEMENT"));
    }

    @Test
    void cumulativePendingExceedsDebtBlockedOnCreateAndRecheckedOnConfirmAfterExpenseReduced() {
        Fixture f = setupTripWithGuest();
        // Friend owes 300k; first pending = 200k
        SettlementDto p1 = finance.createSettlement(f.friend.id(), f.tripId, new SettlementCreateRequest(
            f.mFriend.getId(), f.mOwner.getId(), 200_000L, "VND", "BANK_TRANSFER", null, null, null
        ));
        // Second pending = 150k -> cumulative 350k > 300k -> 400 SETTLEMENT_EXCEEDS_DEBT
        assertThatThrownBy(() -> finance.createSettlement(f.friend.id(), f.tripId, new SettlementCreateRequest(
            f.mFriend.getId(), f.mOwner.getId(), 150_000L, "VND", "BANK_TRANSFER", null, null, null
        ))).isInstanceOf(BusinessException.class)
          .satisfies(ex -> {
              assertThat(((BusinessException) ex).getStatus()).isEqualTo(HttpStatus.BAD_REQUEST);
              assertThat(((BusinessException) ex).getCode()).isEqualTo("SETTLEMENT_EXCEEDS_DEBT");
          });

        // Owner reduces expense from 1.2M -> 400k (no CONFIRMED settlement yet), so Friend now owes only 100k
        finance.updateExpense(f.owner.id(), f.tripId, f.mainExpense.id(), new ExpenseUpsertRequest(
            "Khách sạn", null, "ACCOMMODATION", 400_000L, "VND", f.mOwner.getId(), LocalDate.now(), "EQUAL",
            List.of(
                new SplitParticipantInput(f.mOwner.getId(), null, null, null),
                new SplitParticipantInput(f.mFriend.getId(), null, null, null),
                new SplitParticipantInput(f.mThird.getId(), null, null, null),
                new SplitParticipantInput(f.mGuest.getId(), null, null, null)
            ),
            null, null, null, null
        ));
        // Confirming p1 (200k) when live debt is 100k -> 409 SETTLEMENT_EXCEEDS_DEBT
        assertThatThrownBy(() -> finance.confirmSettlement(f.owner.id(), f.tripId, p1.id()))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> {
                assertThat(((BusinessException) ex).getStatus()).isEqualTo(HttpStatus.CONFLICT);
                assertThat(((BusinessException) ex).getCode()).isEqualTo("SETTLEMENT_EXCEEDS_DEBT");
            });
    }

    @Test
    void settlementNotificationsSentForRequestedConfirmedAndRejected() {
        Fixture f = setupTripWithGuest();
        SettlementDto s1 = finance.createSettlement(f.friend.id(), f.tripId, new SettlementCreateRequest(
            f.mFriend.getId(), f.mOwner.getId(), 100_000L, "VND", "BANK_TRANSFER", null, null, null
        ));
        assertThat(notificationRepo.findTop100ByUserIdOrderByCreatedAtDescIdDesc(f.owner.id()))
            .anyMatch(n -> "SETTLEMENT_REQUESTED".equals(n.getType()));

        finance.rejectSettlement(f.owner.id(), f.tripId, s1.id());
        assertThat(notificationRepo.findTop100ByUserIdOrderByCreatedAtDescIdDesc(f.friend.id()))
            .anyMatch(n -> "SETTLEMENT_REJECTED".equals(n.getType()));

        SettlementDto s2 = finance.createSettlement(f.friend.id(), f.tripId, new SettlementCreateRequest(
            f.mFriend.getId(), f.mOwner.getId(), 100_000L, "VND", "BANK_TRANSFER", null, null, null
        ));
        finance.confirmSettlement(f.owner.id(), f.tripId, s2.id());
        assertThat(notificationRepo.findTop100ByUserIdOrderByCreatedAtDescIdDesc(f.friend.id()))
            .anyMatch(n -> "SETTLEMENT_CONFIRMED".equals(n.getType()));
    }
}
