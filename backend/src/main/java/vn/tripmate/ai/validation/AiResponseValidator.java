package vn.tripmate.ai.validation;

import org.springframework.boot.json.JsonParserFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import vn.tripmate.ai.dto.BudgetBreakdownDto;
import vn.tripmate.ai.dto.TravelOptionDto;
import vn.tripmate.ai.dto.TravelPreferencesRequest;
import vn.tripmate.exception.BusinessException;

import java.util.*;

@Component
public class AiResponseValidator {

    public record ValidatedAiPayload(
        String destination,
        List<TravelOptionDto> options,
        boolean budgetExceeded,
        String budgetWarning
    ) {}

    public ValidatedAiPayload parseAndValidate(String rawText, TravelPreferencesRequest req, int durationDays) {
        if (rawText == null || rawText.isBlank()) {
            throw new BusinessException(HttpStatus.BAD_GATEWAY, "AI_INVALID_JSON", "AI trả về nội dung rỗng.");
        }

        String cleaned = stripMarkdownFences(rawText);
        Map<String, Object> root;
        try {
            root = JsonParserFactory.getJsonParser().parseMap(cleaned);
        } catch (Exception ex) {
            throw new BusinessException(HttpStatus.BAD_GATEWAY, "AI_INVALID_JSON", "Phản hồi AI không đúng định dạng JSON hợp lệ.");
        }

        Object optionsObj = root.get("options");
        if (!(optionsObj instanceof List<?> rawList) || rawList.size() != 3) {
            throw new BusinessException(
                HttpStatus.BAD_GATEWAY,
                "AI_INVALID_OPTIONS_COUNT",
                "AI không trả về đúng 3 phương án du lịch theo yêu cầu."
            );
        }

        String resolvedDest = str(root.get("destination"));
        if (resolvedDest.isEmpty()) {
            resolvedDest = (req.destination() != null && !req.destination().isBlank())
                ? req.destination().strip()
                : "Điểm đến đề xuất tại Việt Nam";
        }

        int travelers = Math.max(1, req.travelerCount());
        long requestedBudget = req.resolveEffectiveTotalBudget();

        Set<String> seenIds = new HashSet<>();
        Set<String> seenTitles = new HashSet<>();
        List<TravelOptionDto> validated = new ArrayList<>(3);
        int overBudgetCount = 0;

        for (int i = 0; i < rawList.size(); i++) {
            if (!(rawList.get(i) instanceof Map<?, ?> m)) {
                throw new BusinessException(HttpStatus.BAD_GATEWAY, "AI_INVALID_OPTION", "Cấu trúc phương án AI không hợp lệ.");
            }

            String optionId = str(m.get("optionId"));
            if (optionId.isEmpty() || !seenIds.add(optionId)) {
                optionId = "opt-" + (i + 1);
                seenIds.add(optionId);
            }

            String title = slice(str(m.get("title")), 120);
            if (title.isEmpty()) {
                throw new BusinessException(HttpStatus.BAD_GATEWAY, "AI_INVALID_OPTION", "Phương án AI bị thiếu tiêu đề.");
            }
            if (!seenTitles.add(title.toLowerCase(Locale.ROOT))) {
                throw new BusinessException(HttpStatus.BAD_GATEWAY, "AI_DUPLICATE_OPTIONS", "AI trả về các phương án trùng lặp nội dung.");
            }

            String description = slice(str(m.get("description")), 600);
            String travelStyle = slice(str(m.get("travelStyle")), 80);
            String pace = slice(str(m.get("pace")), 40);
            String restLevel = slice(str(m.get("restLevel")), 80);

            BudgetBreakdownDto breakdown = parseBreakdown(m.get("budgetBreakdown"));
            // Backend ALWAYS recalculates total and per-person from integer VND items
            long totalCost = breakdown.total();
            long perPersonCost = Math.round((double) totalCost / travelers);

            List<String> warnings = new ArrayList<>(strList(m.get("warnings"), 5, 220));
            if (requestedBudget > 0 && totalCost > requestedBudget) {
                overBudgetCount++;
                long diff = totalCost - requestedBudget;
                warnings.add(0, String.format("Chi phí ước tính vượt ngân sách đề xuất khoảng %,d VND — cân nhắc giảm hạng phòng hoặc điều chỉnh lịch trình.", diff));
            }
            if (warnings.isEmpty()) {
                warnings.add("Chi phí và thời gian chỉ mang tính ước tính tham khảo; vui lòng kiểm tra thực tế trước khi đặt dịch vụ.");
            }

            List<String> dailyOverview = strList(m.get("dailyOverview"), Math.max(durationDays, 1), 240);
            if (dailyOverview.isEmpty()) {
                dailyOverview = List.of("Lịch trình tóm tắt " + durationDays + " ngày tại " + resolvedDest);
            }

            validated.add(new TravelOptionDto(
                optionId,
                title,
                description.isEmpty() ? "Phương án du lịch cá nhân hóa theo sở thích của bạn." : description,
                travelStyle.isEmpty() ? "Cá nhân hóa" : travelStyle,
                pace.isEmpty() ? (req.pace() != null && !req.pace().isBlank() ? req.pace() : "Cân bằng") : pace,
                restLevel.isEmpty() ? "Cân đối giữa tham quan và nghỉ ngơi" : restLevel,
                strList(m.get("highlights"), 6, 160),
                totalCost,
                perPersonCost,
                breakdown,
                strList(m.get("suggestedActivities"), 10, 180),
                dailyOverview,
                strList(m.get("advantages"), 5, 180),
                strList(m.get("tradeOffs"), 5, 180),
                strList(m.get("matchingReasons"), 5, 200),
                warnings
            ));
        }

        boolean budgetExceeded = requestedBudget > 0 && overBudgetCount > 0;
        String budgetWarning = null;
        if (budgetExceeded) {
            budgetWarning = overBudgetCount == 3
                ? "Cả 3 phương án đều có chi phí ước tính cao hơn ngân sách bạn nhập. Bạn có thể tăng ngân sách, rút ngắn số ngày hoặc đổi loại lưu trú."
                : "Có " + overBudgetCount + "/3 phương án vượt ngân sách dự kiến. Hãy xem bảng so sánh chi phí để chọn phương án phù hợp.";
        }

        return new ValidatedAiPayload(slice(resolvedDest, 160), validated, budgetExceeded, budgetWarning);
    }

