package vn.tripmate.admin.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.tripmate.account.UserAccount;
import vn.tripmate.account.UserRepository;
import vn.tripmate.admin.dto.Phase07aAdminDtos.*;
import vn.tripmate.admin.entity.AdminAuditLog;
import vn.tripmate.admin.entity.DestinationCategory;
import vn.tripmate.admin.entity.SystemRuntimeConfig;
import vn.tripmate.admin.repository.AdminAuditLogRepository;
import vn.tripmate.admin.repository.DestinationCategoryRepository;
import vn.tripmate.admin.repository.SystemRuntimeConfigRepository;
import vn.tripmate.ai.config.AiProperties;
import vn.tripmate.ai.service.AiCostGuardService;
import vn.tripmate.ai.entity.AiCreditTransaction;
import vn.tripmate.ai.entity.AiUsageLog;
import vn.tripmate.ai.entity.AiUserQuota;
import vn.tripmate.ai.repository.AiCreditTransactionRepository;
import vn.tripmate.ai.repository.AiItineraryRepository;
import vn.tripmate.ai.repository.AiUsageLogRepository;
import vn.tripmate.ai.repository.AiUserQuotaRepository;
import vn.tripmate.community.entity.CommunityPost;
import vn.tripmate.community.entity.CommunityPostReport;
import vn.tripmate.community.repository.CommunityPostReportRepository;
import vn.tripmate.community.repository.CommunityPostRepository;
import vn.tripmate.destination.entity.Destination;
import vn.tripmate.destination.repository.DestinationRepository;
import vn.tripmate.destination.service.DestinationService;
import vn.tripmate.exception.BusinessException;
import vn.tripmate.trip.TripRepository;

