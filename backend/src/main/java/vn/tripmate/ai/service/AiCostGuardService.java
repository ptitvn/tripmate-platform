package vn.tripmate.ai.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import vn.tripmate.ai.config.AiProperties;
import vn.tripmate.exception.BusinessException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

/**
 * Cơ chế bảo vệ hạn mức & tối ưu chi phí AI toàn hệ thống (Gemini Developer API Free Tier):
 * - Giới hạn 450 request/ngày và 12 request/phút toàn hệ thống (tính cả các lần thử lại).
 * - Đồng bộ mốc reset hạn mức ngày theo giờ Pacific Time (America/Los_Angeles — mốc reset của Google Gemini API).
 * - Cooldown tự động khi gặp HTTP 429, tuyệt đối không retry liên tục.
 * - Cache kết quả có TTL theo từng userId riêng biệt (đảm bảo riêng tư tuyệt đối giữa các user).
 */
@Service
public class AiCostGuardService {
    private static final int MAX_CACHE_ENTRIES = 500;
    private static final Duration CACHE_TTL = Duration.ofMinutes(15);
    private static final int DEFAULT_429_COOLDOWN_SECONDS = 60;
    private static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final DateTimeFormatter VN_TIME_FMT = DateTimeFormatter.ofPattern("HH:mm 'ngày' dd/MM/yyyy");

    private final AiProperties props;
    private final Clock clock;

    private final Deque<Instant> minuteWindow = new ArrayDeque<>();
    private LocalDate currentQuotaDate;
    private int dailyAttemptsUsed = 0;
    private Instant cooldownUntil = null;

    private final AtomicLong totalCacheHits = new AtomicLong(0);
    private final AtomicLong total429Count = new AtomicLong(0);
    private final Map<String, CacheEntry> userPrivateCache = new ConcurrentHashMap<>();

    @Autowired
    public AiCostGuardService(AiProperties props) {
        this(props, Clock.systemUTC());
    }

    AiCostGuardService(AiProperties props, Clock clock) {
        this.props = props;
        this.clock = clock;
        this.currentQuotaDate = todayInGoogleZone();
    }

    /**
     * Kiểm tra & ghi nhận 1 lượt gọi Gemini thực tế (bao gồm cả retry).
     * Ném HTTP 429 thân thiện nếu đang cooldown, hết 12 req/phút hoặc hết 450 req/ngày.
     */
    public synchronized void acquireUpstreamAttemptOrThrow() {
        Instant now = clock.instant();
        rolloverDailyIfNeeded(now);
        pruneMinuteWindow(now);

        if (cooldownUntil != null && now.isBefore(cooldownUntil)) {
            long waitSec = Math.max(1L, Duration.between(now, cooldownUntil).toSeconds());
            throw new BusinessException(
                HttpStatus.TOO_MANY_REQUESTS,
                "AI_PROVIDER_COOLDOWN",
                "Hệ thống AI đang tạm nghỉ " + waitSec + " giây để tránh quá tải hạn mức miễn phí. "
                    + "Các chức năng quản lý chuyến đi, bản đồ, ngân sách và lịch trình đã lưu vẫn hoạt động bình thường."
            );
        }

        int dailyLimit = props.getGlobalDailyLimit();
        if (dailyAttemptsUsed >= dailyLimit) {
            String nextResetVn = VN_TIME_FMT.format(nextDailyResetInstant(now).atZone(VN_ZONE));
            throw new BusinessException(
                HttpStatus.TOO_MANY_REQUESTS,
                "AI_FREE_TIER_DAILY_LIMIT",
                "Hệ thống đã đạt hạn mức miễn phí hôm nay (" + dailyLimit + " lượt AI/ngày). "
                    + "Hạn mức sẽ tự động làm mới lúc " + nextResetVn + " (giờ Việt Nam). "
                    + "Bạn vẫn có thể xem lịch trình đã lưu, quản lý chuyến đi, ngân sách, bản đồ và tra cứu hướng dẫn bình thường."
            );
        }

        int rpmLimit = props.getGlobalRpmLimit();
        if (minuteWindow.size() >= rpmLimit) {
            throw new BusinessException(
                HttpStatus.TOO_MANY_REQUESTS,
                "AI_FREE_TIER_RPM_LIMIT",
                "Hệ thống AI đang có nhiều lượt hỏi cùng lúc (giới hạn " + rpmLimit + " lượt/phút). "
                    + "Vui lòng đợi khoảng 15–30 giây rồi thử lại; các chức năng khác trên website vẫn hoạt động bình thường."
            );
        }

        dailyAttemptsUsed++;
        minuteWindow.addLast(now);
    }

    /**
     * Ghi nhận lỗi 429 từ Google Gemini API và kích hoạt cooldown để không retry liên tục.
     */
    public synchronized void recordProvider429(Integer retryAfterSeconds) {
        total429Count.incrementAndGet();
        int sec = (retryAfterSeconds != null && retryAfterSeconds > 0)
            ? Math.min(retryAfterSeconds, 300)
            : DEFAULT_429_COOLDOWN_SECONDS;
        Instant until = clock.instant().plusSeconds(sec);
        if (cooldownUntil == null || until.isAfter(cooldownUntil)) {
            cooldownUntil = until;
        }
    }

