package vn.tripmate.destination;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.ActiveProfiles;
import vn.tripmate.account.AccountService;
import vn.tripmate.account.RegisterRequest;
import vn.tripmate.account.UserDto;
import vn.tripmate.destination.dto.Phase06aDtos.*;
import vn.tripmate.destination.service.DestinationService;
import vn.tripmate.exception.BusinessException;
import vn.tripmate.stay.TripAccommodationController;
import vn.tripmate.trip.TripRequest;
import vn.tripmate.trip.TripService;

import java.security.Principal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
class Phase06aExploreAndGroundingTest {

    @Autowired private DestinationService destinationService;
    @Autowired private TripAccommodationController accommodationController;
    @Autowired private AccountService accounts;
    @Autowired private TripService tripService;

    /** T052 + T053 + T054: Seed 35 destinations, Vietnamese diacritic-insensitive search, filter, pagination & detail */
    @Test
    void exploreSearchFilterPaginationAndDetail_workWithRealSeedData() {
        PagedDestinationsDto all = destinationService.search(null, null, null, null, null, null, "name", 0, 50);
        assertThat(all.totalItems()).isEqualTo(35);
        assertThat(destinationService.listProvinces()).hasSize(10);

        // Diacritic-insensitive search: "da lat" matches Đà Lạt
        PagedDestinationsDto dalat = destinationService.search("da lat", null, null, null, null, null, "name", 0, 12);
        assertThat(dalat.totalItems()).isGreaterThanOrEqualTo(4);
        assertThat(dalat.items()).allMatch(d -> "Đà Lạt".equals(d.province()));

        // Category + Region filter
        PagedDestinationsDto northCulture = destinationService.search(null, "Văn hóa", null, "Miền Bắc", null, null, "cost_asc", 0, 12);
        assertThat(northCulture.items()).isNotEmpty();
        assertThat(northCulture.items()).allMatch(d -> "Miền Bắc".equals(d.region()) && "Văn hóa".equals(d.category()));

        // Detail + Related
        DestinationDetailDto detail = destinationService.getDetail("ho-tuyen-lam");
        assertThat(detail.destination().province()).isEqualTo("Đà Lạt");
        assertThat(detail.relatedDestinations()).isNotEmpty();

        // Unknown slug -> 404
        assertThatThrownBy(() -> destinationService.getDetail("non-existent-place-xyz"))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getStatus()).isEqualTo(HttpStatus.NOT_FOUND));
    }

    /** T059: AI Destination Grounding ranks relevant candidates, filters avoidPlaces, handles unknown destinations & validates references */
    @Test
    void aiDestinationGrounding_ranksCompactCandidatesAndHandlesUnknownDestinations() {
        List<GroundedDestinationCandidate> candidates = destinationService.findGroundedCandidates(
            "Đà Lạt", List.of("Nghỉ dưỡng", "Thiên nhiên"), "Datanla", 2_000_000L, 8
        );
        assertThat(candidates).isNotEmpty();
        assertThat(candidates.size()).isLessThanOrEqualTo(8);
        // Avoided place excluded
        assertThat(candidates).noneMatch(c -> c.name().contains("Datanla"));

        String promptBlock = destinationService.buildGroundingPromptBlock("Đà Lạt", List.of("Thiên nhiên"), null, 2_000_000L);
        assertThat(promptBlock).contains("<database_destinations>").contains("[destId=");

        // Unknown destination produces honest unverified instruction (no fake IDs)
        String unknownBlock = destinationService.buildGroundingPromptBlock("Đảo Không Tồn Tại XYZ", List.of(), null, null);
        assertThat(unknownBlock).contains("AI_SUGGESTED_UNVERIFIED");

        // Validate destinationId reference
        Long realId = candidates.get(0).destinationId();
        assertThat(destinationService.validateDestinationReference(realId)).isPresent();
        assertThat(destinationService.validateDestinationReference(999999L)).isEmpty();
    }

    /** T058 + T060 Security: Trip Accommodations CRUD, date validation, unsafe URL rejection & ownership isolation */
    @Test
    void tripAccommodations_crudSecurityAndUrlValidation() {
        String s = UUID.randomUUID().toString().substring(0, 8);
        UserDto owner = accounts.register(new RegisterRequest("Stay Owner", "so-" + s + "@tripmate.local", "Pass12345!"));
        UserDto stranger = accounts.register(new RegisterRequest("Stay Stranger", "ss-" + s + "@tripmate.local", "Pass12345!"));
        Principal pOwner = owner::email;
        Principal pStranger = stranger::email;

        Long tripId = tripService.create(owner.id(), new TripRequest(
            "Đà Lạt 3N2Đ", "Đà Lạt", LocalDate.of(2026, 8, 10), LocalDate.of(2026, 8, 12), 6_000_000L
        )).id();

        // Unsafe URL (javascript: / http:) rejected with 400
        assertThatThrownBy(() -> accommodationController.create(
            pOwner, tripId,
            new TripAccommodationUpsertRequest(
                "Bad Link Hotel", "HOTEL", "Đà Lạt", LocalDate.of(2026, 8, 10), LocalDate.of(2026, 8, 12),
                1, 2, 1_500_000L, null, "Booking.com", "javascript:alert(1)", null, null, "CONSIDERING"
            )
        ))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getCode()).isEqualTo("INVALID_EXTERNAL_URL"));

        // Invalid dates (checkOut <= checkIn) rejected with 400
        assertThatThrownBy(() -> accommodationController.create(
            pOwner, tripId,
            new TripAccommodationUpsertRequest(
                "Bad Dates Hotel", "HOTEL", "Đà Lạt", LocalDate.of(2026, 8, 12), LocalDate.of(2026, 8, 10),
                1, 2, 1_500_000L, null, "Booking.com", "https://www.booking.com/hotel/vn/sample.html", null, null, "CONSIDERING"
            )
        ))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getCode()).isEqualTo("INVALID_STAY_DATES"));

        // Valid creation (with dates extending outside trip -> outsideTripDatesWarning = true)
        TripAccommodationDto created = accommodationController.create(
            pOwner, tripId,
            new TripAccommodationUpsertRequest(
                "Homestay Rừng Thông", "HOMESTAY", "Phường 4, Đà Lạt", LocalDate.of(2026, 8, 9), LocalDate.of(2026, 8, 12),
                1, 2, 1_800_000L, null, "Booking.com", "https://www.booking.com/searchresults.vi.html?ss=Da+Lat", "BK-123", "Ghi chú riêng", "BOOKED_BY_USER"
            )
        ).data();
        assertThat(created.accommodationName()).isEqualTo("Homestay Rừng Thông");
        assertThat(created.outsideTripDatesWarning()).isTrue();
        assertThat(created.status()).isEqualTo("BOOKED_BY_USER");

        // Stranger cannot access or delete -> 404
        assertThatThrownBy(() -> accommodationController.list(pStranger, tripId))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getStatus()).isEqualTo(HttpStatus.NOT_FOUND));

        // Owner deletes cleanly
        accommodationController.delete(pOwner, tripId, created.id());
        assertThat(accommodationController.list(pOwner, tripId).data()).isEmpty();
    }
}
