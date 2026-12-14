package vn.tripmate.ai.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;

/** Phase 05 DTOs: Travel Preference Profile, AI History, Credit Ledger, Service Plans, Token Telemetry & Feedback */
public final class Phase05AiDtos {
    private Phase05AiDtos() {}

    // 1. AI-T042/043: Personal Travel Preference Profile
    public record TravelPreferenceProfileDto(
        boolean configured,
        boolean useInPlanner,
        String travelStyle,
        String personalityStyle,
        List<String> interests,
        String pace,
        String crowdPreference,
        List<String> transportModes,
        List<String> accommodationTypes,
        String favoriteFoods,
        boolean vegetarian,
        String dietaryRestrictions,
        String mobilityNeeds,
        long usualBudgetVnd,
        String favoriteActivities,
        String avoidActivities,
        String favoriteDestinations,
        String extraNotes,
        Instant updatedAt
    ) {}

    public record TravelPreferenceUpsertRequest(
        Boolean useInPlanner,
        @Size(max = 80) String travelStyle,
        @Size(max = 60) String personalityStyle,
        @Size(max = 20) List<@Size(max = 60) String> interests,
        @Size(max = 40) String pace,
        @Size(max = 60) String crowdPreference,
        @Size(max = 10) List<@Size(max = 40) String> transportModes,
        @Size(max = 10) List<@Size(max = 40) String> accommodationTypes,
        @Size(max = 250) String favoriteFoods,
        Boolean vegetarian,
        @Size(max = 250) String dietaryRestrictions,
        @Size(max = 250) String mobilityNeeds,
        @Min(0) @Max(10_000_000_000L) Long usualBudgetVnd,
        @Size(max = 300) String favoriteActivities,
        @Size(max = 300) String avoidActivities,
        @Size(max = 250) String favoriteDestinations,
        @Size(max = 400) String extraNotes
    ) {}

    // 2. AI-T044: Unified AI Generation History
    public record AiHistoryItemDto(
        String id,
        String operationType, // OPTIONS | ITINERARY | ACTIVITY_REPLACEMENT | DAY_REGENERATION | AI_ADJUSTMENT
        String title,
        String destination,
        String status,
        int creditCost,
        Integer optionsCount,
        String generationId,
        String itineraryId,
        Long linkedTripId,
        String summary,
        Integer inputTokens,
        Integer outputTokens,
        Instant createdAt
    ) {}

    // 3. AI-T045: Credit Wallet, Ledger & Centralized Policy
    public record CreditWalletDto(
        Long userId,
        String planCode,
        int availableCredits,
        int reservedCredits,
        int totalCreditsUsed,
        int dailyRequestsUsed,
        int dailyRequestLimit,
        long version,
        Instant updatedAt
    ) {}

    public record CreditTransactionDto(
        String transactionId,
        String transactionType,
        int amount,
        int balanceBefore,
        int balanceAfter,
        String description,
        String referenceId,
        Instant createdAt
    ) {}

    public record CreditPolicyDto(
        int generateThreeOptions,
        int generateDetailedItinerary,
        int replaceActivity,
        int regenerateSingleDay,
        int naturalLanguageAdjustment,
        int manualEdit,
        int applyProposal,
        int saveToTrip,
        int viewHistoryAndCompare,
        int undoRedo,
        String disclaimer
    ) {}

    // 4. AI-T046: Service Plans (MVP Preview, No Payment Gateway)
    public record ServicePlanDto(
        String code,
        String name,
        String badge,
        int creditsIncluded,
        int dailyRequestLimit,
        int maxItineraryDays,
        boolean currentPlan,
        boolean paymentEnabled,
        List<String> features,
        String pricingNote
    ) {}

    // 5. AI-T047: Token Usage & Monitoring
    public record UserUsageSummaryDto(
        long totalRequests,
        long succeededRequests,
        long failedRequests,
        long totalInputTokens,
        long totalOutputTokens,
        long totalTokens,
        BigDecimal estimatedCostUsd,
        String costNote,
        Map<String, Long> requestsByOperation
    ) {}

    public record AdminAiMonitoringDto(
        long totalRequests,
        long succeededRequests,
        long failedRequests,
        double errorRatePercent,
        long totalInputTokens,
        long totalOutputTokens,
        long totalTokens,
        long avgDurationMs,
        BigDecimal estimatedTotalCostUsd,
        Map<String, Long> requestsByOperation,
        Map<String, Long> requestsByModel,
        String pricingNote
    ) {}

    // 6. AI-T049: AI Quality Feedback
    public record AiFeedbackRequest(
        @Size(max = 36) String generationId,
        @Size(max = 36) String itineraryId,
        @NotBlank String feedbackType, // HELPFUL | NOT_HELPFUL | INACCURATE_PLACE | BUDGET_ISSUE | SCHEDULE_DENSE
        @Min(1) @Max(5) Integer rating,
        @Size(max = 120) String reason,
        @Size(max = 500) String comment
    ) {}

    public record AiFeedbackDto(
        String feedbackId,
        String generationId,
        String itineraryId,
        String feedbackType,
        Integer rating,
        String reason,
        String comment,
        Instant createdAt
    ) {}
}
