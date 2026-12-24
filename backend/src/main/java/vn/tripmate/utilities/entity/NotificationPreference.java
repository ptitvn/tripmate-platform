package vn.tripmate.utilities.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "notification_preferences")
public class NotificationPreference {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false, unique = true)
    private Long userId;

    @Column(name = "trip_invitations_enabled", nullable = false)
    private boolean tripInvitationsEnabled = true;

    @Column(name = "task_reminders_enabled", nullable = false)
    private boolean taskRemindersEnabled = true;

    @Column(name = "departure_reminders_enabled", nullable = false)
    private boolean departureRemindersEnabled = true;

    @Column(name = "checklist_reminders_enabled", nullable = false)
    private boolean checklistRemindersEnabled = true;

    @Column(name = "finance_alerts_enabled", nullable = false)
    private boolean financeAlertsEnabled = true;

    @Column(name = "ai_alerts_enabled", nullable = false)
    private boolean aiAlertsEnabled = true;

    @Column(name = "community_enabled", nullable = false)
    private boolean communityEnabled = true;

    @Column(name = "product_updates_enabled", nullable = false)
    private boolean productUpdatesEnabled = true;

    @Column(name = "in_app_enabled", nullable = false)
    private boolean inAppEnabled = true;

    @Column(name = "email_enabled", nullable = false)
    private boolean emailEnabled = false;

    @Column(name = "quiet_hours_start", length = 5)
    private String quietHoursStart;

    @Column(name = "quiet_hours_end", length = 5)
    private String quietHoursEnd;

    @Column(name = "departure_hours_before", nullable = false)
    private int departureHoursBefore = 24;

    @Column(name = "activity_minutes_before", nullable = false)
    private int activityMinutesBefore = 30;

    @Column(name = "task_hours_before", nullable = false)
    private int taskHoursBefore = 24;

    @Column(nullable = false, length = 64)
    private String timezone = "Asia/Ho_Chi_Minh";

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    protected NotificationPreference() {}

    public NotificationPreference(Long userId) {
        this.userId = userId;
        this.updatedAt = Instant.now();
    }

    public void update(
        boolean tripInvitationsEnabled, boolean taskRemindersEnabled,
        boolean departureRemindersEnabled, boolean checklistRemindersEnabled,
        boolean financeAlertsEnabled, boolean aiAlertsEnabled,
        boolean communityEnabled, boolean productUpdatesEnabled,
        boolean inAppEnabled, boolean emailEnabled,
        String quietHoursStart, String quietHoursEnd,
        int departureHoursBefore, int activityMinutesBefore, int taskHoursBefore,
        String timezone
    ) {
        this.tripInvitationsEnabled = tripInvitationsEnabled;
        this.taskRemindersEnabled = taskRemindersEnabled;
        this.departureRemindersEnabled = departureRemindersEnabled;
        this.checklistRemindersEnabled = checklistRemindersEnabled;
        this.financeAlertsEnabled = financeAlertsEnabled;
        this.aiAlertsEnabled = aiAlertsEnabled;
        this.communityEnabled = communityEnabled;
        this.productUpdatesEnabled = productUpdatesEnabled;
        this.inAppEnabled = inAppEnabled;
        this.emailEnabled = emailEnabled;
        this.quietHoursStart = normalizeHhMm(quietHoursStart);
        this.quietHoursEnd = normalizeHhMm(quietHoursEnd);
        this.departureHoursBefore = Math.max(1, Math.min(168, departureHoursBefore));
        this.activityMinutesBefore = Math.max(5, Math.min(240, activityMinutesBefore));
        this.taskHoursBefore = Math.max(1, Math.min(168, taskHoursBefore));
        this.timezone = (timezone == null || timezone.isBlank()) ? "Asia/Ho_Chi_Minh" : timezone.trim();
        this.updatedAt = Instant.now();
    }

    public void resetDefaults() {
        update(true, true, true, true, true, true, true, true, true, false, null, null, 24, 30, 24, "Asia/Ho_Chi_Minh");
    }

    private static String normalizeHhMm(String raw) {
        if (raw == null || raw.isBlank()) return null;
        String s = raw.trim();
        return s.matches("^([01]\\d|2[0-3]):[0-5]\\d$") ? s : null;
    }

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public boolean isTripInvitationsEnabled() { return tripInvitationsEnabled; }
    public boolean isTaskRemindersEnabled() { return taskRemindersEnabled; }
    public boolean isDepartureRemindersEnabled() { return departureRemindersEnabled; }
    public boolean isChecklistRemindersEnabled() { return checklistRemindersEnabled; }
    public boolean isFinanceAlertsEnabled() { return financeAlertsEnabled; }
    public boolean isAiAlertsEnabled() { return aiAlertsEnabled; }
    public boolean isCommunityEnabled() { return communityEnabled; }
    public boolean isProductUpdatesEnabled() { return productUpdatesEnabled; }
    public boolean isInAppEnabled() { return inAppEnabled; }
    public boolean isEmailEnabled() { return emailEnabled; }
    public String getQuietHoursStart() { return quietHoursStart; }
    public String getQuietHoursEnd() { return quietHoursEnd; }
    public int getDepartureHoursBefore() { return departureHoursBefore; }
    public int getActivityMinutesBefore() { return activityMinutesBefore; }
    public int getTaskHoursBefore() { return taskHoursBefore; }
    public String getTimezone() { return timezone; }
    public Instant getUpdatedAt() { return updatedAt; }
}