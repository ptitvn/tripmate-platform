package vn.tripmate.account;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OAuthLinkChallengeRepository extends JpaRepository<OAuthLinkChallenge, Long> {
    Optional<OAuthLinkChallenge> findByTokenHash(String tokenHash);
}
