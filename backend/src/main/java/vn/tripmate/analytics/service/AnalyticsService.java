package vn.tripmate.analytics.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.tripmate.account.UserAccount;
import vn.tripmate.account.UserRepository;
import vn.tripmate.ai.entity.AiCreditTransaction;
import vn.tripmate.ai.entity.AiItinerary;
import vn.tripmate.ai.entity.AiOptionGeneration;
import vn.tripmate.ai.entity.AiUsageLog;
import vn.tripmate.ai.repository.AiCreditTransactionRepository;
import vn.tripmate.ai.repository.AiItineraryRepository;
import vn.tripmate.ai.repository.AiOptionGenerationRepository;
import vn.tripmate.ai.repository.AiUsageLogRepository;
import vn.tripmate.analytics.entity.AnalyticsEvent;
import vn.tripmate.analytics.repository.AnalyticsEventRepository;
import vn.tripmate.trip.Trip;
import vn.tripmate.trip.TripRepository;

@Service
public class AnalyticsService {

    private static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    public static final Set<String> ALLOWED_EVENTS = Set.of(
        "page_view",
        "sign_up",
        "login",
        "explore_search",
        "destination_view",
        "destination_favorite",
        "map_search",
        "ai_questionnaire_started",
        "ai_questionnaire_completed",
        "ai_options_generated",
        "ai_option_selected",
        "ai_itinerary_generated",
        "ai_itinerary_customized",
        "ai_trip_saved",
        "trip_created",
        "trip_shared",
        "accommodation_saved",
        "expense_created",
        "settlement_confirmed",
        "checklist_completed",
        "community_post_created"
    );

    private final AnalyticsEventRepository eventRepo;
    private final UserRepository userRepo;
    private final TripRepository tripRepo;
    private final AiOptionGenerationRepository aiOptionRepo;
    private final AiItineraryRepository aiItineraryRepo;
    private final AiUsageLogRepository aiUsageRepo;
    private final AiCreditTransactionRepository creditTxRepo;

    public AnalyticsService(
        AnalyticsEventRepository eventRepo,
        UserRepository userRepo,
        TripRepository tripRepo,
        AiOptionGenerationRepository aiOptionRepo,
        AiItineraryRepository aiItineraryRepo,
        AiUsageLogRepository aiUsageRepo,
        AiCreditTransactionRepository creditTxRepo
    ) {
        this.eventRepo = eventRepo;
        this.userRepo = userRepo;
        this.tripRepo = tripRepo;
        this.aiOptionRepo = aiOptionRepo;
        this.aiItineraryRepo = aiItineraryRepo;
        this.aiUsageRepo = aiUsageRepo;
        this.creditTxRepo = creditTxRepo;
    }

    public record OverviewDto(
        int rangeDays,
        long totalUsers,
        long newUsersToday,
        long newUsersInRange,
        long activeUsers5m,
        long activeUsersToday,
        long activeUsers7d,
        long activeUsers30d,
        long anonymousSessionsInRange,
        long totalTrips,
        long newTripsInRange,
        long totalAiItineraries,
        long aiSuccessCount,
        long aiFailedCount,
        long creditsUsedInRange,
        long totalTokensInRange,
        BigDecimal estimatedAiCostUsd,
        List<RankItem> topFeatures,
        List<RankItem> topDestinations
    ) {}

    public record RankItem(String key, long count) {}

    public record DailyPoint(String date, long newUsers, long activeUsers, long tripsCreated, long aiCalls, long creditsUsed) {}

    public record ActiveUsersDto(
        long onlineLast5Minutes,
        long activeTodayDau,
        long activeLast7DaysWau,
        long activeLast30DaysMau,
        long anonymousVisitorSessionsToday,
        long anonymousVisitorSessions7d,
        String note
    ) {}

    public record FunnelStep(String stepKey, String label, long uniqueCount, double conversionFromPrevPct, double dropOffPct) {}

    public record FunnelDto(int rangeDays, String definition, List<FunnelStep> steps) {}

