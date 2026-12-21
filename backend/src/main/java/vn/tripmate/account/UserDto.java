package vn.tripmate.account;

import java.time.Instant;

public record UserDto(
    Long id,
    String name,
    String fullName,
    String email,
    String role,
    String status,
    String city,
    String bio,
    String language,
    String currency,
    boolean profilePublic,
    String avatarUrl,
    String authProvider,
    boolean hasPassword,
    boolean emailVerified,
    String termsVersion,
    String analyticsConsent,
    Instant createdAt
) {
    public static UserDto from(UserAccount u) {
        return new UserDto(
            u.getId(),
            u.getName(),
            u.getFullName(),
            u.getEmail(),
            u.getRole(),
            u.getStatus(),
            u.getCity(),
            u.getBio(),
            u.getLanguage(),
            u.getCurrency(),
            u.isProfilePublic(),
            u.getAvatarUrl(),
            u.getAuthProvider(),
            u.isHasPassword(),
            u.isEmailVerified(),
            u.getTermsVersion(),
            u.getAnalyticsConsent(),
            u.getCreatedAt()
        );
    }
}
