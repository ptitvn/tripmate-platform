package vn.tripmate.ai.dto;

import java.util.List;

public record AiItineraryDayDto(
    int dayNumber,
    String date,
    String title,
    String description,
    long estimatedDailyCost,
    List<AiItineraryActivityDto> activities,
    String accommodationSuggestion,
    String transportationSummary,
    List<AiItineraryWarningDto> warnings
) {}
