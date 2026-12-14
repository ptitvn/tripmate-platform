package vn.tripmate.utilities.service;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.tripmate.checklist.ChecklistRepository;
import vn.tripmate.exception.BusinessException;
import vn.tripmate.trip.Trip;
import vn.tripmate.trip.TripRepository;
import vn.tripmate.utilities.dto.Phase06cDtos.*;
import vn.tripmate.utilities.entity.NotificationPreference;
import vn.tripmate.utilities.entity.TripTask;
import vn.tripmate.utilities.entity.UserNotification;
import vn.tripmate.utilities.repository.NotificationPreferenceRepository;
import vn.tripmate.utilities.repository.TripTaskRepository;
import vn.tripmate.utilities.repository.UserNotificationRepository;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;

@Service
public class NotificationService {
    private static final ZoneId DEFAULT_VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private final UserNotificationRepository notifRepo;
    private final NotificationPreferenceRepository prefRepo;
    private final TripRepository tripRepo;
    private final TripTaskRepository taskRepo;
    private final ChecklistRepository checklistRepo;

    public NotificationService(
        UserNotificationRepository notifRepo,
        NotificationPreferenceRepository prefRepo,
        TripRepository tripRepo,
        TripTaskRepository taskRepo,
        ChecklistRepository checklistRepo
    ) {
        this.notifRepo = notifRepo;
        this.prefRepo = prefRepo;
        this.tripRepo = tripRepo;
        this.taskRepo = taskRepo;
        this.checklistRepo = checklistRepo;
    }

    @Transactional
    public UserNotification createIfNotDuplicate(
        Long userId, String type, String title, String message,
        String refType, String refId, String dedupeKey
    ) {
        if (userId == null) return null;
        if (!isTypeEnabled(userId, type)) return null;
        if (dedupeKey != null && notifRepo.existsByUserIdAndDedupeKey(userId, dedupeKey)) {
            return null;
        }
        try {
            return notifRepo.saveAndFlush(new UserNotification(userId, type, title, message, refType, refId, dedupeKey));
        } catch (DataIntegrityViolationException ex) {
            // Concurrent duplicate on (user_id, dedupe_key) -> idempotent no-op
            return null;
        }
    }

    @Transactional(readOnly = true)
    public List<NotificationDto> listForUser(Long userId) {
        return notifRepo.findTop100ByUserIdOrderByCreatedAtDescIdDesc(userId).stream()
            .map(this::toDto)
            .toList();
    }

    @Transactional(readOnly = true)
    public long getUnreadCount(Long userId) {
        return notifRepo.countByUserIdAndReadAtIsNull(userId);
    }

