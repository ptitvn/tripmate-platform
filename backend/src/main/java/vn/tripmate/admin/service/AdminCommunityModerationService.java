package vn.tripmate.admin.service;

import jakarta.persistence.criteria.Expression;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.tripmate.account.UserAccount;
import vn.tripmate.account.UserRepository;
import vn.tripmate.admin.dto.AdminCommunityModerationDtos.*;
import vn.tripmate.admin.entity.AdminAuditLog;
import vn.tripmate.admin.repository.AdminAuditLogRepository;
import vn.tripmate.community.entity.CommunityModerationAction;
import vn.tripmate.community.entity.CommunityPost;
import vn.tripmate.community.entity.CommunityPostReport;
import vn.tripmate.community.entity.ViolationCategory;
import vn.tripmate.community.repository.CommunityModerationActionRepository;
import vn.tripmate.community.repository.CommunityPostReportRepository;
import vn.tripmate.community.repository.CommunityPostRepository;
import vn.tripmate.community.service.CommunityService;
import vn.tripmate.exception.BusinessException;
import vn.tripmate.utilities.dto.Phase06cDtos.CommunityItinerarySnapshot;
import vn.tripmate.utilities.service.NotificationService;

/**
 * Phase 17.1C — Complete Community Moderation Service.
 * - Strictly server-side database pagination via JPA Specification (NO findAll() in memory).
 * - Post-grouped report queue with anonymized reporter records.
 * - Server-validated state transitions, optimistic concurrency (@Version + expectedVersion),
 *   idempotency guard, publicReason vs internalNote separation, notifications & immutable audit logs.
 */
@Service
public class AdminCommunityModerationService {

    private static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private final CommunityPostRepository postRepo;
    private final CommunityPostReportRepository reportRepo;
    private final CommunityModerationActionRepository actionRepo;
    private final UserRepository userRepo;
    private final AdminAuditLogRepository auditRepo;
    private final NotificationService notificationService;
    private final CommunityService communityService;

    public AdminCommunityModerationService(
        CommunityPostRepository postRepo,
        CommunityPostReportRepository reportRepo,
        CommunityModerationActionRepository actionRepo,
        UserRepository userRepo,
        AdminAuditLogRepository auditRepo,
        NotificationService notificationService,
        CommunityService communityService
    ) {
        this.postRepo = postRepo;
        this.reportRepo = reportRepo;
        this.actionRepo = actionRepo;
        this.userRepo = userRepo;
        this.auditRepo = auditRepo;
        this.notificationService = notificationService;
        this.communityService = communityService;
    }

    @Transactional(readOnly = true)
    public ModerationStatsDto getStats() {
        return new ModerationStatsDto(
            reportRepo.count(),
            reportRepo.countDistinctReportedPosts(),
            reportRepo.countByStatus("PENDING"),
            reportRepo.countDistinctPostIdByStatus("PENDING"),
            reportRepo.countByStatus("REVIEWING"),
            reportRepo.countDistinctPostIdByStatus("REVIEWING"),
            reportRepo.countByStatus("RESOLVED"),
            reportRepo.countByStatus("DISMISSED"),
            postRepo.countByStatus("HIDDEN"),
            postRepo.countByStatus("REMOVED"),
            postRepo.count(),
            communityService.getAutoHideThreshold(),
            ViolationCategory.asOptionList()
        );
    }

