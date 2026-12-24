package vn.tripmate.admin.service;

import jakarta.persistence.criteria.Predicate;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.context.event.EventListener;
import vn.tripmate.utilities.service.DomainNotificationEvent;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.tripmate.account.UserAccount;
import vn.tripmate.account.UserOAuthIdentity;
import vn.tripmate.account.UserOAuthIdentityRepository;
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
import vn.tripmate.destination.repository.DestinationImageHistoryRepository;
import vn.tripmate.destination.repository.DestinationImageRepository;
import vn.tripmate.destination.repository.DestinationRepository;
import vn.tripmate.destination.service.DestinationService;
import vn.tripmate.exception.BusinessException;
import vn.tripmate.favorite.FavoriteRepository;
import vn.tripmate.itinerary.ActivityRepository;
import vn.tripmate.trip.Trip;
import vn.tripmate.trip.TripRepository;

import java.io.File;
import java.lang.management.ManagementFactory;
import java.lang.management.OperatingSystemMXBean;
import java.math.BigDecimal;
import java.text.Normalizer;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
public class AdminManagementService {
    private final Logger log = LoggerFactory.getLogger(AdminManagementService.class);

    @Autowired(required = false)
    private ApplicationEventPublisher eventPublisher;

    private void emitNotif(DomainNotificationEvent ev) {
        if (eventPublisher != null) eventPublisher.publishEvent(ev);
    }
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

    private static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final Pattern AUDIT_SECRET_JSON_PATTERN = Pattern.compile(
        "(?i)(\"(?:password|secret|token|api[_-]?key|authorization|cookie|client[_-]?secret)\"\\s*:\\s*\")([^\"]*)(\")"
    );

    private final UserRepository userRepo;
    private final UserOAuthIdentityRepository oauthRepo;
    private final TripRepository tripRepo;
    private final ActivityRepository activityRepo;
    private final DestinationRepository destRepo;
    private final DestinationImageRepository destImageRepo;
    private final DestinationImageHistoryRepository destImageHistoryRepo;
    private final FavoriteRepository favoriteRepo;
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
        UserOAuthIdentityRepository oauthRepo,
        TripRepository tripRepo,
        ActivityRepository activityRepo,
        DestinationRepository destRepo,
        DestinationImageRepository destImageRepo,
        DestinationImageHistoryRepository destImageHistoryRepo,
        FavoriteRepository favoriteRepo,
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
        this.oauthRepo = oauthRepo;
        this.tripRepo = tripRepo;
        this.activityRepo = activityRepo;
        this.destRepo = destRepo;
        this.destImageRepo = destImageRepo;
        this.destImageHistoryRepo = destImageHistoryRepo;
        this.favoriteRepo = favoriteRepo;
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
        LocalDate todayVn = LocalDate.now(VN_ZONE);
        Instant since = todayVn.minusDays(safeDays - 1L).atStartOfDay(VN_ZONE).toInstant();

        List<UserAccount> users = userRepo.findAll();
        long totalUsers = users.size();
        long newUsers = users.stream().filter(u -> u.getCreatedAt() != null && !u.getCreatedAt().isBefore(since)).count();
        long activeUsers = users.stream().filter(UserAccount::isActive).count();
        long suspendedUsers = totalUsers - activeUsers;

