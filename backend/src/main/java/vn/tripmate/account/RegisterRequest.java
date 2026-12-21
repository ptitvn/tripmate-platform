package vn.tripmate.account;

import jakarta.validation.constraints.*;

public record RegisterRequest(
    @NotBlank @Size(min = 2, max = 80) String name,
    @NotBlank @Email @Size(max = 160) String email,
    @NotBlank @Size(min = 10, max = 72) String password,
    Boolean termsAccepted,
    @Size(max = 20) String termsVersion
) {
    public RegisterRequest(String name, String email, String password) {
        this(name, email, password, null, null);
    }
}
