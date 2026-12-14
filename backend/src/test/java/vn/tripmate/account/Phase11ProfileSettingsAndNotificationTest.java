package vn.tripmate.account;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.web.server.ResponseStatusException;
import vn.tripmate.utilities.dto.Phase06cDtos.NotificationPreferenceDto;
import vn.tripmate.utilities.dto.Phase06cDtos.NotificationPreferenceRequest;
import vn.tripmate.utilities.entity.UserNotification;
import vn.tripmate.utilities.service.NotificationService;

@SpringBootTest
@ActiveProfiles("test")
class Phase11ProfileSettingsAndNotificationTest {

    @Autowired private AccountService accountService;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private NotificationService notificationService;

    @Test
    void profileUpdateAndPasswordChangePersistAndIsolateAccounts() {
        UserDto userA = accountService.register(new RegisterRequest("User A Init", "p11-usera@tripmate.test", "OldPass123!"));
        UserDto userB = accountService.register(new RegisterRequest("User B Init", "p11-userb@tripmate.test", "OldPass123!"));

        UserDto updatedA = accountService.updateProfile(
            userA.email(), "Lê Đông Updated", "Hà Nội", "Thích du lịch tự túc", "vi", "VND", true
        );
        assertThat(updatedA.name()).isEqualTo("Lê Đông Updated");
        assertThat(updatedA.city()).isEqualTo("Hà Nội");
        assertThat(updatedA.profilePublic()).isTrue();
        assertThat(updatedA.role()).isEqualTo("USER");
        assertThat(updatedA.email()).isEqualTo("p11-usera@tripmate.test");

        // User B remains completely isolated
        UserAccount reloadedB = userRepository.findByEmail(userB.email()).orElseThrow();
        assertThat(reloadedB.getName()).isEqualTo("User B Init");
        assertThat(reloadedB.getCity()).isNull();

        // Wrong current password rejected
        assertThatThrownBy(() -> accountService.changePassword(userA.email(), "WrongPass!", "NewPass456!"))
            .isInstanceOf(ResponseStatusException.class)
            .satisfies(ex -> assertThat(((ResponseStatusException) ex).getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST));

        // Valid password change persists
        accountService.changePassword(userA.email(), "OldPass123!", "NewPass456!");
        UserAccount reloadedA = userRepository.findByEmail(userA.email()).orElseThrow();
        assertThat(passwordEncoder.matches("NewPass456!", reloadedA.getPasswordHash())).isTrue();
    }

    @Test
    void notificationPreferencesReadIsSideEffectFreeAndDeduplicatesEvents() {
        UserDto user = accountService.register(new RegisterRequest("Notif Tester", "p11-notif@tripmate.test", "Password123!"));

        // Repeated GET preferences never throws uk_notif_pref_user constraint violation
        NotificationPreferenceDto p1 = notificationService.getPreferences(user.id());
        NotificationPreferenceDto p2 = notificationService.getPreferences(user.id());
        assertThat(p1.tripInvitationsEnabled()).isTrue();
        assertThat(p2.timezone()).isEqualTo("Asia/Ho_Chi_Minh");

        // Save preferences persists cleanly
        NotificationPreferenceDto saved = notificationService.updatePreferences(
            user.id(),
            new NotificationPreferenceRequest(true, true, true, true, true, false, "Asia/Ho_Chi_Minh")
        );
        assertThat(saved.aiAlertsEnabled()).isFalse();

        // Duplicate notification with same dedupeKey creates only 1 row
        UserNotification n1 = notificationService.createIfNotDuplicate(
            user.id(), "TRIP_INVITATION", "Lời mời chuyến đi", "Bạn được mời tham gia chuyến đi Đà Lạt",
            "TRIP", "101", "INVITE:101:" + user.id()
        );
        UserNotification n2 = notificationService.createIfNotDuplicate(
            user.id(), "TRIP_INVITATION", "Lời mời chuyến đi", "Bạn được mời tham gia chuyến đi Đà Lạt",
            "TRIP", "101", "INVITE:101:" + user.id()
        );
        assertThat(n1).isNotNull();
        assertThat(n2).isNull();
        assertThat(notificationService.getUnreadCount(user.id())).isEqualTo(1L);

        notificationService.markRead(user.id(), n1.getId());
        assertThat(notificationService.getUnreadCount(user.id())).isZero();
    }
}
