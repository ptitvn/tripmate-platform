package vn.tripmate.admin.service;

import java.time.Instant;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.tripmate.account.UserAccount;
import vn.tripmate.account.UserRepository;
import vn.tripmate.admin.entity.AdminAuditLog;
import vn.tripmate.admin.repository.AdminAuditLogRepository;
import vn.tripmate.exception.BusinessException;
import vn.tripmate.utilities.dto.Phase06cDtos.AdminNotificationCampaignDto;
import vn.tripmate.utilities.dto.Phase06cDtos.AdminNotificationCampaignRequest;
import vn.tripmate.utilities.entity.AdminNotificationCampaign;
import vn.tripmate.utilities.repository.AdminNotificationCampaignRepository;
import vn.tripmate.utilities.repository.UserNotificationRepository;
import vn.tripmate.utilities.service.NotificationService;

@Service
public class AdminNotificationCampaignService {

    private static final int BATCH_SIZE = 50;

    private final AdminNotificationCampaignRepository campaignRepo;
    private final UserRepository userRepo;
    private final UserNotificationRepository notifRepo;
    private final NotificationService notificationService;
    private final AdminAuditLogRepository auditRepo;

    public AdminNotificationCampaignService(
        AdminNotificationCampaignRepository campaignRepo,
        UserRepository userRepo,
        UserNotificationRepository notifRepo,
        NotificationService notificationService,
        AdminAuditLogRepository auditRepo
    ) {
        this.campaignRepo = campaignRepo;
        this.userRepo = userRepo;
        this.notifRepo = notifRepo;
        this.notificationService = notificationService;
        this.auditRepo = auditRepo;
    }

    @Transactional(readOnly = true)
    public List<AdminNotificationCampaignDto> listCampaigns() {
        return campaignRepo.findAllByOrderByCreatedAtDescIdDesc().stream()
            .map(this::toDto)
            .toList();
    }

    @Transactional
    public AdminNotificationCampaignDto createCampaign(Long adminUserId, AdminNotificationCampaignRequest req) {
        if (req.idempotencyKey() != null && !req.idempotencyKey().isBlank()) {
            Optional<AdminNotificationCampaign> existing = campaignRepo.findByIdempotencyKey(req.idempotencyKey().trim());
            if (existing.isPresent()) {
                return toDto(existing.get());
            }
        }

        String safeTitle = sanitizePlainText(req.title(), 160);
        String safeMessage = sanitizePlainText(req.message(), 500);
        if (safeTitle.isBlank() || safeMessage.isBlank()) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_NOTIFICATION_CONTENT", "Tiêu đề và nội dung thông báo không được để trống.");
        }