    @Transactional
    public boolean recordEvent(Long userId, String eventName, String sessionKey, String routePath, String targetKey, String env) {
        if (eventName == null || !ALLOWED_EVENTS.contains(eventName.trim())) {
            return false;
        }
        String cleanEvent = eventName.trim();
        String cleanSession = sanitize(sessionKey, 64);
        String cleanRoute = sanitizeRoute(routePath);
        String cleanTarget = sanitize(targetKey, 100);
        String cleanEnv = "local".equalsIgnoreCase(env) ? "local" : "production";

        // Deduplicate rapid duplicate page_view / event within 3 seconds for the same session
        if (cleanSession != null && eventRepo.existsBySessionKeyAndEventNameAndRoutePathAndCreatedAtGreaterThanEqual(
            cleanSession, cleanEvent, cleanRoute, Instant.now().minusSeconds(3)
        )) {
            return false;
        }

        eventRepo.save(new AnalyticsEvent(cleanEvent, userId, cleanSession, cleanRoute, cleanTarget, cleanEnv));

        if (userId != null) {
            touchUserActivityThrottled(userId);
        }
        return true;
    }

    @Transactional
    public void recordHeartbeat(Long userId) {
        if (userId != null) {
            touchUserActivityThrottled(userId);
        }
    }

    private void touchUserActivityThrottled(Long userId) {
        Instant now = Instant.now();
        userRepo.findById(userId).ifPresent(u -> {
            if (u.getLastActiveAt() == null || Duration.between(u.getLastActiveAt(), now).getSeconds() >= 60) {
                u.touchLastActive(now);
                userRepo.save(u);
            }
        });
    }

