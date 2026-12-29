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
import vn.tripmate.utilities.repository.UserNotificationRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest
@ActiveProfiles("test")
class SettlementAuthorizationTest {

    @Autowired private AccountService accounts;
    @Autowired private TripService tripService;
    @Autowired private TripManagementService tripMgmt;
    @Autowired private TripFinanceService finance;
    @Autowired private MemberRepository memberRepo;
    @Autowired private UserNotificationRepository notificationRepo;

    private UserDto register(String prefix) {
        return accounts.register(new RegisterRequest(
            prefix,
            prefix + "-" + UUID.randomUUID().toString().substring(0, 8) + "@tripmate.test",
            "StrongPass!2026"
        ));
    }

    @Test
    void productionFlowEnforcesPayerCreateRecipientConfirmNoSelfConfirmNoOverpayAndNotifications() {
        UserDto owner = register("st-owner");
        UserDto friend = register("st-friend");
        UserDto third = register("st-third");

        TripDto trip = tripService.create(owner.id(), new TripRequest(
            "Phú Quốc Chia Tiền", "Phú Quốc", LocalDate.now().plusDays(5), LocalDate.now().plusDays(7), 6_000_000L
        ));
        InvitationCreatedResponse inv1 = tripMgmt.createInvitation(
            owner.id(), trip.id(), new CreateInvitationRequest(friend.email(), "EDITOR", 7)
        );
        tripMgmt.acceptInvitation(friend.id(), friend.email(), new AcceptInvitationRequest(inv1.inviteToken()));

        InvitationCreatedResponse inv2 = tripMgmt.createInvitation(
            owner.id(), trip.id(), new CreateInvitationRequest(third.email(), "EDITOR", 7)
        );
        tripMgmt.acceptInvitation(third.id(), third.email(), new AcceptInvitationRequest(inv2.inviteToken()));

        List<TripMember> members = memberRepo.findAllByTripIdOrderByIdAsc(trip.id());
        TripMember mOwner = members.stream().filter(m -> owner.id().equals(m.getUserId())).findFirst().orElseThrow();
        TripMember mFriend = members.stream().filter(m -> friend.id().equals(m.getUserId())).findFirst().orElseThrow();
        TripMember mThird = members.stream().filter(m -> third.id().equals(m.getUserId())).findFirst().orElseThrow();

        // Owner pays 900k split equally 3 ways -> Friend owes 300k, Third owes 300k
        finance.createExpense(owner.id(), trip.id(), new ExpenseUpsertRequest(
            "Ăn hải sản", null, "FOOD", 900_000L, "VND",
            mOwner.getId(), LocalDate.now(), "EQUAL",
            List.of(
                new SplitParticipantInput(mOwner.getId(), null, null, null),
                new SplitParticipantInput(mFriend.getId(), null, null, null),
                new SplitParticipantInput(mThird.getId(), null, null, null)
            ),
            null, null, null, null
        ));

        // 1. Third cannot create settlement on behalf of Friend -> 403
        assertThatThrownBy(() -> finance.createSettlement(third.id(), trip.id(), new SettlementCreateRequest(
            mFriend.getId(), mOwner.getId(), 100_000L, "VND", "BANK_TRANSFER", null, null, null
        )))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getStatus()).isEqualTo(HttpStatus.FORBIDDEN));

        // 2. Overpayment blocked HARD at create -> 400 SETTLEMENT_EXCEEDS_DEBT
        assertThatThrownBy(() -> finance.createSettlement(friend.id(), trip.id(), new SettlementCreateRequest(
            mFriend.getId(), mOwner.getId(), 400_000L, "VND", "BANK_TRANSFER", null, null, null
        )))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> {
                BusinessException be = (BusinessException) ex;
                assertThat(be.getStatus()).isEqualTo(HttpStatus.BAD_REQUEST);
                assertThat(be.getCode()).isEqualTo("SETTLEMENT_EXCEEDS_DEBT");
            });

        // 3. Friend creates valid partial settlement 200k -> owner receives SETTLEMENT_REQUESTED notification
        SettlementDto s1 = finance.createSettlement(friend.id(), trip.id(), new SettlementCreateRequest(
            mFriend.getId(), mOwner.getId(), 200_000L, "VND", "BANK_TRANSFER", "FT1", "Trả trước", null
        ));
        assertThat(notificationRepo.findTop100ByUserIdOrderByCreatedAtDescIdDesc(owner.id()))
            .anyMatch(n -> "SETTLEMENT_REQUESTED".equals(n.getType()));

        // 4. Second pending settlement exceeding remaining 100k -> 400 SETTLEMENT_EXCEEDS_DEBT
        assertThatThrownBy(() -> finance.createSettlement(friend.id(), trip.id(), new SettlementCreateRequest(
            mFriend.getId(), mOwner.getId(), 150_000L, "VND", "BANK_TRANSFER", "FT2", "Vượt dư nợ", null
        )))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getCode()).isEqualTo("SETTLEMENT_EXCEEDS_DEBT"));

        // 5. Friend (payer) cannot self-confirm -> 403
        assertThatThrownBy(() -> finance.confirmSettlement(friend.id(), trip.id(), s1.id()))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getStatus()).isEqualTo(HttpStatus.FORBIDDEN));

        // 6. Third (EDITOR) cannot cancel Friend's settlement -> 403
        assertThatThrownBy(() -> finance.cancelSettlement(third.id(), trip.id(), s1.id()))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getStatus()).isEqualTo(HttpStatus.FORBIDDEN));

        // 7. Owner (recipient) confirms -> Friend receives SETTLEMENT_CONFIRMED notification
        SettlementDto confirmed = finance.confirmSettlement(owner.id(), trip.id(), s1.id());
        assertThat(confirmed.status()).isEqualTo("CONFIRMED");
        assertThat(notificationRepo.findTop100ByUserIdOrderByCreatedAtDescIdDesc(friend.id()))
            .anyMatch(n -> "SETTLEMENT_CONFIRMED".equals(n.getType()));

        // 8. Owner cannot self-confirm a settlement created on behalf of a guest where Owner is payer
        TripMember mGuest = memberRepo.save(new TripMember(trip.id(), "Khách Ngoài"));
        finance.createExpense(owner.id(), trip.id(), new ExpenseUpsertRequest(
            "Khách trả hộ", null, "FOOD", 300_000L, "VND",
            mGuest.getId(), LocalDate.now(), "EQUAL",
            List.of(
                new SplitParticipantInput(mGuest.getId(), null, null, null),
                new SplitParticipantInput(mOwner.getId(), null, null, null),
                new SplitParticipantInput(mThird.getId(), null, null, null)
            ),
            null, null, null, null
        ));
        // Third owes Owner 300k and Guest 100k; make Owner owe Guest by having Guest pay 600k just for Owner
        finance.createExpense(owner.id(), trip.id(), new ExpenseUpsertRequest(
            "Khách ứng phòng", null, "ACCOMMODATION", 600_000L, "VND",
            mGuest.getId(), LocalDate.now(), "EQUAL",
            List.of(new SplitParticipantInput(mOwner.getId(), null, null, null)),
            null, null, null, null
        ));
        // Now Owner net = +600 - 200 (s1) - 100 - 600 = -300k; Guest net = +200 + 600 = +800k
        SettlementDto ownerToGuest = finance.createSettlement(owner.id(), trip.id(), new SettlementCreateRequest(
            mOwner.getId(), mGuest.getId(), 100_000L, "VND", "CASH", null, null, null
        ));
        assertThatThrownBy(() -> finance.confirmSettlement(owner.id(), trip.id(), ownerToGuest.id()))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getCode()).isEqualTo("CANNOT_SELF_CONFIRM_SETTLEMENT"));
    }
}
