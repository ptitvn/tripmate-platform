package vn.tripmate.destination.dto;

import jakarta.validation.constraints.*;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

/** Phase 06A DTOs: Explore Destinations, Detail, Grounding & Trip Accommodations */
public final class Phase06aDtos {
    private Phase06aDtos() {}

    public record DestinationDto(
        Long id,
        String slug,
        String name,
        String shortDescription,
        String description,
        String region,
        String province,
        String category,
        List<String> tags,
        String address,
        Double latitude,
        Double longitude,
        Long estimatedMinCostVnd,
        Long estimatedMaxCostVnd,
        String currency,
        int suggestedDurationMinutes,
        String coverImageUrl,
        String websiteUrl,
        String sourceUrl,
        String verificationStatus,
        Instant lastVerifiedAt
    ) {}

    public record DestinationImageSummaryDto(
        Long id,
        String imageUrl,
        String thumbnailUrl,
        String sourceUrl,
        String sourceType,
        String author,
        String license,
        String licenseUrl,
        String attribution,
        String altText,
        String description,
        Integer width,
        Integer height,
        boolean isCover,
        int displayOrder,
        String verificationStatus
    ) {}

    public record DestinationDetailDto(
        DestinationDto destination,
        List<DestinationDto> relatedDestinations,
        String dataNotice,
        List<DestinationImageSummaryDto> gallery
    ) {
        public DestinationDetailDto(
            DestinationDto destination,
            List<DestinationDto> relatedDestinations,
            String dataNotice
        ) {
            this(destination, relatedDestinations, dataNotice, List.of());
        }
    }

    public record PagedDestinationsDto(
        List<DestinationDto> items,
        int page,
        int size,
        long totalItems,
        int totalPages
    ) {}

    public record GroundedDestinationCandidate(
        Long destinationId,
        String slug,
        String name,
        String province,
        String category,
        String address,
        Long estimatedMinCostVnd,
        Long estimatedMaxCostVnd,
        int suggestedDurationMinutes,
        String verificationStatus,
        int matchScore
    ) {}

    public record TripAccommodationDto(
        Long id,
        Long tripId,
        String accommodationName,
        String accommodationType,
        String address,
        LocalDate checkInDate,
        LocalDate checkOutDate,
        int roomCount,
        int guestCount,
        long estimatedTotalCost,
        Long actualTotalCost,
        String currency,
        String externalProvider,
        String externalUrl,
        String bookingReference,
        String notes,
        String status, // CONSIDERING | SELECTED | BOOKED_BY_USER | CANCELLED
        boolean outsideTripDatesWarning,
        Instant createdAt,
        Instant updatedAt
    ) {}

    public record TripAccommodationUpsertRequest(
        @NotBlank(message = "Tên chỗ ở không được để trống.") @Size(max = 160) String accommodationName,
        @Size(max = 40) String accommodationType,
        @Size(max = 200) String address,
        @NotNull(message = "Vui lòng chọn ngày nhận phòng.") LocalDate checkInDate,
        @NotNull(message = "Vui lòng chọn ngày trả phòng.") LocalDate checkOutDate,
        @Min(1) @Max(20) Integer roomCount,
        @Min(1) @Max(50) Integer guestCount,
        @Min(value = 0, message = "Chi phí dự kiến không được âm.") @Max(1_000_000_000L) Long estimatedTotalCost,
        @Min(0) @Max(1_000_000_000L) Long actualTotalCost,
        @Size(max = 20) String externalProvider,
        @Size(max = 500) String externalUrl,
        @Size(max = 120) String bookingReference,
        @Size(max = 500) String notes,
        @Size(max = 20) String status
    ) {}
}