    private BudgetBreakdownDto parseBreakdown(Object obj) {
        if (!(obj instanceof Map<?, ?> m)) {
            throw new BusinessException(HttpStatus.BAD_GATEWAY, "AI_MISSING_BUDGET", "Phương án AI thiếu bảng phân bổ chi phí.");
        }
        return new BudgetBreakdownDto(
            nonNegLong(m.get("accommodation")),
            nonNegLong(m.get("transportation")),
            nonNegLong(m.get("food")),
            nonNegLong(m.get("attractions")),
            nonNegLong(m.get("entertainment")),
            nonNegLong(m.get("shopping")),
            nonNegLong(m.get("other")),
            nonNegLong(m.get("reserve"))
        );
    }

    private static long nonNegLong(Object val) {
        if (val == null) return 0L;
        long n;
        if (val instanceof Number num) {
            n = Math.round(num.doubleValue());
        } else {
            String digits = String.valueOf(val).replaceAll("[^0-9-]", "");
            if (digits.isEmpty()) return 0L;
            try {
                n = Long.parseLong(digits);
            } catch (NumberFormatException e) {
                return 0L;
            }
        }
        if (n < 0) {
            throw new BusinessException(HttpStatus.BAD_GATEWAY, "AI_NEGATIVE_COST", "AI trả về khoản chi phí âm không hợp lệ.");
        }
        return n;
    }

    private static String stripMarkdownFences(String raw) {
        String s = raw.strip();
        if (s.startsWith("```")) {
            s = s.replaceFirst("(?i)^```(?:json)?\\s*", "").replaceFirst("\\s*```$", "").strip();
        }
        int firstBrace = s.indexOf('{');
        int lastBrace = s.lastIndexOf('}');
        if (firstBrace >= 0 && lastBrace > firstBrace) {
            return s.substring(firstBrace, lastBrace + 1);
        }
        return s;
    }

    private static String str(Object o) {
        return o == null ? "" : String.valueOf(o).strip();
    }

    private static String slice(String s, int max) {
        return s.length() <= max ? s : s.substring(0, max);
    }

    private static List<String> strList(Object o, int maxItems, int maxLen) {
        if (!(o instanceof List<?> list)) return List.of();
        List<String> out = new ArrayList<>();
        for (Object item : list) {
            if (out.size() >= maxItems) break;
            String v = slice(str(item), maxLen);
            if (!v.isEmpty()) out.add(v);
        }
        return out;
    }
}
