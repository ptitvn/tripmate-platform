package vn.tripmate.account;

import java.time.Instant;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EmailVerificationTokenRepository extends JpaRepository<EmailVerificationToken, Long> {
    Optional<EmailVerificationToken> findByTokenHash(String tokenHash);
    long countByUserIdAndCreatedAtAfter(Long userId, Instant after);
    void deleteByUserId(Long userId);
}
