package vn.tripmate.community.entity;

import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Canonical 8 Community Violation Categories (Phase 17.1C Section 06).
 */
public enum ViolationCategory {
    SPAM_ADS("Spam và quảng cáo"),
    SCAM_FRAUD("Nội dung lừa đảo"),
    MISLEADING_INFO("Thông tin du lịch sai lệch"),
    OFFENSIVE_LANGUAGE("Ngôn từ xúc phạm"),
    INAPPROPRIATE_CONTENT("Nội dung không phù hợp"),
    PRIVACY_VIOLATION("Tiết lộ thông tin cá nhân"),
    COPYRIGHT_VIOLATION("Vi phạm bản quyền"),
    DANGEROUS_CONTENT("Nội dung nguy hiểm"),
    OTHER("Lý do khác");

    private final String labelVi;

    ViolationCategory(String labelVi) {
        this.labelVi = labelVi;
    }

    public String getLabelVi() {
        return labelVi;
    }

    public static ViolationCategory resolve(String rawCategory, String fallbackReason) {
        if (rawCategory != null && !rawCategory.isBlank()) {
            String norm = rawCategory.trim().toUpperCase(Locale.ROOT);
            for (ViolationCategory c : values()) {
                if (c.name().equals(norm)) return c;
            }
        }
        if (fallbackReason != null && !fallbackReason.isBlank()) {
            String r = fallbackReason.toLowerCase(Locale.ROOT);
            if (r.contains("spam") || r.contains("quảng cáo") || r.contains("sale")) return SPAM_ADS;
            if (r.contains("lừa đảo") || r.contains("scam") || r.contains("cọc")) return SCAM_FRAUD;
            if (r.contains("sai lệch") || r.contains("sai sự thật") || r.contains("giả")) return MISLEADING_INFO;
            if (r.contains("xúc phạm") || r.contains("chửi") || r.contains("thô tục")) return OFFENSIVE_LANGUAGE;
            if (r.contains("riêng tư") || r.contains("số điện thoại") || r.contains("cccd") || r.contains("cá nhân")) return PRIVACY_VIOLATION;
            if (r.contains("bản quyền") || r.contains("đạo")) return COPYRIGHT_VIOLATION;
            if (r.contains("nguy hiểm") || r.contains("bạo lực") || r.contains("chất cấm")) return DANGEROUS_CONTENT;
            if (r.contains("không phù hợp") || r.contains("phản cảm") || r.contains("nhạy cảm")) return INAPPROPRIATE_CONTENT;
        }
        return OTHER;
    }

    public static List<Map<String, String>> asOptionList() {
        return Arrays.stream(values())
            .map(v -> Map.of("code", v.name(), "label", v.labelVi))
            .toList();
    }
}
