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

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest
@ActiveProfiles("test")
class G3G4SettlementGuardsTest {

    @Autowired private AccountService accounts;
    @Autowired private TripService tripService;
    @Autowired private TripManagementService tripMgmt;
    @Autowired private TripFinanceService finance;
    @Autowired private MemberRepository memberRepo;
    @Autowired private FinanceSettlementRepository settlementRepo;

    private UserDto register(String prefix) {
        return accounts.register(new RegisterRequest(
            prefix, prefix + "-" + UUID.randomUUID().toString().substring(0, 8) + "@tripmate.test", "StrongPass!2026"
        ));
    }

    @Test
    void viewerCannotWriteAnySettlementOperation() {
        UserDto owner = register("g3-owner");
        UserDto viewer = register("g3-viewer");

        TripDto trip = tripService.create(owner.id(), new TripRequest(
            "Viewer Block", "Đà Lạt", LocalDate.now().plusDays(3), LocalDate.now().plusDays(5), 3_000_000L
        ));
        var inv = tripMgmt.createInvitation(owner.id(), trip.id(), new CreateInvitationRequest(viewer.email(), "VIEWER", 7));
        tripMgmt.acceptInvitation(viewer.id(), viewer.email(), new AcceptInvitationRequest(inv.inviteToken()));

        List<TripMember> members = memberRepo.findAllByTripIdOrderByIdAsc(trip.id());
        TripMember mOwner = members.stream().filter(m -> owner.id().equals(m.getUserId())).findFirst().orElseThrow();
        TripMember mViewer = members.stream().filter(m -> viewer.id().equals(m.getUserId())).findFirst().orElseThrow();

        finance.createExpense(owner.id(), trip.id(), new ExpenseUpsertRequest(
            "Phòng", null, "ACCOMMODATION", 600_000L, "VND", mOwner.getId(), LocalDate.now(), "EQUAL",
            List.of(new SplitParticipantInput(mOwner.getId(), null, null, null),
                    new SplitParticipantInput(mViewer.getId(), null, null, null)),
            null, null, null, null
        ));

        // Create a pending settlement via repo so we can test confirm/reject/cancel as VIEWER
        FinanceSettlement pending = settlementRepo.saveAndFlush(new FinanceSettlement(
            trip.id(), mOwner.getId(), mViewer.getId(), 100_000L, "VND", "BANK_TRANSFER", null, null, null, owner.id()
        ));

        assertThatThrownBy(() -> finance.createSettlement(viewer.id(), trip.id(), new SettlementCreateRequest(
            mViewer.getId(), mOwner.getId(), 100_000L, "VND", "BANK_TRANSFER", null, null, null
        ))).isInstanceOf(BusinessException.class)
          .satisfies(ex -> {
              assertThat(((BusinessException) ex).getStatus()).isEqualTo(HttpStatus.FORBIDDEN);
              assertThat(((BusinessException) ex).getCode()).isEqualTo("TRIP_EDIT_FORBIDDEN");
          });

        assertThatThrownBy(() -> finance.confirmSettlement(viewer.id(), trip.id(), pending.getId()))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getCode()).isEqualTo("TRIP_EDIT_FORBIDDEN"));

        assertThatThrownBy(() -> finance.rejectSettlement(viewer.id(), trip.id(), pending.getId()))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getCode()).isEqualTo("TRIP_EDIT_FORBIDDEN"));

        assertThatThrownBy(() -> finance.cancelSettlement(viewer.id(), trip.id(), pending.getId()))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getCode()).isEqualTo("TRIP_EDIT_FORBIDDEN"));
    }

    @Test
    void concurrentConfirmOfTwoPendingSettlementsNeverExceedsDebt() throws Exception {
        UserDto owner = register("g4-owner");
        UserDto friend = register("g4-friend");

        TripDto trip = tripService.create(owner.id(), new TripRequest(
            "Race Confirm", "Hội An", LocalDate.now().plusDays(3), LocalDate.now().plusDays(5), 3_000_000L
        ));
        var inv = tripMgmt.createInvitation(owner.id(), trip.id(), new CreateInvitationRequest(friend.email(), "EDITOR", 7));
        tripMgmt.acceptInvitation(friend.id(), friend.email(), new AcceptInvitationRequest(inv.inviteToken()));

        List<TripMember> members = memberRepo.findAllByTripIdOrderByIdAsc(trip.id());
        TripMember mOwner = members.stream().filter(m -> owner.id().equals(m.getUserId())).findFirst().orElseThrow();
        TripMember mFriend = members.stream().filter(m -> friend.id().equals(m.getUserId())).findFirst().orElseThrow();

        // Friend owes 300k
        finance.createExpense(owner.id(), trip.id(), new ExpenseUpsertRequest(
            "Khách sạn", null, "ACCOMMODATION", 600_000L, "VND", mOwner.getId(), LocalDate.now(), "EQUAL",
            List.of(new SplitParticipantInput(mOwner.getId(), null, null, null),
                    new SplitParticipantInput(mFriend.getId(), null, null, null)),
            null, null, null, null
        ));

        // Seed 2 pending settlements totaling 400k > 300k debt to test confirm race directly
        FinanceSettlement s1 = settlementRepo.saveAndFlush(new FinanceSettlement(
            trip.id(), mFriend.getId(), mOwner.getId(), 200_000L, "VND", "BANK_TRANSFER", "R1", null, null, friend.id()
        ));
        FinanceSettlement s2 = settlementRepo.saveAndFlush(new FinanceSettlement(
            trip.id(), mFriend.getId(), mOwner.getId(), 200_000L, "VND", "BANK_TRANSFER", "R2", null, null, friend.id()
        ));

        ExecutorService pool = Executors.newFixedThreadPool(2);
        CountDownLatch ready = new CountDownLatch(2);
        CountDownLatch go = new CountDownLatch(1);
        AtomicInteger confirmedCount = new AtomicInteger(0);
        AtomicInteger conflictCount = new AtomicInteger(0);

        Callable<Void> c1 = () -> {
            ready.countDown();
            go.await(5, TimeUnit.SECONDS);
            try { finance.confirmSettlement(owner.id(), trip.id(), s1.getId()); confirmedCount.incrementAndGet(); }
            catch (BusinessException ex) { if ("SETTLEMENT_EXCEEDS_DEBT".equals(ex.getCode())) conflictCount.incrementAndGet(); }
            return null;
        };
        Callable<Void> c2 = () -> {
            ready.countDown();
            go.await(5, TimeUnit.SECONDS);
            try { finance.confirmSettlement(owner.id(), trip.id(), s2.getId()); confirmedCount.incrementAndGet(); }
            catch (BusinessException ex) { if ("SETTLEMENT_EXCEEDS_DEBT".equals(ex.getCode())) conflictCount.incrementAndGet(); }
            return null;
        };

        Future<Void> f1 = pool.submit(c1);
        Future<Void> f2 = pool.submit(c2);
        ready.await(5, TimeUnit.SECONDS);
        go.countDown();
        f1.get(10, TimeUnit.SECONDS);
        f2.get(10, TimeUnit.SECONDS);
        pool.shutdown();

        assertThat(confirmedCount.get()).isEqualTo(1);
        assertThat(conflictCount.get()).isEqualTo(1);
        long friendNet = finance.getBalances(owner.id(), trip.id()).members().stream()
            .filter(m -> m.memberId().equals(mFriend.getId())).findFirst().orElseThrow().netBalanceVnd();
        assertThat(friendNet).isEqualTo(-100_000L);
    }
}
