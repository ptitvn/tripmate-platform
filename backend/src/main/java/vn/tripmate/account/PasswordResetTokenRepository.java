package vn.tripmate.account;

import java.time.Instant;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {
    Optional<PasswordResetToken> findByTokenHash(String tokenHash);
    long countByUserIdAndCreatedAtAfter(Long userId, Instant since);
    void deleteByUserId(Long userId);
}
