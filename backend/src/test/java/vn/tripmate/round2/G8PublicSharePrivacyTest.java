package vn.tripmate.round2;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.ActiveProfiles;
import tools.jackson.databind.ObjectMapper;
import vn.tripmate.account.AccountService;
import vn.tripmate.account.RegisterRequest;
import vn.tripmate.account.UserDto;
import vn.tripmate.exception.BusinessException;
import vn.tripmate.trip.TripDto;
import vn.tripmate.trip.TripRequest;
import vn.tripmate.trip.TripService;
import vn.tripmate.trip.dto.Phase04TripDtos.*;
import vn.tripmate.trip.service.TripManagementService;

import java.time.LocalDate;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest
@ActiveProfiles("test")
class G8PublicSharePrivacyTest {

    @Autowired private AccountService accounts;
    @Autowired private TripService tripService;
    @Autowired private TripManagementService tripMgmt;
    @Autowired private ObjectMapper objectMapper;

    @Test
    void publicSharedTripMustNotExposeBudgetDescriptionOrActivityCosts() {
        String email = "g8-" + UUID.randomUUID().toString().substring(0, 8) + "@tripmate.test";
        UserDto owner = accounts.register(new RegisterRequest("G8 Owner", email, "StrongPass!2026"));

        TripDto trip = tripService.create(owner.id(), new TripRequest(
            "Chuyến Riêng Tư", "Đà Nẵng", LocalDate.now().plusDays(2), LocalDate.now().plusDays(3), 9_999_000L
        ));
        tripMgmt.updateTripMetadata(owner.id(), trip.id(), new TripMetadataUpdateRequest(
            null, "Ghi chú cá nhân bí mật", null, null, null, null, null, null, null, null, null, null, null
        ));
        tripMgmt.addTripActivity(owner.id(), trip.id(), 1, new TripActivityUpsertRequest(
            LocalDate.now().plusDays(2), "09:00", "11:00", 120, "Ăn sáng", "Ăn uống", "Quán A", "",
            250_000L, "PER_GROUP", "", "ghi chú nội bộ", false, "PLANNED", null
        ));

        ShareLinkResponse share = tripMgmt.createShareLink(owner.id(), trip.id());
        PublicSharedTripDto dto = tripMgmt.getPublicSharedTrip(share.shareToken());
        String json = objectMapper.writeValueAsString(dto);

        assertThat(json).doesNotContain("plannedBudgetVnd");
        assertThat(json).doesNotContain("budgetVnd");
        assertThat(json).doesNotContain("description");
        assertThat(json).doesNotContain("estimatedCostVnd");
        assertThat(json).doesNotContain("9999000");
        assertThat(json).doesNotContain("Ghi chú cá nhân bí mật");
        assertThat(json).doesNotContain("250000");

        tripMgmt.revokeShareLink(owner.id(), trip.id());
        assertThatThrownBy(() -> tripMgmt.getPublicSharedTrip(share.shareToken()))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> assertThat(((BusinessException) ex).getStatus()).isEqualTo(HttpStatus.NOT_FOUND));
    }
}
