package vn.tripmate.ai.dto;

import java.util.List;

public record AiItineraryActivityDto(
    String activityId,
    String title,
    String category,
    String description,
    String placeName,
    String address,
    Double latitude,
    Double longitude,
    String startTime,
    String endTime,
    int durationMinutes,
    long estimatedCost,
    String costBasis, // PER_PERSON | PER_GROUP | PER_ROOM | PER_NIGHT | FIXED
    String transportationSuggestion,
    Integer travelTimeMinutes,
    String recommendationReason,
    String preparationNotes,
    String verificationStatus, // UNVERIFIED | NEEDS_CHECK | VERIFIED
    List<String> alternativeSuggestions,
    Boolean locked
) {
    public AiItineraryActivityDto(
        String activityId,
        String title,
        String category,
        String description,
        String placeName,
        String address,
        Double latitude,
        Double longitude,
        String startTime,
        String endTime,
        int durationMinutes,
        long estimatedCost,
        String costBasis,
        String transportationSuggestion,
        Integer travelTimeMinutes,
        String recommendationReason,
        String preparationNotes,
        String verificationStatus,
        List<String> alternativeSuggestions
    ) {
        this(
            activityId, title, category, description, placeName, address, latitude, longitude,
            startTime, endTime, durationMinutes, estimatedCost, costBasis, transportationSuggestion,
            travelTimeMinutes, recommendationReason, preparationNotes, verificationStatus,
            alternativeSuggestions, Boolean.FALSE
        );
    }

    public boolean isLocked() {
        return Boolean.TRUE.equals(locked);
    }
}
