package vn.tripmate.stay;

import java.time.LocalDate;

public record StayDto(
    Long id,
    String name,
    String address,
    LocalDate checkIn,
    LocalDate checkOut,
    String provider,
    String status,
    long costVnd
) {}
