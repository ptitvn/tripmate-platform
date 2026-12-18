package vn.tripmate.ai.dto;

import java.time.Instant;
import java.util.List;
import java.util.Map;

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
    List<TravelOptionDto> options,
    int optionsVersion,
    List<TravelOptionDto> customOptions,
    Map<String, Boolean> modifiedOptions,
    Map<String, List<String>> optionConstraints
) {
    public AiOptionsResponse(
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
    ) {
        this(
            generationId, destination, durationDays, travelerCount, currency, requestedBudget,
            budgetExceeded, budgetWarning, disclaimer, selectedOptionId, promptVersion, provider,
            model, inputTokens, outputTokens, creditsCharged, creditsRemaining, createdAt, options,
            1, List.of(), Map.of(), Map.of()
        );
    }
}
