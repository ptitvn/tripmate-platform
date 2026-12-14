package vn.tripmate.account;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "oauth_link_challenges")
public class OAuthLinkChallenge {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "token_hash", nullable = false, unique = true, length = 64)
    private String tokenHash;

    @Column(nullable = false, length = 30)
    private String provider;

    @Column(nullable = false, length = 255)
    private String issuer;

    @Column(nullable = false, length = 255)
    private String subject;

    @Column(nullable = false, length = 160)
    private String email;

    @Column(name = "display_name", length = 120)
    private String displayName;

    @Column(name = "picture_url", length = 512)
    private String pictureUrl;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    @Column(name = "consumed_at")
    private Instant consumedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected OAuthLinkChallenge() {}

    public OAuthLinkChallenge(
        String tokenHash,
        String provider,
        String issuer,
        String subject,
        String email,
        String displayName,
        String pictureUrl,
        Instant expiresAt
    ) {
        this.tokenHash = tokenHash;
        this.provider = provider;
        this.issuer = issuer;
        this.subject = subject;
        this.email = email;
        this.displayName = displayName;
        this.pictureUrl = pictureUrl;
        this.expiresAt = expiresAt;
        this.createdAt = Instant.now();
    }

    public boolean isValid(Instant now) {
        return consumedAt == null && expiresAt != null && expiresAt.isAfter(now);
    }

    public void consume() {
        this.consumedAt = Instant.now();
    }

    public Long getId() { return id; }
    public String getTokenHash() { return tokenHash; }
    public String getProvider() { return provider; }
    public String getIssuer() { return issuer; }
    public String getSubject() { return subject; }
    public String getEmail() { return email; }
    public String getDisplayName() { return displayName; }
    public String getPictureUrl() { return pictureUrl; }
    public Instant getExpiresAt() { return expiresAt; }
    public Instant getConsumedAt() { return consumedAt; }
}
