package vn.tripmate.security;

import java.time.LocalDate;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.ObjectMapper;
import vn.tripmate.account.*;
import vn.tripmate.billing.service.PaymentSandboxService;
import vn.tripmate.common.HealthController;
import vn.tripmate.favorite.Favorite;
import vn.tripmate.favorite.FavoriteRepository;
import vn.tripmate.trip.Trip;
import vn.tripmate.trip.TripDto;
import vn.tripmate.trip.TripRepository;
import vn.tripmate.trip.TripRequest;
import vn.tripmate.trip.TripService;
import vn.tripmate.trip.entity.TripCollaborator;
import vn.tripmate.trip.repository.TripCollaboratorRepository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;

@SpringBootTest
@ActiveProfiles("test")
@TestPropertySource(properties = {
    "spring.datasource.url=jdbc:h2:mem:tripmate_hardening_bc;MODE=PostgreSQL;DB_CLOSE_DELAY=-1",
    "tripmate.ratelimit.enabled=true",
    "tripmate.payment.sandbox-enabled=false",
    "tripmate.auth.require-email-verification=false"
})
class SecurityHardeningGroupBCTest {

    @Autowired private AccountService accountService;
    @Autowired private AccountLifecycleService lifecycleService;
    @Autowired private UserRepository userRepository;
    @Autowired private FavoriteRepository favoriteRepository;
    @Autowired private TripService tripService;
    @Autowired private TripRepository tripRepository;
    @Autowired private TripCollaboratorRepository collaboratorRepository;
    @Autowired private HealthController healthController;
    @Autowired private RateLimitFilter rateLimitFilter;
    @Autowired private InMemoryRateLimitStore rateLimitStore;
    @Autowired private PaymentSandboxService paymentSandboxService;
    @Autowired private ObjectMapper objectMapper;

    private UserDto register(String prefix, String name, String password) {
        String email = prefix + "-" + UUID.randomUUID().toString().substring(0, 8) + "@tripmate.test";
        return accountService.register(new RegisterRequest(name, email, password, true, "2026-12"));
    }

