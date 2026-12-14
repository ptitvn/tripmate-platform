package vn.tripmate.community.service;

import tools.jackson.databind.ObjectMapper;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.tripmate.account.UserAccount;
import vn.tripmate.account.UserRepository;
import vn.tripmate.community.entity.CommunityPost;
import vn.tripmate.community.entity.CommunityPostReport;
import vn.tripmate.community.entity.CommunityPostSave;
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

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class CommunityService {
    private static final String AI_DISCLAIMER =
        "Lịch trình công khai chỉ chứa bản chụp (snapshot) đã lọc dữ liệu riêng tư; chi phí chỉ mang tính tham khảo.";

    private final CommunityPostRepository postRepo;
    private final CommunityPostSaveRepository saveRepo;
    private final CommunityPostReportRepository reportRepo;
    private final TripAuthorizationService tripAuth;
    private final TripRepository tripRepo;
    private final ActivityRepository activityRepo;
    private final UserRepository userRepo;
    private final ObjectMapper objectMapper;

    public CommunityService(
        CommunityPostRepository postRepo,
        CommunityPostSaveRepository saveRepo,
        CommunityPostReportRepository reportRepo,
        TripAuthorizationService tripAuth,
        TripRepository tripRepo,
        ActivityRepository activityRepo,
        UserRepository userRepo,
        ObjectMapper objectMapper
    ) {
        this.postRepo = postRepo;
        this.saveRepo = saveRepo;
        this.reportRepo = reportRepo;
        this.tripAuth = tripAuth;
        this.tripRepo = tripRepo;
        this.activityRepo = activityRepo;
        this.userRepo = userRepo;
        this.objectMapper = objectMapper;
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
        // Only trip OWNER can publish a public snapshot of their trip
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
        CommunityPost post = postRepo.findById(postId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "POST_NOT_FOUND", "Không tìm thấy bài viết."));
        if (!post.getAuthorId().equals(userId)) {
            throw new BusinessException(HttpStatus.FORBIDDEN, "POST_FORBIDDEN", "Bạn chỉ có thể chỉnh sửa bài viết của chính mình.");
        }
        String newStatus = null;
        if (req.status() != null && !req.status().isBlank()) {
            String s = req.status().trim().toUpperCase(Locale.ROOT);
            if (!"DRAFT".equals(s) && !"PUBLISHED".equals(s) && !"HIDDEN".equals(s)) {
                throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_POST_STATUS", "Trạng thái bài viết không hợp lệ.");
            }
            newStatus = s;
        }
        post.update(req.title(), req.description(), req.allowCopy(), newStatus, null);
        postRepo.save(post);
        return getPostDetail(userId, post.getId());
    }

    @Transactional
    public void deletePost(Long userId, Long postId) {
        CommunityPost post = postRepo.findById(postId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "POST_NOT_FOUND", "Không tìm thấy bài viết."));
        if (!post.getAuthorId().equals(userId)) {
            throw new BusinessException(HttpStatus.FORBIDDEN, "POST_FORBIDDEN", "Bạn chỉ có thể xóa bài viết của chính mình.");
        }
        post.markRemoved();
        postRepo.save(post);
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
        }
    }

    @Transactional
    public void unsavePost(Long userId, Long postId) {
        saveRepo.findByPostIdAndUserId(postId, userId).ifPresent(saveRepo::delete);
    }

    @Transactional
    public void reportPost(Long userId, Long postId, CommunityPostReportRequest req) {
        CommunityPost post = postRepo.findById(postId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "POST_NOT_FOUND", "Không tìm thấy bài viết."));
        if (reportRepo.existsByPostIdAndReporterUserId(postId, userId)) {
            return; // Idempotent per reporter
        }
        reportRepo.save(new CommunityPostReport(postId, userId, req.reason().trim()));
        post.incrementReportCount();
        postRepo.save(post);
    }

    /**
     * Copies ONLY the public itinerary snapshot into a brand-new PRIVATE trip owned by userId.
     * 0 AI Credit; never copies members, expenses, debts, booking codes, personal notes, or personal checklists.
     */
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

    // ==================== SNAPSHOT HELPERS ====================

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
