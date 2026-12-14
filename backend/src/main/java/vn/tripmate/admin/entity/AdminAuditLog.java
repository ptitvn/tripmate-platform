package vn.tripmate.admin.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "admin_audit_logs")
public class AdminAuditLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "actor_user_id", nullable = false)
    private Long actorUserId;

    @Column(name = "action_type", nullable = false, length = 60)
    private String actionType;

    @Column(name = "resource_type", nullable = false, length = 60)
    private String resourceType;

    @Column(name = "resource_id", nullable = false, length = 80)
    private String resourceId;

    @Column(nullable = false, length = 20)
    private String result = "SUCCESS";

    @Column(length = 400)
    private String reason;

    @Column(name = "request_id", length = 64)
    private String requestId;

    @Column(name = "metadata_json", columnDefinition = "TEXT")
    private String metadataJson;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    protected AdminAuditLog() {}

    public AdminAuditLog(
        Long actorUserId, String actionType, String resourceType, String resourceId,
        String result, String reason, String requestId, String metadataJson
    ) {
        this.actorUserId = actorUserId;
        this.actionType = actionType;
        this.resourceType = resourceType;
        this.resourceId = resourceId;
        this.result = (result == null || result.isBlank()) ? "SUCCESS" : result;
        this.reason = reason;
        this.requestId = requestId;
        this.metadataJson = metadataJson;
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public Long getActorUserId() { return actorUserId; }
    public String getActionType() { return actionType; }
    public String getResourceType() { return resourceType; }
    public String getResourceId() { return resourceId; }
    public String getResult() { return result; }
    public String getReason() { return reason; }
    public String getRequestId() { return requestId; }
    public String getMetadataJson() { return metadataJson; }
    public Instant getCreatedAt() { return createdAt; }
}