    @Transactional(readOnly = true)
    public ModerationQueuePageDto listQueue(
        String tab,
        String titleQuery,
        Long postIdFilter,
        String authorQuery,
        String postStatus,
        String violationCategory,
        String fromDate,
        String toDate,
        String sortBy,
        int page,
        int size
    ) {
        String safeTab = (tab == null || tab.isBlank()) ? "ALL_REPORTS" : tab.trim().toUpperCase(Locale.ROOT);
        int safePage = Math.max(0, page);
        int safeSize = Math.max(1, Math.min(size, 50));

        Sort sort = resolveSort(sortBy);
        Instant fromInstant = parseVnDateBoundary(fromDate, false);
        Instant toInstant = parseVnDateBoundary(toDate, true);

        Specification<CommunityPost> spec = buildQueueSpecification(
            safeTab, titleQuery, postIdFilter, authorQuery, postStatus, violationCategory, fromInstant, toInstant
        );

        Page<CommunityPost> postPage = postRepo.findAll(spec, PageRequest.of(safePage, safeSize, sort));
        List<CommunityPost> pagePosts = postPage.getContent();
        if (pagePosts.isEmpty()) {
            return new ModerationQueuePageDto(
                List.of(), safePage, safeSize, postPage.getTotalElements(), Math.max(1, postPage.getTotalPages())
            );
        }

        Set<Long> authorIds = pagePosts.stream().map(CommunityPost::getAuthorId).collect(Collectors.toSet());
        Map<Long, UserAccount> authorMap = new HashMap<>();
        userRepo.findAllById(authorIds).forEach(u -> authorMap.put(u.getId(), u));

        List<Long> postIds = pagePosts.stream().map(CommunityPost::getId).toList();
        Map<Long, List<CommunityPostReport>> reportsByPost = reportRepo.findAllByPostIdInOrderByCreatedAtDescIdDesc(postIds)
            .stream()
            .collect(Collectors.groupingBy(CommunityPostReport::getPostId));

        List<ModerationQueueItemDto> items = pagePosts.stream().map(p -> {
            UserAccount author = authorMap.get(p.getAuthorId());
            List<CommunityPostReport> postReports = reportsByPost.getOrDefault(p.getId(), List.of());

            List<String> distinctCategories = postReports.stream()
                .map(CommunityPostReport::getViolationCategory)
                .filter(Objects::nonNull)
                .distinct()
                .toList();
            String primaryCat = !distinctCategories.isEmpty()
                ? distinctCategories.get(0)
                : (p.getLastViolationCategory() != null ? p.getLastViolationCategory() : "OTHER");
            String primaryLabel = ViolationCategory.resolve(primaryCat, null).getLabelVi();

            long distinctReporters = postReports.stream()
                .map(CommunityPostReport::getReporterUserId)
                .filter(Objects::nonNull)
                .distinct()
                .count();
            Instant latestRepAt = !postReports.isEmpty() ? postReports.get(0).getCreatedAt() : p.getLastReportedAt();

            return new ModerationQueueItemDto(
                p.getId(),
                p.getTitle(),
                p.getCoverImageUrl(),
                p.getDestination(),
                p.getAuthorId(),
                author != null ? author.getName() : ("Thành viên #" + p.getAuthorId()),
                author != null ? author.getEmail() : "",
                primaryCat,
                primaryLabel,
                distinctCategories,
                postReports.size(),
                p.getActiveReportCount(),
                distinctReporters,
                latestRepAt,
                p.getStatus(),
                p.getHiddenSource(),
                p.getRemovedSource(),
                p.getModerationState(),
                computeAggregateReportStatus(postReports),
                p.getVersion(),
                p.getCreatedAt()
            );
        }).toList();

        return new ModerationQueuePageDto(
            items,
            safePage,
            safeSize,
            postPage.getTotalElements(),
            Math.max(1, postPage.getTotalPages())
        );
    }

    @Transactional(readOnly = true)
    public ModerationPostDetailDto getModerationDetail(Long postId) {
        CommunityPost post = postRepo.findById(postId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "POST_NOT_FOUND", "Không tìm thấy bài viết cộng đồng."));

        // A. Shared Post Content ONLY (strictly parses snapshot; never queries private Trip tables)
        CommunityItinerarySnapshot sharedSnapshot = communityService.parsePublicSnapshot(post.getItinerarySnapshotJson());
        ModerationPostContentDto postDto = new ModerationPostContentDto(
            post.getId(),
            post.getTitle(),
            post.getDescription(),
            post.getDestination(),
            post.getCoverImageUrl(),
            post.getStatus(),
            post.getHiddenSource(),
            post.getRemovedSource(),
            post.getModerationState(),
            post.isAllowCopy(),
            post.isAiAssisted(),
            post.getReportCount(),
            post.getActiveReportCount(),
            isEligibleForAdminRestore(post),
            post.getVersion(),
            sharedSnapshot,
            post.getCreatedAt(),
            post.getUpdatedAt()
        );

        // B. Author Info + confirmed violation count & author's moderation history
        UserAccount author = userRepo.findById(post.getAuthorId()).orElse(null);
        long totalAuthorPosts = postRepo.countByAuthorId(post.getAuthorId());
        long confirmedViolations = actionRepo.countByAuthorUserIdAndViolationConfirmedTrue(post.getAuthorId());
        List<CommunityModerationAction> authorActions = actionRepo.findTop15ByAuthorUserIdOrderByCreatedAtDescIdDesc(post.getAuthorId());