import java.lang.management.ManagementFactory;
import java.math.BigDecimal;
import java.text.Normalizer;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AdminManagementService {
    private static final Logger log = LoggerFactory.getLogger(AdminManagementService.class);
    private static final List<PromptVersionInfoDto> MANAGED_PROMPTS = List.of(
        new PromptVersionInfoDto("GENERATE_TRAVEL_OPTIONS", "v1.2-grounded", "Tạo 3 phương án du lịch cá nhân hóa kèm Destination Grounding", "ACTIVE", "Source Control (PromptBuilder)"),
        new PromptVersionInfoDto("GENERATE_DETAILED_ITINERARY", "v2.1-grounded", "Tạo lịch trình chi tiết từng ngày và khung giờ (Phase 02)", "ACTIVE", "Source Control (PromptBuilder)"),
        new PromptVersionInfoDto("REPLACE_ACTIVITY", "v3.0", "Đề xuất tối đa 3 hoạt động thay thế theo yêu cầu người dùng", "ACTIVE", "Source Control (PromptBuilder)"),
        new PromptVersionInfoDto("REGENERATE_DAY", "v3.0", "Tạo lại lịch trình cho một ngày cụ thể, giữ nguyên hoạt động đã khóa", "ACTIVE", "Source Control (PromptBuilder)"),
        new PromptVersionInfoDto("ADJUST_ITINERARY", "v3.0", "Điều chỉnh lịch trình theo yêu cầu ngôn ngữ tự nhiên", "ACTIVE", "Source Control (PromptBuilder)"),
        new PromptVersionInfoDto("ACTIVE_TRIP_OPTIMIZATION", "v4.1-budget", "Tối ưu hoạt động chưa khóa theo ngân sách thực tế còn lại", "ACTIVE", "Source Control (TripManagementService)"),
        new PromptVersionInfoDto("SMART_PACKING_CHECKLIST", "v6c.1", "Đề xuất hành lý cá nhân hóa có cảnh báo thời tiết giả định", "ACTIVE", "Source Control (TripUtilitiesService)"),
        new PromptVersionInfoDto("DESTINATION_GROUNDING", "v6a.1", "Khối <database_destinations> tối đa 8 địa điểm thực tế từ DB", "ACTIVE", "Source Control (DestinationService)"),
        new PromptVersionInfoDto("OPTION_CHAT_ASSISTANT", "v4.0-option-chat", "Hội thoại chỉnh sửa 3 phương án và tạo bản tùy chỉnh", "ACTIVE", "Source Control (PromptBuilder)"),
        new PromptVersionInfoDto("GLOBAL_AI_ASSISTANT", "v5.0-global-assistant", "Trợ lý AI dùng chung toàn website kèm tóm tắt ngữ cảnh", "ACTIVE", "Source Control (PromptBuilder)")
    );

    private final UserRepository userRepo;
    private final TripRepository tripRepo;
    private final DestinationRepository destRepo;
    private final DestinationCategoryRepository categoryRepo;
    private final AiItineraryRepository itineraryRepo;
    private final AiUsageLogRepository usageLogRepo;
    private final AiUserQuotaRepository quotaRepo;
    private final AiCreditTransactionRepository creditTxRepo;
    private final CommunityPostRepository postRepo;
    private final CommunityPostReportRepository reportRepo;
    private final AdminAuditLogRepository auditRepo;
    private final SystemRuntimeConfigRepository configRepo;
    private final AiProperties aiProps;
    private final AiCostGuardService aiCostGuard;

    public AdminManagementService(
        UserRepository userRepo,
        TripRepository tripRepo,
        DestinationRepository destRepo,
        DestinationCategoryRepository categoryRepo,
        AiItineraryRepository itineraryRepo,
        AiUsageLogRepository usageLogRepo,
        AiUserQuotaRepository quotaRepo,
        AiCreditTransactionRepository creditTxRepo,
        CommunityPostRepository postRepo,
        CommunityPostReportRepository reportRepo,
        AdminAuditLogRepository auditRepo,
        SystemRuntimeConfigRepository configRepo,
        AiProperties aiProps,
        AiCostGuardService aiCostGuard
    ) {
        this.userRepo = userRepo;
        this.tripRepo = tripRepo;
        this.destRepo = destRepo;
        this.categoryRepo = categoryRepo;
        this.itineraryRepo = itineraryRepo;
        this.usageLogRepo = usageLogRepo;
        this.quotaRepo = quotaRepo;
        this.creditTxRepo = creditTxRepo;
        this.postRepo = postRepo;
        this.reportRepo = reportRepo;
        this.auditRepo = auditRepo;
        this.configRepo = configRepo;
        this.aiProps = aiProps;
        this.aiCostGuard = aiCostGuard;
    }

    // ==================== T083: REAL ADMIN DASHBOARD ====================

    @Transactional(readOnly = true)
    public AdminDashboardSummaryDto getDashboardSummary(int days) {
        int safeDays = Math.max(1, Math.min(days, 90));
        Instant since = Instant.now().minus(safeDays, ChronoUnit.DAYS);

        List<UserAccount> users = userRepo.findAll();
        long totalUsers = users.size();
        long newUsers = users.stream().filter(u -> u.getCreatedAt() != null && u.getCreatedAt().isAfter(since)).count();
        long activeUsers = users.stream().filter(UserAccount::isActive).count();
        long suspendedUsers = totalUsers - activeUsers;

        List<AiUsageLog> logs = usageLogRepo.findAll();
        long totalReqs = logs.size();
        long succeeded = logs.stream().filter(l -> "SUCCEEDED".equalsIgnoreCase(l.getStatus())).count();
        long failed = logs.stream().filter(l -> "FAILED".equalsIgnoreCase(l.getStatus())).count();
        long creditsConsumed = logs.stream().mapToLong(AiUsageLog::getCreditConsumed).sum();
        long inTok = logs.stream().mapToLong(l -> l.getInputTokens() != null ? l.getInputTokens() : 0L).sum();
        long outTok = logs.stream().mapToLong(l -> l.getOutputTokens() != null ? l.getOutputTokens() : 0L).sum();
        BigDecimal estCost = logs.stream()
            .map(l -> l.getEstimatedCostUsd() != null ? l.getEstimatedCostUsd() : BigDecimal.ZERO)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        long pendingReports = reportRepo.findAll().stream()
            .filter(r -> "PENDING".equalsIgnoreCase(r.getStatus())).count();

        String aiNote = !aiProps.isEnabled()
            ? "AI đang ở chế độ tạm dừng khẩn cấp (Emergency Disable)."
            : (aiProps.getApiKey().isBlank() ? "Chưa cấu hình AI_API_KEY." : "AI Provider đã cấu hình (" + aiProps.getProvider() + "/" + aiProps.getModel() + ").");

        return new AdminDashboardSummaryDto(
            totalUsers, newUsers, activeUsers, suspendedUsers,
            tripRepo.count(), destRepo.count(), itineraryRepo.count(),
            totalReqs, succeeded, failed, creditsConsumed, inTok, outTok, inTok + outTok,
            estCost, postRepo.count(), pendingReports, safeDays, aiNote
        );
    }

    @Transactional(readOnly = true)
    public List<DailyMetricPoint> getUserGrowth(int days) {
        int safeDays = Math.max(1, Math.min(days, 90));
        Instant since = Instant.now().minus(safeDays, ChronoUnit.DAYS);
        Map<String, Long> byDay = new TreeMap<>();
        userRepo.findAll().stream()
            .filter(u -> u.getCreatedAt() != null && u.getCreatedAt().isAfter(since))
            .forEach(u -> {
                String d = u.getCreatedAt().atOffset(ZoneOffset.UTC).toLocalDate().toString();
                byDay.merge(d, 1L, Long::sum);
            });
        return byDay.entrySet().stream().map(e -> new DailyMetricPoint(e.getKey(), e.getValue(), 0L)).toList();
    }

    @Transactional(readOnly = true)
    public List<DailyMetricPoint> getAiUsageTrend(int days) {
        int safeDays = Math.max(1, Math.min(days, 90));
        Instant since = Instant.now().minus(safeDays, ChronoUnit.DAYS);
        Map<String, long[]> byDay = new TreeMap<>();
        usageLogRepo.findAll().stream()
            .filter(l -> l.getCreatedAt() != null && l.getCreatedAt().isAfter(since))
            .forEach(l -> {
                String d = l.getCreatedAt().atOffset(ZoneOffset.UTC).toLocalDate().toString();
                byDay.computeIfAbsent(d, k -> new long[]{0L, 0L});
                byDay.get(d)[0] += 1L;
                byDay.get(d)[1] += (l.getInputTokens() != null ? l.getInputTokens() : 0L)
                    + (l.getOutputTokens() != null ? l.getOutputTokens() : 0L);
            });
        return byDay.entrySet().stream().map(e -> new DailyMetricPoint(e.getKey(), e.getValue()[0], e.getValue()[1])).toList();
    }

    // ==================== T084: USER MANAGEMENT ====================

    @Transactional(readOnly = true)
    public AdminUserPageDto listUsers(String q, String role, String status, int page, int size) {
        Map<Long, AiUserQuota> quotas = quotaRepo.findAll().stream()
            .collect(Collectors.toMap(AiUserQuota::getUserId, x -> x, (a, b) -> a));

        String qNorm = (q != null && !q.isBlank()) ? q.trim().toLowerCase(Locale.ROOT) : null;
        String roleNorm = (role != null && !role.isBlank()) ? role.trim().toUpperCase(Locale.ROOT) : null;
        String statusNorm = (status != null && !status.isBlank()) ? status.trim().toUpperCase(Locale.ROOT) : null;

        List<UserAccount> filtered = userRepo.findAll().stream()
            .filter(u -> qNorm == null || u.getName().toLowerCase(Locale.ROOT).contains(qNorm) || u.getEmail().toLowerCase(Locale.ROOT).contains(qNorm))
            .filter(u -> roleNorm == null || roleNorm.equalsIgnoreCase(u.getRole()))
            .filter(u -> statusNorm == null || statusNorm.equalsIgnoreCase(u.getStatus()))
            .sorted(Comparator.comparing(UserAccount::getId).reversed())
            .toList();

        int safeSize = Math.max(1, Math.min(size, 50));
        int safePage = Math.max(0, page);
        int totalItems = filtered.size();
        int totalPages = (int) Math.ceil((double) totalItems / safeSize);
        int from = Math.min(safePage * safeSize, totalItems);
        int to = Math.min(from + safeSize, totalItems);

        List<AdminUserSummaryDto> items = filtered.subList(from, to).stream()
            .map(u -> toUserDto(u, quotas.get(u.getId())))
            .toList();
        return new AdminUserPageDto(items, safePage, safeSize, totalItems, totalPages);
    }

    @Transactional(readOnly = true)
    public AdminUserSummaryDto getUser(Long targetUserId) {
        UserAccount u = userRepo.findById(targetUserId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "Không tìm thấy tài khoản người dùng."));
        return toUserDto(u, quotaRepo.findById(targetUserId).orElse(null));
    }

    @Transactional
    public AdminUserSummaryDto updateUserStatus(Long adminUserId, Long targetUserId, AdminUserStatusUpdateRequest req) {
        String newStatus = req.status().trim().toUpperCase(Locale.ROOT);
        if (!"ACTIVE".equals(newStatus) && !"SUSPENDED".equals(newStatus) && !"DISABLED".equals(newStatus)) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_USER_STATUS", "Trạng thái phải là ACTIVE, SUSPENDED hoặc DISABLED.");
        }
        UserAccount target = userRepo.findById(targetUserId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "Không tìm thấy tài khoản người dùng."));

        // Last Admin & self-lock protection
        if (!"ACTIVE".equals(newStatus) && "ADMIN".equalsIgnoreCase(target.getRole())) {
            if (adminUserId.equals(targetUserId)) {
                throw new BusinessException(HttpStatus.BAD_REQUEST, "SELF_SUSPEND_FORBIDDEN", "Không thể tự khóa tài khoản quản trị đang sử dụng.");
            }
            long activeAdmins = userRepo.findAll().stream()
                .filter(u -> "ADMIN".equalsIgnoreCase(u.getRole()) && u.isActive()).count();
            if (activeAdmins <= 1) {
                throw new BusinessException(HttpStatus.CONFLICT, "LAST_ADMIN_PROTECTED", "Không thể khóa tài khoản ADMIN hoạt động cuối cùng của hệ thống.");
            }
        }

        String oldStatus = target.getStatus();
        target.changeStatus(newStatus);
        target = userRepo.save(target);

        String action = "ACTIVE".equals(newStatus) ? "ACCOUNT_ACTIVATED" : "ACCOUNT_SUSPENDED";
        recordAudit(adminUserId, action, "USER", String.valueOf(targetUserId), "SUCCESS", req.reason(),
            "{\"oldStatus\":\"" + oldStatus + "\",\"newStatus\":\"" + newStatus + "\"}");

        return toUserDto(target, quotaRepo.findById(targetUserId).orElse(null));
    }

    @Transactional(readOnly = true)
    public List<AiCreditTransaction> getUserCreditTransactions(Long targetUserId) {
        return creditTxRepo.findTop50ByUserIdOrderByCreatedAtDesc(targetUserId);
    }

    // ==================== T085: DESTINATION & CATEGORY MANAGEMENT ====================

    @Transactional(readOnly = true)
    public List<Destination> listAdminDestinations(String q, String province, String category, String verificationStatus) {
        String qNorm = (q != null && !q.isBlank()) ? DestinationService.normalizeVietnamese(q) : null;
        return destRepo.findAll().stream()
            .filter(d -> qNorm == null || d.getSearchNormalized().contains(qNorm))
            .filter(d -> province == null || province.isBlank() || d.getProvince().equalsIgnoreCase(province.trim()))
            .filter(d -> category == null || category.isBlank() || d.getCategory().equalsIgnoreCase(category.trim()))
            .filter(d -> verificationStatus == null || verificationStatus.isBlank() || d.getVerificationStatus().equalsIgnoreCase(verificationStatus.trim()))
            .sorted(Comparator.comparing(Destination::getId).reversed())
            .toList();
    }

    @Transactional
    public Destination createDestination(Long adminUserId, AdminDestinationUpsertRequest req) {
        validateOptionalUrl(req.coverImageUrl());
        validateOptionalUrl(req.websiteUrl());
        validateOptionalUrl(req.sourceUrl());

        String slug = (req.slug() != null && !req.slug().isBlank())
            ? slugify(req.slug()) : slugify(req.name() + "-" + req.province());
        if (destRepo.findBySlugIgnoreCase(slug).isPresent()) {
            throw new BusinessException(HttpStatus.CONFLICT, "DESTINATION_SLUG_EXISTS", "Slug địa điểm đã tồn tại: " + slug);
        }

        String searchNorm = DestinationService.normalizeVietnamese(
            req.name() + " " + req.province() + " " + req.region() + " " + req.category() + " " + Objects.toString(req.tagsCsv(), "")
        );
        Destination dest = destRepo.save(new Destination(
            slug, req.name().trim(),
            req.shortDescription() != null ? req.shortDescription().trim() : req.name().trim(),
            req.description() != null ? req.description().trim() : req.name().trim(),
            req.region().trim(), req.province().trim(), req.category().trim(),
            req.tagsCsv() != null ? req.tagsCsv().trim() : "",
            req.address(), req.latitude(), req.longitude(),
            req.estimatedMinCostVnd(), req.estimatedMaxCostVnd(),
            req.suggestedDurationMinutes() != null ? req.suggestedDurationMinutes() : 90,
            req.coverImageUrl(), req.websiteUrl(), req.sourceUrl(),
            "ACTIVE", searchNorm
        ));
        recordAudit(adminUserId, "DESTINATION_CREATED", "DESTINATION", String.valueOf(dest.getId()), "SUCCESS",
            "Tạo địa điểm mới (mặc định UNVERIFIED)", "{\"slug\":\"" + dest.getSlug() + "\"}");
        return dest;
    }

    @Transactional
    public Destination updateDestination(Long adminUserId, Long destId, AdminDestinationUpsertRequest req) {
        Destination dest = destRepo.findById(destId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "DESTINATION_NOT_FOUND", "Không tìm thấy địa điểm."));
        validateOptionalUrl(req.coverImageUrl());
        validateOptionalUrl(req.websiteUrl());
        validateOptionalUrl(req.sourceUrl());

        String searchNorm = DestinationService.normalizeVietnamese(
            req.name() + " " + req.province() + " " + req.region() + " " + req.category() + " " + Objects.toString(req.tagsCsv(), "")
        );
        dest.updateAdminFields(
            req.name(), req.shortDescription(), req.description(),
            req.region(), req.province(), req.category(), req.tagsCsv(),
            req.address(), req.latitude(), req.longitude(),
            req.estimatedMinCostVnd(), req.estimatedMaxCostVnd(), req.suggestedDurationMinutes(),
            req.coverImageUrl(), req.websiteUrl(), req.sourceUrl(), searchNorm
        );
        dest = destRepo.save(dest);
        recordAudit(adminUserId, "DESTINATION_UPDATED", "DESTINATION", String.valueOf(destId), "SUCCESS",
            "Cập nhật thông tin địa điểm", "{\"slug\":\"" + dest.getSlug() + "\"}");
        return dest;
    }

    @Transactional
    public Destination updateDestinationStatus(Long adminUserId, Long destId, AdminStatusReasonRequest req) {
        String st = req.status().trim().toUpperCase(Locale.ROOT);
        if (!"ACTIVE".equals(st) && !"HIDDEN".equals(st) && !"ARCHIVED".equals(st)) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_DESTINATION_STATUS", "Trạng thái phải là ACTIVE, HIDDEN hoặc ARCHIVED.");
        }
        Destination dest = destRepo.findById(destId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "DESTINATION_NOT_FOUND", "Không tìm thấy địa điểm."));
        dest.updateStatus(st);
        dest = destRepo.save(dest);
        recordAudit(adminUserId, "DESTINATION_STATUS_CHANGED", "DESTINATION", String.valueOf(destId), "SUCCESS",
            req.reason(), "{\"status\":\"" + st + "\"}");
        return dest;
    }

    @Transactional
    public Destination updateDestinationVerification(Long adminUserId, Long destId, AdminVerificationUpdateRequest req) {
        String vs = req.verificationStatus().trim().toUpperCase(Locale.ROOT);
        if (!"VERIFIED".equals(vs) && !"CURATED_REFERENCE".equals(vs) && !"UNVERIFIED".equals(vs)) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_VERIFICATION_STATUS", "Trạng thái xác minh không hợp lệ.");
        }
        Destination dest = destRepo.findById(destId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "DESTINATION_NOT_FOUND", "Không tìm thấy địa điểm."));
        validateOptionalUrl(req.sourceUrl());
        String effectiveSource = (req.sourceUrl() != null && !req.sourceUrl().isBlank()) ? req.sourceUrl() : dest.getSourceUrl();
        if ("VERIFIED".equals(vs) && (effectiveSource == null || effectiveSource.isBlank())) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "VERIFICATION_SOURCE_REQUIRED",
                "Không thể đánh dấu VERIFIED khi chưa có nguồn xác minh (sourceUrl).");
        }
        dest.updateVerification(vs, req.sourceUrl());
        dest = destRepo.save(dest);
        recordAudit(adminUserId, "DESTINATION_VERIFIED", "DESTINATION", String.valueOf(destId), "SUCCESS",
            req.reason(), "{\"verificationStatus\":\"" + vs + "\"}");
        return dest;
    }

    @Transactional(readOnly = true)
    public List<AdminCategoryDto> listCategories() {
        Map<String, Long> counts = destRepo.findAll().stream()
            .collect(Collectors.groupingBy(Destination::getCategory, Collectors.counting()));
        return categoryRepo.findAllByOrderByDisplayOrderAscIdAsc().stream()
            .map(c -> new AdminCategoryDto(c.getId(), c.getName(), c.getDisplayOrder(), c.isActive(),
                counts.getOrDefault(c.getName(), 0L), c.getUpdatedAt()))
            .toList();
    }

    @Transactional
    public AdminCategoryDto createCategory(Long adminUserId, AdminCategoryUpsertRequest req) {
        if (categoryRepo.findByNameIgnoreCase(req.name().trim()).isPresent()) {
            throw new BusinessException(HttpStatus.CONFLICT, "CATEGORY_EXISTS", "Danh mục đã tồn tại.");
        }
        DestinationCategory cat = categoryRepo.save(new DestinationCategory(
            req.name(), req.displayOrder() != null ? req.displayOrder() : 99, req.active() == null || req.active()
        ));
        recordAudit(adminUserId, "CATEGORY_CREATED", "CATEGORY", String.valueOf(cat.getId()), "SUCCESS", cat.getName(), null);
        return new AdminCategoryDto(cat.getId(), cat.getName(), cat.getDisplayOrder(), cat.isActive(), 0L, cat.getUpdatedAt());
    }

    @Transactional
    public AdminCategoryDto updateCategory(Long adminUserId, Long categoryId, AdminCategoryUpsertRequest req) {
        DestinationCategory cat = categoryRepo.findById(categoryId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "CATEGORY_NOT_FOUND", "Không tìm thấy danh mục."));
        cat.update(req.name(), req.displayOrder(), req.active());
        DestinationCategory saved = categoryRepo.save(cat);
        String catName = saved.getName();
        recordAudit(adminUserId, "CATEGORY_UPDATED", "CATEGORY", String.valueOf(categoryId), "SUCCESS", catName, null);
        long cnt = destRepo.findAll().stream().filter(d -> d.getCategory().equalsIgnoreCase(catName)).count();
        return new AdminCategoryDto(saved.getId(), catName, saved.getDisplayOrder(), saved.isActive(), cnt, saved.getUpdatedAt());
    }

    // ==================== T086: COMMUNITY MODERATION ====================

    @Transactional(readOnly = true)
    public List<AdminModerationReportDto> listModerationReports(String status) {
        Map<Long, CommunityPost> postMap = postRepo.findAll().stream()
            .collect(Collectors.toMap(CommunityPost::getId, p -> p, (a, b) -> a));
        String stNorm = (status != null && !status.isBlank()) ? status.trim().toUpperCase(Locale.ROOT) : null;
        return reportRepo.findAll().stream()
            .filter(r -> stNorm == null || stNorm.equalsIgnoreCase(r.getStatus()))
            .sorted(Comparator.comparing(CommunityPostReport::getCreatedAt).reversed())
            .map(r -> {
                CommunityPost p = postMap.get(r.getPostId());
                return new AdminModerationReportDto(
                    r.getId(), r.getPostId(),
                    p != null ? p.getTitle() : ("#" + r.getPostId()),
                    p != null ? p.getStatus() : "UNKNOWN",
                    r.getReason(), r.getStatus(), r.getReviewedByUserId(),
                    r.getReviewedAt(), r.getResolution(), r.getCreatedAt()
                );
            }).toList();
    }

    @Transactional
    public AdminModerationReportDto decideModerationReport(Long adminUserId, Long reportId, AdminModerationDecisionRequest req) {
        CommunityPostReport report = reportRepo.findById(reportId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "REPORT_NOT_FOUND", "Không tìm thấy báo cáo nội dung."));
        String rStatus = req.reportStatus().trim().toUpperCase(Locale.ROOT);
        if (!"REVIEWING".equals(rStatus) && !"RESOLVED".equals(rStatus) && !"DISMISSED".equals(rStatus)) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_REPORT_STATUS", "Trạng thái báo cáo phải là REVIEWING, RESOLVED hoặc DISMISSED.");
        }
        report.resolve(rStatus, adminUserId, req.resolution().trim());
        reportRepo.save(report);

        CommunityPost post = postRepo.findById(report.getPostId()).orElse(null);
        if (post != null && req.postStatus() != null && !req.postStatus().isBlank()) {
            String pStatus = req.postStatus().trim().toUpperCase(Locale.ROOT);
            if ("PUBLISHED".equals(pStatus) || "HIDDEN".equals(pStatus) || "REMOVED".equals(pStatus)) {
                post.update(null, null, null, pStatus, null);
                postRepo.save(post);
            }
        }
        recordAudit(adminUserId, "COMMUNITY_MODERATION", "COMMUNITY_REPORT", String.valueOf(reportId), "SUCCESS",
            req.resolution(), "{\"reportStatus\":\"" + rStatus + "\",\"postStatus\":\"" + Objects.toString(req.postStatus(), "") + "\"}");

        return new AdminModerationReportDto(
            report.getId(), report.getPostId(),
            post != null ? post.getTitle() : ("#" + report.getPostId()),
            post != null ? post.getStatus() : "UNKNOWN",
            report.getReason(), report.getStatus(), report.getReviewedByUserId(),
            report.getReviewedAt(), report.getResolution(), report.getCreatedAt()
        );
    }

    // ==================== T087 & T088: AI CONFIG, USAGE & CREDITS ====================

    @Transactional(readOnly = true)
    public AdminAiConfigurationDto getAiConfiguration() {
        String apiKeyStatus = aiProps.getApiKey().isBlank() ? "NOT_CONFIGURED" : "CONFIGURED";
        boolean maint = getBoolConfig("MAINTENANCE_MODE", false);
        boolean regEnabled = getBoolConfig("REGISTRATION_ENABLED", true);
        return new AdminAiConfigurationDto(
            aiProps.getProvider(),
            aiProps.getModel(),
            apiKeyStatus,
            aiProps.isEnabled(),
            aiProps.getTimeoutSeconds(),
            aiProps.getMaxOutputTokens(),
            aiProps.getDailyRequestLimit(),
            aiProps.getGlobalDailyLimit(),
            aiProps.getDefaultCredits(),
            aiProps.getMaxTripDays(),
            maint,
            regEnabled,
            MANAGED_PROMPTS
        );
    }

    /**
     * Restore Admin-persisted runtime AI settings from database on backend startup.
     * Precedence: explicit env kill-switch (AI_ENABLED=false) ALWAYS wins and keeps AI disabled.
     * Otherwise, persisted Admin decision (e.g., AI_ENABLED=false) is re-applied across restarts.
     */
    @EventListener(ApplicationReadyEvent.class)
    @Transactional(readOnly = true)
    public void loadPersistedRuntimeConfig() {
        try {
            boolean envEnabled = aiProps.isEnabled();
            configRepo.findById("AI_ENABLED").ifPresent(cfg -> {
                boolean dbEnabled = Boolean.parseBoolean(cfg.getConfigValue());
                if (!envEnabled) {
                    log.info("AI_ENABLED remains false due to environment override (DB value={})", dbEnabled);
                    aiProps.setEnabledRuntime(false);
                } else {
                    aiProps.setEnabledRuntime(dbEnabled);
                    log.info("Restored persisted AI_ENABLED={} from system_runtime_configs", dbEnabled);
                }
            });
            restoreIntConfig("AI_MAX_OUTPUT_TOKENS", aiProps::setMaxOutputTokensRuntime);
            restoreIntConfig("AI_DAILY_REQUEST_LIMIT", aiProps::setDailyRequestLimitRuntime);
            restoreIntConfig("AI_GLOBAL_DAILY_LIMIT", aiProps::setGlobalDailyLimitRuntime);
            restoreIntConfig("AI_MAX_TRIP_DAYS", aiProps::setMaxTripDaysRuntime);
        } catch (Exception ex) {
            log.warn("Could not restore persisted AI runtime config on startup: {}", ex.getMessage());
        }
    }

    private void restoreIntConfig(String key, java.util.function.IntConsumer setter) {
        configRepo.findById(key).ifPresent(cfg -> {
            try {
                setter.accept(Integer.parseInt(cfg.getConfigValue().trim()));
            } catch (NumberFormatException ignored) {
                log.warn("Ignoring invalid persisted integer config {}={}", key, cfg.getConfigValue());
            }
        });
    }

    @Transactional
    public AdminAiConfigurationDto updateAiConfiguration(Long adminUserId, AdminAiConfigurationPatchRequest req) {
        if (req.aiEnabled() != null) {
            boolean prev = aiProps.isEnabled();
            aiProps.setEnabledRuntime(req.aiEnabled());
            saveConfig("AI_ENABLED", String.valueOf(req.aiEnabled()), adminUserId);
            if (prev != req.aiEnabled()) {
                recordAudit(adminUserId, req.aiEnabled() ? "AI_ENABLED" : "AI_DISABLED", "AI_CONFIG", "AI_ENABLED",
                    "SUCCESS", req.reason(), "{\"aiEnabled\":" + req.aiEnabled() + "}");
            }
        }
        if (req.maxOutputTokens() != null) {
            aiProps.setMaxOutputTokensRuntime(req.maxOutputTokens());
            saveConfig("AI_MAX_OUTPUT_TOKENS", String.valueOf(aiProps.getMaxOutputTokens()), adminUserId);
        }
        if (req.dailyRequestLimit() != null) {
            aiProps.setDailyRequestLimitRuntime(req.dailyRequestLimit());
            saveConfig("AI_DAILY_REQUEST_LIMIT", String.valueOf(aiProps.getDailyRequestLimit()), adminUserId);
        }
        if (req.globalDailyLimit() != null) {
            aiProps.setGlobalDailyLimitRuntime(req.globalDailyLimit());
            saveConfig("AI_GLOBAL_DAILY_LIMIT", String.valueOf(aiProps.getGlobalDailyLimit()), adminUserId);
        }
        if (req.maxTripDays() != null) {
            aiProps.setMaxTripDaysRuntime(req.maxTripDays());
            saveConfig("AI_MAX_TRIP_DAYS", String.valueOf(aiProps.getMaxTripDays()), adminUserId);
        }
        if (req.maintenanceMode() != null) {
            saveConfig("MAINTENANCE_MODE", String.valueOf(req.maintenanceMode()), adminUserId);
        }
        if (req.registrationEnabled() != null) {
            saveConfig("REGISTRATION_ENABLED", String.valueOf(req.registrationEnabled()), adminUserId);
        }
        recordAudit(adminUserId, "SYSTEM_CONFIG_UPDATED", "SYSTEM_CONFIG", "RUNTIME", "SUCCESS", req.reason(), null);
        return getAiConfiguration();
    }

    @Transactional(readOnly = true)
    public AdminAiUsageSummaryDto getAiUsageSummary(int days) {
        int safeDays = Math.max(1, Math.min(days, 90));
        Instant since = Instant.now().minus(safeDays, ChronoUnit.DAYS);
        List<AiUsageLog> logs = usageLogRepo.findAll().stream()
            .filter(l -> l.getCreatedAt() != null && l.getCreatedAt().isAfter(since))
            .toList();
        long total = logs.size();
        long ok = logs.stream().filter(l -> "SUCCEEDED".equalsIgnoreCase(l.getStatus())).count();
        long fail = logs.stream().filter(l -> "FAILED".equalsIgnoreCase(l.getStatus())).count();
        double errRate = total == 0 ? 0.0 : Math.round((fail * 10000.0) / total) / 100.0;
        long inTok = logs.stream().mapToLong(l -> l.getInputTokens() != null ? l.getInputTokens() : 0L).sum();
        long outTok = logs.stream().mapToLong(l -> l.getOutputTokens() != null ? l.getOutputTokens() : 0L).sum();
        double avgLat = total == 0 ? 0.0 : Math.round(logs.stream().mapToLong(l -> l.getDurationMs() != null ? l.getDurationMs() : 0L).average().orElse(0.0));
        long credits = logs.stream().mapToLong(AiUsageLog::getCreditConsumed).sum();
        BigDecimal cost = logs.stream()
            .map(l -> l.getEstimatedCostUsd() != null ? l.getEstimatedCostUsd() : BigDecimal.ZERO)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        Map<String, Long> byOp = logs.stream()
            .collect(Collectors.groupingBy(AiUsageLog::getOperationType, Collectors.counting()));

        AiCostGuardService.LiveQuotaSnapshot live = aiCostGuard.getLiveQuotaSnapshot();
        AdminAiFreeTierQuotaDto quotaDto = new AdminAiFreeTierQuotaDto(
            live.provider(), live.model(), live.freeTierPriority(),
            live.globalDailyLimit(), live.globalDailyUsed(), live.globalDailyRemaining(),
            live.globalRpmLimit(), live.globalRpmUsed(), live.globalRpmRemaining(),
            live.chatDailyLimitPerUser(), live.resetZone(), live.nextDailyResetAt(),
            live.cooldownActive(), live.cooldownEndsAt(), live.privateCacheHits(), live.provider429Count()
        );

        return new AdminAiUsageSummaryDto(
            total, ok, fail, errRate, inTok, outTok, inTok + outTok, avgLat, credits, cost, byOp,
            "Thống kê request, token và hạn mức Free Tier ước tính dựa trên bộ đếm nội bộ (đồng bộ mốc reset Google Pacific Time).",
            quotaDto
        );
    }

    @Transactional(readOnly = true)
    public List<AdminAiUsageRowDto> listAiUsage(Long userId, String operationType, String status) {
        return usageLogRepo.findAll().stream()
            .filter(l -> userId == null || userId.equals(l.getUserId()))
            .filter(l -> operationType == null || operationType.isBlank() || operationType.equalsIgnoreCase(l.getOperationType()))
            .filter(l -> status == null || status.isBlank() || status.equalsIgnoreCase(l.getStatus()))
            .sorted(Comparator.comparing(AiUsageLog::getCreatedAt).reversed())
            .limit(100)
            .map(l -> {
                int inT = l.getInputTokens() != null ? l.getInputTokens() : 0;
                int outT = l.getOutputTokens() != null ? l.getOutputTokens() : 0;
                long dur = l.getDurationMs() != null ? l.getDurationMs() : 0L;
                return new AdminAiUsageRowDto(
                    l.getId(), l.getUserId(), l.getOperationType(), l.getProvider(), l.getModel(), l.getStatus(),
                    inT, outT, inT + outT,
                    l.getCreditConsumed(), dur, l.getEstimatedCostUsd(), l.getCreatedAt()
                );
            }).toList();
    }

    /**
     * Manual Credit Adjustment with idempotencyKey + PESSIMISTIC_WRITE lock + immutable Ledger + Audit Log (T088).
     */
    @Transactional
    public AdminCreditAdjustmentResponse adjustUserCredits(Long adminUserId, AdminCreditAdjustmentRequest req) {
        if (req.adjustmentAmount() == 0) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_ADJUSTMENT_AMOUNT", "Số Credit điều chỉnh phải khác 0.");
        }
        String type = req.adjustmentType().trim().toUpperCase(Locale.ROOT);
        if (!"GRANT".equals(type) && !"ADJUSTMENT".equals(type) && !"REFUND".equals(type)) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_ADJUSTMENT_TYPE", "Loại điều chỉnh phải là GRANT, ADJUSTMENT hoặc REFUND.");
        }
        String idemKey = "ADM_ADJ:" + req.idempotencyKey().trim();

        // Check idempotent replay in existing ledger
        Optional<AiCreditTransaction> existing = creditTxRepo.findTop50ByUserIdOrderByCreatedAtDesc(req.userId()).stream()
            .filter(tx -> idemKey.equals(tx.getRequestId()))
            .findFirst();
        if (existing.isPresent()) {
            AiCreditTransaction tx = existing.get();
            return new AdminCreditAdjustmentResponse(
                tx.getId(), tx.getUserId(), tx.getBalanceBefore(), tx.getBalanceAfter(),
                tx.getAmount(), tx.getTransactionType(), true
            );
        }

        if (!userRepo.existsById(req.userId())) {
            throw new BusinessException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "Không tìm thấy tài khoản người dùng.");
        }

        AiUserQuota quota = quotaRepo.findByUserIdForUpdate(req.userId())
            .orElseGet(() -> quotaRepo.saveAndFlush(new AiUserQuota(req.userId(), aiProps.getDefaultCredits())));

        int before = quota.getCreditsRemaining();
        if (before + req.adjustmentAmount() < 0) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "NEGATIVE_CREDIT_BALANCE_FORBIDDEN",
                "Không thể điều chỉnh làm số dư AI Credit âm (hiện còn: " + before + ").");
        }
        quota.adjustCredits(req.adjustmentAmount());
        quotaRepo.saveAndFlush(quota);

        AiCreditTransaction tx = creditTxRepo.save(new AiCreditTransaction(
            UUID.randomUUID().toString(),
            req.userId(),
            idemKey,
            type,
            req.adjustmentAmount(),
            before,
            quota.getCreditsRemaining(),
            "[Admin #" + adminUserId + "] " + req.reason().trim(),
            "ADMIN:" + adminUserId
        ));

        recordAudit(adminUserId, "CREDIT_ADJUSTMENT", "AI_CREDIT", String.valueOf(req.userId()), "SUCCESS",
            req.reason(), "{\"delta\":" + req.adjustmentAmount() + ",\"before\":" + before + ",\"after\":" + quota.getCreditsRemaining() + "}");

        return new AdminCreditAdjustmentResponse(
            tx.getId(), req.userId(), before, quota.getCreditsRemaining(), req.adjustmentAmount(), type, false
        );
    }

    // ==================== T089: SYSTEM HEALTH & IMMUTABLE AUDIT LOG ====================

    @Transactional(readOnly = true)
    public AdminSystemHealthDto getSystemHealth() {
        String dbStatus;
        try {
            userRepo.count();
            dbStatus = "UP";
        } catch (Exception ex) {
            dbStatus = "DOWN";
        }

        long uptimeSec = ManagementFactory.getRuntimeMXBean().getUptime() / 1000L;
        Runtime rt = Runtime.getRuntime();
        long usedMb = (rt.totalMemory() - rt.freeMemory()) / (1024L * 1024L);
        long maxMb = rt.maxMemory() / (1024L * 1024L);

        String apiKeyStatus = aiProps.getApiKey().isBlank() ? "NOT_CONFIGURED" : "CONFIGURED";
        String providerState;
        if ("NOT_CONFIGURED".equals(apiKeyStatus)) {
            providerState = "NOT_CONFIGURED";
        } else {
            List<AiUsageLog> recent = usageLogRepo.findAll().stream()
                .sorted(Comparator.comparing(AiUsageLog::getCreatedAt).reversed())
                .limit(5).toList();
            if (recent.isEmpty()) {
                providerState = "CONFIGURED_NOT_TESTED";
            } else if ("SUCCEEDED".equalsIgnoreCase(recent.get(0).getStatus())) {
                providerState = "HEALTHY_RECENT";
            } else {
                providerState = "ERROR_RECENT";
            }
        }

        return new AdminSystemHealthDto(
            "UP", dbStatus, uptimeSec, usedMb, maxMb,
            aiProps.getProvider() + "/" + aiProps.getModel(),
            apiKeyStatus, providerState, aiProps.isEnabled(),
            getBoolConfig("MAINTENANCE_MODE", false)
        );
    }

    @Transactional(readOnly = true)
    public List<AdminAuditLogDto> listAuditLogs(String actionType, String resourceType, Long actorUserId) {
        return auditRepo.findTop200ByOrderByCreatedAtDescIdDesc().stream()
            .filter(a -> actionType == null || actionType.isBlank() || actionType.equalsIgnoreCase(a.getActionType()))
            .filter(a -> resourceType == null || resourceType.isBlank() || resourceType.equalsIgnoreCase(a.getResourceType()))
            .filter(a -> actorUserId == null || actorUserId.equals(a.getActorUserId()))
            .map(a -> new AdminAuditLogDto(
                a.getId(), a.getActorUserId(), a.getActionType(), a.getResourceType(), a.getResourceId(),
                a.getResult(), a.getReason(), a.getRequestId(), a.getMetadataJson(), a.getCreatedAt()
            )).toList();
    }

    // ==================== HELPERS ====================

    private void recordAudit(Long actorUserId, String actionType, String resourceType, String resourceId, String result, String reason, String metadataJson) {
        auditRepo.save(new AdminAuditLog(
            actorUserId, actionType, resourceType, resourceId, result,
            reason != null && reason.length() > 400 ? reason.substring(0, 400) : reason,
            UUID.randomUUID().toString(),
            metadataJson
        ));
    }

    private void saveConfig(String key, String val, Long adminUserId) {
        SystemRuntimeConfig cfg = configRepo.findById(key)
            .map(existing -> { existing.update(val, adminUserId); return existing; })
            .orElseGet(() -> new SystemRuntimeConfig(key, val, adminUserId));
        configRepo.save(cfg);
    }

    private boolean getBoolConfig(String key, boolean defaultVal) {
        return configRepo.findById(key).map(c -> Boolean.parseBoolean(c.getConfigValue())).orElse(defaultVal);
    }

    private AdminUserSummaryDto toUserDto(UserAccount u, AiUserQuota q) {
        return new AdminUserSummaryDto(
            u.getId(), u.getName(), u.getEmail(), u.getRole(), u.getStatus(),
            q != null ? q.getPlanCode() : "FREE",
            q != null ? q.getCreditsRemaining() : aiProps.getDefaultCredits(),
            q != null ? q.getTotalCreditsUsed() : 0,
            u.getCreatedAt(), u.getUpdatedAt()
        );
    }

    private void validateOptionalUrl(String url) {
        if (url == null || url.isBlank()) return;
        String u = url.trim().toLowerCase(Locale.ROOT);
        if (!u.startsWith("https://") && !u.startsWith("http://") && !u.startsWith("/")) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_URL", "Đường dẫn URL phải bắt đầu bằng https:// hoặc http://.");
        }
    }

    private String slugify(String raw) {
        String norm = Normalizer.normalize(raw, Normalizer.Form.NFD)
            .replaceAll("\\p{InCombiningDiacriticalMarks}+", "")
            .replace('đ', 'd').replace('Đ', 'd')
            .toLowerCase(Locale.ROOT)
            .replaceAll("[^a-z0-9]+", "-")
            .replaceAll("^-+|-+$", "");
        return norm.isEmpty() ? ("dest-" + System.currentTimeMillis()) : norm;
    }
}
