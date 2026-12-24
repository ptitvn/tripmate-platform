package vn.tripmate.utilities.service;

import jakarta.persistence.criteria.Predicate;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.tripmate.checklist.ChecklistRepository;
import vn.tripmate.exception.BusinessException;
import vn.tripmate.itinerary.ActivityRepository;
import vn.tripmate.itinerary.TripActivity;
import vn.tripmate.stay.Stay;
import vn.tripmate.stay.StayRepository;
import vn.tripmate.trip.Trip;
import vn.tripmate.trip.TripRepository;
import vn.tripmate.utilities.dto.Phase06cDtos.*;
import vn.tripmate.utilities.entity.NotificationPreference;
import vn.tripmate.utilities.entity.TripTask;
import vn.tripmate.utilities.entity.UserNotification;
import vn.tripmate.utilities.repository.NotificationPreferenceRepository;
import vn.tripmate.utilities.repository.TripTaskRepository;
import vn.tripmate.utilities.repository.UserNotificationRepository;

@Service
public class NotificationService {
    private static final ZoneId DEFAULT_VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final Set<String> NON_DISABLEABLE_TYPES = Set.of(
        "SECURITY_PASSWORD_CHANGED",
        "SECURITY_EMAIL_VERIFIED",
        "SECURITY_OAUTH_LINKED",
        "SECURITY_ACCOUNT_SUSPENDED",
        "SECURITY_ACCOUNT_UNLOCKED",
        "SECURITY_SESSION_REVOKED",
        "ACCOUNT_SUSPENDED",
        "ACCOUNT_UNLOCKED"
    );

    private final UserNotificationRepository notifRepo;
    private final NotificationPreferenceRepository prefRepo;
    private final TripRepository tripRepo;
    private final TripTaskRepository taskRepo;
    private final ChecklistRepository checklistRepo;
    private final ActivityRepository activityRepo;
    private final StayRepository stayRepo;
    private final NotificationSseService sseService;
    private final boolean mailEnabled;
    private final Clock clock;

    @Autowired
    public NotificationService(
        UserNotificationRepository notifRepo,
        NotificationPreferenceRepository prefRepo,
        TripRepository tripRepo,
        TripTaskRepository taskRepo,
        ChecklistRepository checklistRepo,
        ActivityRepository activityRepo,
        StayRepository stayRepo,
        NotificationSseService sseService,
        @Value("${MAIL_ENABLED:false}") boolean mailEnabled
    ) {
        this(notifRepo, prefRepo, tripRepo, taskRepo, checklistRepo, activityRepo, stayRepo, sseService, mailEnabled, Clock.systemUTC());
    }

    NotificationService(
        UserNotificationRepository notifRepo,
        NotificationPreferenceRepository prefRepo,
        TripRepository tripRepo,
        TripTaskRepository taskRepo,
        ChecklistRepository checklistRepo,
        ActivityRepository activityRepo,
        StayRepository stayRepo,
        NotificationSseService sseService,
        boolean mailEnabled,
        Clock clock
    ) {
        this.notifRepo = notifRepo;
        this.prefRepo = prefRepo;
        this.tripRepo = tripRepo;
        this.taskRepo = taskRepo;
        this.checklistRepo = checklistRepo;
        this.activityRepo = activityRepo;
        this.stayRepo = stayRepo;
        this.sseService = sseService;
        this.mailEnabled = mailEnabled;
        this.clock = clock;
    }

    @Transactional
    public UserNotification createIfNotDuplicate(
        Long userId, String type, String title, String message,
        String referenceType, String referenceId, String dedupeKey
    ) {
        return createIfNotDuplicate(userId, null, type, null, "NORMAL", title, message, referenceType, referenceId, null, dedupeKey, null);
    }

