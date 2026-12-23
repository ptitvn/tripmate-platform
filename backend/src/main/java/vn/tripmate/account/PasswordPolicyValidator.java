package vn.tripmate.account;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

/**
 * A5 Password Policy Validator:
 * - Minimum 10 characters, maximum 72 UTF-8 bytes (BCrypt limit — never silently truncates).
 * - Blocks common weak passwords from bundled resources/security/common-passwords.txt.
 * - Rejects password equal to user's email, email local-part, or full name.
 */
@Component
public class PasswordPolicyValidator {
    public static final int MIN_LENGTH = 10;
    public static final int MAX_UTF8_BYTES = 72;

    private final Set<String> commonPasswords;

    public PasswordPolicyValidator() {
        Set<String> loaded = new HashSet<>();
        try (InputStream is = getClass().getResourceAsStream("/security/common-passwords.txt")) {
            if (is != null) {
                try (BufferedReader br = new BufferedReader(new InputStreamReader(is, StandardCharsets.UTF_8))) {
                    String line;
                    while ((line = br.readLine()) != null) {
                        String t = line.trim().toLowerCase(Locale.ROOT);
                        if (!t.isEmpty() && !t.startsWith("#")) {
                            loaded.add(t);
                        }
                    }
                }
            }
        } catch (Exception ignored) {
            // Leave empty if missing — length & personal-info checks still apply
        }
        this.commonPasswords = Set.copyOf(loaded);
    }

    public void validate(String rawPassword, String email, String fullName) {
        if (rawPassword == null || rawPassword.codePointCount(0, rawPassword.length()) < MIN_LENGTH) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Mật khẩu phải có ít nhất " + MIN_LENGTH + " ký tự."
            );
        }
        if (rawPassword.getBytes(StandardCharsets.UTF_8).length > MAX_UTF8_BYTES) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Mật khẩu không được vượt quá " + MAX_UTF8_BYTES + " byte UTF-8 (giới hạn bảo mật BCrypt)."
            );
        }
        String lower = rawPassword.trim().toLowerCase(Locale.ROOT);
        if (commonPasswords.contains(lower)) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Mật khẩu này quá phổ biến và dễ đoán. Vui lòng chọn mật khẩu mạnh hơn."
            );
        }
        if (email != null && !email.isBlank()) {
            String normEmail = email.trim().toLowerCase(Locale.ROOT);
            int at = normEmail.indexOf('@');
            String localPart = at > 0 ? normEmail.substring(0, at) : normEmail;
            if (lower.equals(normEmail) || (localPart.length() >= 4 && lower.equals(localPart))) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Mật khẩu không được trùng với địa chỉ email của bạn."
                );
            }
        }
        if (fullName != null && fullName.trim().length() >= 4) {
            String normName = fullName.trim().toLowerCase(Locale.ROOT).replaceAll("\\s+", "");
            String compactPw = lower.replaceAll("\\s+", "");
            if (normName.length() >= 4 && compactPw.equals(normName)) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Mật khẩu không được trùng với họ tên của bạn."
                );
            }
        }
    }
}