    @Transactional
    public NotificationDto markRead(Long userId, Long notificationId) {
        UserNotification n = notifRepo.findByIdAndUserId(notificationId, userId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "NOTIFICATION_NOT_FOUND", "Không tìm thấy thông báo."));
        n.markRead();
        return toDto(notifRepo.save(n));
    }

    @Transactional
    public int markAllRead(Long userId) {
        List<UserNotification> unread = notifRepo.findAllByUserIdAndReadAtIsNull(userId);
        for (UserNotification n : unread) {
            n.markRead();
        }
        notifRepo.saveAll(unread);
        return unread.size();
    }

    @Transactional
    public void delete(Long userId, Long notificationId) {
        UserNotification n = notifRepo.findByIdAndUserId(notificationId, userId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "NOTIFICATION_NOT_FOUND", "Không tìm thấy thông báo."));
        notifRepo.delete(n);
    }

    /**
     * GET request không tự ý INSERT bản ghi vào DB (tránh race condition uk_notif_pref_user khi concurrent GET).
     */
    @Transactional(readOnly = true)
    public NotificationPreferenceDto getPreferences(Long userId) {
        return prefRepo.findByUserId(userId)
            .map(this::toPrefDto)
            .orElseGet(() -> new NotificationPreferenceDto(
                true, true, true, true, true, true, "Asia/Ho_Chi_Minh", null
            ));
    }

    @Transactional
    public NotificationPreferenceDto updatePreferences(Long userId, NotificationPreferenceRequest req) {
        NotificationPreference p = prefRepo.findByUserId(userId)
            .orElseGet(() -> new NotificationPreference(userId));
        String tz = (req.timezone() == null || req.timezone().isBlank()) ? "Asia/Ho_Chi_Minh" : req.timezone().trim();
        try {
            ZoneId.of(tz);
        } catch (Exception ex) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_TIMEZONE", "Múi giờ không hợp lệ: " + tz);
        }
        p.update(
            req.tripInvitationsEnabled(),
            req.taskRemindersEnabled(),
            req.departureRemindersEnabled(),
            req.checklistRemindersEnabled(),
            req.financeAlertsEnabled(),
            req.aiAlertsEnabled(),
            tz
        );
        return toPrefDto(prefRepo.save(p));
    }

    /**
     * Scheduled deduplicated reminder job (runs hourly; safe to invoke directly in tests).
     * Uses Asia/Ho_Chi_Minh timezone and dedupeKey to prevent duplicate reminders.
     */
    @Scheduled(cron = "0 0 * * * *", zone = "Asia/Ho_Chi_Minh")
    @Transactional
    public int runReminderSweep() {
        LocalDate today = LocalDate.now(DEFAULT_VN_ZONE);
        LocalDate inTwoDays = today.plusDays(2);
        int created = 0;

        // 1. Upcoming trip departure & incomplete checklist reminders
        for (Trip t : tripRepo.findAll()) {
            if (t.getStartDate() != null && !t.getStartDate().isBefore(today) && !t.getStartDate().isAfter(inTwoDays)) {
                String depKey = "DEP:" + t.getId() + ":" + t.getStartDate();
                if (createIfNotDuplicate(
                    t.getOwnerId(), "TRIP_DEPARTURE_REMINDER",
                    "Sắp khởi hành: " + t.getTitle(),
                    "Chuyến đi đến " + t.getDestination() + " sẽ bắt đầu vào ngày " + t.getStartDate() + ".",
                    "TRIP", String.valueOf(t.getId()), depKey
                ) != null) {
                    created++;
                }

                long pendingItems = checklistRepo.findAllByTripIdOrderByIdAsc(t.getId()).stream()
                    .filter(i -> !i.isDone()).count();
                if (pendingItems > 0) {
                    String chkKey = "CHK:" + t.getId() + ":" + t.getStartDate();
                    if (createIfNotDuplicate(
                        t.getOwnerId(), "CHECKLIST_REMINDER",
                        "Còn " + pendingItems + " vật dụng chưa chuẩn bị",
                        "Chuyến đi " + t.getTitle() + " còn " + pendingItems + " mục trong checklist chưa hoàn thành.",
                        "TRIP", String.valueOf(t.getId()), chkKey
                    ) != null) {
                        created++;
                    }
                }
            }
        }

        // 2. Tasks due soon
        List<TripTask> dueTasks = taskRepo.findAllByStatusNotAndDueDateBetween("DONE", today, inTwoDays);
        for (TripTask task : dueTasks) {
            String taskKey = "TASK_DUE:" + task.getId() + ":" + task.getDueDate();
            if (createIfNotDuplicate(
                task.getCreatedByUserId(), "TASK_DUE_SOON",
                "Công việc sắp đến hạn: " + task.getTitle(),
                "Hạn chót: " + task.getDueDate() + ". Vui lòng kiểm tra tiến độ chuẩn bị.",
                "TRIP", String.valueOf(task.getTripId()), taskKey
            ) != null) {
                created++;
            }
        }
        return created;
    }

    private boolean isTypeEnabled(Long userId, String type) {
        NotificationPreference p = prefRepo.findByUserId(userId).orElse(null);
        if (p == null) return true;
        return switch (type) {
            case "TRIP_INVITATION", "INVITATION_ACCEPTED", "MEMBER_ROLE_CHANGED" -> p.isTripInvitationsEnabled();
            case "TASK_ASSIGNED", "TASK_DUE_SOON" -> p.isTaskRemindersEnabled();
            case "TRIP_DEPARTURE_REMINDER" -> p.isDepartureRemindersEnabled();
            case "CHECKLIST_REMINDER" -> p.isChecklistRemindersEnabled();
            case "EXPENSE_CREATED", "SETTLEMENT_REQUESTED", "SETTLEMENT_CONFIRMED" -> p.isFinanceAlertsEnabled();
            case "AI_GENERATION_COMPLETED", "AI_GENERATION_FAILED", "LOW_AI_CREDITS" -> p.isAiAlertsEnabled();
            default -> true;
        };
    }

    private NotificationDto toDto(UserNotification n) {
        return new NotificationDto(
            n.getId(), n.getType(), n.getTitle(), n.getMessage(),
            n.getReferenceType(), n.getReferenceId(), n.getReadAt() != null, n.getReadAt(), n.getCreatedAt()
        );
    }

    private NotificationPreferenceDto toPrefDto(NotificationPreference p) {
        return new NotificationPreferenceDto(
            p.isTripInvitationsEnabled(), p.isTaskRemindersEnabled(), p.isDepartureRemindersEnabled(),
            p.isChecklistRemindersEnabled(), p.isFinanceAlertsEnabled(), p.isAiAlertsEnabled(),
            p.getTimezone(), p.getUpdatedAt()
        );
    }
}
