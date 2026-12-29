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
class ExpenseIntegrityTest {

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
    void restrictsExpenseEditsByOwnershipAndLocksBalanceChangesAfterConfirmedSettlement() {
        UserDto owner = register("exp-owner");
        UserDto friend = register("exp-friend");
        UserDto otherEditor = register("exp-other");

        TripDto trip = tripService.create(owner.id(), new TripRequest(
            "Đà Nẵng Integrity", "Đà Nẵng", LocalDate.now().plusDays(4), LocalDate.now().plusDays(6), 4_000_000L
        ));
        var inv1 = tripMgmt.createInvitation(owner.id(), trip.id(), new CreateInvitationRequest(friend.email(), "EDITOR", 7));
        tripMgmt.acceptInvitation(friend.id(), friend.email(), new AcceptInvitationRequest(inv1.inviteToken()));
        var inv2 = tripMgmt.createInvitation(owner.id(), trip.id(), new CreateInvitationRequest(otherEditor.email(), "EDITOR", 7));
        tripMgmt.acceptInvitation(otherEditor.id(), otherEditor.email(), new AcceptInvitationRequest(inv2.inviteToken()));

        List<TripMember> members = memberRepo.findAllByTripIdOrderByIdAsc(trip.id());
        TripMember mOwner = members.stream().filter(m -> owner.id().equals(m.getUserId())).findFirst().orElseThrow();
        TripMember mFriend = members.stream().filter(m -> friend.id().equals(m.getUserId())).findFirst().orElseThrow();

        List<SplitParticipantInput> twoWay = List.of(
            new SplitParticipantInput(mOwner.getId(), null, null, null),
            new SplitParticipantInput(mFriend.getId(), null, null, null)
        );
        FinanceExpenseDto exp = finance.createExpense(owner.id(), trip.id(), new ExpenseUpsertRequest(
            "Vé máy bay", "Ghi chú ban đầu", "TRANSPORTATION", 1_000_000L, "VND",
            mOwner.getId(), LocalDate.now(), "EQUAL", twoWay, null, null, null, null
        ));

        // 1. Unrelated EDITOR cannot edit or cancel owner's expense -> 403
        assertThatThrownBy(() -> finance.updateExpense(otherEditor.id(), trip.id(), exp.id(), new ExpenseUpsertRequest(
            "Hacked", "x", "FOOD", 100_000L, "VND",
            mOwner.getId(), LocalDate.now(), "EQUAL", twoWay, null, null, null, null
        )))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getStatus()).isEqualTo(HttpStatus.FORBIDDEN));

        assertThatThrownBy(() -> finance.cancelExpense(otherEditor.id(), trip.id(), exp.id()))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getStatus()).isEqualTo(HttpStatus.FORBIDDEN));

        // 2. Friend pays 500k settlement and Owner confirms
        SettlementDto st = finance.createSettlement(friend.id(), trip.id(), new SettlementCreateRequest(
            mFriend.getId(), mOwner.getId(), 500_000L, "VND", "BANK_TRANSFER", null, null, null
        ));
        finance.confirmSettlement(owner.id(), trip.id(), st.id());

        // 3. After CONFIRMED settlement: changing amount is blocked 409 EXPENSE_LOCKED_BY_SETTLEMENT
        assertThatThrownBy(() -> finance.updateExpense(owner.id(), trip.id(), exp.id(), new ExpenseUpsertRequest(
            "Vé máy bay", "Ghi chú mới", "TRANSPORTATION", 800_000L, "VND",
            mOwner.getId(), LocalDate.now(), "EQUAL", twoWay, null, null, null, null
        )))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> {
                BusinessException be = (BusinessException) ex;
                assertThat(be.getStatus()).isEqualTo(HttpStatus.CONFLICT);
                assertThat(be.getCode()).isEqualTo("EXPENSE_LOCKED_BY_SETTLEMENT");
            });

        // 4. After CONFIRMED settlement: cancelling expense is blocked 409 EXPENSE_LOCKED_BY_SETTLEMENT
        assertThatThrownBy(() -> finance.cancelExpense(owner.id(), trip.id(), exp.id()))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> {
                BusinessException be = (BusinessException) ex;
                assertThat(be.getStatus()).isEqualTo(HttpStatus.CONFLICT);
                assertThat(be.getCode()).isEqualTo("EXPENSE_LOCKED_BY_SETTLEMENT");
            });

        // 5. After CONFIRMED settlement: editing ONLY metadata (title/description/category/receipt) IS ALLOWED
        FinanceExpenseDto metaUpdated = finance.updateExpense(owner.id(), trip.id(), exp.id(), new ExpenseUpsertRequest(
            "Vé máy bay khứ hồi", "Cập nhật ghi chú", "OTHER", 1_000_000L, "VND",
            mOwner.getId(), LocalDate.now(), "EQUAL", twoWay, null, null, "https://example.com/r.png", null
        ));
        assertThat(metaUpdated.title()).isEqualTo("Vé máy bay khứ hồi");
        assertThat(metaUpdated.amountVnd()).isEqualTo(1_000_000L);

        // 6. Adding a NEW expense after CONFIRMED settlement IS ALLOWED
        FinanceExpenseDto newExp = finance.createExpense(owner.id(), trip.id(), new ExpenseUpsertRequest(
            "Cafe sáng", null, "FOOD", 100_000L, "VND",
            mOwner.getId(), LocalDate.now(), "EQUAL", twoWay, null, null, null, null
        ));
        assertThat(newExp.id()).isNotNull();
    }
}
