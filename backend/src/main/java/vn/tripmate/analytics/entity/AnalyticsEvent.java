package vn.tripmate.analytics.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "analytics_events")
public class AnalyticsEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "event_name", nullable = false, length = 60)
    private String eventName;

    @Column(name = "user_id")
    private Long userId;

    @Column(name = "session_key", length = 64)
    private String sessionKey;

    @Column(name = "route_path", length = 160)
    private String routePath;

    @Column(name = "target_key", length = 100)
    private String targetKey;

    @Column(nullable = false, length = 20)
    private String environment = "production";

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected AnalyticsEvent() {}

    public AnalyticsEvent(
        String eventName,
        Long userId,
        String sessionKey,
        String routePath,
        String targetKey,
        String environment
    ) {
        this.eventName = eventName;
        this.userId = userId;
        this.sessionKey = sessionKey;
        this.routePath = routePath;
        this.targetKey = targetKey;
        this.environment = (environment == null || environment.isBlank()) ? "production" : environment;
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public String getEventName() { return eventName; }
    public Long getUserId() { return userId; }
    public String getSessionKey() { return sessionKey; }
    public String getRoutePath() { return routePath; }
    public String getTargetKey() { return targetKey; }
    public String getEnvironment() { return environment; }
    public Instant getCreatedAt() { return createdAt; }
}
