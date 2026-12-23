package vn.tripmate.admin;

import java.net.CookieManager;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import tools.jackson.databind.ObjectMapper;
import vn.tripmate.account.AccountService;
import vn.tripmate.account.RegisterRequest;
import vn.tripmate.account.UserAccount;
import vn.tripmate.account.UserRepository;
import vn.tripmate.admin.dto.AdminCommunityModerationDtos.*;
import vn.tripmate.admin.dto.Phase07aAdminDtos.AdminAuditLogPageDto;
import vn.tripmate.admin.service.AdminCommunityModerationService;
import vn.tripmate.admin.service.AdminManagementService;
import vn.tripmate.community.entity.CommunityPost;
import vn.tripmate.community.repository.CommunityPostRepository;
import vn.tripmate.community.service.CommunityService;
import vn.tripmate.exception.BusinessException;
import vn.tripmate.itinerary.ActivityRepository;
import vn.tripmate.itinerary.TripActivity;
import vn.tripmate.trip.Trip;
import vn.tripmate.trip.TripRepository;
import vn.tripmate.trip.TripRequest;
import vn.tripmate.utilities.dto.Phase06cDtos.*;
import vn.tripmate.utilities.service.NotificationService;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
@TestPropertySource(properties = {
    "COMMUNITY_AUTO_HIDE_REPORT_THRESHOLD=3",
    "COMMUNITY_MAX_REPORTS_PER_USER_HOUR=10"
})
class Phase171cCommunityModerationTest {

    @LocalServerPort private int port;
    @Autowired private AccountService accountService;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private TripRepository tripRepository;
    @Autowired private ActivityRepository activityRepository;
    @Autowired private CommunityService communityService;
    @Autowired private CommunityPostRepository postRepository;
    @Autowired private AdminCommunityModerationService moderationService;
    @Autowired private AdminManagementService adminManagementService;
    @Autowired private NotificationService notificationService;
    @Autowired private ObjectMapper objectMapper;

    private UserAccount createUser(String prefix) {
        String email = prefix + "-" + UUID.randomUUID().toString().substring(0, 8) + "@tripmate.test";
        accountService.register(new RegisterRequest("User " + prefix, email, "TripMateUsr!2026", true, "2026-12"));
        return accountService.getByEmail(email);
    }

    private UserAccount createAdmin(String prefix) {
        String email = prefix + "-" + UUID.randomUUID().toString().substring(0, 8) + "@tripmate.test";
        return userRepository.save(
            UserAccount.createAdmin("Admin " + prefix, email, passwordEncoder.encode("TripMateAdm!2026"))
        );
    }

    private CommunityPostDetailDto createPublishedPostForAuthor(UserAccount author, String title) {
        Trip trip = tripRepository.save(new Trip(
            author.getId(),
            new TripRequest("Chuyến đi " + title, "Đà Lạt", LocalDate.now().plusDays(5), LocalDate.now().plusDays(7), 3_500_000L)
        ));
        activityRepository.save(new TripActivity(
            trip.getId(), LocalDate.now().plusDays(5), "08:30", "Săn mây Cầu Đất", "Đà Lạt", "Ghi chú riêng tư của chuyến đi"
        ));
        return communityService.createPost(author.getId(), new CommunityPostCreateRequest(
            trip.getId(), title, "Kinh nghiệm săn mây Đà Lạt thực tế", null, true, "PUBLISHED"
        ));
    }

