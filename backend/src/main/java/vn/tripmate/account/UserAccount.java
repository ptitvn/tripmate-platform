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

    @Column(name = "last_active_at")
    private Instant lastActiveAt;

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

    public void updateProfile(String name, String city, String bio, String language, String currency, Boolean profilePublic) {
        if (name != null && !name.isBlank()) {
            this.name = name.strip();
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

    public void touchLastActive(Instant now) {
        this.lastActiveAt = now;
    }

    public void changePasswordHash(String newPasswordHash) {
        this.passwordHash = newPasswordHash;
        this.updatedAt = Instant.now();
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
    public Instant getLastActiveAt() { return lastActiveAt; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
