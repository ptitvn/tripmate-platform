package vn.tripmate.ai.dto;

import java.time.Instant;
import java.util.List;

public record AiOptionsResponse(
    String generationId,
    String destination,
    int durationDays,
    int travelerCount,
    String currency,
    long requestedBudget,
    boolean budgetExceeded,
    String budgetWarning,
    String disclaimer,
    String selectedOptionId,
    String promptVersion,
    String provider,
    String model,
    Integer inputTokens,
    Integer outputTokens,
    int creditsCharged,
    int creditsRemaining,
    Instant createdAt,
    List<TravelOptionDto> options
) {}
