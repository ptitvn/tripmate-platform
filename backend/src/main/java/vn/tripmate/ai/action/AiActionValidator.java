package vn.tripmate.ai.action;

import org.springframework.stereotype.Component;
import vn.tripmate.ai.action.AiActionDtos.*;
import vn.tripmate.finance.dto.Phase06bFinanceDtos.BudgetSummaryDto;
import vn.tripmate.trip.dto.Phase04TripDtos.*;
import vn.tripmate.utilities.dto.Phase06cDtos.ChecklistBoardDto;
import vn.tripmate.utilities.dto.Phase06cDtos.ChecklistItemFullDto;

import java.text.Normalizer;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Component
public class AiActionValidator {
    private static final DateTimeFormatter HH_MM = DateTimeFormatter.ofPattern("HH:mm");

    public record ValidatedChecklistResult(
        List<ChecklistProposalItemDto> items,
        List<String> warnings
    ) {}

    public record ValidatedActivityResult(
        ActivityProposalPayloadDto activity,
        List<String> warnings
    ) {}

    public ValidatedChecklistResult validateChecklistProposal(
        ChecklistBoardDto existingBoard,
        List<String> rawTitles
    ) {
        Set<String> existingNorm = new HashSet<>();
        if (existingBoard != null && existingBoard.items() != null) {
            for (ChecklistItemFullDto item : existingBoard.items()) {
                existingNorm.add(normalize(item.title()));
            }
        }

        List<ChecklistProposalItemDto> validated = new ArrayList<>();
        List<String> warnings = new ArrayList<>();
        Set<String> seenInBatch = new HashSet<>();

        for (String raw : rawTitles) {
            if (raw == null || raw.isBlank()) continue;
            String clean = capitalizeFirst(raw.trim());
            if (clean.length() > 120) clean = clean.substring(0, 120).trim();
            String norm = normalize(clean);
            if (norm.isBlank() || !seenInBatch.add(norm)) continue;

            boolean dup = existingNorm.contains(norm);
            if (dup) {
                warnings.add("Mục \"" + clean + "\" đã tồn tại trong checklist của chuyến đi (mặc định bỏ chọn để tránh trùng).");
            }
            validated.add(new ChecklistProposalItemDto(
                clean,
                inferChecklistCategory(norm),
                1,
                inferChecklistPriority(norm),
                dup,
                !dup
            ));
            if (validated.size() >= 10) break;
        }

        return new ValidatedChecklistResult(validated, warnings);
    }

