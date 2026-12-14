package vn.tripmate.finance.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import vn.tripmate.exception.BusinessException;
import vn.tripmate.finance.dto.Phase06bFinanceDtos.SplitParticipantInput;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

/**
 * Deterministic Java Group Expense Splitting Engine (T065).
 * Pure integer VND (long) arithmetic — zero floating-point drift, zero LLM calls.
 * Remainder distribution is deterministic by ascending memberId.
 */
@Component
public class ExpenseSplitEngine {

    public record ComputedSplit(
        Long memberId,
        long owedAmountVnd,
        Integer percentageBps,
        Integer shares
    ) {}

    public List<ComputedSplit> compute(
        long totalAmountVnd,
        String rawSplitMethod,
        List<SplitParticipantInput> inputs,
        Set<Long> validTripMemberIds
    ) {
        if (totalAmountVnd <= 0) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_EXPENSE_AMOUNT", "Số tiền khoản chi phải lớn hơn 0 VND.");
        }
        if (inputs == null || inputs.isEmpty()) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "EMPTY_PARTICIPANTS", "Phải chọn ít nhất một thành viên tham gia chia tiền.");
        }
        String method = normalizeMethod(rawSplitMethod);

        // Validate unique & valid trip members, sorted deterministically by ascending memberId
        Map<Long, SplitParticipantInput> byMember = new TreeMap<>();
        for (SplitParticipantInput in : inputs) {
            if (in == null || in.memberId() == null) {
                throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_MEMBER", "Thiếu mã thành viên tham gia chia tiền.");
            }
            if (!validTripMemberIds.contains(in.memberId())) {
                throw new BusinessException(HttpStatus.BAD_REQUEST, "MEMBER_NOT_IN_TRIP", "Thành viên #" + in.memberId() + " không thuộc chuyến đi này.");
            }
            if (byMember.putIfAbsent(in.memberId(), in) != null) {
                throw new BusinessException(HttpStatus.BAD_REQUEST, "DUPLICATE_PARTICIPANT", "Thành viên #" + in.memberId() + " bị trùng trong danh sách chia tiền.");
            }
        }

        List<SplitParticipantInput> sorted = new ArrayList<>(byMember.values());
        List<ComputedSplit> result = switch (method) {
            case "EQUAL" -> splitEqual(totalAmountVnd, sorted);
            case "EXACT_AMOUNT" -> splitExact(totalAmountVnd, sorted);
            case "PERCENTAGE" -> splitPercentage(totalAmountVnd, sorted);
            case "SHARES" -> splitShares(totalAmountVnd, sorted);
            default -> throw new BusinessException(HttpStatus.BAD_REQUEST, "UNSUPPORTED_SPLIT_METHOD", "Phương thức chia tiền không hợp lệ: " + rawSplitMethod);
        };

        // Invariant check: sum(owed) == totalAmountVnd and no negative amounts
        long sum = 0L;
        for (ComputedSplit s : result) {
            if (s.owedAmountVnd() < 0) {
                throw new BusinessException(HttpStatus.BAD_REQUEST, "NEGATIVE_SPLIT", "Số tiền chia không được âm.");
            }
            sum += s.owedAmountVnd();
        }
        if (sum != totalAmountVnd) {
            throw new IllegalStateException("Split invariant violated: sum=" + sum + " != total=" + totalAmountVnd);
        }
        return result;
    }

    private String normalizeMethod(String raw) {
        if (raw == null || raw.isBlank()) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "SPLIT_METHOD_REQUIRED", "Vui lòng chọn phương thức chia tiền.");
        }
        String m = raw.trim().toUpperCase(Locale.ROOT);
        return switch (m) {
            case "EQUAL", "EXACT_AMOUNT", "PERCENTAGE", "SHARES" -> m;
            default -> throw new BusinessException(HttpStatus.BAD_REQUEST, "UNSUPPORTED_SPLIT_METHOD", "Phương thức chia tiền không hợp lệ: " + raw);
        };
    }

    private List<ComputedSplit> splitEqual(long total, List<SplitParticipantInput> sorted) {
        int n = sorted.size();
        long base = total / n;
        long remainder = total % n;
        List<ComputedSplit> out = new ArrayList<>(n);
        for (int i = 0; i < n; i++) {
            long owed = base + (i < remainder ? 1L : 0L);
            out.add(new ComputedSplit(sorted.get(i).memberId(), owed, null, null));
        }
        return out;
    }

    private List<ComputedSplit> splitExact(long total, List<SplitParticipantInput> sorted) {
        long sum = 0L;
        List<ComputedSplit> out = new ArrayList<>(sorted.size());
        for (SplitParticipantInput in : sorted) {
            if (in.exactAmountVnd() == null || in.exactAmountVnd() < 0) {
                throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_EXACT_AMOUNT", "Số tiền cụ thể cho từng thành viên phải >= 0 VND.");
            }
            sum += in.exactAmountVnd();
            out.add(new ComputedSplit(in.memberId(), in.exactAmountVnd(), null, null));
        }
        if (sum != total) {
            throw new BusinessException(
                HttpStatus.BAD_REQUEST,
                "EXACT_AMOUNT_SUM_MISMATCH",
                "Tổng số tiền chia (" + sum + " VND) phải bằng đúng tổng khoản chi (" + total + " VND)."
            );
        }
        return out;
    }

    private List<ComputedSplit> splitPercentage(long total, List<SplitParticipantInput> sorted) {
        int totalBps = 0;
        int[] bpsArr = new int[sorted.size()];
        for (int i = 0; i < sorted.size(); i++) {
            Double pct = sorted.get(i).percentage();
            if (pct == null || pct < 0.0 || pct > 100.0 || pct.isNaN() || pct.isInfinite()) {
                throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_PERCENTAGE", "Tỷ lệ phần trăm phải nằm trong khoảng 0% đến 100%.");
            }
            int bps = BigDecimal.valueOf(pct)
                .multiply(BigDecimal.valueOf(100))
                .setScale(0, RoundingMode.HALF_UP)
                .intValueExact();
            bpsArr[i] = bps;
            totalBps += bps;
        }
        if (totalBps != 10_000) {
            throw new BusinessException(
                HttpStatus.BAD_REQUEST,
                "PERCENTAGE_SUM_INVALID",
                "Tổng tỷ lệ phần trăm phải đúng 100% (hiện tại: " + (totalBps / 100.0) + "%)."
            );
        }

        // Largest-remainder (Hamilton) method with ascending memberId tie-break
        long[] floors = new long[sorted.size()];
        long[] rems = new long[sorted.size()];
        long floorSum = 0L;
        for (int i = 0; i < sorted.size(); i++) {
            long num = Math.multiplyExact(total, (long) bpsArr[i]);
            floors[i] = num / 10_000L;
            rems[i] = num % 10_000L;
            floorSum += floors[i];
        }
        long leftover = total - floorSum;
        Integer[] order = new Integer[sorted.size()];
        for (int i = 0; i < order.length; i++) order[i] = i;
        Arrays.sort(order, (a, b) -> {
            int cmp = Long.compare(rems[b], rems[a]);
            return cmp != 0 ? cmp : Long.compare(sorted.get(a).memberId(), sorted.get(b).memberId());
        });
        for (int k = 0; k < leftover; k++) {
            floors[order[k]] += 1L;
        }

        List<ComputedSplit> out = new ArrayList<>(sorted.size());
        for (int i = 0; i < sorted.size(); i++) {
            out.add(new ComputedSplit(sorted.get(i).memberId(), floors[i], bpsArr[i], null));
        }
        return out;
    }

    private List<ComputedSplit> splitShares(long total, List<SplitParticipantInput> sorted) {
        long totalShares = 0L;
        int[] sharesArr = new int[sorted.size()];
        for (int i = 0; i < sorted.size(); i++) {
            Integer sh = sorted.get(i).shares();
            if (sh == null || sh <= 0) {
                throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_SHARES", "Số phần (shares) của mỗi thành viên phải lớn hơn 0.");
            }
            sharesArr[i] = sh;
            totalShares += sh;
        }

        long[] floors = new long[sorted.size()];
        long[] rems = new long[sorted.size()];
        long floorSum = 0L;
        for (int i = 0; i < sorted.size(); i++) {
            long num = Math.multiplyExact(total, (long) sharesArr[i]);
            floors[i] = num / totalShares;
            rems[i] = num % totalShares;
            floorSum += floors[i];
        }
        long leftover = total - floorSum;
        Integer[] order = new Integer[sorted.size()];
        for (int i = 0; i < order.length; i++) order[i] = i;
        Arrays.sort(order, (a, b) -> {
            int cmp = Long.compare(rems[b], rems[a]);
            return cmp != 0 ? cmp : Long.compare(sorted.get(a).memberId(), sorted.get(b).memberId());
        });
        for (int k = 0; k < leftover; k++) {
            floors[order[k]] += 1L;
        }

        List<ComputedSplit> out = new ArrayList<>(sorted.size());
        for (int i = 0; i < sorted.size(); i++) {
            out.add(new ComputedSplit(sorted.get(i).memberId(), floors[i], null, sharesArr[i]));
        }
        return out;
    }
}
