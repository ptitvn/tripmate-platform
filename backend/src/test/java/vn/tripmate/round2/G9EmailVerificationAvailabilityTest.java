package vn.tripmate.round2;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.ActiveProfiles;
import vn.tripmate.account.AccountService;
import vn.tripmate.account.AuthController;
import vn.tripmate.account.RegisterRequest;
import vn.tripmate.account.UserDto;
import vn.tripmate.ai.service.AiUsageService;
import vn.tripmate.exception.BusinessException;

import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest(properties = {
    "tripmate.auth.require-email-verification=true",
    "tripmate.mail.enabled=false"
})
@ActiveProfiles("test")
class G9EmailVerificationAvailabilityTest {

    @Autowired private AuthController authController;
    @Autowired private AccountService accounts;
    @Autowired private AiUsageService aiUsageService;

    @Test
    void providersExposesEmailVerificationAvailableFalseWhenMailDisabled() {
        Map<String, Object> providers = authController.providers();
        assertThat(providers).containsKey("emailVerificationAvailable");
        assertThat(providers.get("emailVerificationAvailable")).isEqualTo(false);
        assertThat(providers.get("emailVerificationRequired")).isEqualTo(true);
    }

    @Test
    void emailNotVerifiedErrorIncludesHonestMessageWhenSmtpDisabled() {
        String email = "g9-" + UUID.randomUUID().toString().substring(0, 8) + "@tripmate.test";
        UserDto user = accounts.register(new RegisterRequest("G9 Unverified", email, "StrongPass!2026"));

        assertThatThrownBy(() -> aiUsageService.assertEmailVerifiedForAi(user.id()))
            .isInstanceOf(BusinessException.class)
            .satisfies(ex -> {
                BusinessException be = (BusinessException) ex;
                assertThat(be.getStatus()).isEqualTo(HttpStatus.FORBIDDEN);
                assertThat(be.getCode()).isEqualTo("EMAIL_NOT_VERIFIED");
                assertThat(be.getMessage()).contains("Google").contains("quản trị viên");
            });
    }
}