    @Transactional(readOnly = true)
    public OverviewDto getOverview(int rawDays) {
        int days = clampDays(rawDays);
        Instant now = Instant.now();
        LocalDate todayVn = LocalDate.now(VN_ZONE);
        Instant startOfToday = todayVn.atStartOfDay(VN_ZONE).toInstant();
        Instant rangeStart = todayVn.minusDays(days - 1L).atStartOfDay(VN_ZONE).toInstant();

        List<UserAccount> users = userRepo.findAll();
        long totalUsers = users.size();
        long newUsersToday = users.stream().filter(u -> u.getCreatedAt() != null && !u.getCreatedAt().isBefore(startOfToday)).count();
        long newUsersInRange = users.stream().filter(u -> u.getCreatedAt() != null && !u.getCreatedAt().isBefore(rangeStart)).count();
        long active5m = users.stream().filter(u -> u.getLastActiveAt() != null && !u.getLastActiveAt().isBefore(now.minus(Duration.ofMinutes(5)))).count();
        long activeToday = users.stream().filter(u -> u.getLastActiveAt() != null && !u.getLastActiveAt().isBefore(startOfToday)).count();
        long active7d = users.stream().filter(u -> u.getLastActiveAt() != null && !u.getLastActiveAt().isBefore(now.minus(Duration.ofDays(7)))).count();
        long active30d = users.stream().filter(u -> u.getLastActiveAt() != null && !u.getLastActiveAt().isBefore(now.minus(Duration.ofDays(30)))).count();

        List<Trip> trips = tripRepo.findAll();
        long totalTrips = trips.size();
        long newTripsInRange = trips.stream().filter(t -> t.getCreatedAt() != null && !t.getCreatedAt().isBefore(rangeStart)).count();

        List<AiItinerary> itineraries = aiItineraryRepo.findAll();
        long totalAiItineraries = itineraries.size();

        List<AiUsageLog> logs = aiUsageRepo.findAll().stream()
            .filter(l -> l.getCreatedAt() != null && !l.getCreatedAt().isBefore(rangeStart))
            .toList();
        long aiSuccess = logs.stream()
            .filter(l -> "SUCCEEDED".equalsIgnoreCase(l.getStatus()) || "SUCCESS".equalsIgnoreCase(l.getStatus()))
            .count();
        long aiFailed = logs.stream()
            .filter(l -> !"SUCCEEDED".equalsIgnoreCase(l.getStatus()) && !"SUCCESS".equalsIgnoreCase(l.getStatus()))
            .count();
        long totalTokens = logs.stream().mapToLong(l -> l.getTotalTokens() == null ? 0L : l.getTotalTokens()).sum();
        BigDecimal totalCost = logs.stream()
            .map(l -> l.getEstimatedCostUsd() == null ? BigDecimal.ZERO : l.getEstimatedCostUsd())
            .reduce(BigDecimal.ZERO, BigDecimal::add)
            .setScale(6, RoundingMode.HALF_UP);

        long creditsUsed = creditTxRepo.findAll().stream()
            .filter(tx -> tx.getCreatedAt() != null && !tx.getCreatedAt().isBefore(rangeStart))
            .filter(tx -> "CONSUME".equalsIgnoreCase(tx.getTransactionType()) || tx.getAmount() < 0)
            .mapToLong(tx -> Math.abs((long) tx.getAmount()))
            .sum();

        List<AnalyticsEvent> events = eventRepo.findByCreatedAtGreaterThanEqualOrderByCreatedAtAsc(rangeStart);
        long anonSessions = events.stream()
            .filter(e -> e.getUserId() == null && e.getSessionKey() != null)
            .map(AnalyticsEvent::getSessionKey)
            .distinct()
            .count();

        List<RankItem> topFeatures = events.stream()
            .filter(e -> !"page_view".equals(e.getEventName()))
            .collect(Collectors.groupingBy(AnalyticsEvent::getEventName, Collectors.counting()))
            .entrySet().stream()
            .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
            .limit(8)
            .map(e -> new RankItem(e.getKey(), e.getValue()))
            .toList();

        List<RankItem> topDestinations = events.stream()
            .filter(e -> "destination_view".equals(e.getEventName()) && e.getTargetKey() != null)
            .collect(Collectors.groupingBy(AnalyticsEvent::getTargetKey, Collectors.counting()))
            .entrySet().stream()
            .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
            .limit(8)
            .map(e -> new RankItem(e.getKey(), e.getValue()))
            .toList();

        return new OverviewDto(
            days,
            totalUsers,
            newUsersToday,
            newUsersInRange,
            active5m,
            activeToday,
            active7d,
            active30d,
            anonSessions,
            totalTrips,
            newTripsInRange,
            totalAiItineraries,
            aiSuccess,
            aiFailed,
            creditsUsed,
            totalTokens,
            totalCost,
            topFeatures,
            topDestinations
        );
    }

    @Transactional(readOnly = true)
    public ActiveUsersDto getActiveUsers() {
        Instant now = Instant.now();
        Instant startOfToday = LocalDate.now(VN_ZONE).atStartOfDay(VN_ZONE).toInstant();
        Instant sevenDaysAgo = now.minus(Duration.ofDays(7));
        Instant thirtyDaysAgo = now.minus(Duration.ofDays(30));

        List<UserAccount> users = userRepo.findAll();
        long m5 = users.stream().filter(u -> u.getLastActiveAt() != null && !u.getLastActiveAt().isBefore(now.minus(Duration.ofMinutes(5)))).count();
        long dau = users.stream().filter(u -> u.getLastActiveAt() != null && !u.getLastActiveAt().isBefore(startOfToday)).count();
        long wau = users.stream().filter(u -> u.getLastActiveAt() != null && !u.getLastActiveAt().isBefore(sevenDaysAgo)).count();
        long mau = users.stream().filter(u -> u.getLastActiveAt() != null && !u.getLastActiveAt().isBefore(thirtyDaysAgo)).count();

        List<AnalyticsEvent> ev7d = eventRepo.findByCreatedAtGreaterThanEqualOrderByCreatedAtAsc(sevenDaysAgo);
        long anonToday = ev7d.stream()
            .filter(e -> e.getUserId() == null && e.getSessionKey() != null && !e.getCreatedAt().isBefore(startOfToday))
            .map(AnalyticsEvent::getSessionKey).distinct().count();
        long anon7d = ev7d.stream()
            .filter(e -> e.getUserId() == null && e.getSessionKey() != null)
            .map(AnalyticsEvent::getSessionKey).distinct().count();

        return new ActiveUsersDto(
            m5, dau, wau, mau, anonToday, anon7d,
            "Phân tách rõ tài khoản đã đăng nhập (lastActiveAt) và phiên khách ẩn danh (sessionKey). Lưu lượng truy cập toàn cầu chi tiết xem thêm trên Vercel Analytics / GA4."
        );
    }

