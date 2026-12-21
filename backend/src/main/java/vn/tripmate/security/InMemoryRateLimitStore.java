package vn.tripmate.security;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.stereotype.Component;

/**
 * Thread-safe in-memory fixed-window rate limiter with bounded size eviction.
 * LIMITATION: state is local to one JVM process. For multi-instance production deployments,
 * replace this bean with a shared Redis or PostgreSQL-backed RateLimitStore implementation.
 */
@Component
public class InMemoryRateLimitStore implements RateLimitStore {

    private static final int MAX_ENTRIES = 20_000;

    private record WindowBucket(Instant windowEnd, AtomicInteger count) {}

    private final Map<String, WindowBucket> buckets = new ConcurrentHashMap<>();

    @Override
    public Decision checkAndIncrement(String key, int maxRequests, Duration window) {
        Instant now = Instant.now();
        if (buckets.size() > MAX_ENTRIES) {
            buckets.entrySet().removeIf(e -> !e.getValue().windowEnd().isAfter(now));
        }

        WindowBucket bucket = buckets.compute(key, (k, existing) -> {
            if (existing == null || !existing.windowEnd().isAfter(now)) {
                return new WindowBucket(now.plus(window), new AtomicInteger(1));
            }
            existing.count().incrementAndGet();
            return existing;
        });

        int current = bucket.count().get();
        long retryAfter = Math.max(1L, Duration.between(now, bucket.windowEnd()).toSeconds());
        if (current > maxRequests) {
            return new Decision(false, 0, retryAfter);
        }
        return new Decision(true, Math.max(0, maxRequests - current), 0);
    }

    public void clearAll() {
        buckets.clear();
    }
}
