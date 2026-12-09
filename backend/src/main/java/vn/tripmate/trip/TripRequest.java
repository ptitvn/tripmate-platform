package vn.tripmate.trip;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
public record TripRequest(@NotBlank @Size(max=120) String title,@NotBlank @Size(max=120) String destination,@NotNull LocalDate startDate,@NotNull LocalDate endDate,@NotNull @Min(0) @Max(1000000000000L) Long budgetVnd) {}
