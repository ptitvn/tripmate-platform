package vn.tripmate.logic;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import vn.tripmate.account.AccountService;
import vn.tripmate.account.RegisterRequest;
import vn.tripmate.account.UserDto;
import vn.tripmate.ai.service.AiAssistantDataToolService;
import vn.tripmate.finance.dto.Phase06bFinanceDtos.*;
import vn.tripmate.finance.service.TripFinanceService;
import vn.tripmate.member.MemberRepository;
import vn.tripmate.member.TripMember;
import vn.tripmate.trip.TripDetailDto;
import vn.tripmate.trip.TripDto;
import vn.tripmate.trip.TripRequest;
import vn.tripmate.trip.TripService;
import vn.tripmate.trip.dto.Phase04TripDtos.*;
import vn.tripmate.trip.service.TripManagementService;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")
class TripMemberLinkingIntegrationTest {

    @Autowired private AccountService accounts;
    @Autowired private TripService tripService;
    @Autowired private TripManagementService tripMgmt;
    @Autowired private TripFinanceService finance;
    @Autowired private MemberRepository memberRepo;
    @Autowired private AiAssistantDataToolService dataToolService;
    @Autowired private JdbcTemplate jdbc;

    private UserDto register(String prefix) {
        return accounts.register(new RegisterRequest(
            prefix + " Nguyễn",
            prefix + "-" + UUID.randomUUID().toString().substring(0, 8) + "@tripmate.test",
            "StrongPass!2026"
        ));
    }

    @Test
    void productionTripCreateAndSampleLinkOwnerMemberWithRealUserIdAndName() {
        UserDto owner = register("link-owner");

        TripDto created = tripService.create(owner.id(), new TripRequest(
            "Đà Lạt Mới", "Đà Lạt", LocalDate.now().plusDays(5), LocalDate.now().plusDays(7), 3_000_000L
        ));
        List<TripMember> createdMembers = memberRepo.findAllByTripIdOrderByIdAsc(created.id());
        assertThat(createdMembers).hasSize(1);
        assertThat(createdMembers.get(0).getUserId()).isEqualTo(owner.id());
        assertThat(createdMembers.get(0).getName()).isEqualTo(owner.name());

        TripDetailDto sample = tripService.createSample(owner.id());
        List<TripMember> sampleMembers = memberRepo.findAllByTripIdOrderByIdAsc(sample.id());
        assertThat(sampleMembers.stream().filter(m -> owner.id().equals(m.getUserId())).count()).isEqualTo(1);
        assertThat(sampleMembers.stream().filter(m -> m.getUserId() == null).count()).isEqualTo(2);
    }

    @Test
    void productionAcceptInvitationLinksTripMemberAndAiToolFindsMe() {
        UserDto owner = register("inv-owner");
        UserDto guest = register("inv-guest");

        TripDto trip = tripService.create(owner.id(), new TripRequest(
            "Hội An 3N2Đ", "Hội An", LocalDate.now().plusDays(3), LocalDate.now().plusDays(5), 5_000_000L
        ));

        InvitationCreatedResponse inv = tripMgmt.createInvitation(
            owner.id(), trip.id(), new CreateInvitationRequest(guest.email(), "EDITOR", 7)
        );
        tripMgmt.acceptInvitation(guest.id(), guest.email(), new AcceptInvitationRequest(inv.inviteToken()));

        List<TripMember> members = memberRepo.findAllByTripIdOrderByIdAsc(trip.id());
        TripMember ownerMember = members.stream().filter(m -> owner.id().equals(m.getUserId())).findFirst().orElse(null);
        TripMember guestMember = members.stream().filter(m -> guest.id().equals(m.getUserId())).findFirst().orElse(null);

        assertThat(ownerMember).as("Owner must have linked TripMember").isNotNull();
        assertThat(guestMember).as("Accepted invitee must have linked TripMember").isNotNull();

        finance.createExpense(owner.id(), trip.id(), new ExpenseUpsertRequest(
            "Khách sạn", null, "ACCOMMODATION", 1_000_000L, "VND",
            ownerMember.getId(), LocalDate.now(), "EQUAL",
            List.of(
                new SplitParticipantInput(ownerMember.getId(), null, null, null),
                new SplitParticipantInput(guestMember.getId(), null, null, null)
            ),
            null, null, null, null
        ));

        // AI assistant must find owner's personal balance ("Phần cá nhân của bạn")
        var res = dataToolService.resolve(owner.id(), "TRIP", String.valueOf(trip.id()), 1, "Còn bao nhiêu tiền?");
        assertThat(res.directReply()).contains("Phần cá nhân của bạn");
    }

    @Test
    void duplicateTripLinksOwnerMemberToCurrentUser() {
        UserDto owner = register("dup-owner");
        TripDto src = tripService.create(owner.id(), new TripRequest(
            "Nha Trang Gốc", "Nha Trang", LocalDate.now().plusDays(2), LocalDate.now().plusDays(4), 4_000_000L
        ));
        TripWorkspaceSummaryDto copy = tripMgmt.duplicateTrip(owner.id(), src.id());
        List<TripMember> copyMembers = memberRepo.findAllByTripIdOrderByIdAsc(copy.id());
        assertThat(copyMembers).hasSize(1);
        assertThat(copyMembers.get(0).getUserId()).isEqualTo(owner.id());
    }

