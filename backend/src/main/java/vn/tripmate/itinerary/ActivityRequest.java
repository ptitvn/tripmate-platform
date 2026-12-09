package vn.tripmate.itinerary;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

public record ActivityRequest(
    @NotNull LocalDate date,
    @NotBlank @Pattern(regexp = "^([01]\\d|2[0-3]):[0-5]\\d$", message = "Giờ phải theo định dạng HH:mm") String time,
    @NotBlank @Size(max = 120) String title,
    @Size(max = 150) String place,
    @Size(max = 500) String note
) {}