    @Transactional
    public UserNotification createIfNotDuplicate(
        Long userId, Long actorUserId, String type, String category, String priority,
        String title, String message, String referenceType, String referenceId,
        String actionUrl, String dedupeKey, Instant expiresAt
    ) {
        if (userId == null) return null;
        if (!isTypeEnabled(userId, type)) return null;
        if (dedupeKey != null && notifRepo.existsByUserIdAndDedupeKey(userId, dedupeKey)) {
            return null;
        }
        String resolvedCategory = (category == null || category.isBlank())
            ? UserNotification.inferCategory(type, referenceType)
            : category.trim().toUpperCase(Locale.ROOT);
        String resolvedPriority = (priority == null || priority.isBlank())
            ? "NORMAL"
            : priority.trim().toUpperCase(Locale.ROOT);
        String safeActionUrl = sanitizeInternalActionUrl(actionUrl);
        try {
            UserNotification saved = notifRepo.saveAndFlush(new UserNotification(
                userId, actorUserId, type, resolvedCategory, resolvedPriority,
                truncate(title, 160), truncate(message, 500),
                referenceType, referenceId, safeActionUrl, dedupeKey, expiresAt
            ));
            long unread = getUnreadCount(userId);
            sseService.pushNewNotification(userId, toDto(saved), unread);
            return saved;
        } catch (DataIntegrityViolationException ex) {
            return null;
        }
    }

    @Transactional(readOnly = true)
    public List<NotificationDto> listForUser(Long userId) {
        Instant now = clock.instant();
        return notifRepo.findTop100ByUserIdOrderByCreatedAtDescIdDesc(userId).stream()
            .filter(n -> n.getDeletedAt() == null && n.getArchivedAt() == null)
            .filter(n -> n.getExpiresAt() == null || n.getExpiresAt().isAfter(now))
            .map(this::toDto)
            .toList();
    }

