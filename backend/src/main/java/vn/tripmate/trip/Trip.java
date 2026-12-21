package vn.tripmate.trip;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "trips", indexes = @Index(name = "idx_trip_owner", columnList = "owner_id"))
public class Trip {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "owner_id", nullable = false)
    private Long ownerId;

    @Column(nullable = false, length = 120)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "departure_location", length = 120)
    private String departureLocation;

    @Column(nullable = false, length = 120)
    private String destination;

    @Column(nullable = false)
    private LocalDate startDate;

    @Column(nullable = false)
    private LocalDate endDate;

    @Column(name = "traveler_count", nullable = false)
    private int travelerCount = 1;

    @Column(nullable = false)
    private long budgetVnd;

    @Column(nullable = false, length = 10)
    private String currency = "VND";

    @Column(name = "cover_image_url", length = 500)
    private String coverImageUrl;

    @Column(name = "travel_style", length = 120)
    private String travelStyle;

    @Column(nullable = false, length = 30)
    private String status = "PLANNED"; // DRAFT | PLANNED | ONGOING | COMPLETED | CANCELLED | ARCHIVED

    @Column(nullable = false, length = 20)
    private String visibility = "PRIVATE"; // PRIVATE | SHARED | PUBLIC

    @Column(name = "source_type", nullable = false, length = 30)
    private String sourceType = "MANUAL"; // MANUAL | AI_GENERATED | COPIED

    @Column(name = "source_ai_itinerary_id", length = 36)
    private String sourceAiItineraryId;

    @Column(name = "apply_idempotency_key", length = 80)
    private String applyIdempotencyKey;

    @Column(name = "version_number", nullable = false)
    private int versionNumber = 1;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected Trip() {}

    public Trip(Long ownerId, TripRequest input) {
        this.ownerId = ownerId;
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
        update(input);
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

    public void update(TripRequest input) {
        this.title = input.title().strip();
        this.destination = input.destination().strip();
        this.startDate = input.startDate();
        this.endDate = input.endDate();
        this.budgetVnd = input.budgetVnd();
        if (input.travelerCount() != null && input.travelerCount() >= 1) {
            this.travelerCount = input.travelerCount();
        } else if (this.travelerCount < 1) {
            this.travelerCount = 1;
        }
        if (input.description() != null) {
            this.description = input.resolvedDescription();
        }
        this.updatedAt = Instant.now();
    }

    public void configureExtended(
        String description,
        String departureLocation,
        int travelerCount,
        String coverImageUrl,
        String travelStyle,
        String status,
        String visibility,
        String sourceType,
        String sourceAiItineraryId,
        String applyIdempotencyKey
    ) {
        this.description = description;
        this.departureLocation = departureLocation;
        this.travelerCount = Math.max(1, travelerCount);
        this.coverImageUrl = coverImageUrl;
        this.travelStyle = travelStyle;
        if (status != null && !status.isBlank()) this.status = status;
        if (visibility != null && !visibility.isBlank()) this.visibility = visibility;
        if (sourceType != null && !sourceType.isBlank()) this.sourceType = sourceType;
        this.sourceAiItineraryId = sourceAiItineraryId;
        this.applyIdempotencyKey = applyIdempotencyKey;
        this.updatedAt = Instant.now();
    }

    public void updateMetadata(
        String title,
        String description,
        String departureLocation,
        String destination,
        LocalDate startDate,
        LocalDate endDate,
        Integer travelerCount,
        Long budgetVnd,
        String coverImageUrl,
        String travelStyle,
        String status,
        String visibility
    ) {
        if (title != null && !title.isBlank()) this.title = title.strip();
        if (description != null) this.description = description.strip();
        if (departureLocation != null) this.departureLocation = departureLocation.strip();
        if (destination != null && !destination.isBlank()) this.destination = destination.strip();
        if (startDate != null) this.startDate = startDate;
        if (endDate != null) this.endDate = endDate;
        if (travelerCount != null && travelerCount >= 1) this.travelerCount = travelerCount;
        if (budgetVnd != null && budgetVnd >= 0) this.budgetVnd = budgetVnd;
        if (coverImageUrl != null) this.coverImageUrl = coverImageUrl.strip();
        if (travelStyle != null) this.travelStyle = travelStyle.strip();
        if (status != null && !status.isBlank()) this.status = status.strip();
        if (visibility != null && !visibility.isBlank()) this.visibility = visibility.strip();
        bumpVersion();
    }

    public void setStatus(String status) {
        this.status = status;
        bumpVersion();
    }

    public void setVisibility(String visibility) {
        this.visibility = visibility;
        bumpVersion();
    }

    public void bumpVersion() {
        this.versionNumber = this.versionNumber + 1;
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public Long getOwnerId() { return ownerId; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public String getDepartureLocation() { return departureLocation; }
    public String getDestination() { return destination; }
    public LocalDate getStartDate() { return startDate; }
    public LocalDate getEndDate() { return endDate; }
    public int getTravelerCount() { return travelerCount; }
    public long getBudgetVnd() { return budgetVnd; }
    public String getCurrency() { return currency; }
    public String getCoverImageUrl() { return coverImageUrl; }
    public String getTravelStyle() { return travelStyle; }
    public String getStatus() { return status; }
    public String getVisibility() { return visibility; }
    public String getSourceType() { return sourceType; }
    public String getSourceAiItineraryId() { return sourceAiItineraryId; }
    public String getApplyIdempotencyKey() { return applyIdempotencyKey; }
    public int getVersionNumber() { return versionNumber; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