    /**
     * Tra cứu cache riêng tư theo đúng userId + scope + nội dung chuẩn hóa.
     * Tuyệt đối không dùng chung cache giữa hai người dùng khác nhau.
     */
    public <T> Optional<T> getPrivateCache(Long userId, String namespace, String rawKey, Class<T> type) {
        if (userId == null || rawKey == null || rawKey.isBlank()) return Optional.empty();
        String key = buildPrivateKey(userId, namespace, rawKey);
        CacheEntry entry = userPrivateCache.get(key);
        if (entry == null) return Optional.empty();
        if (clock.instant().isAfter(entry.expiresAt())) {
            userPrivateCache.remove(key);
            return Optional.empty();
        }
        if (type.isInstance(entry.value())) {
            totalCacheHits.incrementAndGet();
            return Optional.of(type.cast(entry.value()));
        }
        return Optional.empty();
    }

    public void putPrivateCache(Long userId, String namespace, String rawKey, Object value) {
        if (userId == null || rawKey == null || rawKey.isBlank() || value == null) return;
        if (userPrivateCache.size() >= MAX_CACHE_ENTRIES) {
            Instant now = clock.instant();
            userPrivateCache.entrySet().removeIf(e -> now.isAfter(e.getValue().expiresAt()));
            if (userPrivateCache.size() >= MAX_CACHE_ENTRIES) {
                userPrivateCache.clear();
            }
        }
        String key = buildPrivateKey(userId, namespace, rawKey);
        userPrivateCache.put(key, new CacheEntry(value, clock.instant().plus(CACHE_TTL)));
    }

    public synchronized LiveQuotaSnapshot getLiveQuotaSnapshot() {
        Instant now = clock.instant();
        rolloverDailyIfNeeded(now);
        pruneMinuteWindow(now);
        int dailyLimit = props.getGlobalDailyLimit();
        int rpmLimit = props.getGlobalRpmLimit();
        boolean inCooldown = cooldownUntil != null && now.isBefore(cooldownUntil);
        return new LiveQuotaSnapshot(
            props.getProvider(),
            props.getModel(),
            true,
            dailyLimit,
            dailyAttemptsUsed,
            Math.max(0, dailyLimit - dailyAttemptsUsed),
            rpmLimit,
            minuteWindow.size(),
            Math.max(0, rpmLimit - minuteWindow.size()),
            props.getChatDailyLimit(),
            resolveResetZone().getId(),
            nextDailyResetInstant(now),
            inCooldown,
            inCooldown ? cooldownUntil : null,
            totalCacheHits.get(),
            total429Count.get()
        );
    }

    /** Reset bộ đếm trong test */
    public synchronized void resetForTest() {
        minuteWindow.clear();
        dailyAttemptsUsed = 0;
        cooldownUntil = null;
        currentQuotaDate = todayInGoogleZone();
        userPrivateCache.clear();
        totalCacheHits.set(0);
        total429Count.set(0);
    }

    public ZoneId resolveResetZone() {
        try {
            return ZoneId.of(props.getQuotaResetZone());
        } catch (Exception ex) {
            return ZoneId.of("America/Los_Angeles");
        }
    }

    public Instant startOfCurrentQuotaDay() {
        ZoneId z = resolveResetZone();
        return LocalDate.now(clock.withZone(z)).atStartOfDay(z).toInstant();
    }

    private LocalDate todayInGoogleZone() {
        return LocalDate.now(clock.withZone(resolveResetZone()));
    }

    private void rolloverDailyIfNeeded(Instant now) {
        LocalDate today = now.atZone(resolveResetZone()).toLocalDate();
        if (!today.equals(currentQuotaDate)) {
            currentQuotaDate = today;
            dailyAttemptsUsed = 0;
        }
    }

    private Instant nextDailyResetInstant(Instant now) {
        ZoneId z = resolveResetZone();
        return now.atZone(z).toLocalDate().plusDays(1).atStartOfDay(z).toInstant();
    }

    private void pruneMinuteWindow(Instant now) {
        Instant cutoff = now.minusSeconds(60);
        while (!minuteWindow.isEmpty() && !minuteWindow.peekFirst().isAfter(cutoff)) {
            minuteWindow.pollFirst();
        }
    }

    private static String buildPrivateKey(Long userId, String namespace, String rawKey) {
        String normalized = rawKey.trim().toLowerCase(Locale.ROOT).replaceAll("\\s+", " ");
        return "u:" + userId + ":" + namespace + ":" + sha256Hex(normalized);
    }

    private static String sha256Hex(String input) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] hash = md.digest(input.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder(hash.length * 2);
            for (byte b : hash) sb.append(String.format("%02x", b));
            return sb.toString();
        } catch (Exception ex) {
            return Integer.toHexString(input.hashCode());
        }
    }

    private record CacheEntry(Object value, Instant expiresAt) {}

    public record LiveQuotaSnapshot(
        String provider,
        String model,
        boolean freeTierPriority,
        int globalDailyLimit,
        int globalDailyUsed,
        int globalDailyRemaining,
        int globalRpmLimit,
        int globalRpmUsed,
        int globalRpmRemaining,
        int chatDailyLimitPerUser,
        String resetZone,
        Instant nextDailyResetAt,
        boolean cooldownActive,
        Instant cooldownEndsAt,
        long privateCacheHits,
        long provider429Count
    ) {}
}
