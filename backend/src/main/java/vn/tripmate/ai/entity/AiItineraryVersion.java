package vn.tripmate.ai.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "ai_itinerary_versions")
public class AiItineraryVersion {
    @Id
    @Column(length = 36)
    private String id;

    @Column(name = "itinerary_id", nullable = false, length = 36)
    private String itineraryId;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "version_number", nullable = false)
    private int versionNumber;

    @Column(name = "change_type", nullable = false, length = 40)
    private String changeType;

    @Column(name = "change_summary", length = 300)
    private String changeSummary;

    @Column(name = "ai_generated", nullable = false)
    private boolean aiGenerated;

    @Column(name = "payload_json", nullable = false, columnDefinition = "TEXT")
    private String payloadJson;

    @Column(name = "warnings_json", columnDefinition = "TEXT")
    private String warningsJson;

    @Column(name = "estimated_total_cost_vnd", nullable = false)
    private long estimatedTotalCostVnd;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected AiItineraryVersion() {}

    public AiItineraryVersion(
        String id,
        String itineraryId,
        Long userId,
        int versionNumber,
        String changeType,
        String changeSummary,
        boolean aiGenerated,
        String payloadJson,
        String warningsJson,
        long estimatedTotalCostVnd
    ) {
        this.id = id;
        this.itineraryId = itineraryId;
        this.userId = userId;
        this.versionNumber = versionNumber;
        this.changeType = changeType;
        this.changeSummary = changeSummary;
        this.aiGenerated = aiGenerated;
        this.payloadJson = payloadJson;
        this.warningsJson = warningsJson;
        this.estimatedTotalCostVnd = estimatedTotalCostVnd;
        this.createdAt = Instant.now();
    }

    public String getId() { return id; }
    public String getItineraryId() { return itineraryId; }
    public Long getUserId() { return userId; }
    public int getVersionNumber() { return versionNumber; }
    public String getChangeType() { return changeType; }
    public String getChangeSummary() { return changeSummary; }
    public boolean isAiGenerated() { return aiGenerated; }
    public String getPayloadJson() { return payloadJson; }
    public String getWarningsJson() { return warningsJson; }
    public long getEstimatedTotalCostVnd() { return estimatedTotalCostVnd; }
    public Instant getCreatedAt() { return createdAt; }
}