    @Test
    void healthLivenessAndReadinessReturnUpWithoutSecrets() {
        ResponseEntity<Map<String, Object>> live = healthController.liveness();
        assertThat(live.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(live.getBody()).containsEntry("status", "UP").containsEntry("check", "liveness");

        ResponseEntity<Map<String, Object>> ready = healthController.readiness();
        assertThat(ready.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(ready.getBody()).containsEntry("status", "UP").containsEntry("database", "UP");
    }

    @Test
    void userBCannotReadOrDeleteUserATripIdorProtection() {
        UserDto userA = register("idor-a", "User Alpha", "TripMateQa!2026");
        UserDto userB = register("idor-b", "User Beta", "TripMateQa!2026");

        TripDto trip = tripService.create(userA.id(), new TripRequest(
            "Chuyến đi riêng tư A",
            "Đà Lạt",
            LocalDate.now().plusDays(5),
            LocalDate.now().plusDays(7),
            5_000_000L
        ));

        ResponseStatusException readEx = assertThrows(ResponseStatusException.class, () ->
            tripService.getDetail(userB.id(), trip.id()));
        assertThat(readEx.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);

        ResponseStatusException deleteEx = assertThrows(ResponseStatusException.class, () ->
            tripService.delete(userB.id(), trip.id()));
        assertThat(deleteEx.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
    }

    @Test
    void communityReportEndpointIsRateLimitedTo10PerHourPerIp() throws Exception {
        rateLimitStore.clearAll();
        String ip = "198.51.100.77";
        for (int i = 0; i < 10; i++) {
            MockHttpServletRequest req = new MockHttpServletRequest("POST", "/api/community/posts/999999/report");
            req.setRemoteAddr(ip);
            MockHttpServletResponse res = new MockHttpServletResponse();
            rateLimitFilter.doFilter(req, res, new MockFilterChain());
            assertThat(res.getStatus()).isNotEqualTo(429);
        }

        MockHttpServletRequest blockedReq = new MockHttpServletRequest("POST", "/api/community/posts/999999/report");
        blockedReq.setRemoteAddr(ip);
        MockHttpServletResponse blockedRes = new MockHttpServletResponse();
        rateLimitFilter.doFilter(blockedReq, blockedRes, new MockFilterChain());
        assertThat(blockedRes.getStatus()).isEqualTo(429);
        assertThat(blockedRes.getHeader("Retry-After")).isNotBlank();
        assertThat(blockedRes.getContentAsString()).contains("RATE_LIMITED");
    }

    @Test
    void exportDataAndDeleteAccountAnonymizationFlow() throws Exception {
        String pw = "TripMateQa!2026";
        UserDto user = register("lifecycle-solo", "Solo Traveler", pw);
        favoriteRepository.save(new Favorite(user.id(), "ho-guom"));

        Map<String, Object> exported = lifecycleService.exportMyData(user.email());
        String rawJson = objectMapper.writeValueAsString(exported);
        assertThat(rawJson).contains(user.email());
        assertThat(rawJson).contains("ho-guom");
        assertThat(rawJson).doesNotContain("passwordHash");
        assertThat(rawJson).doesNotContain(pw);

        ResponseStatusException wrongPw = assertThrows(ResponseStatusException.class, () ->
            lifecycleService.deleteAndAnonymize(user.email(), "WrongPass!999", null));
        assertThat(wrongPw.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);

        lifecycleService.deleteAndAnonymize(user.email(), pw, null);

        assertThat(userRepository.findByEmail(user.email())).isEmpty();
        UserAccount anonymized = userRepository.findById(user.id()).orElseThrow();
        assertThat(anonymized.isActive()).isFalse();
        assertThat(anonymized.getEmail()).startsWith("deleted-").endsWith("@anonymized.invalid");
        assertThat(anonymized.getName()).isEqualTo("Tài khoản đã xóa");
        assertThat(favoriteRepository.findAllByOwnerId(user.id())).isEmpty();
    }

    @Test
    void deleteAccountBlockedWhenOwningSharedTripWithActiveCollaborator() {
        String pw = "TripMateQa!2026";
        UserDto owner = register("shared-owner", "Owner User", pw);
        UserDto member = register("shared-member", "Member User", pw);

        Trip trip = tripRepository.save(new Trip(owner.id(), new TripRequest(
            "Chuyến đi nhóm Đà Nẵng",
            "Đà Nẵng",
            LocalDate.now().plusDays(10),
            LocalDate.now().plusDays(12),
            8_000_000L
        )));
        collaboratorRepository.save(new TripCollaborator(trip.getId(), member.id(), "EDITOR"));

        ResponseStatusException conflict = assertThrows(ResponseStatusException.class, () ->
            lifecycleService.deleteAndAnonymize(owner.email(), pw, null));
        assertThat(conflict.getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
        assertThat(userRepository.findByEmail(owner.email())).isPresent();
    }

    @Test
    void analyticsConsentPersistsChoice() {
        UserDto user = register("consent", "Consent User", "TripMateQa!2026");
        UserDto updated = accountService.updateAnalyticsConsent(user.email(), "GRANTED");
        assertThat(updated.analyticsConsent()).isEqualTo("GRANTED");
    }

    @Test
    void sandboxPaymentIsDisabledByDefaultInHardeningMode() {
        UserDto user = register("sandbox", "Sandbox User", "TripMateQa!2026");
        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () ->
            paymentSandboxService.createOrder(user.id(), "STARTER", "SANDBOX_QR", "idem-1"));
        assertThat(ex.getStatusCode()).isIn(HttpStatus.SERVICE_UNAVAILABLE, HttpStatus.FORBIDDEN);
    }
}