    @Test
    void test01_to_18_fullCommunityModerationLifecycleGroupingAutoHideNotificationsAuditAndConcurrency() throws Exception {
        UserAccount admin1 = createAdmin("mod-a1");
        UserAccount admin2 = createAdmin("mod-a2");
        UserAccount author = createUser("author");
        UserAccount reporter1 = createUser("rep1");
        UserAccount reporter2 = createUser("rep2");
        UserAccount reporter3 = createUser("rep3");

        // TEST 01: User publishes public post -> visible in public feed
        CommunityPostDetailDto post = createPublishedPostForAuthor(author, "Cẩm nang săn mây Đà Lạt 17.1C");
        Long postId = post.id();
        assertThat(communityService.listPublishedPosts(null, "Đà Lạt", "17.1C", false, 0, 10).totalItems()).isEqualTo(1L);

        // TEST 02 & TEST 12: Reporter 1 reports post; duplicate report in same cycle is NOT counted twice
        communityService.reportPost(reporter1.getId(), postId, new CommunityPostReportRequest(
            "Bài viết chèn link quảng cáo tour giá ảo", "SPAM_ADS"
        ));
        communityService.reportPost(reporter1.getId(), postId, new CommunityPostReportRequest(
            "Gửi lặp lần 2 cùng tài khoản", "SPAM_ADS"
        ));
        CommunityPost afterDup = postRepository.findById(postId).orElseThrow();
        assertThat(afterDup.getActiveReportCount()).isEqualTo(1);
        assertThat(afterDup.getReportCount()).isEqualTo(1);

        // TEST 03: Admin inspects detail -> sees shared itinerary snapshot, author info, and anonymized report (NO reporter identity!)
        ModerationPostDetailDto detail03 = moderationService.getModerationDetail(postId);
        assertThat(detail03.post().title()).isEqualTo("Cẩm nang săn mây Đà Lạt 17.1C");
        assertThat(detail03.post().sharedItinerary().activities()).hasSize(1);
        String serializedDetail = objectMapper.writeValueAsString(detail03);
        assertThat(serializedDetail).doesNotContain(reporter1.getEmail());
        assertThat(serializedDetail).doesNotContain(reporter1.getName());
        assertThat(detail03.reports()).hasSize(1);
        assertThat(detail03.reports().get(0).anonymousReporterLabel()).startsWith("Người báo cáo ẩn danh");

        // TEST 04: Admin marks REVIEWING -> report status becomes REVIEWING, post remains PUBLISHED
        ModerationActionResponseDto revRes = moderationService.executeAction(admin1.getId(), postId, new ModerationActionRequest(
            "MARK_REVIEWING", "SPAM_ADS", "Đang đối chiếu nội dung bài viết với quy chuẩn cộng đồng", "Ghi chú nội bộ bí mật A1",
            true, detail03.post().version(), "idem-rev-1"
        ));
        assertThat(revRes.postStatus()).isEqualTo("PUBLISHED");
        assertThat(revRes.moderationState()).isEqualTo("REVIEWING");
        assertThat(moderationService.getModerationDetail(postId).reports().get(0).status()).isEqualTo("REVIEWING");

        // TEST 11 (part A): While REVIEWING, author cannot overwrite/bypass moderation
        BusinessException authorBypassReview = assertThrows(BusinessException.class, () ->
            communityService.updatePost(author.getId(), postId, new CommunityPostPatchRequest("Đổi tiêu đề lách duyệt", null, null, "PUBLISHED"))
        );
        assertThat(authorBypassReview.getStatus()).isEqualTo(HttpStatus.FORBIDDEN);

        // TEST 05: Admin dismisses report -> DISMISSED, activeReportCount resets to 0, cycle increments
        ModerationActionResponseDto disRes = moderationService.executeAction(admin1.getId(), postId, new ModerationActionRequest(
            "DISMISS_REPORTS", "SPAM_ADS", "Nội dung chia sẻ kinh nghiệm thật, không phải quảng cáo trái phép", "Nội bộ: bài hợp lệ",
            true, revRes.version(), "idem-dis-1"
        ));
        assertThat(disRes.postStatus()).isEqualTo("PUBLISHED");
        assertThat(disRes.activeReportCount()).isZero();

        // TEST 13 & TEST 14: Dismissed report from cycle 1 MUST NOT count toward threshold (3) in cycle 2!
        // Two new reports in cycle 2 -> activeReportCount == 2 -> still PUBLISHED (not 2+1=3!)
        communityService.reportPost(reporter1.getId(), postId, new CommunityPostReportRequest("Nghi ngờ thông tin giá vé sai", "MISLEADING_INFO"));
        communityService.reportPost(reporter2.getId(), postId, new CommunityPostReportRequest("Giá vé cáp treo đã cũ", "MISLEADING_INFO"));
        assertThat(postRepository.findById(postId).orElseThrow().getStatus()).isEqualTo("PUBLISHED");
        assertThat(postRepository.findById(postId).orElseThrow().getActiveReportCount()).isEqualTo(2);

        // 3rd distinct reporter in cycle 2 hits threshold (3) -> AUTO_REPORT HIDDEN (never REMOVED!)
        communityService.reportPost(reporter3.getId(), postId, new CommunityPostReportRequest("Thông tin địa chỉ chưa chính xác", "MISLEADING_INFO"));
        CommunityPost autoHidden = postRepository.findById(postId).orElseThrow();
        assertThat(autoHidden.getStatus()).isEqualTo("HIDDEN");
        assertThat(autoHidden.getHiddenSource()).isEqualTo("AUTO_REPORT");

        // TEST 13: Server-side queue groups all reports of postId into ONE row
        ModerationQueuePageDto pendingQueue = moderationService.listQueue(
            "PENDING", "17.1C", postId, "User author", null, "MISLEADING_INFO", null, null, "reports_desc", 0, 15
        );
        assertThat(pendingQueue.totalItems()).isEqualTo(1L);
        assertThat(pendingQueue.items().get(0).activeReportCount()).isEqualTo(3);
        assertThat(pendingQueue.items().get(0).distinctReporterCount()).isEqualTo(3L);

        // Dismissing false alarm auto-restores AUTO_REPORT hidden post back to PUBLISHED!
        ModerationActionResponseDto restoreFromAuto = moderationService.executeAction(admin1.getId(), postId, new ModerationActionRequest(
            "DISMISS_REPORTS", "MISLEADING_INFO", "Thông tin giá vé là thời điểm chuyến đi của tác giả, khôi phục bài bị ẩn tự động",
            null, true, autoHidden.getVersion(), "idem-dis-auto"
        ));
        assertThat(restoreFromAuto.postStatus()).isEqualTo("PUBLISHED");

        // TEST 06: Admin warns author -> increments confirmedViolationCount, sends notification WITHOUT internalNote
        String secretInternalNote = "INTERNAL_ADMIN_SECRET_NOTE_DO_NOT_LEAK_777";
        ModerationActionResponseDto warnRes = moderationService.executeAction(admin1.getId(), postId, new ModerationActionRequest(
            "WARN_AUTHOR", "MISLEADING_INFO", "Vui lòng ghi rõ năm tham khảo cho bảng giá vé trong bài viết",
            secretInternalNote, true, restoreFromAuto.version(), "idem-warn-1"
        ));
        ModerationPostDetailDto afterWarn = moderationService.getModerationDetail(postId);
        assertThat(afterWarn.author().confirmedViolationCount()).isEqualTo(1L);

        // TEST 07 & TEST 08: Admin hides post -> disappears from public feed & public detail, visible in HIDDEN_POSTS tab & Admin detail
        ModerationActionResponseDto hideRes = moderationService.executeAction(admin1.getId(), postId, new ModerationActionRequest(
            "HIDE_POST", "SPAM_ADS", "Tạm ẩn bài viết do bổ sung thông tin liên hệ bán tour chưa phép",
            secretInternalNote, true, warnRes.version(), "idem-hide-1"
        ));
        assertThat(hideRes.postStatus()).isEqualTo("HIDDEN");
        assertThat(hideRes.hiddenSource()).isEqualTo("ADMIN");
        assertThat(communityService.listPublishedPosts(null, "Đà Lạt", "17.1C", false, 0, 10).totalItems()).isZero();
        assertThrows(BusinessException.class, () -> communityService.getPostDetail(reporter1.getId(), postId));
        assertThat(moderationService.listQueue("HIDDEN_POSTS", null, postId, null, null, null, null, null, "date_desc", 0, 10).totalItems()).isEqualTo(1L);

        // TEST 11 (part B): Author CANNOT self-republish an Admin-hidden post
        BusinessException authorBypassHide = assertThrows(BusinessException.class, () ->
            communityService.updatePost(author.getId(), postId, new CommunityPostPatchRequest(null, null, null, "PUBLISHED"))
        );
        assertThat(authorBypassHide.getCode()).isEqualTo("POST_MODERATION_LOCKED");

        // TEST 17: Concurrent Admin 2 with stale expectedVersion gets 409 CONFLICT
        long staleVersion = warnRes.version();
        BusinessException concurrentEx = assertThrows(BusinessException.class, () ->
            moderationService.executeAction(admin2.getId(), postId, new ModerationActionRequest(
                "REMOVE_POST", "SPAM_ADS", "Admin 2 xử lý trên dữ liệu cũ", null, true, staleVersion, "idem-stale-2"
            ))
        );
        assertThat(concurrentEx.getStatus()).isEqualTo(HttpStatus.CONFLICT);

        // TEST 09: Admin restores post -> returns to PUBLISHED & visible publicly
        ModerationActionResponseDto restRes = moderationService.executeAction(admin1.getId(), postId, new ModerationActionRequest(
            "RESTORE_POST", "OTHER", "Tác giả đã phối hợp gỡ thông tin quảng cáo, đủ điều kiện khôi phục",
            null, true, hideRes.version(), "idem-rest-1"
        ));
        assertThat(restRes.postStatus()).isEqualTo("PUBLISHED");
        assertThat(communityService.listPublishedPosts(null, "Đà Lạt", "17.1C", false, 0, 10).totalItems()).isEqualTo(1L);

        // TEST 10: Admin removes post -> soft-removed (row preserved in DB), blocked from public & author edits
        ModerationActionResponseDto remRes = moderationService.executeAction(admin1.getId(), postId, new ModerationActionRequest(
            "REMOVE_POST", "SCAM_FRAUD", "Tái phạm đăng nội dung thu cọc tour không xác thực",
            secretInternalNote, true, restRes.version(), "idem-rem-1"
        ));
        assertThat(remRes.postStatus()).isEqualTo("REMOVED");
        assertThat(remRes.removedSource()).isEqualTo("ADMIN");
        assertThat(postRepository.findById(postId)).isPresent(); // Not physically deleted

        // Author-deleted post CANNOT be restored by Admin (Section 05.6 rule)
        CommunityPostDetailDto authorDeletedPost = createPublishedPostForAuthor(author, "Bài tác giả tự xóa");
        communityService.deletePost(author.getId(), authorDeletedPost.id());
        BusinessException illegalRestore = assertThrows(BusinessException.class, () ->
            moderationService.executeAction(admin1.getId(), authorDeletedPost.id(), new ModerationActionRequest(
                "RESTORE_POST", "OTHER", "Thử khôi phục bài do tác giả tự xóa", null, true, null, "idem-illegal-rest"
            ))
        );
        assertThat(illegalRestore.getStatus()).isEqualTo(HttpStatus.BAD_REQUEST);

        // TEST 15: Verify Author & Reporter notifications exist, contain NO internalNote, and NO reporter identity
        List<NotificationDto> authorNotifs = notificationService.listForUser(author.getId());
        assertThat(authorNotifs).extracting(NotificationDto::type).contains(
            "COMMUNITY_POST_AUTO_HIDDEN",
            "COMMUNITY_AUTHOR_WARNED",
            "COMMUNITY_POST_HIDDEN",
            "COMMUNITY_POST_RESTORED",
            "COMMUNITY_POST_REMOVED"
        );
        for (NotificationDto n : authorNotifs) {
            assertThat(n.message()).doesNotContain(secretInternalNote);
            assertThat(n.message()).doesNotContain(reporter1.getName());
            assertThat(n.message()).doesNotContain(reporter1.getEmail());
        }
        List<NotificationDto> rep1Notifs = notificationService.listForUser(reporter1.getId());
        assertThat(rep1Notifs).extracting(NotificationDto::type).contains("COMMUNITY_REPORT_PROCESSED");
        rep1Notifs.forEach(n -> assertThat(n.message()).doesNotContain(secretInternalNote));

        // TEST 16: Verify Immutable Admin Audit Log entries
        AdminAuditLogPageDto auditLogs = adminManagementService.listAuditLogsPaged(
            null, admin1.getId(), null, "COMMUNITY_POST", "SUCCESS", null, null, 0, 20
        );
        assertThat(auditLogs.items()).extracting(i -> i.actionType()).contains(
            "MODERATION_MARK_REVIEWING",
            "MODERATION_DISMISS_REPORTS",
            "MODERATION_WARN_AUTHOR",
            "MODERATION_HIDE_POST",
            "MODERATION_RESTORE_POST",
            "MODERATION_REMOVE_POST"
        );

        // TEST 18: HTTP RBAC — Regular USER blocked with 403, ADMIN allowed with 200
        HttpClient userClient = loginClient(reporter1.getEmail(), "TripMateUsr!2026");
        for (String path : new String[]{
            "/api/admin/community/moderation/stats",
            "/api/admin/community/moderation/queue",
            "/api/admin/community/moderation/posts/" + postId
        }) {
            HttpResponse<String> forbidden = userClient.send(
                HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + path)).GET().build(),
                HttpResponse.BodyHandlers.ofString()
            );
            assertThat(forbidden.statusCode()).isEqualTo(403);
        }

        HttpClient adminClient = loginClient(admin1.getEmail(), "TripMateAdm!2026");
        for (String path : new String[]{
            "/api/admin/community/moderation/stats",
            "/api/admin/community/moderation/queue?tab=ALL_POSTS&page=0&size=10",
            "/api/admin/community/moderation/posts/" + postId
        }) {
            HttpResponse<String> ok = adminClient.send(
                HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + path)).GET().build(),
                HttpResponse.BodyHandlers.ofString()
            );
            assertThat(ok.statusCode()).isEqualTo(200);
        }
    }

    private HttpClient loginClient(String email, String password) throws Exception {
        CookieManager cm = new CookieManager();
        HttpClient client = HttpClient.newBuilder().cookieHandler(cm).build();
        HttpResponse<String> csrfRes = client.send(
            HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/api/auth/csrf")).GET().build(),
            HttpResponse.BodyHandlers.ofString()
        );
        String token = extractJsonField(csrfRes.body(), "token");
        String headerName = csrfRes.body().contains("\"headerName\"")
            ? extractJsonField(csrfRes.body(), "headerName")
            : "X-CSRF-TOKEN";
        String body = "username=" + java.net.URLEncoder.encode(email, StandardCharsets.UTF_8)
            + "&password=" + java.net.URLEncoder.encode(password, StandardCharsets.UTF_8);
        HttpResponse<String> loginRes = client.send(
            HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/api/auth/login"))
                .header("Content-Type", "application/x-www-form-urlencoded")
                .header(headerName, token)
                .POST(HttpRequest.BodyPublishers.ofString(body))
                .build(),
            HttpResponse.BodyHandlers.ofString()
        );
        assertThat(loginRes.statusCode()).isEqualTo(200);
        return client;
    }

    private String extractJsonField(String json, String field) {
        String key = "\"" + field + "\":\"";
        int idx = json.indexOf(key);
        int start = idx + key.length();
        int end = json.indexOf('"', start);
        return json.substring(start, end);
    }
}
