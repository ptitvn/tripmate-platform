package vn.tripmate.account;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "app_users", uniqueConstraints = @UniqueConstraint(name = "uk_user_email", columnNames = "email"))
public class UserAccount {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 80)
    private String name;

    @Column(nullable = false, length = 160)
    private String email;

    @Column(name = "password_hash", nullable = false, length = 100)
    private String passwordHash;

    @Column(nullable = false, length = 20)
    private String role = "USER";

    @Column(nullable = false, length = 20)
    private String status = "ACTIVE";

    @Column(length = 100)
    private String city;

    @Column(length = 300)
    private String bio;

    @Column(nullable = false, length = 10)
    private String language = "vi";

    @Column(nullable = false, length = 10)
    private String currency = "VND";

    @Column(name = "profile_public", nullable = false)
    private boolean profilePublic = false;

    @Column(name = "avatar_url", length = 512)
    private String avatarUrl;

    @Column(name = "auth_provider", nullable = false, length = 30)
    private String authProvider = "LOCAL";

    @Column(name = "has_password", nullable = false)
    private boolean hasPassword = true;

    @Column(name = "profile_customized", nullable = false)
    private boolean profileCustomized = false;

    @Column(name = "last_active_at")
    private Instant lastActiveAt;

    @Column(name = "email_verified", nullable = false)
    private boolean emailVerified = true;

    @Column(name = "email_verified_at")
    private Instant emailVerifiedAt;

    @Column(name = "failed_login_attempts", nullable = false)
    private int failedLoginAttempts = 0;

    @Column(name = "locked_until")
    private Instant lockedUntil;

    @Column(name = "password_changed_at")
    private Instant passwordChangedAt;

    @Column(name = "terms_accepted_at")
    private Instant termsAcceptedAt;

    @Column(name = "terms_version", length = 20)
    private String termsVersion;

    @Column(name = "analytics_consent", nullable = false, length = 16)
    private String analyticsConsent = "UNSET";

    @Column(name = "anonymized_at")
    private Instant anonymizedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected UserAccount() {}

    public UserAccount(String name, String email, String passwordHash) {
        this.name = name;
        this.email = email;
        this.passwordHash = passwordHash;
        this.role = "USER";
        this.status = "ACTIVE";
    }

    public static UserAccount createAdmin(String name, String email, String passwordHash) {
        UserAccount u = new UserAccount(name, email, passwordHash);
        u.role = "ADMIN";
        u.status = "ACTIVE";
        return u;
    }

    public static UserAccount createOAuthUser(String name, String email, String randomEncodedPassword, String provider, String avatarUrl) {
        UserAccount u = new UserAccount(name, email, randomEncodedPassword);
        u.role = "USER";
        u.status = "ACTIVE";
        u.authProvider = provider != null && !provider.isBlank() ? provider : "GOOGLE";
        u.hasPassword = false;
        u.profileCustomized = false;
        u.emailVerified = true;
        u.emailVerifiedAt = Instant.now();
        u.avatarUrl = avatarUrl != null && !avatarUrl.isBlank() ? avatarUrl.strip() : null;
        return u;
    }

    public void updateProfile(String name, String city, String bio, String language, String currency, Boolean profilePublic) {
        updateProfile(name, city, bio, language, currency, profilePublic, null);
    }

    public void updateProfile(String name, String city, String bio, String language, String currency, Boolean profilePublic, String avatarUrl) {
        if (name != null && !name.isBlank()) {
            this.name = name.strip();
            this.profileCustomized = true;
        }
        if (avatarUrl != null) {
            this.avatarUrl = avatarUrl.strip().isEmpty() ? null : avatarUrl.strip();
            this.profileCustomized = true;
        }
        if (city != null) {
            this.city = city.strip().isEmpty() ? null : city.strip();
        }
        if (bio != null) {
            this.bio = bio.strip().isEmpty() ? null : bio.strip();
        }
        if (language != null && !language.isBlank()) {
            this.language = language.strip();
        }
        if (currency != null && !currency.isBlank()) {
            this.currency = currency.strip().toUpperCase(java.util.Locale.ROOT);
        }
        if (profilePublic != null) {
            this.profilePublic = profilePublic;
        }
        this.updatedAt = Instant.now();
    }

    public void syncOAuthProfileIfNotCustomized(String providerName, String pictureUrl) {
        if (this.profileCustomized) {
            return;
        }
        if ((this.avatarUrl == null || this.avatarUrl.isBlank()) && pictureUrl != null && !pictureUrl.isBlank()) {
            this.avatarUrl = pictureUrl.strip();
        }
        if ((this.name == null || this.name.isBlank()) && providerName != null && !providerName.isBlank()) {
            this.name = providerName.strip();
        }
        this.updatedAt = Instant.now();
    }

    public void markOAuthLinked(String provider) {
        String p = (provider == null || provider.isBlank()) ? "GOOGLE" : provider.toUpperCase(java.util.Locale.ROOT);
        if (this.hasPassword) {
            this.authProvider = "LOCAL+" + p;
        } else {
            this.authProvider = p;
        }
        this.updatedAt = Instant.now();
    }

    public void touchLastActive(Instant now) {
        this.lastActiveAt = now;
    }

    public void changePasswordHash(String newPasswordHash) {
        this.passwordHash = newPasswordHash;
        this.hasPassword = true;
        if ("GOOGLE".equalsIgnoreCase(this.authProvider)) {
            this.authProvider = "LOCAL+GOOGLE";
        }
        Instant now = Instant.now();
        this.passwordChangedAt = now;
        this.updatedAt = now;
    }

    public void setEmailVerified(boolean verified) {
        this.emailVerified = verified;
        this.emailVerifiedAt = verified ? Instant.now() : null;
        this.updatedAt = Instant.now();
    }

    public void markEmailVerified() {
        this.emailVerified = true;
        this.emailVerifiedAt = Instant.now();
        this.updatedAt = Instant.now();
    }

    public boolean isLocked(Instant now) {
        return this.lockedUntil != null && this.lockedUntil.isAfter(now);
    }

    public void recordFailedLogin(int maxAttempts, Instant lockUntilIfReached) {
        if (this.lockedUntil != null && !this.lockedUntil.isAfter(Instant.now())) {
            this.failedLoginAttempts = 0;
            this.lockedUntil = null;
        }
        this.failedLoginAttempts += 1;
        if (this.failedLoginAttempts >= maxAttempts) {
            this.lockedUntil = lockUntilIfReached;
        }
        this.updatedAt = Instant.now();
    }

    public void clearLoginFailures() {
        this.failedLoginAttempts = 0;
        this.lockedUntil = null;
        this.updatedAt = Instant.now();
    }

    public void acceptTerms(String version) {
        this.termsAcceptedAt = Instant.now();
        this.termsVersion = version != null && !version.isBlank() ? version.strip() : "2026-12";
        this.updatedAt = Instant.now();
    }

    public void updateAnalyticsConsent(String consent) {
        String norm = consent == null ? "UNSET" : consent.strip().toUpperCase(java.util.Locale.ROOT);
        if ("GRANTED".equals(norm) || "DENIED".equals(norm) || "UNSET".equals(norm)) {
            this.analyticsConsent = norm;
            this.updatedAt = Instant.now();
        }
    }

    public void anonymizeAccount(String dummyPasswordHash) {
        Instant now = Instant.now();
        this.name = "Tài khoản đã xóa";
        this.email = "deleted-" + this.id + "-" + Long.toHexString(now.toEpochMilli()) + "@anonymized.invalid";
        this.passwordHash = dummyPasswordHash;
        this.hasPassword = false;
        this.city = null;
        this.bio = null;
        this.avatarUrl = null;
        this.profilePublic = false;
        this.profileCustomized = true;
        this.status = "ANONYMIZED";
        this.authProvider = "ANONYMIZED";
        this.emailVerified = false;
        this.emailVerifiedAt = null;
        this.failedLoginAttempts = 0;
        this.lockedUntil = null;
        this.passwordChangedAt = now;
        this.anonymizedAt = now;
        this.updatedAt = now;
    }

    public void changeStatus(String newStatus) {
        this.status = newStatus;
        this.updatedAt = Instant.now();
    }

    public void changeRole(String newRole) {
        this.role = newRole;
        this.updatedAt = Instant.now();
    }

    public boolean isActive() {
        return "ACTIVE".equalsIgnoreCase(this.status);
    }

    @PrePersist
    protected void onCreate() {
        Instant now = Instant.now();
        if (this.createdAt == null) this.createdAt = now;
        this.updatedAt = now;
        if (this.status == null || this.status.isBlank()) this.status = "ACTIVE";
        if (this.role == null || this.role.isBlank()) this.role = "USER";
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getFullName() { return name; }
    public String getEmail() { return email; }
    public String getPasswordHash() { return passwordHash; }
    public String getRole() { return role; }
    public String getStatus() { return status; }
    public String getCity() { return city; }
    public String getBio() { return bio; }
    public String getLanguage() { return language; }
    public String getCurrency() { return currency; }
    public boolean isProfilePublic() { return profilePublic; }
    public String getAvatarUrl() { return avatarUrl; }
    public String getAuthProvider() { return authProvider; }
    public boolean isHasPassword() { return hasPassword; }
    public boolean isProfileCustomized() { return profileCustomized; }
    public Instant getLastActiveAt() { return lastActiveAt; }
    public boolean isEmailVerified() { return emailVerified; }
    public Instant getEmailVerifiedAt() { return emailVerifiedAt; }
    public int getFailedLoginAttempts() { return failedLoginAttempts; }
    public Instant getLockedUntil() { return lockedUntil; }
    public Instant getPasswordChangedAt() { return passwordChangedAt; }
    public Instant getTermsAcceptedAt() { return termsAcceptedAt; }
    public String getTermsVersion() { return termsVersion; }
    public String getAnalyticsConsent() { return analyticsConsent; }
    public Instant getAnonymizedAt() { return anonymizedAt; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