        String safeUrl = sanitizeInternalUrl(req.actionUrl());
        if (req.actionUrl() != null && !req.actionUrl().isBlank() && safeUrl == null) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_ACTION_URL", "Đường dẫn điều hướng phải là đường dẫn nội bộ hợp lệ bắt đầu bằng '/'.");
        }

        String audience = req.targetAudience().trim().toUpperCase(Locale.ROOT);
        if (!Set.of("ALL_USERS", "ROLE", "SPECIFIC_USERS").contains(audience)) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_TARGET_AUDIENCE", "Đối tượng nhận thông báo không hợp lệ.");
        }

        String userIdsCsv = null;
        if ("SPECIFIC_USERS".equals(audience)) {
            if (req.targetUserIds() == null || req.targetUserIds().isEmpty()) {
                throw new BusinessException(HttpStatus.BAD_REQUEST, "MISSING_TARGET_USERS", "Vui lòng chọn ít nhất một người dùng nhận thông báo.");
            }
            userIdsCsv = req.targetUserIds().stream()
                .filter(Objects::nonNull)
                .distinct()
                .map(String::valueOf)
                .collect(java.util.stream.Collectors.joining(","));
        }

        boolean saveAsDraft = Boolean.TRUE.equals(req.saveAsDraft());
        AdminNotificationCampaign campaign = new AdminNotificationCampaign(
            adminUserId,
            safeTitle,
            safeMessage,
            req.category(),
            req.priority(),
            audience,
            req.targetRole(),
            userIdsCsv,
            safeUrl,
            saveAsDraft ? null : req.scheduledAt(),
            req.expiresAt(),
            req.idempotencyKey() != null && !req.idempotencyKey().isBlank() ? req.idempotencyKey().trim() : null
        );
        campaign = campaignRepo.saveAndFlush(campaign);

        if (!saveAsDraft && (req.scheduledAt() == null || !req.scheduledAt().isAfter(Instant.now()))) {
            dispatchCampaignInternal(campaign, adminUserId);
        } else {
            recordAudit(adminUserId, saveAsDraft ? "ADMIN_NOTIF_DRAFT_SAVED" : "ADMIN_NOTIF_SCHEDULED", campaign);
        }

        return toDto(campaign);
    }

    @Transactional
    public AdminNotificationCampaignDto sendCampaignNow(Long adminUserId, Long campaignId) {
        AdminNotificationCampaign campaign = campaignRepo.findById(campaignId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "CAMPAIGN_NOT_FOUND", "Không tìm thấy thông báo."));
        if ("SENT".equals(campaign.getStatus())) {
            return toDto(campaign);
        }
        if ("CANCELLED".equals(campaign.getStatus())) {
            throw new BusinessException(HttpStatus.CONFLICT, "CAMPAIGN_CANCELLED", "Thông báo đã bị hủy trước đó.");
        }
        dispatchCampaignInternal(campaign, adminUserId);
        return toDto(campaign);
    }

    @Transactional
    public AdminNotificationCampaignDto cancelCampaign(Long adminUserId, Long campaignId) {
        AdminNotificationCampaign campaign = campaignRepo.findById(campaignId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "CAMPAIGN_NOT_FOUND", "Không tìm thấy thông báo."));
        if ("SENT".equals(campaign.getStatus())) {
            throw new BusinessException(HttpStatus.CONFLICT, "ALREADY_SENT", "Không thể hủy thông báo đã được gửi.");
        }
        campaign.cancel();
        campaignRepo.saveAndFlush(campaign);
        recordAudit(adminUserId, "ADMIN_NOTIF_CANCELLED", campaign);
        return toDto(campaign);
    }

    @Scheduled(fixedDelay = 60_000L, initialDelay = 45_000L)
    @Transactional
    public int processScheduledCampaigns() {
        List<AdminNotificationCampaign> due = campaignRepo.findAllByStatusAndScheduledAtLessThanEqual("SCHEDULED", Instant.now());
        int sent = 0;
        for (AdminNotificationCampaign c : due) {
            dispatchCampaignInternal(c, c.getCreatedByUserId());
            sent++;
        }
        return sent;
    }

    private void dispatchCampaignInternal(AdminNotificationCampaign campaign, Long actorAdminId) {
        List<UserAccount> recipients = resolveRecipients(campaign);
        int delivered = 0;
        for (int i = 0; i < recipients.size(); i += BATCH_SIZE) {
            int end = Math.min(recipients.size(), i + BATCH_SIZE);
            for (UserAccount u : recipients.subList(i, end)) {
                String dedupeKey = "ADM_CAMP:" + campaign.getId() + ":U:" + u.getId();
                if (notificationService.createIfNotDuplicate(
                    u.getId(),
                    actorAdminId,
                    "SYSTEM_ANNOUNCEMENT",
                    campaign.getCategory(),
                    campaign.getPriority(),
                    campaign.getTitle(),
                    campaign.getMessage(),
                    "ADMIN_CAMPAIGN",
                    String.valueOf(campaign.getId()),
                    campaign.getActionUrl(),
                    dedupeKey,
                    campaign.getExpiresAt()
                ) != null) {
                    delivered++;
                }
            }
        }
        campaign.markSent(delivered);
        campaignRepo.saveAndFlush(campaign);
        recordAudit(actorAdminId, "ADMIN_NOTIF_SENT", campaign);
    }

    private List<UserAccount> resolveRecipients(AdminNotificationCampaign c) {
        return switch (c.getTargetAudience()) {
            case "ROLE" -> {
                String role = c.getTargetRole() == null || c.getTargetRole().isBlank() ? "USER" : c.getTargetRole();
                yield userRepo.findAllByRoleAndStatus(role, "ACTIVE");
            }
            case "SPECIFIC_USERS" -> {
                if (c.getTargetUserIds() == null || c.getTargetUserIds().isBlank()) yield List.of();
                List<Long> ids = Arrays.stream(c.getTargetUserIds().split(","))
                    .map(String::trim)
                    .filter(s -> s.matches("^\\d+$"))
                    .map(Long::valueOf)
                    .toList();
                yield userRepo.findAllById(ids).stream()
                    .filter(u -> "ACTIVE".equalsIgnoreCase(u.getStatus()))
                    .toList();
            }
            default -> userRepo.findAll().stream()
                .filter(u -> "ACTIVE".equalsIgnoreCase(u.getStatus()))
                .toList();
        };
    }

    private void recordAudit(Long actorUserId, String actionType, AdminNotificationCampaign c) {
        auditRepo.save(new AdminAuditLog(
            actorUserId,
            actionType,
            "ADMIN_CAMPAIGN",
            String.valueOf(c.getId()),
            "SUCCESS",
            c.getTitle(),
            null,
            "{\"status\":\"" + c.getStatus() + "\",\"recipientCount\":" + c.getRecipientCount() + "}"
        ));
    }

    private static String sanitizePlainText(String raw, int maxLen) {
        if (raw == null) return "";
        String cleaned = raw.replace("<", "").replace(">", "").strip();
        return cleaned.length() <= maxLen ? cleaned : cleaned.substring(0, maxLen);
    }

    private static String sanitizeInternalUrl(String raw) {
        if (raw == null || raw.isBlank()) return null;
        String s = raw.trim();
        if (s.startsWith("/") && !s.startsWith("//") && !s.contains("://")) {
            return s.length() <= 300 ? s : s.substring(0, 300);
        }
        return null;
    }

    private AdminNotificationCampaignDto toDto(AdminNotificationCampaign c) {
        long readCount = "SENT".equals(c.getStatus())
            ? notifRepo.countByReferenceTypeAndReferenceIdAndReadAtIsNotNull("ADMIN_CAMPAIGN", String.valueOf(c.getId()))
            : 0L;
        double rate = c.getRecipientCount() > 0 ? Math.round((readCount * 1000.0) / c.getRecipientCount()) / 10.0 : 0.0;
        return new AdminNotificationCampaignDto(
            c.getId(),
            c.getCreatedByUserId(),
            c.getTitle(),
            c.getMessage(),
            c.getCategory(),
            c.getPriority(),
            c.getTargetAudience(),
            c.getTargetRole(),
            c.getActionUrl(),
            c.getStatus(),
            c.getScheduledAt(),
            c.getSentAt(),
            c.getExpiresAt(),
            c.getRecipientCount(),
            readCount,
            rate,
            c.getCreatedAt()
        );
    }
}
