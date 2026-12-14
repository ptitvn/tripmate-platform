package vn.tripmate.utilities;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import vn.tripmate.account.AccountService;
import vn.tripmate.account.RegisterRequest;
import vn.tripmate.account.UserAccount;
import vn.tripmate.ai.provider.LlmClient;
import vn.tripmate.ai.provider.LlmCompletionResult;
import vn.tripmate.ai.service.AiUsageService;
import vn.tripmate.community.service.CommunityService;
import vn.tripmate.exception.BusinessException;
import vn.tripmate.itinerary.ActivityRepository;
import vn.tripmate.itinerary.TripActivity;
import vn.tripmate.member.MemberRepository;
import vn.tripmate.member.TripMember;
import vn.tripmate.trip.Trip;
import vn.tripmate.trip.TripRepository;
import vn.tripmate.trip.TripRequest;
import vn.tripmate.trip.entity.TripCollaborator;
import vn.tripmate.trip.repository.TripCollaboratorRepository;
import vn.tripmate.utilities.dto.Phase06cDtos.*;
import vn.tripmate.utilities.service.NotificationService;
import vn.tripmate.utilities.service.TripUtilitiesService;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

@SpringBootTest
@ActiveProfiles("test")
class Phase06cUtilitiesAndCommunityTest {

    @Autowired private AccountService accounts;
    @Autowired private TripRepository tripRepo;
    @Autowired private TripCollaboratorRepository collabRepo;
    @Autowired private MemberRepository memberRepo;
    @Autowired private ActivityRepository activityRepo;
    @Autowired private AiUsageService aiUsage;
    @Autowired private TripUtilitiesService utilities;
    @Autowired private NotificationService notifications;
    @Autowired private CommunityService community;

    @MockitoBean private LlmClient llmClient;

    private UserAccount createUser(String prefix) {
        String email = prefix + "-" + UUID.randomUUID() + "@tripmate.vn";
        accounts.register(new RegisterRequest(prefix, email, "StrongPass123!"));
        return accounts.getByEmail(email);
    }