        // C. Anonymized Reports on this Post (NEVER exposes reporterUserId, name, or email!)
        List<CommunityPostReport> rawReports = reportRepo.findAllByPostIdOrderByCreatedAtDescIdDesc(postId);
        Map<Long, String> anonMap = new LinkedHashMap<>();
        int anonSeq = 1;
        for (CommunityPostReport r : rawReports) {
            if (!anonMap.containsKey(r.getReporterUserId())) {
                anonMap.put(r.getReporterUserId(), "Người báo cáo ẩn danh #" + anonSeq++);
            }
        }
        List<SanitizedReportItemDto> sanitizedReports = rawReports.stream().map(r -> {
            ViolationCategory vc = ViolationCategory.resolve(r.getViolationCategory(), r.getReason());
            return new SanitizedReportItemDto(
                r.getId(),
                anonMap.getOrDefault(r.getReporterUserId(), "Người báo cáo ẩn danh"),
                vc.name(),
                vc.getLabelVi(),
                r.getReason(),
                r.getStatus(),
                r.getModerationCycle(),
                r.getReviewedByUserId(),
                r.getReviewedAt(),
                r.getResolution(),
                r.getCreatedAt()
            );
        }).toList();

        // D. Post Moderation History + Admin Name Resolution
        List<CommunityModerationAction> postActions = actionRepo.findAllByPostIdOrderByCreatedAtDescIdDesc(postId);
        Set<Long> adminIds = new HashSet<>();
        authorActions.forEach(a -> adminIds.add(a.getAdminUserId()));
        postActions.forEach(a -> adminIds.add(a.getAdminUserId()));
        Map<Long, String> adminNames = new HashMap<>();
        userRepo.findAllById(adminIds).forEach(u -> adminNames.put(u.getId(), u.getName()));

        Set<Long> relatedPostIds = authorActions.stream().map(CommunityModerationAction::getPostId).collect(Collectors.toSet());
        Map<Long, String> relatedTitles = new HashMap<>();
        postRepo.findAllById(relatedPostIds).forEach(rp -> relatedTitles.put(rp.getId(), rp.getTitle()));

        List<ModerationHistoryItemDto> authorHistoryDtos = authorActions.stream()
            .map(a -> toHistoryDto(a, relatedTitles.getOrDefault(a.getPostId(), "#" + a.getPostId()), adminNames))
            .toList();
        List<ModerationHistoryItemDto> postHistoryDtos = postActions.stream()
            .map(a -> toHistoryDto(a, post.getTitle(), adminNames))
            .toList();

        String authorName = author != null ? author.getName() : ("Thành viên #" + post.getAuthorId());
        ModerationAuthorProfileDto authorDto = new ModerationAuthorProfileDto(
            post.getAuthorId(),
            authorName,
            author != null ? author.getEmail() : "",
            buildInitials(authorName),
            author != null ? author.getStatus() : "UNKNOWN",
            author != null ? author.getCreatedAt() : null,
            totalAuthorPosts,
            confirmedViolations,
            authorHistoryDtos
        );

