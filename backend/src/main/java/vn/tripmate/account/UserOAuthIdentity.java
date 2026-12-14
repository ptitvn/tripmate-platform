package vn.tripmate.account;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(
    name = "user_oauth_identities",
    uniqueConstraints = {
        @UniqueConstraint(name = "uk_oauth_provider_issuer_subject", columnNames = {"provider", "issuer", "subject"}),
        @UniqueConstraint(name = "uk_oauth_user_provider", columnNames = {"user_id", "provider"})
    }
)
public class UserOAuthIdentity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(nullable = false, length = 30)
    private String provider;

    @Column(nullable = false, length = 255)
    private String issuer;

    @Column(nullable = false, length = 255)
    private String subject;

    @Column(length = 160)
    private String email;

    @Column(name = "email_verified", nullable = false)
    private boolean emailVerified;

    @Column(name = "picture_url", length = 512)
    private String pictureUrl;

    @Column(name = "linked_at", nullable = false, updatable = false)
    private Instant linkedAt;

    @Column(name = "last_login_at")
    private Instant lastLoginAt;

    protected UserOAuthIdentity() {}

    public UserOAuthIdentity(
        Long userId,
        String provider,
        String issuer,
        String subject,
        String email,
        boolean emailVerified,
        String pictureUrl
    ) {
        this.userId = userId;
        this.provider = provider;
        this.issuer = issuer;
        this.subject = subject;
        this.email = email;
        this.emailVerified = emailVerified;
        this.pictureUrl = pictureUrl;
        Instant now = Instant.now();
        this.linkedAt = now;
        this.lastLoginAt = now;
    }

    public void touchLogin(String email, String pictureUrl) {
        if (email != null && !email.isBlank()) this.email = email;
        if (pictureUrl != null && !pictureUrl.isBlank()) this.pictureUrl = pictureUrl;
        this.lastLoginAt = Instant.now();
    }

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public String getProvider() { return provider; }
    public String getIssuer() { return issuer; }
    public String getSubject() { return subject; }
    public String getEmail() { return email; }
    public boolean isEmailVerified() { return emailVerified; }
    public String getPictureUrl() { return pictureUrl; }
    public Instant getLinkedAt() { return linkedAt; }
    public Instant getLastLoginAt() { return lastLoginAt; }
}
