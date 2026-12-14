package vn.tripmate.ai.dto;

public record AiItineraryWarningDto(
    String severity, // ERROR | WARNING | INFO
    String code,
    Integer dayNumber,
    String activityId,
    String message,
    String suggestion
) {}
