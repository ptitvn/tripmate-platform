package vn.tripmate.account;

import java.time.Instant;

public record UserDto(
    Long id,
    String name,
    String fullName,
    String email,
    String role,
    String status,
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
            u.getCreatedAt()
        );
    }
}
