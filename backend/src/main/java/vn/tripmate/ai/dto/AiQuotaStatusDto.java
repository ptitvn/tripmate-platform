package vn.tripmate.ai.dto;

public record AiQuotaStatusDto(
    int creditsRemaining,
    int totalCreditsUsed,
    int dailyRequestsUsed,
    int dailyRequestLimit,
    int creditCostPerGeneration
) {}