    @Transactional(readOnly = true)
    public List<DailyPoint> getDailySeries(int rawDays) {
        int days = clampDays(rawDays);
        LocalDate today = LocalDate.now(VN_ZONE);
        LocalDate startDate = today.minusDays(days - 1L);
        Instant rangeStart = startDate.atStartOfDay(VN_ZONE).toInstant();

        Map<LocalDate, Long> newUsersByDay = userRepo.findAll().stream()
            .filter(u -> u.getCreatedAt() != null && !u.getCreatedAt().isBefore(rangeStart))
            .collect(Collectors.groupingBy(u -> u.getCreatedAt().atZone(VN_ZONE).toLocalDate(), Collectors.counting()));

        Map<LocalDate, Set<Long>> activeUsersByDay = new HashMap<>();
        for (AnalyticsEvent ev : eventRepo.findByCreatedAtGreaterThanEqualOrderByCreatedAtAsc(rangeStart)) {
            if (ev.getUserId() != null) {
                LocalDate d = ev.getCreatedAt().atZone(VN_ZONE).toLocalDate();
                activeUsersByDay.computeIfAbsent(d, k -> new HashSet<>()).add(ev.getUserId());
            }
        }

        Map<LocalDate, Long> tripsByDay = tripRepo.findAll().stream()
            .filter(t -> t.getCreatedAt() != null && !t.getCreatedAt().isBefore(rangeStart))
            .collect(Collectors.groupingBy(t -> t.getCreatedAt().atZone(VN_ZONE).toLocalDate(), Collectors.counting()));

        Map<LocalDate, Long> aiCallsByDay = aiUsageRepo.findAll().stream()
            .filter(l -> l.getCreatedAt() != null && !l.getCreatedAt().isBefore(rangeStart))
            .collect(Collectors.groupingBy(l -> l.getCreatedAt().atZone(VN_ZONE).toLocalDate(), Collectors.counting()));

        Map<LocalDate, Long> creditsByDay = creditTxRepo.findAll().stream()
            .filter(tx -> tx.getCreatedAt() != null && !tx.getCreatedAt().isBefore(rangeStart))
            .filter(tx -> "CONSUME".equalsIgnoreCase(tx.getTransactionType()) || tx.getAmount() < 0)
            .collect(Collectors.groupingBy(
                tx -> tx.getCreatedAt().atZone(VN_ZONE).toLocalDate(),
                Collectors.summingLong(tx -> Math.abs((long) tx.getAmount()))
            ));

        List<DailyPoint> points = new ArrayList<>();
        for (int i = 0; i < days; i++) {
            LocalDate d = startDate.plusDays(i);
            points.add(new DailyPoint(
                d.toString(),
                newUsersByDay.getOrDefault(d, 0L),
                activeUsersByDay.getOrDefault(d, Set.of()).size(),
                tripsByDay.getOrDefault(d, 0L),
                aiCallsByDay.getOrDefault(d, 0L),
                creditsByDay.getOrDefault(d, 0L)
            ));
        }
        return points;
    }

