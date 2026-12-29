package vn.tripmate.security;

import java.time.Duration;

/**
 * Abstraction for request rate-limiting counters.
 * Default implementation (InMemoryRateLimitStore) is single-instance.
 * Swap with Redis/PostgreSQL implementation when scaling horizontally across multiple backend replicas.
 */
public interface RateLimitStore {

    record Decision(boolean allowed, long remaining, long retryAfterSeconds) {}

    Decision checkAndIncrement(String key, int maxRequests, Duration window);

    default void clear(String key) {}
}
