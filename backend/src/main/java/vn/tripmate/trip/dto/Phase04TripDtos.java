package vn.tripmate.trip.dto;

import jakarta.validation.constraints.*;
import vn.tripmate.ai.dto.Phase03CustomizationDtos.ActivitySuggestionItem;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/** Phase 04 DTOs: AI-to-Trip, Trip Management, Dashboard, Itinerary, Collaboration, Sharing */
public final class Phase04TripDtos {
    private Phase04TripDtos() {}

    // 1. AI-T033: Apply AI Itinerary -> Active Trip (0 Credit)
    public record ApplyAiItineraryRequest(
        @NotBlank String mode, // CREATE_NEW | SAVE_AS_DRAFT | APPLY_TO_EXISTING
        @Size(max = 120) String title,
        @Size(max = 600) String description,
        @Size(max = 500) String coverImageUrl,
        Long targetTripId,
        String status, // DRAFT | PLANNED
        Boolean replaceExistingUnlocked,
        @Size(max = 80) String idempotencyKey,
        Integer expectedTripVersion
    ) {}

    public record ApplyAiItineraryResponse(
        Long tripId,
        String title,
        String status,
        String sourceType,
        String sourceAiItineraryId,
        int daysCopied,
        int activitiesCopied,
        boolean idempotentReplay
    ) {}

    // 2. AI-T034: Trip Workspace Summary & Metadata Update
    public record TripWorkspaceSummaryDto(
        Long id,
        String title,
        String description,
        String departureLocation,
        String destination,
        LocalDate startDate,
        LocalDate endDate,
        int durationDays,
        int travelerCount,
        long plannedBudgetVnd,
        long estimatedActivitiesCostVnd,
        String currency,
        String coverImageUrl,
        String travelStyle,
        String status,
        String visibility,
        String sourceType,
        String sourceAiItineraryId,
        String myRole, // OWNER | EDITOR | VIEWER
        int collaboratorCount,
        int activityCount,
        int version,
        Instant createdAt,
        Instant updatedAt
    ) {}

    public record TripMetadataUpdateRequest(
        @Size(max = 120) String title,
        @Size(max = 1000) String description,
        @Size(max = 120) String departureLocation,
        @Size(max = 120) String destination,
        LocalDate startDate,
        LocalDate endDate,
        @Min(1) @Max(30) Integer travelerCount,
        @Min(0) @Max(10_000_000_000L) Long plannedBudgetVnd,
        @Size(max = 500) String coverImageUrl,
        @Size(max = 120) String travelStyle,
        String status,
        String visibility,
        Integer expectedVersion
    ) {}

    // 3. AI-T035: Real User Dashboard Summary
    public record DashboardSummaryDto(
        long totalTrips,
        long upcomingTrips,
        long ongoingTrips,
        long completedTrips,
        long draftTrips,
        long aiItinerariesCount,
        int aiCreditsRemaining,
        int aiDailyRequestsUsed,
        int aiDailyRequestLimit,
        TripWorkspaceSummaryDto upcomingTrip,
        List<TripWorkspaceSummaryDto> recentTrips
    ) {}

    // 4. AI-T036: Active Trip Itinerary Management (0 Credit)
    public record TripActivityItemDto(
        Long id,
        LocalDate date,
        String startTime,
        String endTime,
        int durationMinutes,
        String title,
        String category,
        String placeName,
        String address,
        long estimatedCostVnd,
        String costBasis,
        String transportation,
        String notes,
        int displayOrder,
        boolean locked,
        String status,
        String sourceAiActivityId
    ) {}

    public record TripDayViewDto(
        int dayNumber,
        LocalDate date,
        String title,
        String description,
        long estimatedDailyCostVnd,
        List<TripActivityItemDto> activities
    ) {}

    public record TripItineraryViewDto(
        TripWorkspaceSummaryDto trip,
        List<TripDayViewDto> days,
        long totalActivitiesCostVnd,
        long remainingBudgetVnd,
        Map<String, Long> categoryBreakdown,
        boolean hasActiveShareLink
    ) {}

