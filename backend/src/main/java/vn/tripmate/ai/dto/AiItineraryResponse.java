package vn.tripmate.ai.dto;

import java.time.Instant;
import java.util.List;

public record AiItineraryResponse(
    String itineraryId,
    String generationId,
    String selectedOptionId,
    Long userId,
    String title,
    String description,
    String departureLocation,
    String destination,
    String startDate,
    String endDate,
    int durationDays,
    int travelerCount,
    String currency,
    String pace,
    String travelStyle,
    long requestedBudget,
    long estimatedTotalCost,
    long estimatedCostPerPerson,
    AiItineraryBudgetDto budgetBreakdown,
    List<AiItineraryDayDto> days,
    List<AiItineraryWarningDto> warnings,
    String status,
    String promptVersion,
    String provider,
    String model,
    Integer inputTokens,
    Integer outputTokens,
    Long latencyMs,
    Integer creditsRemaining,
    boolean reusedExisting,
    Integer version,
    Instant createdAt,
    Instant updatedAt
) {
    public AiItineraryResponse(
        String itineraryId,
        String generationId,
        String selectedOptionId,
        Long userId,
        String title,
        String description,
        String departureLocation,
        String destination,
        String startDate,
        String endDate,
        int durationDays,
        int travelerCount,
        String currency,
        String pace,
        String travelStyle,
        long requestedBudget,
        long estimatedTotalCost,
        long estimatedCostPerPerson,
        AiItineraryBudgetDto budgetBreakdown,
        List<AiItineraryDayDto> days,
        List<AiItineraryWarningDto> warnings,
        String status,
        String promptVersion,
        String provider,
        String model,
        Integer inputTokens,
        Integer outputTokens,
        Long latencyMs,
        Integer creditsRemaining,
        boolean reusedExisting,
        Instant createdAt,
        Instant updatedAt
    ) {
        this(
            itineraryId, generationId, selectedOptionId, userId, title, description, departureLocation,
            destination, startDate, endDate, durationDays, travelerCount, currency, pace, travelStyle,
            requestedBudget, estimatedTotalCost, estimatedCostPerPerson, budgetBreakdown, days, warnings,
            status, promptVersion, provider, model, inputTokens, outputTokens, latencyMs, creditsRemaining,
            reusedExisting, 1, createdAt, updatedAt
        );
    }
}