        return new ModerationPostDetailDto(postDto, authorDto, sanitizedReports, postHistoryDtos);
    }

    /**
     * Executes a server-validated moderation action in a single ACID transaction across
     * community_posts, community_post_reports, community_moderation_actions, admin_audit_logs & notifications.
     */
    @Transactional
    public ModerationActionResponseDto executeAction(Long adminUserId, Long postId, ModerationActionRequest req) {
        String action = req.actionType() == null ? "" : req.actionType().trim().toUpperCase(Locale.ROOT);
        String publicReason = req.publicReason() == null ? "" : req.publicReason().trim();
        if (publicReason.length() < 5 || publicReason.startsWith("Xử lý từ Admin Console:")) {
            throw new BusinessException(
                HttpStatus.BAD_REQUEST,
                "MODERATION_REASON_REQUIRED",
                "Vui lòng nhập lý do xử lý thực tế rõ ràng (tối thiểu 5 ký tự, không sử dụng câu mặc định)."
            );
        }
        String internalNote = (req.internalNote() != null && !req.internalNote().isBlank())
            ? req.internalNote().trim() : null;
        String idemKey = (req.idempotencyKey() != null && !req.idempotencyKey().isBlank())
            ? ("MOD:" + req.idempotencyKey().trim()) : null;

        // Idempotent replay protection against rapid double-clicks
        if (idemKey != null) {
            Optional<CommunityModerationAction> replay = actionRepo.findByIdempotencyKey(idemKey);
            if (replay.isPresent()) {
                CommunityPost current = postRepo.findById(postId)
                    .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "POST_NOT_FOUND", "Không tìm thấy bài viết."));
                return new ModerationActionResponseDto(
                    replay.get().getId(), postId, replay.get().getActionType(),
                    current.getStatus(), current.getHiddenSource(), current.getRemovedSource(),
                    current.getModerationState(), current.getActiveReportCount(), current.getVersion(), true
                );
            }
        }

        CommunityPost post = postRepo.findByIdForUpdate(postId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "POST_NOT_FOUND", "Không tìm thấy bài viết cộng đồng."));

        // Concurrent Admin protection (TEST 17)
        if (req.expectedVersion() != null && post.getVersion() != req.expectedVersion()) {
            throw new BusinessException(
                HttpStatus.CONFLICT,
                "MODERATION_CONCURRENT_CONFLICT",
                "Bài viết vừa được một Quản trị viên khác cập nhật (version hiện tại: " + post.getVersion()
                    + "). Vui lòng tải lại chi tiết trước khi thực hiện."
            );
        }

        List<CommunityPostReport> allReports = reportRepo.findAllByPostIdOrderByCreatedAtDescIdDesc(postId);
        List<CommunityPostReport> openReports = allReports.stream()
            .filter(r -> "PENDING".equals(r.getStatus()) || "REVIEWING".equals(r.getStatus()))
            .toList();

        String prevPostStatus = post.getStatus();
        String prevReportStatus = computeAggregateReportStatus(allReports);
        ViolationCategory resolvedCat = ViolationCategory.resolve(
            req.violationCategory(),
            !openReports.isEmpty() ? openReports.get(0).getViolationCategory() : post.getLastViolationCategory()
        );

        String newReportStatus = prevReportStatus;
        boolean violationConfirmed = false;
        boolean autoHiddenWasRestored = false;
        List<Long> affectedReportIds = new ArrayList<>();
        Set<Long> reporterUserIdsToNotify = new LinkedHashSet<>();

        switch (action) {
            case "MARK_REVIEWING" -> {
                List<CommunityPostReport> pendingOnly = openReports.stream()
                    .filter(r -> "PENDING".equals(r.getStatus()))
                    .toList();
                if (pendingOnly.isEmpty()) {
                    throw new BusinessException(
                        HttpStatus.BAD_REQUEST,
                        "INVALID_MODERATION_TRANSITION",
                        "Không có báo cáo ở trạng thái Chờ xử lý (PENDING) để chuyển sang Đang xem xét."
                    );
                }
                for (CommunityPostReport r : pendingOnly) {
                    r.markReviewing(adminUserId, publicReason);
                    affectedReportIds.add(r.getId());
                }
                reportRepo.saveAll(pendingOnly);
                post.markAdminReviewing();
                newReportStatus = "REVIEWING";
            }
            case "DISMISS_REPORTS" -> {
                if (openReports.isEmpty()) {
                    throw new BusinessException(
                        HttpStatus.BAD_REQUEST,
                        "INVALID_MODERATION_TRANSITION",
                        "Không có báo cáo đang mở để bác bỏ."
                    );
                }
                for (CommunityPostReport r : openReports) {
                    r.resolve("DISMISSED", adminUserId, publicReason);
                    affectedReportIds.add(r.getId());
                    reporterUserIdsToNotify.add(r.getReporterUserId());
                }
                reportRepo.saveAll(openReports);
                boolean shouldRestoreAutoHidden = req.restoreAutoHidden() == null || req.restoreAutoHidden();
                boolean wasAutoHidden = "HIDDEN".equals(post.getStatus()) && "AUTO_REPORT".equals(post.getHiddenSource());
                post.markReportsDismissed(shouldRestoreAutoHidden);
                autoHiddenWasRestored = wasAutoHidden && "PUBLISHED".equals(post.getStatus());
                newReportStatus = "DISMISSED";
            }
            case "WARN_AUTHOR" -> {
                if ("REMOVED".equals(post.getStatus())) {
                    throw new BusinessException(
                        HttpStatus.BAD_REQUEST,
                        "INVALID_MODERATION_TRANSITION",
                        "Không thể gửi cảnh cáo trên bài viết đã bị gỡ."
                    );
                }
                for (CommunityPostReport r : openReports) {
                    r.resolve("RESOLVED", adminUserId, publicReason);
                    affectedReportIds.add(r.getId());
                    reporterUserIdsToNotify.add(r.getReporterUserId());
                }
                if (!openReports.isEmpty()) {
                    reportRepo.saveAll(openReports);
                    newReportStatus = "RESOLVED";
                }
                post.markAdminWarned(!openReports.isEmpty());
                violationConfirmed = true;
            }
            case "HIDE_POST" -> {
                if ("REMOVED".equals(post.getStatus())) {
                    throw new BusinessException(
                        HttpStatus.BAD_REQUEST,
                        "INVALID_MODERATION_TRANSITION",
                        "Bài viết đã ở trạng thái đã gỡ (REMOVED). Không thể chuyển sang tạm ẩn."
                    );
                }
                if ("HIDDEN".equals(post.getStatus()) && "ADMIN".equals(post.getHiddenSource())) {
                    throw new BusinessException(
                        HttpStatus.CONFLICT,
                        "ALREADY_ADMIN_HIDDEN",
                        "Bài viết đã được Quản trị viên tạm ẩn trước đó."
                    );
                }
                for (CommunityPostReport r : openReports) {
                    r.resolve("RESOLVED", adminUserId, publicReason);
                    affectedReportIds.add(r.getId());
                    reporterUserIdsToNotify.add(r.getReporterUserId());
                }
                if (!openReports.isEmpty()) {
                    reportRepo.saveAll(openReports);
                    newReportStatus = "RESOLVED";
                }
                post.markAdminHidden();
                violationConfirmed = true;
            }
            case "REMOVE_POST" -> {
                if ("REMOVED".equals(post.getStatus())) {
                    throw new BusinessException(
                        HttpStatus.CONFLICT,
                        "ALREADY_REMOVED",
                        "Bài viết đã bị gỡ trước đó."
                    );
                }
                for (CommunityPostReport r : openReports) {
                    r.resolve("RESOLVED", adminUserId, publicReason);
                    affectedReportIds.add(r.getId());
                    reporterUserIdsToNotify.add(r.getReporterUserId());
                }
                if (!openReports.isEmpty()) {
                    reportRepo.saveAll(openReports);
                    newReportStatus = "RESOLVED";
                }
                post.markAdminRemoved();
                violationConfirmed = true;
            }
            case "RESTORE_POST" -> {
                if (!isEligibleForAdminRestore(post)) {
                    String msg = ("AUTHOR".equals(post.getRemovedSource()) || "AUTHOR".equals(post.getHiddenSource()))
                        ? "Không được khôi phục bài viết do chính tác giả chủ động xóa hoặc tự ẩn."
                        : "Bài viết hiện không đủ điều kiện để khôi phục công khai.";
                    throw new BusinessException(HttpStatus.BAD_REQUEST, "RESTORE_NOT_ELIGIBLE", msg);
                }
                for (CommunityPostReport r : openReports) {
                    r.resolve("DISMISSED", adminUserId, publicReason);
                    affectedReportIds.add(r.getId());
                    reporterUserIdsToNotify.add(r.getReporterUserId());
                }
                if (!openReports.isEmpty()) {
                    reportRepo.saveAll(openReports);
                    newReportStatus = "DISMISSED";
                }
                post.markAdminRestored();
            }
            default -> throw new BusinessException(
                HttpStatus.BAD_REQUEST,
                "UNKNOWN_MODERATION_ACTION",
                "Thao tác kiểm duyệt không hợp lệ: " + action
            );
        }

        CommunityPost savedPost = postRepo.saveAndFlush(post);

        String reportIdsCsv = affectedReportIds.stream().map(String::valueOf).collect(Collectors.joining(","));
        if (reportIdsCsv.length() > 480) {
            reportIdsCsv = reportIdsCsv.substring(0, 480);
        }

        CommunityModerationAction savedAction = actionRepo.saveAndFlush(new CommunityModerationAction(
            savedPost.getId(),
            savedPost.getAuthorId(),
            adminUserId,
            action,
            resolvedCat.name(),
            prevPostStatus,
            savedPost.getStatus(),
            prevReportStatus,
            newReportStatus,
            reportIdsCsv.isEmpty() ? null : reportIdsCsv,
            publicReason,
            internalNote,
            violationConfirmed,
            idemKey
        ));

        // Record immutable AdminAuditLog (never includes reporter IDs or internal secrets)
        String auditMeta = String.format(
            "{\"postId\":%d,\"reportIds\":\"%s\",\"oldPostStatus\":\"%s\",\"newPostStatus\":\"%s\",\"oldReportStatus\":\"%s\",\"newReportStatus\":\"%s\",\"category\":\"%s\"}",
            savedPost.getId(),
            reportIdsCsv,
            prevPostStatus,
            savedPost.getStatus(),
            prevReportStatus,
            newReportStatus,
            resolvedCat.name()
        );
        auditRepo.save(new AdminAuditLog(
            adminUserId,
            "MODERATION_" + action,
            "COMMUNITY_POST",
            String.valueOf(savedPost.getId()),
            "SUCCESS",
            publicReason,
            UUID.randomUUID().toString(),
            auditMeta
        ));

        // Synchronize user & reporter notifications (NEVER exposes reporter identity or internalNote!)
        dispatchModerationNotifications(savedPost, savedAction, resolvedCat, autoHiddenWasRestored, reporterUserIdsToNotify);

        return new ModerationActionResponseDto(
            savedAction.getId(),
            savedPost.getId(),
            action,
            savedPost.getStatus(),
            savedPost.getHiddenSource(),
            savedPost.getRemovedSource(),
            savedPost.getModerationState(),
            savedPost.getActiveReportCount(),
            savedPost.getVersion(),
            false
        );
    }

    private void dispatchModerationNotifications(
        CommunityPost post,
        CommunityModerationAction act,
        ViolationCategory cat,
        boolean autoHiddenWasRestored,
        Set<Long> reporterIds
    ) {
        Long authorId = post.getAuthorId();
        String postTitle = post.getTitle();
        String reason = act.getPublicReason(); // strictly publicReason, NEVER internalNote
        String actionKey = "MOD_ACT:" + act.getId();

        switch (act.getActionType()) {
            case "WARN_AUTHOR" -> notificationService.createIfNotDuplicate(
                authorId,
                "COMMUNITY_AUTHOR_WARNED",
                "Nhắc nhở tiêu chuẩn cộng đồng: " + postTitle,
                "Bài viết của bạn nhận được cảnh cáo từ Quản trị viên (" + cat.getLabelVi() + "). Lý do: " + reason,
                "COMMUNITY_POST",
                String.valueOf(post.getId()),
                actionKey + ":AUTHOR"
            );
            case "HIDE_POST" -> notificationService.createIfNotDuplicate(
                authorId,
                "COMMUNITY_POST_HIDDEN",
                "Bài viết cộng đồng đã bị tạm ẩn",
                "Bài viết \"" + postTitle + "\" đã bị tạm ẩn (" + cat.getLabelVi() + "). Lý do: " + reason,
                "COMMUNITY_POST",
                String.valueOf(post.getId()),
                actionKey + ":AUTHOR"
            );
            case "REMOVE_POST" -> notificationService.createIfNotDuplicate(
                authorId,
                "COMMUNITY_POST_REMOVED",
                "Bài viết cộng đồng đã bị gỡ",
                "Bài viết \"" + postTitle + "\" đã bị gỡ khỏi cộng đồng (" + cat.getLabelVi() + "). Lý do: " + reason,
                "COMMUNITY_POST",
                String.valueOf(post.getId()),
                actionKey + ":AUTHOR"
            );
            case "RESTORE_POST" -> notificationService.createIfNotDuplicate(
                authorId,
                "COMMUNITY_POST_RESTORED",
                "Bài viết cộng đồng đã được khôi phục",
                "Bài viết \"" + postTitle + "\" đã được khôi phục hiển thị công khai. Ghi chú: " + reason,
                "COMMUNITY_POST",
                String.valueOf(post.getId()),
                actionKey + ":AUTHOR"
            );
            case "DISMISS_REPORTS" -> {
                if (autoHiddenWasRestored) {
                    notificationService.createIfNotDuplicate(
                        authorId,
                        "COMMUNITY_POST_RESTORED",
                        "Bài viết đã được khôi phục sau kiểm duyệt",
                        "Quản trị viên đã hoàn tất xem xét và khôi phục hiển thị công khai cho bài viết \"" + postTitle + "\".",
                        "COMMUNITY_POST",
                        String.valueOf(post.getId()),
                        actionKey + ":AUTHOR"
                    );
                }
            }
            default -> {
                // MARK_REVIEWING does not spam author
            }
        }

        for (Long reporterId : reporterIds) {
            if (reporterId != null && !reporterId.equals(authorId)) {
                notificationService.createIfNotDuplicate(
                    reporterId,
                    "COMMUNITY_REPORT_PROCESSED",
                    "Báo cáo nội dung cộng đồng đã được xử lý",
                    "Cảm ơn bạn đã đóng góp bảo vệ cộng đồng TripMate AI. Quản trị viên đã xem xét và hoàn tất xử lý báo cáo của bạn đối với bài viết \"" + postTitle + "\".",
                    "COMMUNITY_POST",
                    String.valueOf(post.getId()),
                    actionKey + ":REP:" + reporterId
                );
            }
        }
    }

    private Specification<CommunityPost> buildQueueSpecification(
        String tab,
        String titleQuery,
        Long postIdFilter,
        String authorQuery,
        String postStatus,
        String violationCategory,
        Instant fromInstant,
        Instant toInstant
    ) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // 1. Tab predicate (database EXISTS subqueries — 1 row per CommunityPost)
            switch (tab) {
                case "PENDING" -> predicates.add(existsReportWithStatus(root, query, cb, "PENDING", violationCategory));
                case "REVIEWING" -> predicates.add(existsReportWithStatus(root, query, cb, "REVIEWING", violationCategory));
                case "RESOLVED" -> predicates.add(existsReportWithStatus(root, query, cb, "RESOLVED", violationCategory));
                case "DISMISSED" -> predicates.add(existsReportWithStatus(root, query, cb, "DISMISSED", violationCategory));
                case "HIDDEN_POSTS" -> predicates.add(cb.equal(root.get("status"), "HIDDEN"));
                case "ALL_POSTS" -> {
                    // all posts included
                }
                default -> predicates.add(existsReportWithStatus(root, query, cb, null, violationCategory)); // ALL_REPORTS
            }

            // 2. Explicit violationCategory filter on HIDDEN_POSTS / ALL_POSTS tabs
            if (("HIDDEN_POSTS".equals(tab) || "ALL_POSTS".equals(tab))
                && violationCategory != null && !violationCategory.isBlank() && !"ALL".equalsIgnoreCase(violationCategory)) {
                predicates.add(existsReportWithStatus(root, query, cb, null, violationCategory));
            }

            // 3. Explicit Post ID filter
            if (postIdFilter != null) {
                predicates.add(cb.equal(root.get("id"), postIdFilter));
            }

            // 4. Title / Destination search
            if (titleQuery != null && !titleQuery.isBlank()) {
                String pat = "%" + titleQuery.trim().toLowerCase(Locale.ROOT) + "%";
                predicates.add(cb.or(
                    cb.like(cb.lower(root.get("title")), pat),
                    cb.like(cb.lower(root.get("destination")), pat)
                ));
            }

            // 5. Author name / email search via EXISTS subquery on UserAccount
            if (authorQuery != null && !authorQuery.isBlank()) {
                String authorPat = "%" + authorQuery.trim().toLowerCase(Locale.ROOT) + "%";
                Subquery<Long> userSub = query.subquery(Long.class);
                Root<UserAccount> uRoot = userSub.from(UserAccount.class);
                userSub.select(uRoot.get("id")).where(
                    cb.equal(uRoot.get("id"), root.get("authorId")),
                    cb.or(
                        cb.like(cb.lower(uRoot.get("name")), authorPat),
                        cb.like(cb.lower(uRoot.get("email")), authorPat)
                    )
                );
                predicates.add(cb.exists(userSub));
            }

            // 6. Post status filter
            if (postStatus != null && !postStatus.isBlank() && !"ALL".equalsIgnoreCase(postStatus)) {
                predicates.add(cb.equal(root.get("status"), postStatus.trim().toUpperCase(Locale.ROOT)));
            }

            // 7. Date range filter (uses lastReportedAt for report tabs when present, falling back to createdAt)
            Expression<Instant> effectiveTime = cb.coalesce(root.get("lastReportedAt"), root.get("createdAt"));
            if (fromInstant != null) {
                predicates.add(cb.greaterThanOrEqualTo(effectiveTime, fromInstant));
            }
            if (toInstant != null) {
                predicates.add(cb.lessThanOrEqualTo(effectiveTime, toInstant));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    private Predicate existsReportWithStatus(
        Root<CommunityPost> postRoot,
        jakarta.persistence.criteria.CriteriaQuery<?> query,
        jakarta.persistence.criteria.CriteriaBuilder cb,
        String requiredStatus,
        String violationCategory
    ) {
        Subquery<Long> sub = query.subquery(Long.class);
        Root<CommunityPostReport> r = sub.from(CommunityPostReport.class);
        List<Predicate> subPreds = new ArrayList<>();
        subPreds.add(cb.equal(r.get("postId"), postRoot.get("id")));
        if (requiredStatus != null && !requiredStatus.isBlank()) {
            subPreds.add(cb.equal(r.get("status"), requiredStatus));
        }
        if (violationCategory != null && !violationCategory.isBlank() && !"ALL".equalsIgnoreCase(violationCategory)) {
            subPreds.add(cb.equal(r.get("violationCategory"), violationCategory.trim().toUpperCase(Locale.ROOT)));
        }
        sub.select(r.get("id")).where(subPreds.toArray(new Predicate[0]));
        return cb.exists(sub);
    }

    private Sort resolveSort(String sortBy) {
        String s = sortBy == null ? "date_desc" : sortBy.trim().toLowerCase(Locale.ROOT);
        return switch (s) {
            case "date_asc" -> Sort.by(Sort.Order.asc("createdAt"), Sort.Order.asc("id"));
            case "reports_desc" -> Sort.by(
                Sort.Order.desc("activeReportCount"),
                Sort.Order.desc("reportCount"),
                Sort.Order.desc("id")
            );
            case "reports_asc" -> Sort.by(Sort.Order.asc("reportCount"), Sort.Order.desc("id"));
            default -> Sort.by(Sort.Order.desc("createdAt"), Sort.Order.desc("id"));
        };
    }

    private static boolean isEligibleForAdminRestore(CommunityPost post) {
        if ("HIDDEN".equals(post.getStatus())) {
            return !"AUTHOR".equals(post.getHiddenSource());
        }
        if ("REMOVED".equals(post.getStatus())) {
            return "ADMIN".equals(post.getRemovedSource());
        }
        return false;
    }

    private static String computeAggregateReportStatus(List<CommunityPostReport> reports) {
        if (reports == null || reports.isEmpty()) return "NONE";
        boolean hasReviewing = reports.stream().anyMatch(r -> "REVIEWING".equals(r.getStatus()));
        if (hasReviewing) return "REVIEWING";
        boolean hasPending = reports.stream().anyMatch(r -> "PENDING".equals(r.getStatus()));
        if (hasPending) return "PENDING";
        return reports.get(0).getStatus(); // most recent RESOLVED or DISMISSED
    }

    private static ModerationHistoryItemDto toHistoryDto(
        CommunityModerationAction a,
        String postTitle,
        Map<Long, String> adminNames
    ) {
        return new ModerationHistoryItemDto(
            a.getId(),
            a.getPostId(),
            postTitle,
            a.getAdminUserId(),
            adminNames.getOrDefault(a.getAdminUserId(), "Admin #" + a.getAdminUserId()),
            a.getActionType(),
            a.getViolationCategory(),
            a.getPreviousPostStatus(),
            a.getNewPostStatus(),
            a.getPreviousReportStatus(),
            a.getNewReportStatus(),
            a.getPublicReason(),
            a.getInternalNote(),
            a.isViolationConfirmed(),
            a.getCreatedAt()
        );
    }

    private static String buildInitials(String name) {
        if (name == null || name.isBlank()) return "TM";
        String[] parts = name.trim().split("\\s+");
        if (parts.length == 1) return parts[0].substring(0, Math.min(2, parts[0].length())).toUpperCase(Locale.ROOT);
        return ("" + parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase(Locale.ROOT);
    }

    private static Instant parseVnDateBoundary(String isoDate, boolean endOfDay) {
        if (isoDate == null || isoDate.isBlank()) return null;
        try {
            LocalDate ld = LocalDate.parse(isoDate.trim());
            return endOfDay
                ? ld.plusDays(1).atStartOfDay(VN_ZONE).toInstant().minusMillis(1)
                : ld.atStartOfDay(VN_ZONE).toInstant();
        } catch (Exception ex) {
            return null;
        }
    }
}