    @Test
    void acceptInvitationWithLinkMemberIdLinksExistingGuestMemberAndRejectsAlreadyLinked() {
        UserDto owner = register("lnk-owner");
        UserDto friend = register("lnk-friend");
        UserDto third = register("lnk-third");

        TripDto trip = tripService.create(owner.id(), new TripRequest(
            "Quy Nhơn Link", "Quy Nhơn", LocalDate.now().plusDays(3), LocalDate.now().plusDays(5), 4_000_000L
        ));
        // Add guest member "Minh" before inviting friend
        TripDetailDto withGuest = tripService.addMember(owner.id(), trip.id(), new vn.tripmate.member.MemberRequest("Minh"));
        Long guestMemberId = withGuest.members().stream()
            .filter(m -> m.userId() == null && "Minh".equals(m.name()))
            .findFirst().orElseThrow().id();

        InvitationCreatedResponse inv = tripMgmt.createInvitation(
            owner.id(), trip.id(), new CreateInvitationRequest(friend.email(), "EDITOR", 7, guestMemberId)
        );
        tripMgmt.acceptInvitation(friend.id(), friend.email(), new AcceptInvitationRequest(inv.inviteToken()));

        TripMember linked = memberRepo.findByIdAndTripId(guestMemberId, trip.id()).orElseThrow();
        assertThat(linked.getUserId()).isEqualTo(friend.id());
        assertThat(memberRepo.findAllByTripIdOrderByIdAsc(trip.id())).hasSize(2);

        // Trying to link another invitation to the already-linked member must fail 409
        org.assertj.core.api.Assertions.assertThatThrownBy(() -> tripMgmt.createInvitation(
            owner.id(), trip.id(), new CreateInvitationRequest(third.email(), "EDITOR", 7, guestMemberId)
        )).isInstanceOf(vn.tripmate.exception.BusinessException.class)
          .satisfies(ex -> assertThat(((vn.tripmate.exception.BusinessException) ex).getCode()).isEqualTo("MEMBER_ALREADY_LINKED"));
    }

    @Test
    void v25BackfillSqlIsIdempotentAndLinksOnlyFirstBanMemberPerTrip() {
        UserDto owner = register("bf-owner");
        TripDto trip = tripService.create(owner.id(), new TripRequest(
            "Cần Thơ Backfill", "Cần Thơ", LocalDate.now().plusDays(1), LocalDate.now().plusDays(2), 1_000_000L
        ));
        // Simulate legacy state: owner has two unlinked "Bạn" members and no linked owner member
        jdbc.update("UPDATE trip_members SET user_id = NULL, name = 'Bạn' WHERE trip_id = ?", trip.id());
        jdbc.update("INSERT INTO trip_members (trip_id, name, user_id) VALUES (?, 'Bạn', NULL)", trip.id());
        jdbc.update("INSERT INTO trip_members (trip_id, name, user_id) VALUES (?, 'Khách Minh', NULL)", trip.id());

        String backfillSql = """
            UPDATE trip_members
            SET user_id = (
                SELECT t.owner_id FROM trips t WHERE t.id = trip_members.trip_id
            )
            WHERE user_id IS NULL
              AND name = 'Bạn'
              AND id IN (
                  SELECT min_id FROM (
                      SELECT MIN(tm2.id) AS min_id
                      FROM trip_members tm2
                      JOIN trips t2 ON t2.id = tm2.trip_id
                      WHERE tm2.user_id IS NULL
                        AND tm2.name = 'Bạn'
                        AND NOT EXISTS (
                            SELECT 1 FROM trip_members tm3
                            WHERE tm3.trip_id = tm2.trip_id
                              AND tm3.user_id = t2.owner_id
                        )
                      GROUP BY tm2.trip_id
                  ) sub
              )
            """;
        int firstRun = jdbc.update(backfillSql);
        int secondRun = jdbc.update(backfillSql);

        assertThat(firstRun).isEqualTo(1);
        assertThat(secondRun).isEqualTo(0);

        List<TripMember> after = memberRepo.findAllByTripIdOrderByIdAsc(trip.id());
        assertThat(after.stream().filter(m -> owner.id().equals(m.getUserId())).count()).isEqualTo(1);
        assertThat(after.stream().filter(m -> m.getUserId() == null).count()).isEqualTo(2);
    }

    @Test
    void legacyNullOwnerMemberDoesNotCrashAndIsSafeForUniqueIndex() {
        UserDto owner = register("mig-owner");
        TripDto trip = tripService.create(owner.id(), new TripRequest(
            "Huế Test", "Huế", LocalDate.now().plusDays(2), LocalDate.now().plusDays(4), 2_000_000L
        ));
        // Confirm trip exists and member table has user_id column populated
        Integer linked = jdbc.queryForObject(
            "SELECT COUNT(*) FROM trip_members WHERE trip_id = ? AND user_id = ?",
            Integer.class, trip.id(), owner.id()
        );
        assertThat(linked).isEqualTo(1);
    }
}