        List<AiUsageLog> logs = usageLogRepo.findAll();
        long totalReqs = logs.size();
        long succeeded = logs.stream()
            .filter(l -> "SUCCEEDED".equalsIgnoreCase(l.getStatus()) || "SUCCESS".equalsIgnoreCase(l.getStatus()))
            .count();
        long failed = logs.stream()
            .filter(l -> !"SUCCEEDED".equalsIgnoreCase(l.getStatus()) && !"SUCCESS".equalsIgnoreCase(l.getStatus()))
            .count();
        long creditsConsumed = logs.stream().mapToLong(AiUsageLog::getCreditConsumed).sum();
        long inTok = logs.stream().mapToLong(l -> l.getInputTokens() != null ? l.getInputTokens() : 0L).sum();
        long outTok = logs.stream().mapToLong(l -> l.getOutputTokens() != null ? l.getOutputTokens() : 0L).sum();
        BigDecimal estCost = logs.stream()
            .map(l -> l.getEstimatedCostUsd() != null ? l.getEstimatedCostUsd() : BigDecimal.ZERO)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        long pendingReports = reportRepo.findAll().stream()
            .filter(r -> {
                String st = r.getStatus() == null ? "" : r.getStatus().trim().toUpperCase(Locale.ROOT);
                return "OPEN".equals(st) || "REVIEWING".equals(st) || "PENDING".equals(st);
            }).count();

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
        LocalDate todayVn = LocalDate.now(VN_ZONE);
        LocalDate startVn = todayVn.minusDays(safeDays - 1L);
        Instant since = startVn.atStartOfDay(VN_ZONE).toInstant();
        Map<LocalDate, Long> byDay = new HashMap<>();
        userRepo.findAll().stream()
            .filter(u -> u.getCreatedAt() != null && !u.getCreatedAt().isBefore(since))
            .forEach(u -> {
                LocalDate d = u.getCreatedAt().atZone(VN_ZONE).toLocalDate();
                byDay.merge(d, 1L, Long::sum);
            });
        List<DailyMetricPoint> result = new ArrayList<>(safeDays);
        for (int i = 0; i < safeDays; i++) {
            LocalDate d = startVn.plusDays(i);
            result.add(new DailyMetricPoint(d.toString(), byDay.getOrDefault(d, 0L), 0L));
        }
        return result;
    }

    @Transactional(readOnly = true)
    public List<DailyMetricPoint> getAiUsageTrend(int days) {
        int safeDays = Math.max(1, Math.min(days, 90));
        LocalDate todayVn = LocalDate.now(VN_ZONE);
        LocalDate startVn = todayVn.minusDays(safeDays - 1L);
        Instant since = startVn.atStartOfDay(VN_ZONE).toInstant();
        Map<LocalDate, long[]> byDay = new HashMap<>();
        usageLogRepo.findAll().stream()
            .filter(l -> l.getCreatedAt() != null && !l.getCreatedAt().isBefore(since))
            .forEach(l -> {
                LocalDate d = l.getCreatedAt().atZone(VN_ZONE).toLocalDate();
                byDay.computeIfAbsent(d, k -> new long[]{0L, 0L});
                byDay.get(d)[0] += 1L;
                byDay.get(d)[1] += (l.getInputTokens() != null ? l.getInputTokens() : 0L)
                    + (l.getOutputTokens() != null ? l.getOutputTokens() : 0L);
            });
        List<DailyMetricPoint> result = new ArrayList<>(safeDays);
        for (int i = 0; i < safeDays; i++) {
            LocalDate d = startVn.plusDays(i);
            long[] vals = byDay.getOrDefault(d, new long[]{0L, 0L});
            result.add(new DailyMetricPoint(d.toString(), vals[0], vals[1]));
        }
        return result;
    }

    // ==================== T084: USER MANAGEMENT ====================

    @Transactional(readOnly = true)
    public AdminUserPageDto listUsers(String q, String role, String status, int page, int size) {
        return listUsers(q, role, status, null, page, size);
    }

    @Transactional(readOnly = true)
    public AdminUserPageDto listUsers(String q, String role, String status, String authProvider, int page, int size) {
        Map<Long, AiUserQuota> quotas = quotaRepo.findAll().stream()
            .collect(Collectors.toMap(AiUserQuota::getUserId, x -> x, (a, b) -> a));
        Set<Long> googleUserIds = oauthRepo.findAll().stream()
            .filter(o -> "google".equalsIgnoreCase(o.getProvider()))
            .map(UserOAuthIdentity::getUserId)
            .collect(Collectors.toSet());
        Map<Long, Long> tripCounts = tripRepo.findAll().stream()
            .filter(t -> t.getOwnerId() != null)
            .collect(Collectors.groupingBy(Trip::getOwnerId, Collectors.counting()));

        List<UserAccount> allUsers = userRepo.findAll();
        long totalAll = allUsers.size();
        long activeAll = allUsers.stream().filter(UserAccount::isActive).count();
        long suspendedAll = totalAll - activeAll;
        long adminAll = allUsers.stream().filter(u -> "ADMIN".equalsIgnoreCase(u.getRole())).count();
        long googleAll = allUsers.stream().filter(u -> googleUserIds.contains(u.getId())).count();
        AdminUserStatsDto stats = new AdminUserStatsDto(totalAll, activeAll, suspendedAll, adminAll, googleAll);

        String qNorm = (q != null && !q.isBlank()) ? q.trim().toLowerCase(Locale.ROOT) : null;
        String roleNorm = (role != null && !role.isBlank()) ? role.trim().toUpperCase(Locale.ROOT) : null;
        String statusNorm = (status != null && !status.isBlank()) ? status.trim().toUpperCase(Locale.ROOT) : null;
        String providerNorm = (authProvider != null && !authProvider.isBlank()) ? authProvider.trim().toUpperCase(Locale.ROOT) : null;

        List<UserAccount> filtered = allUsers.stream()
            .filter(u -> qNorm == null
                || u.getName().toLowerCase(Locale.ROOT).contains(qNorm)
                || u.getEmail().toLowerCase(Locale.ROOT).contains(qNorm)
                || String.valueOf(u.getId()).equals(qNorm))
            .filter(u -> roleNorm == null || roleNorm.equalsIgnoreCase(u.getRole()))
            .filter(u -> statusNorm == null || statusNorm.equalsIgnoreCase(u.getStatus()))
            .filter(u -> {
                if (providerNorm == null || "ALL".equals(providerNorm)) return true;
                String resolved = resolveAuthProvider(u, googleUserIds.contains(u.getId()));
                if ("GOOGLE".equals(providerNorm)) return googleUserIds.contains(u.getId());
                if ("PASSWORD".equals(providerNorm)) return "PASSWORD".equals(resolved);
                return providerNorm.equals(resolved);
            })
            .sorted(Comparator.comparing(UserAccount::getId).reversed())
            .toList();

        int safeSize = Math.max(1, Math.min(size, 50));
        int safePage = Math.max(0, page);
        int totalItems = filtered.size();
        int totalPages = Math.max(1, (int) Math.ceil((double) totalItems / safeSize));
        int from = Math.min(safePage * safeSize, totalItems);
        int to = Math.min(from + safeSize, totalItems);

        List<AdminUserSummaryDto> items = filtered.subList(from, to).stream()
            .map(u -> toUserDto(u, quotas.get(u.getId()), googleUserIds.contains(u.getId()), tripCounts.getOrDefault(u.getId(), 0L)))
            .toList();
        return new AdminUserPageDto(items, safePage, safeSize, totalItems, totalPages, stats);
    }

    @Transactional(readOnly = true)
    public AdminUserSummaryDto getUser(Long targetUserId) {
        UserAccount u = userRepo.findById(targetUserId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "Không tìm thấy tài khoản người dùng."));
        boolean hasGoogle = oauthRepo.existsByUserIdAndProvider(targetUserId, "google");
        long tripsCount = tripRepo.findAllByOwnerIdOrderByIdDesc(targetUserId).size();
        return toUserDto(u, quotaRepo.findById(targetUserId).orElse(null), hasGoogle, tripsCount);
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

        if (!targetUserId.equals(adminUserId)) {
            boolean unlocked = "ACTIVE".equals(newStatus);
            emitNotif(new DomainNotificationEvent(
                targetUserId, adminUserId,
                unlocked ? "SECURITY_ACCOUNT_UNLOCKED" : "SECURITY_ACCOUNT_SUSPENDED",
                "SECURITY", "HIGH",
                unlocked ? "Tài khoản của bạn đã được mở khóa" : "Tài khoản của bạn đã bị tạm hạn chế",
                unlocked ? "Quản trị viên đã kích hoạt lại tài khoản của bạn." : "Tài khoản của bạn đang bị tạm hạn chế. Lý do: " + req.reason(),
                "USER", String.valueOf(targetUserId), "/app/settings",
                null, null
            ));
        }

        boolean hasGoogle = oauthRepo.existsByUserIdAndProvider(targetUserId, "google");
        long tripsCount = tripRepo.findAllByOwnerIdOrderByIdDesc(targetUserId).size();
        return toUserDto(target, quotaRepo.findById(targetUserId).orElse(null), hasGoogle, tripsCount);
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
            .filter(d -> qNorm == null || d.getSearchNormalized().contains(qNorm)
                || DestinationService.normalizeVietnamese(d.getName()).contains(qNorm)
                || DestinationService.normalizeVietnamese(d.getProvince()).contains(qNorm))
            .filter(d -> province == null || province.isBlank() || d.getProvince().equalsIgnoreCase(province.trim()))
            .filter(d -> category == null || category.isBlank() || d.getCategory().equalsIgnoreCase(category.trim()))
            .filter(d -> verificationStatus == null || verificationStatus.isBlank() || d.getVerificationStatus().equalsIgnoreCase(verificationStatus.trim()))
            .sorted(Comparator.comparing(Destination::getId).reversed())
            .toList();
    }

    @Transactional(readOnly = true)
    public AdminDestinationPageDto listAdminDestinationsPage(
        String q, String province, String category, String status, String verificationStatus,
        String sortKey, int page, int size
    ) {
        int safePage = Math.max(0, page);
        int safeSize = Math.max(1, Math.min(size, 100));
        Sort sort = switch (sortKey == null ? "id_desc" : sortKey.trim().toLowerCase(Locale.ROOT)) {
            case "name_asc" -> Sort.by(Sort.Direction.ASC, "name");
            case "province_asc" -> Sort.by(Sort.Direction.ASC, "province").and(Sort.by(Sort.Direction.ASC, "name"));
            case "updated_desc" -> Sort.by(Sort.Direction.DESC, "updatedAt").and(Sort.by(Sort.Direction.DESC, "id"));
            default -> Sort.by(Sort.Direction.DESC, "id");
        };

        String qNorm = (q != null && !q.isBlank()) ? DestinationService.normalizeVietnamese(q) : "";
        Specification<Destination> spec = (root, query, cb) -> {
            List<Predicate> preds = new ArrayList<>();
            if (!qNorm.isEmpty()) {
                String likePattern = "%" + qNorm + "%";
                preds.add(cb.or(
                    cb.like(cb.lower(root.get("searchNormalized")), likePattern),
                    cb.like(cb.lower(root.get("name")), "%" + q.trim().toLowerCase(Locale.ROOT) + "%"),
                    cb.like(cb.lower(root.get("slug")), likePattern),
                    cb.like(cb.lower(root.get("province")), "%" + q.trim().toLowerCase(Locale.ROOT) + "%")
                ));
            }
            if (province != null && !province.isBlank() && !"ALL".equalsIgnoreCase(province.trim())) {
                preds.add(cb.equal(cb.lower(root.get("province")), province.trim().toLowerCase(Locale.ROOT)));
            }
            if (category != null && !category.isBlank() && !"ALL".equalsIgnoreCase(category.trim())) {
                preds.add(cb.equal(cb.lower(root.get("category")), category.trim().toLowerCase(Locale.ROOT)));
            }
            if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status.trim())) {
                preds.add(cb.equal(cb.upper(root.get("status")), status.trim().toUpperCase(Locale.ROOT)));
            }
            if (verificationStatus != null && !verificationStatus.isBlank() && !"ALL".equalsIgnoreCase(verificationStatus.trim())) {
                preds.add(cb.equal(cb.upper(root.get("verificationStatus")), verificationStatus.trim().toUpperCase(Locale.ROOT)));
            }
            return cb.and(preds.toArray(new Predicate[0]));
        };

        Page<Destination> paged = destRepo.findAll(spec, PageRequest.of(safePage, safeSize, sort));
        List<String> provinces = destRepo.findAll().stream()
            .map(Destination::getProvince)
            .filter(Objects::nonNull)
            .distinct()
            .sorted()
            .toList();

        AdminDestinationStatsDto stats = new AdminDestinationStatsDto(
            destRepo.count(),
            destRepo.countByStatus("ACTIVE"),
            destRepo.countByStatus("HIDDEN"),
            destRepo.countByStatus("ARCHIVED"),
            destRepo.countByVerificationStatus("VERIFIED"),
            destRepo.count() - destRepo.countByVerificationStatus("VERIFIED")
        );

        return new AdminDestinationPageDto(
            paged.getContent(),
            safePage,
            safeSize,
            paged.getTotalElements(),
            Math.max(1, paged.getTotalPages()),
            provinces,
            stats
        );
    }

    private void validateDestinationPayload(AdminDestinationUpsertRequest req, String existingCategory) {
        validateOptionalUrl(req.coverImageUrl());
        validateOptionalUrl(req.websiteUrl());
        validateOptionalUrl(req.sourceUrl());

        if ((req.latitude() == null) != (req.longitude() == null)) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_COORDINATES",
                "Vui lòng nhập đầy đủ cả vĩ độ (latitude) và kinh độ (longitude), hoặc để trống cả hai.");
        }
        if (req.latitude() != null && (!Double.isFinite(req.latitude()) || req.latitude() < -90.0 || req.latitude() > 90.0)) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_COORDINATES", "Vĩ độ phải nằm trong khoảng -90 đến 90.");
        }
        if (req.longitude() != null && (!Double.isFinite(req.longitude()) || req.longitude() < -180.0 || req.longitude() > 180.0)) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_COORDINATES", "Kinh độ phải nằm trong khoảng -180 đến 180.");
        }
        if (req.estimatedMinCostVnd() != null && req.estimatedMaxCostVnd() != null
            && req.estimatedMaxCostVnd() < req.estimatedMinCostVnd()) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_COST_RANGE",
                "Chi phí tối đa phải lớn hơn hoặc bằng chi phí tối thiểu.");
        }
        String cat = req.category().trim();
        if (categoryRepo.count() > 0 && categoryRepo.findByNameIgnoreCase(cat).isEmpty()) {
            if (existingCategory == null || !existingCategory.equalsIgnoreCase(cat)) {
                throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_CATEGORY",
                    "Danh mục \"" + cat + "\" không tồn tại trong hệ thống.");
            }
        }
    }

    private String buildDestinationSearchNormalized(
        String name, String province, String region, String category, String tagsCsv, String slug
    ) {
        return DestinationService.normalizeVietnamese(
            Objects.toString(name, "") + " " +
            Objects.toString(province, "") + " " +
            Objects.toString(region, "") + " " +
            Objects.toString(category, "") + " " +
            Objects.toString(tagsCsv, "") + " " +
            Objects.toString(slug, "").replace('-', ' ')
        );
    }

    @Transactional
    public Destination createDestination(Long adminUserId, AdminDestinationUpsertRequest req) {
        validateDestinationPayload(req, null);
        String trimmedName = req.name().trim();
        String trimmedProvince = req.province().trim();

        if (destRepo.existsByNameIgnoreCaseAndProvinceIgnoreCase(trimmedName, trimmedProvince)) {
            throw new BusinessException(HttpStatus.CONFLICT, "DESTINATION_EXISTS",
                "Địa điểm \"" + trimmedName + "\" tại " + trimmedProvince + " đã tồn tại.");
        }

        String slug = (req.slug() != null && !req.slug().isBlank())
            ? slugify(req.slug()) : slugify(trimmedName + "-" + trimmedProvince);
        if (destRepo.findBySlugIgnoreCase(slug).isPresent()) {
            throw new BusinessException(HttpStatus.CONFLICT, "DESTINATION_SLUG_EXISTS", "Slug địa điểm đã tồn tại: " + slug);
        }

        String searchNorm = buildDestinationSearchNormalized(
            trimmedName, trimmedProvince, req.region(), req.category(), req.tagsCsv(), slug
        );
        Destination dest = destRepo.save(new Destination(
            slug, trimmedName,
            req.shortDescription() != null && !req.shortDescription().isBlank() ? req.shortDescription().trim() : trimmedName,
            req.description() != null && !req.description().isBlank() ? req.description().trim() : trimmedName,
            req.region().trim(), trimmedProvince, req.category().trim(),
            req.tagsCsv() != null ? req.tagsCsv().trim() : "",
            req.address() != null ? req.address().trim() : null,
            req.latitude(), req.longitude(),
            req.estimatedMinCostVnd(), req.estimatedMaxCostVnd(),
            req.suggestedDurationMinutes() != null ? req.suggestedDurationMinutes() : 90,
            req.coverImageUrl() != null && !req.coverImageUrl().isBlank() ? req.coverImageUrl().trim() : null,
            req.websiteUrl() != null && !req.websiteUrl().isBlank() ? req.websiteUrl().trim() : null,
            req.sourceUrl() != null && !req.sourceUrl().isBlank() ? req.sourceUrl().trim() : null,
            "ACTIVE", searchNorm
        ));
        recordAudit(adminUserId, "DESTINATION_CREATED", "DESTINATION", String.valueOf(dest.getId()), "SUCCESS",
            "Tạo địa điểm mới: " + dest.getName() + " (" + dest.getProvince() + ")",
            "{\"slug\":\"" + dest.getSlug() + "\",\"category\":\"" + dest.getCategory() + "\"}");
        return dest;
    }

    @Transactional
    public Destination updateDestination(Long adminUserId, Long destId, AdminDestinationUpsertRequest req) {
        Destination dest = destRepo.findById(destId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "DESTINATION_NOT_FOUND", "Không tìm thấy địa điểm."));
        validateDestinationPayload(req, dest.getCategory());

        String oldName = dest.getName();
        String oldProvince = dest.getProvince();
        String oldCategory = dest.getCategory();
        String trimmedName = req.name().trim();
        String trimmedProvince = req.province().trim();

        // Preserve slug so shared URLs (/explore/{slug}) never break on rename
        String effectiveCover = req.coverImageUrl() != null
            ? (req.coverImageUrl().isBlank() ? null : req.coverImageUrl().trim())
            : dest.getCoverImageUrl();
        String effectiveWebsite = req.websiteUrl() != null
            ? (req.websiteUrl().isBlank() ? null : req.websiteUrl().trim())
            : dest.getWebsiteUrl();
        String effectiveSource = req.sourceUrl() != null
            ? (req.sourceUrl().isBlank() ? null : req.sourceUrl().trim())
            : dest.getSourceUrl();

        String searchNorm = buildDestinationSearchNormalized(
            trimmedName, trimmedProvince, req.region(), req.category(), req.tagsCsv(), dest.getSlug()
        );
        dest.updateAdminFields(
            trimmedName,
            req.shortDescription() != null ? req.shortDescription() : dest.getShortDescription(),
            req.description() != null ? req.description() : dest.getDescription(),
            req.region(), trimmedProvince, req.category(),
            req.tagsCsv() != null ? req.tagsCsv() : dest.getTagsCsv(),
            req.address() != null ? (req.address().isBlank() ? null : req.address().trim()) : dest.getAddress(),
            req.latitude(), req.longitude(),
            req.estimatedMinCostVnd(), req.estimatedMaxCostVnd(), req.suggestedDurationMinutes(),
            effectiveCover, effectiveWebsite, effectiveSource, searchNorm
        );
        dest = destRepo.save(dest);
        recordAudit(adminUserId, "DESTINATION_UPDATED", "DESTINATION", String.valueOf(destId), "SUCCESS",
            "Cập nhật địa điểm: " + oldName + " -> " + dest.getName(),
            "{\"slug\":\"" + dest.getSlug() + "\",\"oldProvince\":\"" + oldProvince + "\",\"newProvince\":\"" + dest.getProvince()
                + "\",\"oldCategory\":\"" + oldCategory + "\",\"newCategory\":\"" + dest.getCategory() + "\"}");
        return dest;
    }

    @Transactional
    public void deleteDestination(Long adminUserId, Long destId) {
        Destination dest = destRepo.findById(destId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "DESTINATION_NOT_FOUND", "Không tìm thấy địa điểm."));
        boolean usedInFavorites = favoriteRepo.existsByPlaceSlug(dest.getSlug());
        boolean hasImages = !destImageRepo.findByDestinationIdOrderByIsCoverDescIdAsc(destId).isEmpty();
        boolean hasImageHistory = !destImageHistoryRepo.findTop50ByDestinationIdOrderByCreatedAtDescIdDesc(destId).isEmpty();
        boolean usedInTrips = tripRepo.existsByDestinationIgnoreCase(dest.getName());
        boolean usedInActivities = activityRepo.existsByPlaceIgnoreCase(dest.getName());
        boolean usedInAi = itineraryRepo.existsByDestinationIgnoreCase(dest.getName());
        boolean usedInCommunity = postRepo.existsByDestinationIgnoreCase(dest.getName())
            || postRepo.existsByItinerarySnapshotJsonContaining(dest.getSlug());
        if (usedInFavorites || hasImages || hasImageHistory || usedInTrips || usedInActivities || usedInAi || usedInCommunity) {
            throw new BusinessException(HttpStatus.CONFLICT, "DESTINATION_IN_USE",
                "Không thể xóa cứng địa điểm đang được sử dụng trong chuyến đi, lịch trình, cộng đồng, yêu thích hoặc thư viện ảnh. Vui lòng chuyển sang trạng thái Ẩn (HIDDEN) hoặc Lưu trữ (ARCHIVED).");
        }
        String slug = dest.getSlug();
        String name = dest.getName();
        destRepo.delete(dest);
        recordAudit(adminUserId, "DESTINATION_DELETED", "DESTINATION", String.valueOf(destId), "SUCCESS",
            "Xóa địa điểm chưa sử dụng: " + name, "{\"slug\":\"" + slug + "\"}");
    }

    @Transactional
    public Destination updateDestinationStatus(Long adminUserId, Long destId, AdminStatusReasonRequest req) {
        String st = req.status().trim().toUpperCase(Locale.ROOT);
        if (!"ACTIVE".equals(st) && !"HIDDEN".equals(st) && !"ARCHIVED".equals(st)) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_DESTINATION_STATUS", "Trạng thái phải là ACTIVE, HIDDEN hoặc ARCHIVED.");
        }
        Destination dest = destRepo.findById(destId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "DESTINATION_NOT_FOUND", "Không tìm thấy địa điểm."));
        String oldStatus = dest.getStatus();
        dest.updateStatus(st);
        dest = destRepo.save(dest);
        recordAudit(adminUserId, "DESTINATION_STATUS_CHANGED", "DESTINATION", String.valueOf(destId), "SUCCESS",
            (req.reason() != null && !req.reason().isBlank()) ? req.reason().trim() : ("Đổi trạng thái " + oldStatus + " -> " + st),
            "{\"oldStatus\":\"" + oldStatus + "\",\"status\":\"" + st + "\"}");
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
            (req.reason() != null && !req.reason().isBlank()) ? req.reason().trim() : ("Cập nhật xác minh: " + vs),
            "{\"verificationStatus\":\"" + vs + "\"}");
        return dest;
    }

    @Transactional(readOnly = true)
    public List<AdminCategoryDto> listCategories() {
        Map<String, Long> counts = destRepo.findAll().stream()
            .collect(Collectors.groupingBy(d -> d.getCategory().toLowerCase(Locale.ROOT), Collectors.counting()));
        return categoryRepo.findAllByOrderByDisplayOrderAscIdAsc().stream()
            .map(c -> new AdminCategoryDto(c.getId(), c.getName(), c.getDisplayOrder(), c.isActive(),
                counts.getOrDefault(c.getName().toLowerCase(Locale.ROOT), 0L), c.getUpdatedAt()))
            .toList();
    }

    @Transactional
    public AdminCategoryDto createCategory(Long adminUserId, AdminCategoryUpsertRequest req) {
        String trimmedName = req.name().trim();
        if (categoryRepo.findByNameIgnoreCase(trimmedName).isPresent()) {
            throw new BusinessException(HttpStatus.CONFLICT, "CATEGORY_EXISTS", "Danh mục \"" + trimmedName + "\" đã tồn tại.");
        }
        DestinationCategory cat = categoryRepo.save(new DestinationCategory(
            trimmedName, req.displayOrder() != null ? req.displayOrder() : 99, req.active() == null || req.active()
        ));
        recordAudit(adminUserId, "CATEGORY_CREATED", "CATEGORY", String.valueOf(cat.getId()), "SUCCESS",
            "Tạo danh mục: " + cat.getName(),
            "{\"displayOrder\":" + cat.getDisplayOrder() + ",\"active\":" + cat.isActive() + "}");
        return new AdminCategoryDto(cat.getId(), cat.getName(), cat.getDisplayOrder(), cat.isActive(), 0L, cat.getUpdatedAt());
    }

    @Transactional
    public AdminCategoryDto updateCategory(Long adminUserId, Long categoryId, AdminCategoryUpsertRequest req) {
        DestinationCategory cat = categoryRepo.findById(categoryId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "CATEGORY_NOT_FOUND", "Không tìm thấy danh mục."));
        String oldName = cat.getName();
        String newName = req.name().trim();
        Optional<DestinationCategory> duplicate = categoryRepo.findByNameIgnoreCase(newName);
        if (duplicate.isPresent() && !duplicate.get().getId().equals(categoryId)) {
            throw new BusinessException(HttpStatus.CONFLICT, "CATEGORY_EXISTS", "Danh mục \"" + newName + "\" đã tồn tại.");
        }

        boolean oldActive = cat.isActive();
        cat.update(newName, req.displayOrder(), req.active());
        DestinationCategory saved = categoryRepo.save(cat);
        String catName = saved.getName();

        int renamedCount = 0;
        if (!oldName.equals(catName)) {
            List<Destination> linked = destRepo.findAllByCategoryIgnoreCase(oldName);
            for (Destination d : linked) {
                String updatedNorm = buildDestinationSearchNormalized(
                    d.getName(), d.getProvince(), d.getRegion(), catName, d.getTagsCsv(), d.getSlug()
                );
                d.updateAdminFields(
                    d.getName(), d.getShortDescription(), d.getDescription(),
                    d.getRegion(), d.getProvince(), catName, d.getTagsCsv(),
                    d.getAddress(), d.getLatitude(), d.getLongitude(),
                    d.getEstimatedMinCostVnd(), d.getEstimatedMaxCostVnd(), d.getSuggestedDurationMinutes(),
                    d.getCoverImageUrl(), d.getWebsiteUrl(), d.getSourceUrl(), updatedNorm
                );
            }
            if (!linked.isEmpty()) {
                destRepo.saveAll(linked);
                renamedCount = linked.size();
            }
        }

        recordAudit(adminUserId, "CATEGORY_UPDATED", "CATEGORY", String.valueOf(categoryId), "SUCCESS",
            "Cập nhật danh mục: " + oldName + " -> " + catName + " (đồng bộ " + renamedCount + " địa điểm)",
            "{\"oldName\":\"" + oldName + "\",\"newName\":\"" + catName + "\",\"oldActive\":" + oldActive
                + ",\"active\":" + saved.isActive() + ",\"updatedDestinations\":" + renamedCount + "}");
        long cnt = destRepo.findAllByCategoryIgnoreCase(catName).size();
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
        LocalDate todayVn = LocalDate.now(VN_ZONE);
        Instant since = todayVn.minusDays(safeDays - 1L).atStartOfDay(VN_ZONE).toInstant();
        List<AiUsageLog> logs = usageLogRepo.findAll().stream()
            .filter(l -> l.getCreatedAt() != null && !l.getCreatedAt().isBefore(since))
            .toList();
        long total = logs.size();
        long ok = logs.stream()
            .filter(l -> "SUCCEEDED".equalsIgnoreCase(l.getStatus()) || "SUCCESS".equalsIgnoreCase(l.getStatus()))
            .count();
        long fail = logs.stream()
            .filter(l -> !"SUCCEEDED".equalsIgnoreCase(l.getStatus()) && !"SUCCESS".equalsIgnoreCase(l.getStatus()))
            .count();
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

        emitNotif(new DomainNotificationEvent(
            req.userId(), adminUserId,
            req.adjustmentAmount() > 0 ? "CREDIT_GRANTED" : "CREDIT_ADJUSTED",
            "AI", "NORMAL",
            req.adjustmentAmount() > 0 ? "Bạn đã được cộng AI Credit" : "Số dư AI Credit đã được điều chỉnh",
            (req.adjustmentAmount() > 0 ? "Quản trị viên đã cộng +" + req.adjustmentAmount() : "Quản trị viên đã điều chỉnh " + req.adjustmentAmount())
                + " AI Credit. Số dư hiện tại: " + quota.getCreditsRemaining() + " Credit.",
            "AI_QUOTA", String.valueOf(req.userId()), "/app/billing/credits",
            null, null
        ));

        return new AdminCreditAdjustmentResponse(
            tx.getId(), req.userId(), before, quota.getCreditsRemaining(), req.adjustmentAmount(), type, false
        );
    }

    @Transactional(readOnly = true)
    public AdminCreditOverviewDto getCreditOverview() {
        List<AiCreditTransaction> allTx = creditTxRepo.findAll();
        List<AiUserQuota> allQuotas = quotaRepo.findAll();

        long granted = allTx.stream()
            .filter(tx -> tx.getAmount() > 0 && ("GRANT".equalsIgnoreCase(tx.getTransactionType()) || "ADJUSTMENT".equalsIgnoreCase(tx.getTransactionType())))
            .mapToLong(AiCreditTransaction::getAmount)
            .sum();
        long usedFromTx = allTx.stream()
            .filter(tx -> tx.getAmount() < 0 && ("CONSUME".equalsIgnoreCase(tx.getTransactionType()) || "ADJUSTMENT".equalsIgnoreCase(tx.getTransactionType())))
            .mapToLong(tx -> Math.abs((long) tx.getAmount()))
            .sum();
        long usedFromQuota = allQuotas.stream().mapToLong(AiUserQuota::getTotalCreditsUsed).sum();
        long totalUsed = Math.max(usedFromTx, usedFromQuota);
        long refunded = allTx.stream()
            .filter(tx -> tx.getAmount() > 0 && "REFUND".equalsIgnoreCase(tx.getTransactionType()))
            .mapToLong(AiCreditTransaction::getAmount)
            .sum();
        long currentBalance = allQuotas.stream().mapToLong(AiUserQuota::getCreditsRemaining).sum();

        return new AdminCreditOverviewDto(
            granted,
            totalUsed,
            refunded,
            currentBalance,
            allQuotas.size(),
            allTx.size()
        );
    }

    @Transactional(readOnly = true)
    public AdminCreditTransactionPageDto listCreditTransactions(Long userId, String type, String q, int page, int size) {
        Map<Long, UserAccount> userMap = userRepo.findAll().stream()
            .collect(Collectors.toMap(UserAccount::getId, u -> u, (a, b) -> a));
        String typeNorm = (type != null && !type.isBlank() && !"ALL".equalsIgnoreCase(type))
            ? type.trim().toUpperCase(Locale.ROOT) : null;
        String qNorm = (q != null && !q.isBlank()) ? q.trim().toLowerCase(Locale.ROOT) : null;

        List<AiCreditTransaction> filtered = creditTxRepo.findAll().stream()
            .filter(tx -> userId == null || userId.equals(tx.getUserId()))
            .filter(tx -> typeNorm == null || typeNorm.equalsIgnoreCase(tx.getTransactionType()))
            .filter(tx -> {
                if (qNorm == null) return true;
                UserAccount u = userMap.get(tx.getUserId());
                String uName = u != null && u.getName() != null ? u.getName().toLowerCase(Locale.ROOT) : "";
                String uMail = u != null && u.getEmail() != null ? u.getEmail().toLowerCase(Locale.ROOT) : "";
                String desc = tx.getDescription() != null ? tx.getDescription().toLowerCase(Locale.ROOT) : "";
                return uName.contains(qNorm) || uMail.contains(qNorm) || desc.contains(qNorm)
                    || String.valueOf(tx.getUserId()).equals(qNorm);
            })
            .sorted(Comparator.comparing(AiCreditTransaction::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
            .toList();

        int safeSize = Math.max(1, Math.min(size, 50));
        int safePage = Math.max(0, page);
        int totalItems = filtered.size();
        int totalPages = Math.max(1, (int) Math.ceil((double) totalItems / safeSize));
        int from = Math.min(safePage * safeSize, totalItems);
        int to = Math.min(from + safeSize, totalItems);

        List<AdminCreditTransactionRowDto> items = filtered.subList(from, to).stream().map(tx -> {
            UserAccount u = userMap.get(tx.getUserId());
            return new AdminCreditTransactionRowDto(
                tx.getId(),
                tx.getUserId(),
                u != null ? u.getName() : ("User #" + tx.getUserId()),
                u != null ? u.getEmail() : "",
                tx.getRequestId(),
                tx.getTransactionType(),
                tx.getAmount(),
                tx.getBalanceBefore(),
                tx.getBalanceAfter(),
                tx.getDescription(),
                tx.getReferenceId(),
                tx.getCreatedAt()
            );
        }).toList();

        return new AdminCreditTransactionPageDto(items, safePage, safeSize, totalItems, totalPages);
    }

    // ==================== T089: SYSTEM HEALTH & IMMUTABLE AUDIT LOG ====================

    @Transactional(readOnly = true)
    public AdminSystemHealthDto getSystemHealth() {
        String dbStatus;
        long t0 = System.nanoTime();
        try {
            userRepo.count();
            dbStatus = "UP";
        } catch (Exception ex) {
            dbStatus = "DOWN";
        }
        long dbLatencyMs = Math.max(0L, (System.nanoTime() - t0) / 1_000_000L);

        long uptimeSec = ManagementFactory.getRuntimeMXBean().getUptime() / 1000L;
        Runtime rt = Runtime.getRuntime();
        long totalMb = rt.totalMemory() / (1024L * 1024L);
        long usedMb = (rt.totalMemory() - rt.freeMemory()) / (1024L * 1024L);
        long maxMb = rt.maxMemory() / (1024L * 1024L);
        int processors = rt.availableProcessors();

        Double cpuLoadPct = null;
        try {
            OperatingSystemMXBean osBean = ManagementFactory.getOperatingSystemMXBean();
            if (osBean instanceof com.sun.management.OperatingSystemMXBean extOs) {
                double load = extOs.getCpuLoad();
                if (load < 0) load = extOs.getProcessCpuLoad();
                if (load >= 0 && Double.isFinite(load)) {
                    cpuLoadPct = Math.round(load * 1000.0) / 10.0;
                }
            }
        } catch (Exception ignored) {
            // CPU metric unavailable on this JVM/OS
        }

        Long diskUsableMb = null;
        Long diskTotalMb = null;
        try {
            File cwd = new File(".").getAbsoluteFile();
            long totalSpace = cwd.getTotalSpace();
            long usableSpace = cwd.getUsableSpace();
            if (totalSpace > 0) {
                diskTotalMb = totalSpace / (1024L * 1024L);
                diskUsableMb = usableSpace / (1024L * 1024L);
            }
        } catch (Exception ignored) {
            // Disk metric unavailable
        }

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
            "UP",
            dbStatus,
            dbLatencyMs,
            uptimeSec,
            usedMb,
            totalMb,
            maxMb,
            cpuLoadPct,
            processors,
            diskUsableMb,
            diskTotalMb,
            System.getProperty("java.version", "21"),
            aiProps.getProvider() + "/" + aiProps.getModel(),
            apiKeyStatus,
            providerState,
            aiProps.isEnabled(),
            getBoolConfig("MAINTENANCE_MODE", false),
            Instant.now()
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
                a.getResult(), a.getReason(), a.getRequestId(), sanitizeAuditMetadata(a.getMetadataJson()), a.getCreatedAt()
            )).toList();
    }

    @Transactional(readOnly = true)
    public AdminAuditLogPageDto listAuditLogsPaged(
        String q,
        Long actorUserId,
        String actionType,
        String resourceType,
        String result,
        String fromDate,
        String toDate,
        int page,
        int size
    ) {
        Map<Long, UserAccount> userMap = userRepo.findAll().stream()
            .collect(Collectors.toMap(UserAccount::getId, u -> u, (a, b) -> a));

        List<AdminAuditLog> allLogs = auditRepo.findAll().stream()
            .sorted(Comparator.comparing(AdminAuditLog::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder()))
                .thenComparing(AdminAuditLog::getId, Comparator.nullsLast(Comparator.reverseOrder())))
            .toList();

        List<AdminActorOptionDto> actors = allLogs.stream()
            .map(AdminAuditLog::getActorUserId)
            .filter(Objects::nonNull)
            .distinct()
            .map(uid -> {
                UserAccount u = userMap.get(uid);
                return new AdminActorOptionDto(uid, u != null ? u.getName() : ("Admin #" + uid), u != null ? u.getEmail() : "");
            })
            .toList();
        List<String> actionTypes = allLogs.stream().map(AdminAuditLog::getActionType).filter(Objects::nonNull).distinct().sorted().toList();
        List<String> resourceTypes = allLogs.stream().map(AdminAuditLog::getResourceType).filter(Objects::nonNull).distinct().sorted().toList();
        List<String> results = allLogs.stream().map(AdminAuditLog::getResult).filter(Objects::nonNull).distinct().sorted().toList();

        String qNorm = (q != null && !q.isBlank()) ? q.trim().toLowerCase(Locale.ROOT) : null;
        String actionNorm = (actionType != null && !actionType.isBlank() && !"ALL".equalsIgnoreCase(actionType)) ? actionType.trim() : null;
        String resourceNorm = (resourceType != null && !resourceType.isBlank() && !"ALL".equalsIgnoreCase(resourceType)) ? resourceType.trim() : null;
        String resultNorm = (result != null && !result.isBlank() && !"ALL".equalsIgnoreCase(result)) ? result.trim() : null;
        Instant fromInstant = parseVnDateBoundary(fromDate, false);
        Instant toInstant = parseVnDateBoundary(toDate, true);

        List<AdminAuditLog> filtered = allLogs.stream()
            .filter(a -> actorUserId == null || actorUserId.equals(a.getActorUserId()))
            .filter(a -> actionNorm == null || actionNorm.equalsIgnoreCase(a.getActionType()))
            .filter(a -> resourceNorm == null || resourceNorm.equalsIgnoreCase(a.getResourceType()))
            .filter(a -> resultNorm == null || resultNorm.equalsIgnoreCase(a.getResult()))
            .filter(a -> fromInstant == null || (a.getCreatedAt() != null && !a.getCreatedAt().isBefore(fromInstant)))
            .filter(a -> toInstant == null || (a.getCreatedAt() != null && !a.getCreatedAt().isAfter(toInstant)))
            .filter(a -> {
                if (qNorm == null) return true;
                UserAccount u = a.getActorUserId() != null ? userMap.get(a.getActorUserId()) : null;
                String actorStr = u != null ? (u.getName() + " " + u.getEmail()).toLowerCase(Locale.ROOT) : "";
                return actorStr.contains(qNorm)
                    || Objects.toString(a.getActionType(), "").toLowerCase(Locale.ROOT).contains(qNorm)
                    || Objects.toString(a.getResourceType(), "").toLowerCase(Locale.ROOT).contains(qNorm)
                    || Objects.toString(a.getResourceId(), "").toLowerCase(Locale.ROOT).contains(qNorm)
                    || Objects.toString(a.getReason(), "").toLowerCase(Locale.ROOT).contains(qNorm);
            })
            .toList();

        int safeSize = Math.max(1, Math.min(size, 50));
        int safePage = Math.max(0, page);
        int totalItems = filtered.size();
        int totalPages = Math.max(1, (int) Math.ceil((double) totalItems / safeSize));
        int from = Math.min(safePage * safeSize, totalItems);
        int to = Math.min(from + safeSize, totalItems);

        List<AdminAuditLogItemDto> items = filtered.subList(from, to).stream().map(a -> {
            UserAccount u = a.getActorUserId() != null ? userMap.get(a.getActorUserId()) : null;
            return new AdminAuditLogItemDto(
                a.getId(),
                a.getActorUserId(),
                u != null ? u.getName() : (a.getActorUserId() != null ? ("Admin #" + a.getActorUserId()) : "Hệ thống"),
                u != null ? u.getEmail() : "",
                a.getActionType(),
                a.getResourceType(),
                a.getResourceId(),
                a.getResult(),
                a.getReason(),
                a.getRequestId(),
                sanitizeAuditMetadata(a.getMetadataJson()),
                a.getCreatedAt()
            );
        }).toList();

        return new AdminAuditLogPageDto(items, safePage, safeSize, totalItems, totalPages, actors, actionTypes, resourceTypes, results);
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

    private String resolveAuthProvider(UserAccount u, boolean hasGoogle) {
        boolean hasPw = u.isHasPassword();
        if (hasPw && hasGoogle) return "PASSWORD_AND_GOOGLE";
        if (hasGoogle) return "GOOGLE";
        return "PASSWORD";
    }

    private AdminUserSummaryDto toUserDto(UserAccount u, AiUserQuota q, boolean hasGoogle, long tripCount) {
        return new AdminUserSummaryDto(
            u.getId(), u.getName(), u.getEmail(), u.getRole(), u.getStatus(),
            q != null ? q.getPlanCode() : "FREE",
            q != null ? q.getCreditsRemaining() : aiProps.getDefaultCredits(),
            q != null ? q.getTotalCreditsUsed() : 0,
            u.isEmailVerified(),
            resolveAuthProvider(u, hasGoogle),
            tripCount,
            u.getCreatedAt(), u.getUpdatedAt()
        );
    }

    private static String sanitizeAuditMetadata(String raw) {
        if (raw == null || raw.isBlank()) return raw;
        return AUDIT_SECRET_JSON_PATTERN.matcher(raw).replaceAll("$1[REDACTED]$3");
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