    public record TripActivityUpsertRequest(
        LocalDate date,
        @NotBlank @Pattern(regexp = "^([01]?\\d|2[0-3]):[0-5]\\d$") String startTime,
        @Pattern(regexp = "^([01]?\\d|2[0-3]):[0-5]\\d$") String endTime,
        @Min(5) @Max(1440) Integer durationMinutes,
        @NotBlank @Size(max = 120) String title,
        @Size(max = 50) String category,
        @NotBlank @Size(max = 150) String placeName,
        @Size(max = 200) String address,
        @Min(0) @Max(1_000_000_000L) Long estimatedCostVnd,
        @Size(max = 30) String costBasis,
        @Size(max = 120) String transportation,
        @Size(max = 500) String notes,
        Boolean locked,
        String status,
        Integer expectedVersion
    ) {}

    public record TripActivityReorderRequest(
        @NotNull Long activityId,
        @NotNull LocalDate targetDate,
        @Min(0) int targetOrder,
        Integer expectedVersion
    ) {}

    // 5. AI-T037: Collaboration & Invitations (0 Credit)
    public record CollaboratorDto(
        Long id,
        Long userId,
        String fullName,
        String email,
        String role,
        String status,
        Instant joinedAt
    ) {}

    public record CreateInvitationRequest(
        @Email(message = "Email không hợp lệ.") @Size(max = 180) String targetEmail,
        @NotBlank String intendedRole, // EDITOR | VIEWER
        @Min(1) @Max(30) Integer expiresInDays,
        Long linkMemberId
    ) {
        public CreateInvitationRequest(String targetEmail, String intendedRole, Integer expiresInDays) {
            this(targetEmail, intendedRole, expiresInDays, null);
        }
    }

    public record InvitationCreatedResponse(
        String invitationId,
        Long tripId,
        String targetEmail,
        String intendedRole,
        String inviteToken, // Trả đúng 1 lần khi tạo, không lưu plaintext trong DB
        Instant expiresAt,
        String status
    ) {}

    public record InvitationSummaryDto(
        String invitationId,
        String targetEmail,
        String intendedRole,
        Instant expiresAt,
        String status,
        Instant createdAt
    ) {}

    public record AcceptInvitationRequest(
        @NotBlank(message = "Thiếu mã lời mời.") String inviteToken
    ) {}

    public record UpdateCollaboratorRoleRequest(
        @NotBlank String role // EDITOR | VIEWER
    ) {}

    // 6. AI-T038: Read-Only Public Sharing (ZERO private data)
    public record ShareLinkResponse(
        String shareId,
        Long tripId,
        String shareToken,
        boolean active,
        Instant createdAt
    ) {}

    public record PublicSharedActivityDto(
        String startTime,
        String endTime,
        String title,
        String category,
        String placeName,
        long estimatedCostVnd
    ) {}

    public record PublicSharedDayDto(
        int dayNumber,
        LocalDate date,
        String title,
        List<PublicSharedActivityDto> activities
    ) {}

    public record PublicSharedTripDto(
        String title,
        String description,
        String destination,
        LocalDate startDate,
        LocalDate endDate,
        int durationDays,
        int travelerCount,
        String travelStyle,
        long plannedBudgetVnd,
        String currency,
        List<PublicSharedDayDto> days
    ) {}

    // 7. AI-T039: Active Trip AI Suggestion (1 Credit charged to requester)
    public record ActiveTripAiSuggestRequest(
        @NotNull Long activityId,
        @Size(max = 100) String reason,
        @Size(max = 300) String customInstruction
    ) {}

    public record ActiveTripAiSuggestResponse(
        Long tripId,
        Long targetActivityId,
        int tripVersion,
        List<ActivitySuggestionItem> suggestions,
        Integer creditsRemaining
    ) {}
}