    @Test
    void checklistAiSuggestionsTasksNotesNotificationsExportAndPrivacyGuards() {
        UserAccount owner = createUser("util-owner");
        UserAccount editor = createUser("util-editor");

        Trip trip = tripRepo.save(new Trip(
            owner.getId(),
            new TripRequest("Sa Pa Săn Mây", "Sa Pa", LocalDate.now().plusDays(1), LocalDate.now().plusDays(3), 4_000_000L)
        ));
        collabRepo.save(new TripCollaborator(trip.getId(), editor.getId(), "EDITOR"));
        TripMember mEditor = memberRepo.save(new TripMember(trip.getId(), "Editor Bạn", editor.getId()));
        activityRepo.save(new TripActivity(trip.getId(), LocalDate.now().plusDays(1), "08:00", "Trekking bản Cát Cát", "Sa Pa", "Mang giày chống trượt"));

        // 1. Empty checklist -> 0% (no divide by zero)
        ChecklistBoardDto emptyBoard = utilities.getChecklist(owner.getId(), trip.getId(), null, null, null, null);
        assertEquals(0, emptyBoard.progress().completionPercent());

        // 2. Add SHARED & PERSONAL checklist items
        ChecklistItemFullDto shared = utilities.addChecklistItem(owner.getId(), trip.getId(),
            new ChecklistItemCreateRequest("Áo khoác giữ nhiệt", "Chống lạnh", "Đồ dùng thời tiết lạnh", 1, "ESSENTIAL", null, "SHARED", 0));
        ChecklistItemFullDto personal = utilities.addChecklistItem(owner.getId(), trip.getId(),
            new ChecklistItemCreateRequest("Hộ chiếu cá nhân", null, "Giấy tờ cá nhân", 1, "ESSENTIAL", null, "PERSONAL", 1));

        utilities.toggleChecklistItem(owner.getId(), trip.getId(), shared.id());
        ChecklistBoardDto ownerBoard = utilities.getChecklist(owner.getId(), trip.getId(), null, null, null, null);
        assertEquals(2, ownerBoard.progress().totalItems());
        assertEquals(1, ownerBoard.progress().completedItems());
        assertEquals(50, ownerBoard.progress().completionPercent());
        assertEquals(1, ownerBoard.progress().essentialRemainingItems());

        // Privacy: Editor cannot see or toggle Owner's PERSONAL checklist item
        ChecklistBoardDto editorBoard = utilities.getChecklist(editor.getId(), trip.getId(), null, null, null, null);
        assertEquals(1, editorBoard.items().size());
        assertThrows(BusinessException.class, () -> utilities.toggleChecklistItem(editor.getId(), trip.getId(), personal.id()));

        // 3. AI Smart Checklist (1 Credit) + Apply (0 Credit, deduplicates)
        when(llmClient.generateJson(anyString(), anyString())).thenReturn(new LlmCompletionResult(
            """
            {"items":[
              {"title":"Áo khoác giữ nhiệt","category":"Đồ dùng thời tiết lạnh","quantity":1,"priority":"ESSENTIAL","reason":"Sa Pa lạnh","optional":false},
              {"title":"Giày trekking chống trượt","category":"Đồ dùng ngoài trời","quantity":1,"priority":"ESSENTIAL","reason":"Đi bản Cát Cát","optional":false}
            ]}
            """,
            "mock", "mock-gemini", 120, 80, 150L
        ));
        int creditsBefore = aiUsage.getQuotaStatus(owner.getId()).creditsRemaining();
        AiChecklistSuggestResponse aiRes = utilities.generateAiChecklistSuggestions(owner.getId(), trip.getId(),
            new AiChecklistSuggestRequest("Có đi bộ nhiều", false, "Xe khách", "Homestay"));
        assertEquals(1, aiRes.creditCost());
        assertEquals(creditsBefore - 1, aiRes.creditsRemaining());
        assertEquals(2, aiRes.suggestions().size());
        assertTrue(aiRes.suggestions().get(0).alreadyInChecklist());

        ApplyChecklistSuggestionsResponse applied = utilities.applyAiChecklistSuggestions(owner.getId(), trip.getId(),
            new ApplyChecklistSuggestionsRequest(List.of(
                new ChecklistItemCreateRequest("Áo khoác giữ nhiệt", null, "Đồ dùng thời tiết lạnh", 1, "ESSENTIAL", null, "SHARED", 0),
                new ChecklistItemCreateRequest("Giày trekking chống trượt", "Đi bộ", "Đồ dùng ngoài trời", 1, "ESSENTIAL", null, "SHARED", 1)
            ), "SHARED"));
        assertEquals(1, applied.addedCount());
        assertEquals(1, applied.skippedDuplicateCount());
        assertEquals(creditsBefore - 1, aiUsage.getQuotaStatus(owner.getId()).creditsRemaining()); // Apply = 0 Credit

        // 4. Tasks & Notifications (invalid member rejected; valid member gets TASK_ASSIGNED)
        assertThrows(BusinessException.class, () -> utilities.createTask(owner.getId(), trip.getId(),
            new TripTaskUpsertRequest("Đặt xe", null, 999999L, "HIGH", "TODO", LocalDate.now().plusDays(1))));
        utilities.createTask(owner.getId(), trip.getId(),
            new TripTaskUpsertRequest("Mua vé cáp treo Fansipan", "Đặt trước", mEditor.getId(), "HIGH", "TODO", LocalDate.now().plusDays(1)));
        assertTrue(notifications.getUnreadCount(editor.getId()) >= 1);

        // Deduplicated Reminder Sweep: second sweep must create 0 duplicate reminders for same trip/day
        int firstSweep = notifications.runReminderSweep();
        assertTrue(firstSweep >= 1);
        int secondSweep = notifications.runReminderSweep();
        assertEquals(0, secondSweep);

        // Notification ownership: owner cannot mark editor's notification as read
        Long editorNotifId = notifications.listForUser(editor.getId()).get(0).id();
        assertThrows(BusinessException.class, () -> notifications.markRead(owner.getId(), editorNotifId));

        // 5. Trip Notes Privacy + Export Preview
        utilities.createNote(owner.getId(), trip.getId(), new TripNoteUpsertRequest("Ghi chú bí mật", "Chỉ mình tôi xem", "PERSONAL", false));
        utilities.createNote(owner.getId(), trip.getId(), new TripNoteUpsertRequest("Điểm tập trung", "Bến xe Mỹ Đình 21h", "SHARED", true));
        assertEquals(1, utilities.listNotes(editor.getId(), trip.getId(), null, null).size());

        TripExportPreviewDto exportPreview = utilities.getExportPreview(owner.getId(), trip.getId(), true);
        assertEquals(1, exportPreview.sharedNotes().size());
        assertFalse(exportPreview.sharedNotes().get(0).contains("bí mật"));
    }

    @Test
    void communitySnapshotPublishCopyZeroCreditAndOwnershipGuards() {
        UserAccount author = createUser("comm-author");
        UserAccount copier = createUser("comm-copier");

        Trip trip = tripRepo.save(new Trip(
            author.getId(),
            new TripRequest("Huế Mộng Mơ 2N1Đ", "Huế", LocalDate.now().plusDays(7), LocalDate.now().plusDays(8), 2_500_000L)
        ));
        activityRepo.save(new TripActivity(trip.getId(), LocalDate.now().plusDays(7), "09:00", "Tham quan Đại Nội Huế", "Đại Nội", "Ghi chú riêng"));

        CommunityPostDetailDto post = community.createPost(author.getId(), new CommunityPostCreateRequest(
            trip.getId(), "Lịch trình Huế 2 ngày nhẹ nhàng", "Phù hợp cuối tuần", null, true, "PUBLISHED"
        ));
        assertEquals("Huế", post.destination());
        assertEquals(1, post.snapshot().activities().size());

        // Non-author cannot delete
        BusinessException delDenied = assertThrows(BusinessException.class, () -> community.deletePost(copier.getId(), post.id()));
        assertEquals(HttpStatus.FORBIDDEN, delDenied.getStatus());

        // Save & Copy to new private trip (0 Credit)
        community.savePost(copier.getId(), post.id());
        CommunityPostPageDto savedFeed = community.listPublishedPosts(copier.getId(), null, null, true, 0, 10);
        assertEquals(1, savedFeed.totalItems());

        CopyCommunityTripResponse copied = community.copyToNewTrip(copier.getId(), post.id());
        assertNotEquals(trip.getId(), copied.newTripId());
        assertEquals(1, copied.copiedActivityCount());
        assertEquals(copier.getId(), tripRepo.findById(copied.newTripId()).orElseThrow().getOwnerId());
    }
}
