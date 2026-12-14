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
        boolean financeAlertsEnabled, boolean aiAlertsEnabled, String timezone
    ) {
        this.tripInvitationsEnabled = tripInvitationsEnabled;
        this.taskRemindersEnabled = taskRemindersEnabled;
        this.departureRemindersEnabled = departureRemindersEnabled;
        this.checklistRemindersEnabled = checklistRemindersEnabled;
        this.financeAlertsEnabled = financeAlertsEnabled;
        this.aiAlertsEnabled = aiAlertsEnabled;
        this.timezone = (timezone == null || timezone.isBlank()) ? "Asia/Ho_Chi_Minh" : timezone.trim();
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public boolean isTripInvitationsEnabled() { return tripInvitationsEnabled; }
    public boolean isTaskRemindersEnabled() { return taskRemindersEnabled; }
    public boolean isDepartureRemindersEnabled() { return departureRemindersEnabled; }
    public boolean isChecklistRemindersEnabled() { return checklistRemindersEnabled; }
    public boolean isFinanceAlertsEnabled() { return financeAlertsEnabled; }
    public boolean isAiAlertsEnabled() { return aiAlertsEnabled; }
    public String getTimezone() { return timezone; }
    public Instant getUpdatedAt() { return updatedAt; }
}