    @Transactional(readOnly = true)
    public NotificationPageDto queryForUser(
        Long userId, String category, String status, String q, Integer days, int page, int size
    ) {
        int safePage = Math.max(0, page);
        int safeSize = Math.max(1, Math.min(50, size));
        Instant now = clock.instant();

        Specification<UserNotification> spec = (root, query, cb) -> {
            List<Predicate> preds = new ArrayList<>();
            preds.add(cb.equal(root.get("userId"), userId));
            preds.add(cb.isNull(root.get("deletedAt")));
            preds.add(cb.or(cb.isNull(root.get("expiresAt")), cb.greaterThan(root.get("expiresAt"), now)));

            String st = status == null ? "ALL" : status.trim().toUpperCase(Locale.ROOT);
            switch (st) {
                case "UNREAD" -> {
                    preds.add(cb.isNull(root.get("archivedAt")));
                    preds.add(cb.isNull(root.get("readAt")));
                }
                case "READ" -> {
                    preds.add(cb.isNull(root.get("archivedAt")));
                    preds.add(cb.isNotNull(root.get("readAt")));
                }
                case "ARCHIVED" -> preds.add(cb.isNotNull(root.get("archivedAt")));
                default -> preds.add(cb.isNull(root.get("archivedAt")));
            }

            if (category != null && !category.isBlank() && !"ALL".equalsIgnoreCase(category)) {
                String cat = category.trim().toUpperCase(Locale.ROOT);
                if ("INVITE".equals(cat)) {
                    preds.add(cb.like(cb.upper(root.get("type")), "%INVIT%"));
                } else if ("TASK".equals(cat)) {
                    preds.add(cb.equal(root.get("category"), "CHECKLIST"));
                } else {
                    preds.add(cb.equal(root.get("category"), cat));
                }
            }

            if (q != null && !q.isBlank()) {
                String pattern = "%" + q.trim().toLowerCase(Locale.ROOT) + "%";
                preds.add(cb.or(
                    cb.like(cb.lower(root.get("title")), pattern),
                    cb.like(cb.lower(root.get("message")), pattern)
                ));
            }

            if (days != null && days > 0) {
                preds.add(cb.greaterThanOrEqualTo(root.get("createdAt"), now.minus(days, ChronoUnit.DAYS)));
            }
            return cb.and(preds.toArray(new Predicate[0]));
        };

        Page<UserNotification> result = notifRepo.findAll(
            spec,
            PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "createdAt").and(Sort.by(Sort.Direction.DESC, "id")))
        );
        return new NotificationPageDto(
            result.getContent().stream().map(this::toDto).toList(),
            result.getNumber(),
            result.getSize(),
            result.getTotalElements(),
            Math.max(1, result.getTotalPages()),
            getUnreadCount(userId)
        );
    }

    @Transactional(readOnly = true)
    public long getUnreadCount(Long userId) {
        return notifRepo.countActiveUnread(userId, clock.instant());
    }

    @Transactional
    public NotificationDto markRead(Long userId, Long notificationId) {
        UserNotification n = requireOwned(userId, notificationId);
        n.markRead();
        UserNotification saved = notifRepo.saveAndFlush(n);
        sseService.pushUnreadCount(userId, getUnreadCount(userId));
        return toDto(saved);
    }

    @Transactional
    public NotificationDto markUnread(Long userId, Long notificationId) {
        UserNotification n = requireOwned(userId, notificationId);
        n.markUnread();
        UserNotification saved = notifRepo.saveAndFlush(n);
        sseService.pushUnreadCount(userId, getUnreadCount(userId));
        return toDto(saved);
    }

    @Transactional
    public NotificationDto archive(Long userId, Long notificationId) {
        UserNotification n = requireOwned(userId, notificationId);
        n.archive();
        UserNotification saved = notifRepo.saveAndFlush(n);
        sseService.pushUnreadCount(userId, getUnreadCount(userId));
        return toDto(saved);
    }

    @Transactional
    public NotificationDto restore(Long userId, Long notificationId) {
        UserNotification n = requireOwned(userId, notificationId);
        n.restoreFromArchive();
        UserNotification saved = notifRepo.saveAndFlush(n);
        sseService.pushUnreadCount(userId, getUnreadCount(userId));
        return toDto(saved);
    }

    @Transactional
    public int markAllRead(Long userId) {
        List<UserNotification> unread = notifRepo.findAllActiveUnread(userId);
        for (UserNotification n : unread) {
            n.markRead();
        }
        notifRepo.saveAllAndFlush(unread);
        sseService.pushUnreadCount(userId, getUnreadCount(userId));
        return unread.size();
    }

    @Transactional
    public void delete(Long userId, Long notificationId) {
        UserNotification n = requireOwned(userId, notificationId);
        n.softDelete();
        notifRepo.saveAndFlush(n);
        sseService.pushUnreadCount(userId, getUnreadCount(userId));
    }

    @Transactional
    public int batchAction(Long userId, NotificationBatchRequest req) {
        String action = req.action().trim().toUpperCase(Locale.ROOT);
        int affected = 0;
        for (Long id : req.ids()) {
            UserNotification n = notifRepo.findByIdAndUserId(id, userId).orElse(null);
            if (n == null || n.getDeletedAt() != null) continue;
            switch (action) {
                case "MARK_READ" -> { n.markRead(); affected++; }
                case "MARK_UNREAD" -> { n.markUnread(); affected++; }
                case "ARCHIVE" -> { n.archive(); affected++; }
                case "RESTORE" -> { n.restoreFromArchive(); affected++; }
                case "DELETE" -> { n.softDelete(); affected++; }
                default -> throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_BATCH_ACTION", "Thao tác hàng loạt không hợp lệ.");
            }
            notifRepo.save(n);
        }
        notifRepo.flush();
        sseService.pushUnreadCount(userId, getUnreadCount(userId));
        return affected;
    }

    @Transactional
    public NotificationPreferenceDto getPreferences(Long userId) {
        NotificationPreference p = prefRepo.findByUserId(userId)
            .orElseGet(() -> prefRepo.save(new NotificationPreference(userId)));
        return toPrefDto(p);
    }

    @Transactional
    public NotificationPreferenceDto updatePreferences(Long userId, NotificationPreferenceRequest req) {
        NotificationPreference p = prefRepo.findByUserId(userId)
            .orElseGet(() -> new NotificationPreference(userId));
        p.update(
            req.tripInvitationsEnabled(),
            req.taskRemindersEnabled(),
            req.departureRemindersEnabled(),
            req.checklistRemindersEnabled(),
            req.financeAlertsEnabled(),
            req.aiAlertsEnabled(),
            req.communityEnabled() != null ? req.communityEnabled() : p.isCommunityEnabled(),
            req.productUpdatesEnabled() != null ? req.productUpdatesEnabled() : p.isProductUpdatesEnabled(),
            req.inAppEnabled() != null ? req.inAppEnabled() : p.isInAppEnabled(),
            req.emailEnabled() != null ? req.emailEnabled() : p.isEmailEnabled(),
            req.quietHoursStart(),
            req.quietHoursEnd(),
            req.departureHoursBefore() != null ? req.departureHoursBefore() : p.getDepartureHoursBefore(),
            req.activityMinutesBefore() != null ? req.activityMinutesBefore() : p.getActivityMinutesBefore(),
            req.taskHoursBefore() != null ? req.taskHoursBefore() : p.getTaskHoursBefore(),
            req.timezone()
        );
        return toPrefDto(prefRepo.save(p));
    }

    @Transactional
    public NotificationPreferenceDto resetPreferences(Long userId) {
        NotificationPreference p = prefRepo.findByUserId(userId)
            .orElseGet(() -> new NotificationPreference(userId));
        p.resetDefaults();
        return toPrefDto(prefRepo.save(p));
    }

    @Scheduled(fixedDelay = 300_000L, initialDelay = 30_000L)
    @Transactional
    public int runReminderSweep() {
        return dispatchScheduledReminders();
    }

    @Transactional
    public int dispatchScheduledReminders() {
        int created = 0;
        ZonedDateTime nowVn = ZonedDateTime.ofInstant(clock.instant(), DEFAULT_VN_ZONE);
        LocalDate today = nowVn.toLocalDate();
        LocalDate tomorrow = today.plusDays(1);

        // 1. Trip departure reminders (respects configured departureHoursBefore, default 24h)
        List<Trip> upcomingTrips = tripRepo.findAll();
        for (Trip trip : upcomingTrips) {
            if ("CANCELLED".equalsIgnoreCase(trip.getStatus())) continue;
            if (trip.getStartDate() != null) {
                NotificationPreference pref = prefRepo.findByUserId(trip.getOwnerId()).orElse(null);
                int leadHours = pref != null ? pref.getDepartureHoursBefore() : 24;
                ZonedDateTime tripStart = trip.getStartDate().atStartOfDay(DEFAULT_VN_ZONE);
                long hoursUntil = ChronoUnit.HOURS.between(nowVn, tripStart);
                if (hoursUntil >= 0 && hoursUntil <= leadHours) {
                    String key = "DEP:" + trip.getId() + ":" + trip.getStartDate();
                    if (createIfNotDuplicate(
                        trip.getOwnerId(), null, "TRIP_DEPARTURE_REMINDER", "TRIP", "HIGH",
                        "Sắp khởi hành: " + trip.getTitle(),
                        "Chuyến đi " + trip.getDestination() + " sẽ bắt đầu vào " + trip.getStartDate()
                            + ". Hãy kiểm tra lại checklist và lịch trình.",
                        "TRIP", String.valueOf(trip.getId()), "/app/trips/" + trip.getId(), key, null
                    ) != null) {
                        created++;
                    }
                }
            }

            // 2. Upcoming activity reminders (default 30 min, skips cancelled activities)
            NotificationPreference pref = prefRepo.findByUserId(trip.getOwnerId()).orElse(null);
            int leadMinutes = pref != null ? pref.getActivityMinutesBefore() : 30;
            for (TripActivity act : activityRepo.findAllByTripIdOrderByActivityDateAscStartTimeAscIdAsc(trip.getId())) {
                if ("CANCELLED".equalsIgnoreCase(act.getStatus())) continue;
                if (!today.equals(act.getActivityDate())) continue;
                LocalTime start = parseHhMm(act.getStartTime());
                if (start == null) continue;
                ZonedDateTime actTime = ZonedDateTime.of(act.getActivityDate(), start, DEFAULT_VN_ZONE);
                long minsUntil = ChronoUnit.MINUTES.between(nowVn, actTime);
                if (minsUntil >= 0 && minsUntil <= leadMinutes) {
                    String actKey = "ACT_REM:" + act.getId() + ":" + act.getActivityDate() + ":" + act.getStartTime();
                    if (createIfNotDuplicate(
                        trip.getOwnerId(), null, "ACTIVITY_UPCOMING", "TRIP", "NORMAL",
                        "Sắp đến giờ hoạt động: " + act.getTitle(),
                        "Hoạt động lúc " + act.getStartTime() + (act.getPlace() != null && !act.getPlace().isBlank() ? " tại " + act.getPlace() : "") + ".",
                        "TRIP", String.valueOf(trip.getId()), "/app/trips/" + trip.getId(), actKey, null
                    ) != null) {
                        created++;
                    }
                }
            }

            // 3. Stay check-in & check-out reminders (real Stay records)
            for (Stay stay : stayRepo.findAllByTrip_IdOrderByCheckInAscIdAsc(trip.getId())) {
                if ("CANCELLED".equalsIgnoreCase(stay.getStatus())) continue;
                if (today.equals(stay.getCheckIn()) || tomorrow.equals(stay.getCheckIn())) {
                    String key = "STAY_IN:" + stay.getId() + ":" + stay.getCheckIn();
                    if (createIfNotDuplicate(
                        trip.getOwnerId(), null, "STAY_CHECKIN_REMINDER", "TRIP", "NORMAL",
                        "Sắp đến ngày nhận phòng: " + stay.getName(),
                        "Nhận phòng vào " + stay.getCheckIn() + " tại " + stay.getAddress() + ".",
                        "TRIP", String.valueOf(trip.getId()), "/app/stays?tripId=" + trip.getId(), key, null
                    ) != null) {
                        created++;
                    }
                }
                if (today.equals(stay.getCheckOut())) {
                    String key = "STAY_OUT:" + stay.getId() + ":" + stay.getCheckOut();
                    if (createIfNotDuplicate(
                        trip.getOwnerId(), null, "STAY_CHECKOUT_REMINDER", "TRIP", "NORMAL",
                        "Hôm nay trả phòng: " + stay.getName(),
                        "Ngày trả phòng " + stay.getCheckOut() + " tại " + stay.getAddress() + ".",
                        "TRIP", String.valueOf(trip.getId()), "/app/stays?tripId=" + trip.getId(), key, null
                    ) != null) {
                        created++;
                    }
                }
            }
        }

        // 4. Task due soon & overdue reminders
        for (TripTask task : taskRepo.findAllByStatusNotAndDueDateIsNotNull("DONE")) {
            if (task.getDueDate().isBefore(today)) {
                String key = "TASK_OVERDUE:" + task.getId() + ":" + task.getDueDate();
                if (createIfNotDuplicate(
                    task.getCreatedByUserId(), null, "TASK_OVERDUE", "CHECKLIST", "HIGH",
                    "Công việc quá hạn: " + task.getTitle(),
                    "Hạn chót đã qua (" + task.getDueDate() + "). Vui lòng cập nhật trạng thái.",
                    "TRIP", String.valueOf(task.getTripId()), "/app/checklist?tripId=" + task.getTripId(), key, null
                ) != null) {
                    created++;
                }
            } else if (!task.getDueDate().isAfter(tomorrow)) {
                String taskKey = "TASK_DUE:" + task.getId() + ":" + task.getDueDate();
                if (createIfNotDuplicate(
                    task.getCreatedByUserId(), null, "TASK_DUE_SOON", "CHECKLIST", "NORMAL",
                    "Công việc sắp đến hạn: " + task.getTitle(),
                    "Hạn chót: " + task.getDueDate() + ". Vui lòng kiểm tra tiến độ chuẩn bị.",
                    "TRIP", String.valueOf(task.getTripId()), "/app/checklist?tripId=" + task.getTripId(), taskKey, null
                ) != null) {
                    created++;
                }
            }
        }
        return created;
    }

    private UserNotification requireOwned(Long userId, Long notificationId) {
        UserNotification n = notifRepo.findByIdAndUserId(notificationId, userId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "NOTIFICATION_NOT_FOUND", "Không tìm thấy thông báo."));
        if (n.getDeletedAt() != null) {
            throw new BusinessException(HttpStatus.NOT_FOUND, "NOTIFICATION_NOT_FOUND", "Thông báo đã bị xóa.");
        }
        return n;
    }

    private boolean isTypeEnabled(Long userId, String type) {
        if (type != null && NON_DISABLEABLE_TYPES.contains(type.toUpperCase(Locale.ROOT))) {
            return true; // Critical security alerts cannot be turned off (TASK 10 & 14)
        }
        NotificationPreference p = prefRepo.findByUserId(userId).orElse(null);
        if (p == null) return true;
        if (!p.isInAppEnabled()) return false;
        String t = type == null ? "" : type.toUpperCase(Locale.ROOT);
        if (t.startsWith("COMMUNITY_")) return p.isCommunityEnabled();
        if (t.startsWith("PRODUCT_")) return p.isProductUpdatesEnabled();
        return switch (t) {
            case "TRIP_INVITATION", "INVITATION_ACCEPTED", "INVITATION_DECLINED",
                 "MEMBER_JOINED", "MEMBER_LEFT", "MEMBER_REMOVED", "MEMBER_ROLE_CHANGED",
                 "ITINERARY_UPDATED", "TRIP_DATE_CHANGED", "TRIP_CANCELLED", "ACTIVITY_CANCELLED" -> p.isTripInvitationsEnabled();
            case "TASK_ASSIGNED", "TASK_UPDATED", "TASK_COMPLETED", "TASK_DUE_SOON", "TASK_OVERDUE" -> p.isTaskRemindersEnabled();
            case "TRIP_DEPARTURE_REMINDER", "ACTIVITY_UPCOMING", "STAY_CHECKIN_REMINDER", "STAY_CHECKOUT_REMINDER" -> p.isDepartureRemindersEnabled();
            case "CHECKLIST_REMINDER", "CHECKLIST_ASSIGNED", "CHECKLIST_COMPLETED" -> p.isChecklistRemindersEnabled();
            case "EXPENSE_CREATED", "EXPENSE_UPDATED", "EXPENSE_DELETED",
                 "SETTLEMENT_REQUESTED", "SETTLEMENT_CONFIRMED", "SETTLEMENT_REJECTED",
                 "BUDGET_WARNING", "BUDGET_EXCEEDED" -> p.isFinanceAlertsEnabled();
            case "AI_OPTIONS_GENERATED", "AI_GENERATION_COMPLETED", "AI_GENERATION_FAILED",
                 "CREDIT_REFUNDED", "CREDIT_GRANTED", "CREDIT_ADJUSTED", "LOW_AI_CREDITS", "OUT_OF_AI_CREDITS" -> p.isAiAlertsEnabled();
            default -> true;
        };
    }

    private static LocalTime parseHhMm(String raw) {
        if (raw == null || raw.isBlank()) return null;
        try {
            return LocalTime.parse(raw.trim());
        } catch (Exception ex) {
            return null;
        }
    }

    private static String sanitizeInternalActionUrl(String raw) {
        if (raw == null || raw.isBlank()) return null;
        String trimmed = raw.trim();
        if (trimmed.startsWith("/") && !trimmed.startsWith("//") && !trimmed.contains("://")) {
            return trimmed.length() > 300 ? trimmed.substring(0, 300) : trimmed;
        }
        return null;
    }

    private static String truncate(String s, int maxLen) {
        if (s == null) return "";
        String t = s.strip();
        return t.length() <= maxLen ? t : t.substring(0, maxLen);
    }

    public NotificationDto toDto(UserNotification n) {
        return new NotificationDto(
            n.getId(),
            n.getActorUserId(),
            n.getType(),
            n.getCategory(),
            n.getPriority(),
            n.getTitle(),
            n.getMessage(),
            n.getReferenceType(),
            n.getReferenceId(),
            n.getActionUrl(),
            n.getReadAt() != null,
            n.getReadAt(),
            n.getArchivedAt() != null,
            n.getArchivedAt(),
            n.getExpiresAt(),
            n.getCreatedAt()
        );
    }

    private NotificationPreferenceDto toPrefDto(NotificationPreference p) {
        return new NotificationPreferenceDto(
            p.isTripInvitationsEnabled(),
            p.isTaskRemindersEnabled(),
            p.isDepartureRemindersEnabled(),
            p.isChecklistRemindersEnabled(),
            p.isFinanceAlertsEnabled(),
            p.isAiAlertsEnabled(),
            p.isCommunityEnabled(),
            p.isProductUpdatesEnabled(),
            p.isInAppEnabled(),
            p.isEmailEnabled(),
            mailEnabled,
            p.getQuietHoursStart(),
            p.getQuietHoursEnd(),
            p.getDepartureHoursBefore(),
            p.getActivityMinutesBefore(),
            p.getTaskHoursBefore(),
            p.getTimezone(),
            p.getUpdatedAt()
        );
    }
}
