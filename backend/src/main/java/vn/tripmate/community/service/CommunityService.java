package vn.tripmate.community.service;

import tools.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.tripmate.account.UserAccount;
import vn.tripmate.account.UserRepository;
import vn.tripmate.community.entity.CommunityModerationAction;
import vn.tripmate.community.entity.CommunityPost;
import vn.tripmate.community.entity.CommunityPostReport;
import vn.tripmate.community.entity.CommunityPostSave;
import vn.tripmate.community.entity.ViolationCategory;
import vn.tripmate.community.repository.CommunityModerationActionRepository;
import vn.tripmate.community.repository.CommunityPostReportRepository;
import vn.tripmate.community.repository.CommunityPostRepository;
import vn.tripmate.community.repository.CommunityPostSaveRepository;
import vn.tripmate.exception.BusinessException;
import vn.tripmate.itinerary.ActivityRepository;
import vn.tripmate.itinerary.TripActivity;
import vn.tripmate.trip.Trip;
import vn.tripmate.trip.TripRepository;
import vn.tripmate.trip.TripRequest;
import vn.tripmate.trip.service.TripAuthorizationService;
import vn.tripmate.utilities.dto.Phase06cDtos.*;
import vn.tripmate.utilities.service.NotificationService;

import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class CommunityService {
    private static final String AI_DISCLAIMER =
        "Lịch trình công khai chỉ chứa bản chụp (snapshot) đã lọc dữ liệu riêng tư; chi phí chỉ mang tính tham khảo.";
    private static final List<String> ACTIVE_REPORT_STATUSES = List.of("PENDING", "REVIEWING");

    private final CommunityPostRepository postRepo;
    private final CommunityPostSaveRepository saveRepo;
    private final CommunityPostReportRepository reportRepo;
    private final CommunityModerationActionRepository actionRepo;
    private final TripAuthorizationService tripAuth;
    private final TripRepository tripRepo;
    private final ActivityRepository activityRepo;
    private final UserRepository userRepo;
    private final NotificationService notificationService;
    private final ObjectMapper objectMapper;
    private final int autoHideThreshold;
    private final int maxReportsPerUserHour;

    public CommunityService(
        CommunityPostRepository postRepo,
        CommunityPostSaveRepository saveRepo,
        CommunityPostReportRepository reportRepo,
        CommunityModerationActionRepository actionRepo,
        TripAuthorizationService tripAuth,
        TripRepository tripRepo,
        ActivityRepository activityRepo,
        UserRepository userRepo,
        NotificationService notificationService,
        ObjectMapper objectMapper,
        @Value("${COMMUNITY_AUTO_HIDE_REPORT_THRESHOLD:3}") int autoHideThreshold,
        @Value("${COMMUNITY_MAX_REPORTS_PER_USER_HOUR:10}") int maxReportsPerUserHour
    ) {
        this.postRepo = postRepo;
        this.saveRepo = saveRepo;
        this.reportRepo = reportRepo;
        this.actionRepo = actionRepo;
        this.tripAuth = tripAuth;
        this.tripRepo = tripRepo;
        this.activityRepo = activityRepo;
        this.userRepo = userRepo;
        this.notificationService = notificationService;
        this.objectMapper = objectMapper;
        this.autoHideThreshold = Math.max(1, autoHideThreshold);
        this.maxReportsPerUserHour = Math.max(1, maxReportsPerUserHour);
    }

    public int getAutoHideThreshold() {
        return autoHideThreshold;
    }

    @Transactional(readOnly = true)
    public CommunityPostPageDto listPublishedPosts(Long viewerUserId, String destination, String q, boolean savedOnly, int page, int size) {
        Set<Long> savedIds = viewerUserId == null ? Set.of()
            : saveRepo.findAllByUserIdOrderByCreatedAtDesc(viewerUserId).stream()
                .map(CommunityPostSave::getPostId).collect(Collectors.toSet());

        String destNorm = (destination != null && !destination.isBlank()) ? destination.trim().toLowerCase(Locale.ROOT) : null;
        String qNorm = (q != null && !q.isBlank()) ? q.trim().toLowerCase(Locale.ROOT) : null;

        List<CommunityPost> filtered = postRepo.findAllByStatusOrderByCreatedAtDescIdDesc("PUBLISHED").stream()
            .filter(p -> !savedOnly || savedIds.contains(p.getId()))
            .filter(p -> destNorm == null || p.getDestination().toLowerCase(Locale.ROOT).contains(destNorm))
            .filter(p -> qNorm == null || (p.getTitle() + " " + p.getDestination() + " " + Objects.toString(p.getDescription(), "")).toLowerCase(Locale.ROOT).contains(qNorm))
            .toList();

        int safeSize = Math.max(1, Math.min(size, 30));
        int safePage = Math.max(0, page);
        int totalItems = filtered.size();
        int totalPages = (int) Math.ceil((double) totalItems / safeSize);
        int from = Math.min(safePage * safeSize, totalItems);
        int to = Math.min(from + safeSize, totalItems);

        Map<Long, String> authorNames = loadAuthorNames(filtered.subList(from, to));
        List<CommunityPostSummaryDto> items = filtered.subList(from, to).stream()
            .map(p -> toSummaryDto(p, authorNames.getOrDefault(p.getAuthorId(), "Thành viên TripMate"), savedIds.contains(p.getId())))
            .toList();

        return new CommunityPostPageDto(items, safePage, safeSize, totalItems, totalPages);
    }

    @Transactional(readOnly = true)
    public CommunityPostDetailDto getPostDetail(Long viewerUserId, Long postId) {
        CommunityPost post = postRepo.findById(postId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "POST_NOT_FOUND", "Không tìm thấy bài viết cộng đồng."));
        if ("REMOVED".equals(post.getStatus())) {
            throw new BusinessException(HttpStatus.NOT_FOUND, "POST_NOT_FOUND", "Bài viết không tồn tại hoặc đã bị gỡ.");
        }
        if (!"PUBLISHED".equals(post.getStatus()) && !post.getAuthorId().equals(viewerUserId)) {
            throw new BusinessException(HttpStatus.NOT_FOUND, "POST_NOT_FOUND", "Bài viết không tồn tại hoặc đã bị ẩn.");
        }
        String authorName = userRepo.findById(post.getAuthorId()).map(UserAccount::getName).orElse("Thành viên TripMate");
        boolean saved = viewerUserId != null && saveRepo.existsByPostIdAndUserId(post.getId(), viewerUserId);
        CommunityItinerarySnapshot snap = parseSnapshot(post.getItinerarySnapshotJson());
        return new CommunityPostDetailDto(
            post.getId(), post.getAuthorId(), authorName, post.getTitle(), post.getDescription(),
            post.getDestination(), post.getCoverImageUrl(), post.isAllowCopy(), post.isAiAssisted(),
            post.getStatus(), saved, snap, AI_DISCLAIMER, post.getCreatedAt(), post.getUpdatedAt()
        );
    }

    @Transactional
    public CommunityPostDetailDto createPost(Long userId, CommunityPostCreateRequest req) {
        Trip trip = tripAuth.requireOwner(userId, req.sourceTripId()).trip();
        validateUrl(req.coverImageUrl());

        CommunityItinerarySnapshot snapshot = buildSanitizedSnapshot(trip);
        String snapshotJson = writeSnapshot(snapshot);
        boolean aiAssisted = "AI_GENERATED".equalsIgnoreCase(trip.getSourceType()) || trip.getSourceAiItineraryId() != null;
        String status = "DRAFT".equalsIgnoreCase(req.status()) ? "DRAFT" : "PUBLISHED";

        CommunityPost post = postRepo.save(new CommunityPost(
            userId,
            trip.getId(),
            req.title().trim(),
            req.description() != null ? req.description().trim() : null,
            trip.getDestination(),
            snapshotJson,
            req.coverImageUrl() != null && !req.coverImageUrl().isBlank() ? req.coverImageUrl().trim() : trip.getCoverImageUrl(),
            req.allowCopy() == null || req.allowCopy(),
            aiAssisted,
            status
        ));
        return getPostDetail(userId, post.getId());
    }

    @Transactional
    public CommunityPostDetailDto updatePost(Long userId, Long postId, CommunityPostPatchRequest req) {
        CommunityPost post = postRepo.findByIdForUpdate(postId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "POST_NOT_FOUND", "Không tìm thấy bài viết."));
        if (!post.getAuthorId().equals(userId)) {
            throw new BusinessException(HttpStatus.FORBIDDEN, "POST_FORBIDDEN", "Bạn chỉ có thể chỉnh sửa bài viết của chính mình.");
        }
        // Guard TEST 11: Author CANNOT bypass Admin moderation decision or republish an auto-hidden/removed/reviewing post
        if ("REMOVED".equals(post.getStatus())) {
            throw new BusinessException(
                HttpStatus.FORBIDDEN,
                "POST_MODERATION_LOCKED",
                "Bài viết đã bị gỡ và không thể chỉnh sửa hoặc công khai lại."
            );
        }
        if (post.isLockedByModeration()) {
            throw new BusinessException(
                HttpStatus.FORBIDDEN,
                "POST_MODERATION_LOCKED",
                "Bài viết đang trong quá trình kiểm duyệt hoặc bị tạm ẩn bởi hệ thống/Quản trị viên. Bạn không thể tự công khai lại."
            );
        }

        String requestedStatus = null;
        if (req.status() != null && !req.status().isBlank()) {
            String s = req.status().trim().toUpperCase(Locale.ROOT);
            if (!"DRAFT".equals(s) && !"PUBLISHED".equals(s) && !"HIDDEN".equals(s)) {
                throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_POST_STATUS", "Trạng thái bài viết không hợp lệ.");
            }
            requestedStatus = s;
        }

        post.update(req.title(), req.description(), req.allowCopy(), null, null);
        if ("HIDDEN".equals(requestedStatus)) {
            post.markAuthorHidden();
        } else if ("PUBLISHED".equals(requestedStatus)) {
            post.markAuthorPublished();
        } else if ("DRAFT".equals(requestedStatus)) {
            post.update(null, null, null, "DRAFT", null);
        }
        postRepo.saveAndFlush(post);
        return getPostDetail(userId, post.getId());
    }

    @Transactional
    public void deletePost(Long userId, Long postId) {
        CommunityPost post = postRepo.findByIdForUpdate(postId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "POST_NOT_FOUND", "Không tìm thấy bài viết."));
        if (!post.getAuthorId().equals(userId)) {
            throw new BusinessException(HttpStatus.FORBIDDEN, "POST_FORBIDDEN", "Bạn chỉ có thể xóa bài viết của chính mình.");
        }
        post.markAuthorRemoved();
        postRepo.saveAndFlush(post);
    }

    @Transactional
    public void savePost(Long userId, Long postId) {
        CommunityPost post = postRepo.findById(postId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "POST_NOT_FOUND", "Không tìm thấy bài viết."));
        if (!"PUBLISHED".equals(post.getStatus())) {
            throw new BusinessException(HttpStatus.NOT_FOUND, "POST_NOT_FOUND", "Bài viết không khả dụng.");
        }
        if (!saveRepo.existsByPostIdAndUserId(postId, userId)) {
            saveRepo.save(new CommunityPostSave(postId, userId));
            if (!post.getAuthorId().equals(userId)) {
                String actorName = userRepo.findById(userId).map(UserAccount::getName).orElse("Thành viên");
                notificationService.createIfNotDuplicate(
                    post.getAuthorId(), userId, "COMMUNITY_POST_SAVED", "COMMUNITY", "LOW",
                    "Bài viết của bạn được lưu",
                    actorName + " đã lưu bài viết \"" + post.getTitle() + "\" của bạn.",
                    "COMMUNITY_POST", String.valueOf(postId), "/community?post=" + postId,
                    "COMM_SAVE:" + postId + ":U:" + userId, null
                );
            }
        }
    }

    @Transactional
    public void unsavePost(Long userId, Long postId) {
        saveRepo.findByPostIdAndUserId(postId, userId).ifPresent(saveRepo::delete);
    }

    /**
     * Thread-safe community reporting with pessimistic lock on the target post:
     * - Blocks self-reports and reports against removed/draft posts.
     * - Enforces per-user hourly report flood limit.
     * - Counts at most ONE valid report per user in the current moderation cycle.
     * - Does NOT count DISMISSED reports from earlier cycles toward auto-hide threshold.
     * - Auto-hides (NEVER permanently removes) when active reports reach COMMUNITY_AUTO_HIDE_REPORT_THRESHOLD.
     */
    @Transactional
    public boolean reportPost(Long userId, Long postId, CommunityPostReportRequest req) {
        CommunityPost post = postRepo.findByIdForUpdate(postId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "POST_NOT_FOUND", "Không tìm thấy bài viết."));
        if ("REMOVED".equals(post.getStatus()) || "DRAFT".equals(post.getStatus())) {
            throw new BusinessException(HttpStatus.NOT_FOUND, "POST_NOT_FOUND", "Bài viết không khả dụng để báo cáo.");
        }
        if (post.getAuthorId().equals(userId)) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "SELF_REPORT_FORBIDDEN", "Bạn không thể tự báo cáo bài viết của chính mình.");
        }

        int currentCycle = Math.max(1, post.getModerationCycle());
        if (reportRepo.existsByPostIdAndReporterUserIdAndModerationCycle(postId, userId, currentCycle)) {
            return false; // Idempotent within the current moderation round (TEST 12)
        }

        long recentByUser = reportRepo.countByReporterUserIdAndCreatedAtAfter(
            userId, Instant.now().minus(1, ChronoUnit.HOURS)
        );
        if (recentByUser >= maxReportsPerUserHour) {
            throw new BusinessException(
                HttpStatus.TOO_MANY_REQUESTS,
                "REPORT_FLOOD_LIMITED",
                "Bạn đã gửi quá nhiều báo cáo trong giờ qua. Vui lòng thử lại sau."
            );
        }

        ViolationCategory category = ViolationCategory.resolve(req.category(), req.reason());
        try {
            reportRepo.saveAndFlush(new CommunityPostReport(
                postId, userId, category.name(), req.reason().trim(), currentCycle
            ));
        } catch (DataIntegrityViolationException ex) {
            return false; // Concurrent duplicate by same reporter in same cycle -> safe no-op
        }

        long activeInCycle = reportRepo.countByPostIdAndModerationCycleAndStatusIn(
            postId, currentCycle, ACTIVE_REPORT_STATUSES
        );
        long totalValidNonDismissed = reportRepo.countByPostIdAndStatusNot(postId, "DISMISSED");

        boolean autoHiddenNow = post.applyValidReportCounts(
            (int) totalValidNonDismissed,
            (int) activeInCycle,
            category.name(),
            autoHideThreshold
        );
        postRepo.saveAndFlush(post);

        // Notify active Admins of new report without exposing reporter identity
        for (UserAccount admin : userRepo.findAllByRoleAndStatus("ADMIN", "ACTIVE")) {
            if (!admin.getId().equals(userId) && !admin.getId().equals(post.getAuthorId())) {
                notificationService.createIfNotDuplicate(
                    admin.getId(),
                    "COMMUNITY_NEW_REPORT",
                    "Báo cáo nội dung cộng đồng mới",
                    "Bài viết \"" + post.getTitle() + "\" vừa nhận báo cáo (" + category.getLabelVi() + "). Vui lòng kiểm tra tại Kiểm duyệt & Báo cáo.",
                    "ADMIN_MODERATION",
                    String.valueOf(post.getId()),
                    "COMM_NEW_REPORT:" + post.getId() + ":C" + currentCycle + ":ADM:" + admin.getId()
                );
            }
        }

        if (autoHiddenNow) {
            notificationService.createIfNotDuplicate(
                post.getAuthorId(),
                "COMMUNITY_POST_AUTO_HIDDEN",
                "Bài viết tạm ẩn để chờ kiểm duyệt",
                "Bài viết \"" + post.getTitle() + "\" đang tạm ẩn tự động do nhận nhiều báo cáo từ cộng đồng. Quản trị viên sẽ xem xét và khôi phục nếu nội dung hợp lệ.",
                "COMMUNITY_POST",
                String.valueOf(post.getId()),
                "COMM_AUTO_HIDE:" + post.getId() + ":C" + currentCycle
            );
        }
        return true;
    }

    @Transactional(readOnly = true)
    public List<MyCommunityReportDto> listMyReports(Long userId) {
        List<CommunityPostReport> reports = reportRepo.findAllByReporterUserIdOrderByCreatedAtDescIdDesc(userId);
        if (reports.isEmpty()) return List.of();

        Set<Long> postIds = reports.stream().map(CommunityPostReport::getPostId).collect(Collectors.toSet());
        Map<Long, CommunityPost> postMap = postRepo.findAllById(postIds).stream()
            .collect(Collectors.toMap(CommunityPost::getId, p -> p));

        Set<Long> authorIds = postMap.values().stream().map(CommunityPost::getAuthorId).collect(Collectors.toSet());
        Map<Long, String> authorNames = userRepo.findAllById(authorIds).stream()
            .collect(Collectors.toMap(UserAccount::getId, u -> u.getName() != null ? u.getName() : "Thành viên"));

        List<MyCommunityReportDto> out = new ArrayList<>();
        for (CommunityPostReport r : reports) {
            CommunityPost post = postMap.get(r.getPostId());
            ViolationCategory cat = ViolationCategory.resolve(r.getViolationCategory(), r.getReason());
            String status = r.getStatus() == null ? "PENDING" : r.getStatus().toUpperCase(Locale.ROOT);
            String statusLabel = switch (status) {
                case "REVIEWING" -> "Đang xem xét";
                case "RESOLVED" -> "Đã xử lý";
                case "DISMISSED" -> "Đã bác bỏ";
                default -> "Chờ xử lý";
            };
            String publicResult = null;
            if ("RESOLVED".equals(status) || "DISMISSED".equals(status)) {
                publicResult = r.getResolution();
                if ((publicResult == null || publicResult.isBlank()) && post != null) {
                    List<CommunityModerationAction> actions = actionRepo.findAllByPostIdOrderByCreatedAtDescIdDesc(post.getId());
                    if (!actions.isEmpty()) {
                        publicResult = actions.get(0).getPublicReason();
                    }
                }
            }
            out.add(new MyCommunityReportDto(
                r.getId(),
                r.getPostId(),
                post != null ? post.getTitle() : ("Bài viết #" + r.getPostId()),
                post != null ? post.getCoverImageUrl() : null,
                post != null ? authorNames.getOrDefault(post.getAuthorId(), "Thành viên") : "Thành viên",
                cat.name(),
                cat.getLabelVi(),
                r.getReason(),
                status,
                statusLabel,
                publicResult,
                r.getCreatedAt(),
                r.getReviewedAt()
            ));
        }
        return out;
    }

    @Transactional
    public CopyCommunityTripResponse copyToNewTrip(Long userId, Long postId) {
        CommunityPost post = postRepo.findById(postId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "POST_NOT_FOUND", "Không tìm thấy bài viết."));
        if (!"PUBLISHED".equals(post.getStatus())) {
            throw new BusinessException(HttpStatus.NOT_FOUND, "POST_NOT_FOUND", "Bài viết không khả dụng để sao chép.");
        }
        if (!post.isAllowCopy()) {
            throw new BusinessException(HttpStatus.FORBIDDEN, "COPY_NOT_ALLOWED", "Tác giả không cho phép sao chép lịch trình này.");
        }

        CommunityItinerarySnapshot snap = parseSnapshot(post.getItinerarySnapshotJson());
        LocalDate start = LocalDate.now().plusDays(14);
        LocalDate end = start.plusDays(Math.max(0, snap.durationDays() - 1));

        Trip newTrip = new Trip(userId, new TripRequest(
            post.getTitle() + " (Bản sao)",
            snap.destination(),
            start,
            end,
            Math.max(0L, snap.estimatedTotalCostVnd())
        ));
        newTrip = tripRepo.save(newTrip);

        int count = 0;
        for (CommunitySnapshotActivity a : snap.activities()) {
            LocalDate actDate = start.plusDays(Math.max(0, a.dayOffset()));
            if (actDate.isAfter(end)) actDate = end;
            TripActivity act = new TripActivity(
                newTrip.getId(),
                actDate,
                a.startTime() != null && a.startTime().length() == 5 ? a.startTime() : "09:00",
                a.title(),
                a.place() != null ? a.place() : "",
                ""
            );
            act.configureExtended(
                null, 60,
                a.category() != null ? a.category() : "Tham quan",
                null,
                Math.max(0L, a.estimatedCostVnd()),
                "PER_GROUP", null, count, false, "PLANNED", null
            );
            activityRepo.save(act);
            count++;
        }

        return new CopyCommunityTripResponse(
            newTrip.getId(),
            newTrip.getTitle(),
            newTrip.getDestination(),
            count,
            "Đã sao chép lịch trình công khai thành chuyến đi riêng tư mới (0 Credit). Không sao chép thành viên, chi tiêu, công nợ, mã đặt phòng hay ghi chú cá nhân."
        );
    }

    public CommunityItinerarySnapshot parsePublicSnapshot(String json) {
        return parseSnapshot(json);
    }

    private CommunityItinerarySnapshot buildSanitizedSnapshot(Trip trip) {
        int durationDays = (int) Math.max(1L, ChronoUnit.DAYS.between(trip.getStartDate(), trip.getEndDate()) + 1);
        List<TripActivity> acts = activityRepo.findAllByTripIdOrderByActivityDateAscStartTimeAscIdAsc(trip.getId());
        List<CommunitySnapshotActivity> snapActs = new ArrayList<>();
        long estTotal = 0L;
        for (TripActivity a : acts) {
            int offset = (int) Math.max(0L, ChronoUnit.DAYS.between(trip.getStartDate(), a.getActivityDate()));
            estTotal += Math.max(0L, a.getEstimatedCostVnd());
            snapActs.add(new CommunitySnapshotActivity(
                offset, a.getStartTime(), a.getTitle(), a.getCategory(), a.getPlace(), Math.max(0L, a.getEstimatedCostVnd())
            ));
        }
        return new CommunityItinerarySnapshot(
            trip.getDestination(), durationDays, trip.getTravelerCount(),
            trip.getTravelStyle(), estTotal, trip.getCurrency(), snapActs
        );
    }

    private String writeSnapshot(CommunityItinerarySnapshot snap) {
        try {
            return objectMapper.writeValueAsString(snap);
        } catch (Exception e) {
            throw new IllegalStateException("Cannot serialize community snapshot", e);
        }
    }

    private CommunityItinerarySnapshot parseSnapshot(String json) {
        try {
            return objectMapper.readValue(json, CommunityItinerarySnapshot.class);
        } catch (Exception e) {
            return new CommunityItinerarySnapshot("", 1, 1, null, 0L, "VND", List.of());
        }
    }

    private Map<Long, String> loadAuthorNames(List<CommunityPost> posts) {
        Set<Long> ids = posts.stream().map(CommunityPost::getAuthorId).collect(Collectors.toSet());
        Map<Long, String> map = new HashMap<>();
        userRepo.findAllById(ids).forEach(u -> map.put(u.getId(), u.getName()));
        return map;
    }

    private CommunityPostSummaryDto toSummaryDto(CommunityPost p, String authorName, boolean savedByMe) {
        CommunityItinerarySnapshot snap = parseSnapshot(p.getItinerarySnapshotJson());
        return new CommunityPostSummaryDto(
            p.getId(), p.getAuthorId(), authorName, p.getTitle(), p.getDescription(),
            p.getDestination(), p.getCoverImageUrl(), p.isAllowCopy(), p.isAiAssisted(),
            p.getStatus(), snap.durationDays(), snap.activities().size(), savedByMe, p.getCreatedAt()
        );
    }

    private void validateUrl(String url) {
        if (url == null || url.isBlank()) return;
        String u = url.trim().toLowerCase(Locale.ROOT);
        if (!u.startsWith("https://") && !u.startsWith("http://") && !u.startsWith("/")) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_COVER_URL", "URL ảnh bìa không hợp lệ.");
        }
    }
}
