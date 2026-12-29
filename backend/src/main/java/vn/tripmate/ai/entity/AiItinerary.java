package vn.tripmate.ai.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "ai_itineraries")
public class AiItinerary {
    @Id
    @Column(length = 36)
    private String id;

    @Column(name = "generation_id", nullable = false, length = 36)
    private String generationId;

    @Column(name = "selected_option_id", nullable = false, length = 64)
    private String selectedOptionId;

    @Column(name = "option_version", nullable = false)
    private int optionVersion = 1;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "idempotency_key", length = 80)
    private String idempotencyKey;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "departure_location", length = 120)
    private String departureLocation;

    @Column(nullable = false, length = 160)
    private String destination;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "end_date", nullable = false)
    private LocalDate endDate;

    @Column(name = "duration_days", nullable = false)
    private int durationDays;

    @Column(name = "traveler_count", nullable = false)
    private int travelerCount;

    @Column(nullable = false, length = 10)
    private String currency = "VND";

    @Column(name = "requested_budget_vnd", nullable = false)
    private long requestedBudgetVnd;

    @Column(name = "estimated_total_cost_vnd", nullable = false)
    private long estimatedTotalCostVnd;

    @Column(name = "estimated_cost_per_person_vnd", nullable = false)
    private long estimatedCostPerPersonVnd;

    @Column(name = "option_estimated_cost_vnd", nullable = false)
    private long optionEstimatedCostVnd;

    @Column(name = "budget_difference_vnd", nullable = false)
    private long budgetDifferenceVnd;

    @Column(length = 40)
    private String pace;

    @Column(name = "travel_style", length = 120)
    private String travelStyle;

    @Column(nullable = false, length = 30)
    private String status;

    @Column(name = "prompt_version", nullable = false, length = 50)
    private String promptVersion;

    @Column(nullable = false, length = 40)
    private String provider;

    @Column(nullable = false, length = 80)
    private String model;

    @Column(name = "itinerary_payload_json", columnDefinition = "TEXT")
    private String itineraryPayloadJson;

    @Column(name = "warnings_json", columnDefinition = "TEXT")
    private String warningsJson;

    @Column(name = "input_tokens")
    private Integer inputTokens;

    @Column(name = "output_tokens")
    private Integer outputTokens;

    @Column(name = "latency_ms")
    private Long latencyMs;

    @Column(name = "credit_cost", nullable = false)
    private int creditCost = 2;

    @Column(name = "version_number", nullable = false)
    private int versionNumber = 1;

    @Column(name = "error_code", length = 80)
    private String errorCode;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected AiItinerary() {}

    public AiItinerary(
        String id,
        String generationId,
        String selectedOptionId,
        Long userId,
        String idempotencyKey,
        String title,
        String departureLocation,
        String destination,
        LocalDate startDate,
        LocalDate endDate,
        int durationDays,
        int travelerCount,
        long requestedBudgetVnd,
        long optionEstimatedCostVnd,
        String pace,
        String travelStyle,
        String promptVersion,
        String provider,
        String model,
        int creditCost
    ) {
        this.id = id;
        this.generationId = generationId;
        this.selectedOptionId = selectedOptionId;
        this.userId = userId;
        this.idempotencyKey = idempotencyKey;
        this.title = title;
        this.departureLocation = departureLocation;
        this.destination = destination;
        this.startDate = startDate;
        this.endDate = endDate;
        this.durationDays = durationDays;
        this.travelerCount = travelerCount;
        this.currency = "VND";
        this.requestedBudgetVnd = requestedBudgetVnd;
        this.optionEstimatedCostVnd = optionEstimatedCostVnd;
        this.pace = pace;
        this.travelStyle = travelStyle;
        this.status = "PENDING";
        this.promptVersion = promptVersion;
        this.provider = provider;
        this.model = model;
        this.creditCost = creditCost;
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PrePersist
    protected void onCreate() {
        Instant now = Instant.now();
        if (this.createdAt == null) this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public void markSucceeded(
        String title,
        String description,
        long estimatedTotalCostVnd,
        long estimatedCostPerPersonVnd,
        long budgetDifferenceVnd,
        String itineraryPayloadJson,
        String warningsJson,
        Integer inputTokens,
        Integer outputTokens,
        Long latencyMs
    ) {
        if (title != null && !title.isBlank()) this.title = title;
        this.description = description;
        this.estimatedTotalCostVnd = estimatedTotalCostVnd;
        this.estimatedCostPerPersonVnd = estimatedCostPerPersonVnd;
        this.budgetDifferenceVnd = budgetDifferenceVnd;
        this.itineraryPayloadJson = itineraryPayloadJson;
        this.warningsJson = warningsJson;
        this.inputTokens = inputTokens;
        this.outputTokens = outputTokens;
        this.latencyMs = latencyMs;
        this.status = "SUCCEEDED";
        this.errorCode = null;
        this.updatedAt = Instant.now();
    }

    public void markFailed(String errorCode, Long latencyMs) {
        this.status = "FAILED";
        this.errorCode = errorCode;
        this.latencyMs = latencyMs;
        this.creditCost = 0;
        this.updatedAt = Instant.now();
    }

    public void resetForRetry(int optionVersion, int creditCost) {
        this.optionVersion = Math.max(1, optionVersion);
        this.creditCost = creditCost;
        this.status = "PENDING";
        this.errorCode = null;
        this.updatedAt = Instant.now();
    }

    public String getId() { return id; }
    public String getGenerationId() { return generationId; }
    public String getSelectedOptionId() { return selectedOptionId; }
    public Long getUserId() { return userId; }
    public String getIdempotencyKey() { return idempotencyKey; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public String getDepartureLocation() { return departureLocation; }
    public String getDestination() { return destination; }
    public LocalDate getStartDate() { return startDate; }
    public LocalDate getEndDate() { return endDate; }
    public int getDurationDays() { return durationDays; }
    public int getTravelerCount() { return travelerCount; }
    public String getCurrency() { return currency; }
    public long getRequestedBudgetVnd() { return requestedBudgetVnd; }
    public long getEstimatedTotalCostVnd() { return estimatedTotalCostVnd; }
    public long getEstimatedCostPerPersonVnd() { return estimatedCostPerPersonVnd; }
    public long getOptionEstimatedCostVnd() { return optionEstimatedCostVnd; }
    public long getBudgetDifferenceVnd() { return budgetDifferenceVnd; }
    public String getPace() { return pace; }
    public String getTravelStyle() { return travelStyle; }
    public String getStatus() { return status; }
    public String getPromptVersion() { return promptVersion; }
    public String getProvider() { return provider; }
    public String getModel() { return model; }
    public String getItineraryPayloadJson() { return itineraryPayloadJson; }
    public String getWarningsJson() { return warningsJson; }
    public Integer getInputTokens() { return inputTokens; }
    public Integer getOutputTokens() { return outputTokens; }
    public Long getLatencyMs() { return latencyMs; }
    public int getCreditCost() { return creditCost; }
    public void applyCustomization(
        long estimatedTotalCostVnd,
        long estimatedCostPerPersonVnd,
        long budgetDifferenceVnd,
        String itineraryPayloadJson,
        String warningsJson
    ) {
        this.estimatedTotalCostVnd = estimatedTotalCostVnd;
        this.estimatedCostPerPersonVnd = estimatedCostPerPersonVnd;
        this.budgetDifferenceVnd = budgetDifferenceVnd;
        this.itineraryPayloadJson = itineraryPayloadJson;
        this.warningsJson = warningsJson;
        this.versionNumber = this.versionNumber + 1;
        this.updatedAt = Instant.now();
    }

    public int getVersionNumber() { return versionNumber; }
    public int getOptionVersion() { return optionVersion; }
    public void setOptionVersion(int optionVersion) { this.optionVersion = Math.max(1, optionVersion); }
    public String getErrorCode() { return errorCode; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
