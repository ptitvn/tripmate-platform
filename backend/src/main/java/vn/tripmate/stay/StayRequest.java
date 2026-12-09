package vn.tripmate.stay;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

public record StayRequest(
    @NotBlank @Size(max = 160) String name,
    @NotBlank @Size(max = 200) String address,
    @NotNull LocalDate checkIn,
    @NotNull LocalDate checkOut,
    @NotBlank @Pattern(regexp = "BOOKING|AGODA|TRAVELOKA|OTHER") String provider,
    @NotBlank @Pattern(regexp = "PLANNED|USER_BOOKED") String status,
    @NotNull @Min(0) @Max(100000000000L) Long costVnd
) {}
