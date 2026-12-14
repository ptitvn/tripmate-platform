package vn.tripmate.stay;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import vn.tripmate.account.AccountService;
import vn.tripmate.common.ApiResponse;
import vn.tripmate.destination.dto.Phase06aDtos.TripAccommodationDto;
import vn.tripmate.destination.dto.Phase06aDtos.TripAccommodationUpsertRequest;
import vn.tripmate.exception.BusinessException;
import vn.tripmate.trip.Trip;
import vn.tripmate.trip.service.TripAuthorizationService;

import java.net.URI;
import java.security.Principal;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/**
 * Phase 06A: Quản lý chỗ ở trong Trip Workspace (/api/trips/{tripId}/accommodations).
 * Hỗ trợ phân quyền OWNER / EDITOR / VIEWER, validate URL HTTPS an toàn (chống Open Redirect / XSS scheme),
 * và cảnh báo nếu ngày lưu trú nằm ngoài khoảng ngày chuyến đi.
 */
@RestController
@RequestMapping("/api/trips/{tripId}/accommodations")
public class TripAccommodationController {
    private static final Set<String> VALID_STATUSES = Set.of("CONSIDERING", "SELECTED", "BOOKED_BY_USER", "CANCELLED");
    private static final Set<String> VALID_TYPES = Set.of("HOTEL", "HOMESTAY", "HOSTEL", "RESORT", "VILLA", "APARTMENT", "CAMPING");

    private final StayRepository stays;
    private final TripAuthorizationService authService;
    private final AccountService accounts;

    public TripAccommodationController(
        StayRepository stays,
        TripAuthorizationService authService,
        AccountService accounts
    ) {
        this.stays = stays;
        this.authService = authService;
        this.accounts = accounts;
    }

    private Long currentUserId(Principal p) {
        return accounts.getByEmail(p.getName()).getId();
    }

    @GetMapping
    @Transactional(readOnly = true)
    public ApiResponse<List<TripAccommodationDto>> list(Principal p, @PathVariable Long tripId) {
        Trip trip = authService.requireView(currentUserId(p), tripId).trip();
        List<TripAccommodationDto> list = stays.findAllByTrip_IdOrderByCheckInAscIdAsc(tripId)
            .stream()
            .map(s -> toDto(s, trip))
            .toList();
        return ApiResponse.ok("Danh sách chỗ ở của chuyến đi.", list);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public ApiResponse<TripAccommodationDto> create(
        Principal p,
        @PathVariable Long tripId,
        @Valid @RequestBody TripAccommodationUpsertRequest req
    ) {
        Trip trip = authService.requireEdit(currentUserId(p), tripId).trip();
        validateRequest(req);
        String status = normalizeStatus(req.status());
        String provider = req.externalProvider() != null && !req.externalProvider().isBlank()
            ? req.externalProvider().strip()
            : "Tự nhập";
        Stay stay = new Stay(trip, new StayRequest(
            req.accommodationName().strip(),
            req.address() != null ? req.address().strip() : "",
            req.checkInDate(),
            req.checkOutDate(),
            provider,
            status,
            req.estimatedTotalCost() != null ? req.estimatedTotalCost() : 0L
        ));
        stay.updateExtended(
            normalizeType(req.accommodationType()),
            req.roomCount(),
            req.guestCount(),
            req.actualTotalCost(),
            sanitizeExternalUrl(req.externalUrl()),
            req.bookingReference() != null ? req.bookingReference().strip() : null,
            req.notes() != null ? req.notes().strip() : null
        );
        Stay saved = stays.save(stay);
        return ApiResponse.ok("Đã lưu thông tin chỗ ở vào chuyến đi (0 Credit).", toDto(saved, trip));
    }

    @PatchMapping("/{accommodationId}")
    @Transactional
    public ApiResponse<TripAccommodationDto> update(
        Principal p,
        @PathVariable Long tripId,
        @PathVariable Long accommodationId,
        @Valid @RequestBody TripAccommodationUpsertRequest req
    ) {
        Trip trip = authService.requireEdit(currentUserId(p), tripId).trip();
        validateRequest(req);
        Stay stay = stays.findByIdAndTrip_Id(accommodationId, tripId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "ACCOMMODATION_NOT_FOUND", "Không tìm thấy chỗ ở."));

        stay.update(new StayRequest(
            req.accommodationName().strip(),
            req.address() != null ? req.address().strip() : "",
            req.checkInDate(),
            req.checkOutDate(),
            req.externalProvider() != null && !req.externalProvider().isBlank() ? req.externalProvider().strip() : stay.getProvider(),
            normalizeStatus(req.status()),
            req.estimatedTotalCost() != null ? req.estimatedTotalCost() : stay.getCostVnd()
        ));
        stay.updateExtended(
            normalizeType(req.accommodationType()),
            req.roomCount(),
            req.guestCount(),
            req.actualTotalCost(),
            sanitizeExternalUrl(req.externalUrl()),
            req.bookingReference() != null ? req.bookingReference().strip() : null,
            req.notes() != null ? req.notes().strip() : null
        );
        return ApiResponse.ok("Đã cập nhật thông tin chỗ ở.", toDto(stays.save(stay), trip));
    }

