package vn.tripmate.trip;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

public record TripRequest(
    @NotBlank @Size(max = 120) String title,
    @NotBlank @Size(max = 120) String destination,
    @NotNull LocalDate startDate,
    @NotNull LocalDate endDate,
    @NotNull @Min(0) @Max(1000000000000L) Long budgetVnd,
    @Min(1) @Max(50) Integer travelerCount,
    @Size(max = 1000) String description
) {
    public TripRequest(String title, String destination, LocalDate startDate, LocalDate endDate, Long budgetVnd) {
        this(title, destination, startDate, endDate, budgetVnd, null, null);
    }

    public int resolvedTravelerCount() {
        return travelerCount != null && travelerCount >= 1 ? travelerCount : 1;
    }

    public String resolvedDescription() {
        return description != null && !description.isBlank() ? description.strip() : null;
    }
}
