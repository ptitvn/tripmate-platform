package vn.tripmate.admin;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import vn.tripmate.account.UserAccount;
import vn.tripmate.account.UserRepository;

import java.util.Locale;

/**
 * Safe Admin Account Bootstrap (T082).
 * Only initializes an ADMIN account when ADMIN_BOOTSTRAP_EMAIL and ADMIN_BOOTSTRAP_PASSWORD (>=12 chars)
 * are explicitly provided via environment variables and no account with that email exists yet.
 * Never hardcodes credentials, never logs passwords, never overwrites existing passwords on restart.
 */
@Component
public class AdminBootstrapInitializer implements ApplicationRunner {
    private static final Logger log = LoggerFactory.getLogger(AdminBootstrapInitializer.class);

    private final UserRepository userRepo;
    private final PasswordEncoder passwordEncoder;
    private final String bootstrapEmail;
    private final String bootstrapPassword;
    private final String bootstrapName;

    public AdminBootstrapInitializer(
        UserRepository userRepo,
        PasswordEncoder passwordEncoder,
        @Value("${ADMIN_BOOTSTRAP_EMAIL:}") String bootstrapEmail,
        @Value("${ADMIN_BOOTSTRAP_PASSWORD:}") String bootstrapPassword,
        @Value("${ADMIN_BOOTSTRAP_NAME:TripMate Admin}") String bootstrapName
    ) {
        this.userRepo = userRepo;
        this.passwordEncoder = passwordEncoder;
        this.bootstrapEmail = bootstrapEmail == null ? "" : bootstrapEmail.trim().toLowerCase(Locale.ROOT);
        this.bootstrapPassword = bootstrapPassword == null ? "" : bootstrapPassword;
        this.bootstrapName = (bootstrapName == null || bootstrapName.isBlank()) ? "TripMate Admin" : bootstrapName.trim();
    }

    @Override
    public void run(ApplicationArguments args) {
        if (bootstrapEmail.isEmpty() || bootstrapPassword.isEmpty()) {
            return;
        }
        if (bootstrapPassword.length() < 12) {
            log.warn("ADMIN_BOOTSTRAP_PASSWORD must be at least 12 characters; skipping admin bootstrap.");
            return;
        }
        if (userRepo.findByEmail(bootstrapEmail).isPresent()) {
            return;
        }
        UserAccount admin = UserAccount.createAdmin(bootstrapName, bootstrapEmail, passwordEncoder.encode(bootstrapPassword));
        userRepo.save(admin);
        log.info("Initialized bootstrap ADMIN account for {}", bootstrapEmail);
    }
}