    @DeleteMapping("/{accommodationId}")
    @Transactional
    public ApiResponse<Void> delete(Principal p, @PathVariable Long tripId, @PathVariable Long accommodationId) {
        authService.requireEdit(currentUserId(p), tripId);
        Stay stay = stays.findByIdAndTrip_Id(accommodationId, tripId)
            .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "ACCOMMODATION_NOT_FOUND", "Không tìm thấy chỗ ở."));
        stays.delete(stay);
        return ApiResponse.ok("Đã xóa chỗ ở khỏi chuyến đi.", null);
    }

    private void validateRequest(TripAccommodationUpsertRequest req) {
        if (!req.checkOutDate().isAfter(req.checkInDate())) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_STAY_DATES", "Ngày trả phòng phải sau ngày nhận phòng.");
        }
    }

    public static String sanitizeExternalUrl(String raw) {
        if (raw == null || raw.isBlank()) return null;
        String trimmed = raw.strip();
        try {
            URI uri = URI.create(trimmed);
            String scheme = uri.getScheme();
            String host = uri.getHost();
            if (!"https".equalsIgnoreCase(scheme) || host == null || host.isBlank()) {
                throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_EXTERNAL_URL", "Liên kết đặt phòng phải sử dụng giao thức HTTPS hợp lệ.");
            }
            return trimmed;
        } catch (BusinessException ex) {
            throw ex;
        } catch (Exception e) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_EXTERNAL_URL", "Định dạng liên kết bên ngoài không hợp lệ.");
        }
    }

    private static String normalizeStatus(String s) {
        if (s == null || s.isBlank()) return "CONSIDERING";
        String up = s.strip().toUpperCase(Locale.ROOT);
        return VALID_STATUSES.contains(up) ? up : "CONSIDERING";
    }

    private static String normalizeType(String t) {
        if (t == null || t.isBlank()) return "HOTEL";
        String up = t.strip().toUpperCase(Locale.ROOT);
        return VALID_TYPES.contains(up) ? up : "HOTEL";
    }

    private static TripAccommodationDto toDto(Stay s, Trip trip) {
        boolean outside = s.getCheckIn().isBefore(trip.getStartDate()) || s.getCheckOut().isAfter(trip.getEndDate().plusDays(1));
        return new TripAccommodationDto(
            s.getId(), trip.getId(), s.getName(), s.getAccommodationType(), s.getAddress(),
            s.getCheckIn(), s.getCheckOut(), s.getRoomCount(), s.getGuestCount(),
            s.getCostVnd(), s.getActualCostVnd(), s.getCurrency(),
            s.getProvider(), s.getExternalUrl(), s.getBookingReference(), s.getNotes(),
            s.getStatus(), outside, s.getCreatedAt(), s.getUpdatedAt()
        );
    }
}
