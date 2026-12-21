package vn.tripmate.account;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserOAuthIdentityRepository extends JpaRepository<UserOAuthIdentity, Long> {
    Optional<UserOAuthIdentity> findByProviderAndIssuerAndSubject(String provider, String issuer, String subject);
    List<UserOAuthIdentity> findByUserId(Long userId);
    boolean existsByUserIdAndProvider(Long userId, String provider);
    void deleteByUserId(Long userId);
}