    public ValidatedActivityResult validateActivityProposal(
        TripItineraryViewDto itinerary,
        BudgetSummaryDto budget,
        int requestedDayNumber,
        String startTimeStr,
        String endTimeStr,
        String title,
        String placeName,
        String category,
        long estimatedCostVnd,
        String notes
    ) {
        List<TripDayViewDto> days = itinerary.days() != null ? itinerary.days() : List.of();
        int maxDays = Math.max(1, days.isEmpty() ? itinerary.trip().durationDays() : days.size());
        int dayNumber = Math.max(1, Math.min(requestedDayNumber, maxDays));

        TripDayViewDto dayView = days.stream()
            .filter(d -> d.dayNumber() == dayNumber)
            .findFirst()
            .orElse(null);

        LocalTime start = parseTimeOrDefault(startTimeStr, LocalTime.of(15, 0));
        LocalTime end = parseTimeOrDefault(endTimeStr, start.plusMinutes(90));
        if (!end.isAfter(start)) {
            end = start.plusMinutes(90);
            if (end.isBefore(start)) end = LocalTime.of(23, 30);
        }

        String safeTitle = title != null && !title.isBlank() ? title.trim() : "Hoạt động tham quan";
        if (safeTitle.length() > 120) safeTitle = safeTitle.substring(0, 120);
        String safePlace = placeName != null && !placeName.isBlank() ? placeName.trim() : safeTitle;
        if (safePlace.length() > 150) safePlace = safePlace.substring(0, 150);
        String safeCat = category != null && !category.isBlank() ? category.trim() : inferActivityCategory(normalize(safeTitle));
        long safeCost = Math.max(0L, estimatedCostVnd);

        boolean timeConflict = false;
        boolean lockedConflict = false;
        boolean duplicateActivity = false;
        List<String> warnings = new ArrayList<>();

        String normTitle = normalize(safeTitle);
        String normPlace = normalize(safePlace);

        if (dayView != null && dayView.activities() != null) {
            for (TripActivityItemDto act : dayView.activities()) {
                String existTitle = normalize(act.title());
                String existPlace = normalize(act.placeName());
                if ((!normTitle.isBlank() && existTitle.equals(normTitle))
                    || (!normPlace.isBlank() && existPlace.equals(normPlace))) {
                    duplicateActivity = true;
                    warnings.add("Hoạt động \"" + act.title() + "\" đã có trong Ngày " + dayNumber + ".");
                }

                LocalTime actStart = parseTimeOrNull(act.startTime());
                LocalTime actEnd = parseTimeOrNull(act.endTime());
                if (actStart != null) {
                    if (actEnd == null || !actEnd.isAfter(actStart)) {
                        actEnd = actStart.plusMinutes(Math.max(30, act.durationMinutes()));
                    }
                    if (overlaps(start, end, actStart, actEnd)) {
                        timeConflict = true;
                        if (act.locked()) {
                            lockedConflict = true;
                            warnings.add("Xung đột với hoạt động ĐÃ KHÓA \"" + act.title() + "\" ("
                                + formatTime(actStart) + "–" + formatTime(actEnd) + "). Hãy đổi khung giờ khác.");
                        } else {
                            warnings.add("Trùng khung giờ với \"" + act.title() + "\" ("
                                + formatTime(actStart) + "–" + formatTime(actEnd) + ").");
                        }
                    }
                }
            }
        }

        if (budget != null && budget.totalBudgetVnd() > 0 && safeCost > 0) {
            long projected = budget.actualExpensesVnd() + safeCost;
            if (projected > budget.totalBudgetVnd()) {
                warnings.add("Chi phí dự kiến (" + safeCost + " ₫) có thể làm tổng chi vượt ngân sách nhóm.");
            }
        }

        String dateStr = (dayView != null && dayView.date() != null)
            ? dayView.date().toString()
            : (itinerary.trip().startDate() != null ? itinerary.trip().startDate().plusDays(dayNumber - 1L).toString() : null);

        String estimationNote = "Địa chỉ, giờ mở cửa và chi phí là ước tính tham khảo — vui lòng kiểm tra thực tế trên bản đồ.";

        ActivityProposalPayloadDto dto = new ActivityProposalPayloadDto(
            dayNumber,
            dateStr,
            formatTime(start),
            formatTime(end),
            safeTitle,
            safePlace,
            safeCat,
            safeCost,
            notes != null ? notes.trim() : "",
            timeConflict,
            lockedConflict,
            duplicateActivity,
            estimationNote
        );

        return new ValidatedActivityResult(dto, warnings);
    }

    /**
     * Tìm khung giờ trống không trùng với bất kỳ hoạt động nào (bao gồm hoạt động đã khóa).
     */
    public LocalTime[] findBestFreeSlot(TripDayViewDto dayView, String preferredPeriod, int durationMinutes) {
        int dur = Math.max(30, Math.min(durationMinutes, 240));
        List<LocalTime> candidates;
        if ("morning".equals(preferredPeriod)) {
            candidates = List.of(LocalTime.of(8, 30), LocalTime.of(9, 30), LocalTime.of(10, 0), LocalTime.of(10, 30));
        } else if ("evening".equals(preferredPeriod)) {
            candidates = List.of(LocalTime.of(18, 30), LocalTime.of(19, 30), LocalTime.of(20, 0));
        } else if ("after_lunch".equals(preferredPeriod)) {
            candidates = List.of(LocalTime.of(13, 30), LocalTime.of(14, 0), LocalTime.of(14, 30));
        } else {
            candidates = List.of(LocalTime.of(15, 0), LocalTime.of(14, 0), LocalTime.of(16, 0), LocalTime.of(10, 0), LocalTime.of(19, 0));
        }

        for (LocalTime start : candidates) {
            LocalTime end = start.plusMinutes(dur);
            if (!hasAnyOverlap(dayView, start, end)) {
                return new LocalTime[]{start, end};
            }
        }
        LocalTime fallback = candidates.getFirst();
        return new LocalTime[]{fallback, fallback.plusMinutes(dur)};
    }

