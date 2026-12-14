package vn.tripmate.ai.dto;

import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.List;

/** Phase 03 Customization, Proposal, Mix & Match, Reorder & Versioning DTOs */
public final class Phase03CustomizationDtos {
    private Phase03CustomizationDtos() {}

    // 1. Manual Add / Update Activity (0 Credit)
    public record ActivityUpsertRequest(
        @Min(1) Integer dayNumber,
        @NotBlank(message = "Tên hoạt động không được để trống.") @Size(max = 160) String title,
        @Size(max = 50) String category,
        @Size(max = 500) String description,
        @NotBlank(message = "Tên địa điểm không được để trống.") @Size(max = 160) String placeName,
        @Size(max = 200) String address,
        @Pattern(regexp = "^([01]?\\d|2[0-3]):[0-5]\\d$", message = "Giờ bắt đầu phải theo định dạng HH:mm.") String startTime,
        @Pattern(regexp = "^([01]?\\d|2[0-3]):[0-5]\\d$", message = "Giờ kết thúc phải theo định dạng HH:mm.") String endTime,
        @Min(5) @Max(1440) Integer durationMinutes,
        @Min(value = 0, message = "Chi phí dự kiến không được âm.") @Max(1_000_000_000L) Long estimatedCost,
        @Size(max = 30) String costBasis,
        @Size(max = 120) String transportationSuggestion,
        @Min(0) @Max(600) Integer travelTimeMinutes,
        @Size(max = 300) String preparationNotes,
        Boolean locked,
        Integer expectedVersion
    ) {}

    // 2. Reorder / Move Activity (Drag & Drop or Up/Down, 0 Credit)
    public record ActivityReorderRequest(
        @NotBlank String activityId,
        @Min(1) int targetDayNumber,
        @Min(0) int targetIndex,
        Integer expectedVersion
    ) {}

    // 3. Mix & Match from another Phase 01 Option or Owned Itinerary (0 Credit)
    public record MixAndMatchRequest(
        @NotBlank String sourceType, // OPTION_SUGGESTION | ITINERARY_ACTIVITY
        @NotBlank String sourceId,   // optionId or sourceItineraryId
        @NotBlank @Size(max = 160) String title,
        @Size(max = 50) String category,
        @Size(max = 160) String placeName,
        @Size(max = 400) String description,
        @Min(1) int targetDayNumber,
        @Pattern(regexp = "^([01]?\\d|2[0-3]):[0-5]\\d$") String startTime,
        @Pattern(regexp = "^([01]?\\d|2[0-3]):[0-5]\\d$") String endTime,
        @Min(0) @Max(1_000_000_000L) Long estimatedCost,
        Integer expectedVersion
    ) {}

    // 4. AI Activity Replacement (1 Credit to propose, 0 Credit to apply)
    public record ActivitySuggestionRequest(
        @Size(max = 80) String reason,
        @Size(max = 300) String customInstruction,
        @Size(max = 80) String idempotencyKey
    ) {}

    public record ActivitySuggestionItem(
        String suggestionId,
        String activityName,
        String category,
        String description,
        String placeName,
        String address,
        int durationMinutes,
        long estimatedCost,
        long costDifference,
        int durationDifferenceMinutes,
        Integer estimatedTravelTime,
        String recommendationReason,
        List<String> advantages,
        List<String> tradeOffs,
        List<String> warnings,
        String verificationStatus
    ) {}

    public record ActivitySuggestionProposalResponse(
        String proposalId,
        String itineraryId,
        String targetActivityId,
        int targetDayNumber,
        int baseVersion,
        String status,
        List<ActivitySuggestionItem> suggestions,
        Integer creditsRemaining,
        Integer inputTokens,
        Integer outputTokens,
        Long latencyMs
    ) {}

    public record ApplyActivitySuggestionRequest(
        @NotBlank String proposalId,
        @NotBlank String suggestionId,
        Integer expectedVersion
    ) {}

    // 5. AI Regenerate Single Day (1 Credit to propose, 0 Credit to apply)
    public record DayRegenerateRequest(
        @Size(max = 80) String goal,
        @Size(max = 350) String customInstruction,
        @Size(max = 80) String idempotencyKey
    ) {}

    public record DayRegenerationProposalResponse(
        String proposalId,
        String itineraryId,
        int dayNumber,
        int baseVersion,
        String status,
        AiItineraryDayDto previousDay,
        AiItineraryDayDto proposedDay,
        List<String> removedActivityTitles,
        List<String> addedActivityTitles,
        long costDifference,
        List<AiItineraryWarningDto> newWarnings,
        Integer creditsRemaining,
        Integer inputTokens,
        Integer outputTokens,
        Long latencyMs
    ) {}

    public record ApplyDayRegenerationRequest(
        @NotBlank String proposalId,
        Integer expectedVersion
    ) {}

    // 6. Natural Language Scoped Adjustment (1 Credit to propose, 0 Credit to apply)
    public record NaturalLanguageAdjustmentRequest(
        @NotBlank(message = "Vui lòng nhập yêu cầu điều chỉnh bằng tiếng Việt.") @Size(max = 400) String instruction,
        @Min(1) Integer targetDayNumber,
        List<String> targetActivityIds,
        @Size(max = 80) String idempotencyKey
    ) {}

    public record AdjustmentOperationDto(
        String operation, // ADD_ACTIVITY | UPDATE_ACTIVITY | REMOVE_ACTIVITY | MOVE_ACTIVITY | REPLACE_ACTIVITY | UPDATE_TIME | UPDATE_COST | ADD_WARNING
        Integer dayNumber,
        String targetActivityId,
        Integer targetDayNumber,
        String title,
        String category,
        String placeName,
        String description,
        String startTime,
        String endTime,
        Long estimatedCost,
        String reason
    ) {}

    public record AdjustmentProposalResponse(
        String proposalId,
        String itineraryId,
        Integer targetDayNumber,
        int baseVersion,
        String status,
        String summary,
        List<AdjustmentOperationDto> operations,
        List<AiItineraryWarningDto> previewWarnings,
        Integer creditsRemaining,
        Integer inputTokens,
        Integer outputTokens,
        Long latencyMs
    ) {}

    public record ApplyAdjustmentRequest(
        Integer expectedVersion
    ) {}

    // 7. Version History (Undo / Redo / Restore, 0 Credit)
    public record ItineraryVersionSummaryDto(
        int versionNumber,
        String changeType,
        String changeSummary,
        boolean aiGenerated,
        long estimatedTotalCost,
        Instant createdAt
    ) {}
}