    @Transactional(readOnly = true)
    public FunnelDto getConversionFunnel(int rawDays) {
        int days = clampDays(rawDays);
        LocalDate todayVn = LocalDate.now(VN_ZONE);
        LocalDate startVn = todayVn.minusDays(days - 1L);
        Instant rangeStart = startVn.atStartOfDay(VN_ZONE).toInstant();

        List<AnalyticsEvent> events = eventRepo.findByCreatedAtGreaterThanEqualOrderByCreatedAtAsc(rangeStart);
        long uniqueRegisteredUsers = userRepo.findAll().stream()
            .filter(u -> u.getCreatedAt() != null && !u.getCreatedAt().isBefore(rangeStart))
            .map(UserAccount::getId).distinct().count();

        long startedQ = events.stream()
            .filter(e -> "ai_questionnaire_started".equals(e.getEventName()) && e.getUserId() != null)
            .map(AnalyticsEvent::getUserId).distinct().count();

        long completedQ = events.stream()
            .filter(e -> "ai_questionnaire_completed".equals(e.getEventName()) && e.getUserId() != null)
            .map(AnalyticsEvent::getUserId).distinct().count();

        long generatedOptionsUsers = aiOptionRepo.findAll().stream()
            .filter(g -> g.getCreatedAt() != null && !g.getCreatedAt().isBefore(rangeStart))
            .map(AiOptionGeneration::getUserId).distinct().count();

        long generatedItineraryUsers = aiItineraryRepo.findAll().stream()
            .filter(it -> it.getCreatedAt() != null && !it.getCreatedAt().isBefore(rangeStart))
            .map(AiItinerary::getUserId).distinct().count();

        long savedTripUsers = tripRepo.findAll().stream()
            .filter(t -> t.getCreatedAt() != null && !t.getCreatedAt().isBefore(rangeStart))
            .map(Trip::getOwnerId).distinct().count();

        List<Object[]> rawSteps = List.of(
            new Object[]{"sign_up", "1. Tài khoản đăng ký mới", uniqueRegisteredUsers},
            new Object[]{"ai_questionnaire_started", "2. Bắt đầu khảo sát AI", startedQ},
            new Object[]{"ai_questionnaire_completed", "3. Hoàn thành khảo sát AI", completedQ},
            new Object[]{"ai_options_generated", "4. Tạo 3 phương án AI", generatedOptionsUsers},
            new Object[]{"ai_itinerary_generated", "5. Tạo lịch trình chi tiết AI", generatedItineraryUsers},
            new Object[]{"trip_saved", "6. Lưu thành chuyến đi thực tế", savedTripUsers}
        );

        List<FunnelStep> steps = new ArrayList<>();
        long prev = -1;
        for (Object[] row : rawSteps) {
            long count = (Long) row[2];
            double conv = (prev <= 0) ? (count > 0 ? 100.0 : 0.0) : Math.min(100.0, Math.round((count * 1000.0) / prev) / 10.0);
            double drop = (prev <= 0) ? 0.0 : Math.max(0.0, Math.round((100.0 - conv) * 10.0) / 10.0);
            steps.add(new FunnelStep((String) row[0], (String) row[1], count, conv, drop));
            prev = count;
        }

        return new FunnelDto(
            days,
            "Từ " + startVn + " đến " + todayVn + " (Asia/Ho_Chi_Minh) · Đếm tài khoản duy nhất (distinct userId) độc lập ở từng bước; người dùng cũ từ kỳ trước vẫn có thể xuất hiện ở bước sau.",
            steps
        );
    }

    @Scheduled(cron = "0 30 3 * * *", zone = "Asia/Ho_Chi_Minh")
    @Transactional
    public long purgeExpiredEvents() {
        return eventRepo.deleteByCreatedAtBefore(Instant.now().minus(Duration.ofDays(180)));
    }

    private static int clampDays(int raw) {
        if (raw <= 0) return 30;
        return Math.max(1, Math.min(raw, 90));
    }

    private static String sanitize(String v, int maxLen) {
        if (v == null || v.isBlank()) return null;
        String t = v.trim();
        return t.length() > maxLen ? t.substring(0, maxLen) : t;
    }

    private static String sanitizeRoute(String routePath) {
        if (routePath == null || routePath.isBlank()) return "/";
        String noQuery = routePath.split("[?#]")[0].trim();
        return noQuery.length() > 160 ? noQuery.substring(0, 160) : noQuery;
    }
}