    private boolean hasAnyOverlap(TripDayViewDto dayView, LocalTime start, LocalTime end) {
        if (dayView == null || dayView.activities() == null) return false;
        for (TripActivityItemDto act : dayView.activities()) {
            LocalTime s = parseTimeOrNull(act.startTime());
            if (s == null) continue;
            LocalTime e = parseTimeOrNull(act.endTime());
            if (e == null || !e.isAfter(s)) e = s.plusMinutes(Math.max(30, act.durationMinutes()));
            if (overlaps(start, end, s, e)) return true;
        }
        return false;
    }

    private static boolean overlaps(LocalTime s1, LocalTime e1, LocalTime s2, LocalTime e2) {
        return s1.isBefore(e2) && s2.isBefore(e1);
    }

    public static LocalTime parseTimeOrNull(String raw) {
        if (raw == null || raw.isBlank()) return null;
        try {
            String t = raw.trim();
            if (t.length() == 4 && t.charAt(1) == ':') t = "0" + t;
            return LocalTime.parse(t.substring(0, 5), HH_MM);
        } catch (Exception ex) {
            return null;
        }
    }

    private static LocalTime parseTimeOrDefault(String raw, LocalTime def) {
        LocalTime parsed = parseTimeOrNull(raw);
        return parsed != null ? parsed : def;
    }

    public static String formatTime(LocalTime t) {
        return HH_MM.format(t);
    }

    private static String inferChecklistCategory(String norm) {
        if (norm.contains("ao mua") || norm.contains("ao khoac") || norm.contains("khan choang") || norm.contains("o du")) {
            return "Đồ dùng thời tiết lạnh";
        }
        if (norm.contains("kem chong nang") || norm.contains("kinh ram") || norm.contains("do boi") || norm.contains("dep")) {
            return "Đồ dùng đi biển";
        }
        if (norm.contains("sac") || norm.contains("pin du phong") || norm.contains("tai nghe")) {
            return "Sạc và phụ kiện";
        }
        if (norm.contains("thuoc") || norm.contains("bang ca nhan") || norm.contains("y te")) {
            return "Đồ dùng y tế";
        }
        if (norm.contains("cccd") || norm.contains("ho chieu") || norm.contains("ve may bay") || norm.contains("giay to")) {
            return "Giấy tờ cá nhân";
        }
        if (norm.contains("ban chai") || norm.contains("sua rua mat") || norm.contains("khan mat")) {
            return "Đồ vệ sinh cá nhân";
        }
        if (norm.contains("ao ") || norm.contains("quan ") || norm.contains("giay")) {
            return "Quần áo";
        }
        return "Vật dụng khác";
    }

    private static String inferChecklistPriority(String norm) {
        if (norm.contains("cccd") || norm.contains("ho chieu") || norm.contains("thuoc") || norm.contains("ao mua") || norm.contains("sac")) {
            return "ESSENTIAL";
        }
        return "RECOMMENDED";
    }

    private static String inferActivityCategory(String norm) {
        if (norm.contains("ca phe") || norm.contains("cafe") || norm.contains("an ") || norm.contains("nha hang") || norm.contains("lau")) {
            return "Ăn uống";
        }
        if (norm.contains("shopping") || norm.contains("mua sam") || norm.contains("cho dem")) {
            return "Mua sắm";
        }
        if (norm.contains("nghi ngoi") || norm.contains("nghi trua") || norm.contains("spa")) {
            return "Nghỉ ngơi";
        }
        return "Tham quan";
    }

    private static String capitalizeFirst(String s) {
        if (s.isEmpty()) return s;
        return Character.toUpperCase(s.charAt(0)) + s.substring(1);
    }

    public static String normalize(String input) {
        if (input == null) return "";
        String nfd = Normalizer.normalize(input, Normalizer.Form.NFD);
        return nfd.replaceAll("\\p{M}+", "")
            .replace('đ', 'd')
            .replace('Đ', 'D')
            .toLowerCase(Locale.ROOT)
            .replaceAll("\\s+", " ")
            .trim();
    }
}
