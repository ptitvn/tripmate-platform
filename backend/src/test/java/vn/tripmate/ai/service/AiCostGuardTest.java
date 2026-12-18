package vn.tripmate.ai.service;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import vn.tripmate.ai.config.AiProperties;
import vn.tripmate.exception.BusinessException;

import java.time.*;

import static org.junit.jupiter.api.Assertions.*;

class AiCostGuardTest {

    private static final class MutableClock extends Clock {
        private Instant current;
        private final ZoneId zone;

        MutableClock(Instant initial, ZoneId zone) {
            this.current = initial;
            this.zone = zone;
        }

        void advance(Duration d) {
            this.current = this.current.plus(d);
        }

        @Override public ZoneId getZone() { return zone; }
        @Override public Clock withZone(ZoneId z) { return new MutableClock(current, z); }
        @Override public Instant instant() { return current; }
    }

    private AiProperties defaultProps(int daily, int rpm) {
        return new AiProperties(
            "gemini", "test-key", "gemini-3.5-flash-lite", "",
            true, 55, 6000, 10, daily, rpm, "America/Los_Angeles", 10, 14, true, 0, 10
        );
    }

    @Test
    void enforces12RpmLimitAndRecoversAfterOneMinute() {
        MutableClock clock = new MutableClock(Instant.parse("2026-12-18T18:00:00Z"), ZoneOffset.UTC);
        AiCostGuardService guard = new AiCostGuardService(defaultProps(450, 12), clock);

        for (int i = 0; i < 12; i++) {
            guard.acquireUpstreamAttemptOrThrow();
        }
        BusinessException ex = assertThrows(BusinessException.class, guard::acquireUpstreamAttemptOrThrow);
        assertEquals(HttpStatus.TOO_MANY_REQUESTS, ex.getStatus());
        assertEquals("AI_FREE_TIER_RPM_LIMIT", ex.getCode());

        // After 61 seconds, RPM window clears while daily count stays 12
        clock.advance(Duration.ofSeconds(61));
        guard.acquireUpstreamAttemptOrThrow();
        AiCostGuardService.LiveQuotaSnapshot snap = guard.getLiveQuotaSnapshot();
        assertEquals(13, snap.globalDailyUsed());
        assertEquals(437, snap.globalDailyRemaining());
        assertEquals(1, snap.globalRpmUsed());
        assertEquals(11, snap.globalRpmRemaining());
    }

    @Test
    void enforcesDailyLimitAndResetsAtGooglePacificMidnight() {
        // 23:55 Pacific Standard Time (UTC-8) -> 2026-12-19T07:55:00Z
        Instant fiveMinBeforePtMidnight = ZonedDateTime.of(
            2026, 12, 18, 23, 55, 0, 0, ZoneId.of("America/Los_Angeles")
        ).toInstant();
        MutableClock clock = new MutableClock(fiveMinBeforePtMidnight, ZoneOffset.UTC);
        AiCostGuardService guard = new AiCostGuardService(defaultProps(3, 12), clock);

        guard.acquireUpstreamAttemptOrThrow();
        guard.acquireUpstreamAttemptOrThrow();
        guard.acquireUpstreamAttemptOrThrow();

        BusinessException dailyEx = assertThrows(BusinessException.class, guard::acquireUpstreamAttemptOrThrow);
        assertEquals(HttpStatus.TOO_MANY_REQUESTS, dailyEx.getStatus());
        assertEquals("AI_FREE_TIER_DAILY_LIMIT", dailyEx.getCode());
        assertTrue(dailyEx.getMessage().contains("vẫn có thể"));

        // Advance 6 minutes -> 00:01 Pacific Time next day -> quota automatically resets!
        clock.advance(Duration.ofMinutes(6));
        guard.acquireUpstreamAttemptOrThrow();
        assertEquals(1, guard.getLiveQuotaSnapshot().globalDailyUsed());
        assertEquals(2, guard.getLiveQuotaSnapshot().globalDailyRemaining());
    }

    @Test
    void provider429TriggersCooldownAndPreventsContinuousRetries() {
        MutableClock clock = new MutableClock(Instant.parse("2026-12-18T18:00:00Z"), ZoneOffset.UTC);
        AiCostGuardService guard = new AiCostGuardService(defaultProps(450, 12), clock);

        guard.recordProvider429(45);
        assertTrue(guard.getLiveQuotaSnapshot().cooldownActive());
        assertEquals(1, guard.getLiveQuotaSnapshot().provider429Count());

        BusinessException ex = assertThrows(BusinessException.class, guard::acquireUpstreamAttemptOrThrow);
        assertEquals(HttpStatus.TOO_MANY_REQUESTS, ex.getStatus());
        assertEquals("AI_PROVIDER_COOLDOWN", ex.getCode());

        // After cooldown ends, calls resume normally
        clock.advance(Duration.ofSeconds(46));
        assertFalse(guard.getLiveQuotaSnapshot().cooldownActive());
        assertDoesNotThrow(guard::acquireUpstreamAttemptOrThrow);
    }

    @Test
    void privateCacheIsStrictlyIsolatedPerUser() {
        MutableClock clock = new MutableClock(Instant.parse("2026-12-18T18:00:00Z"), ZoneOffset.UTC);
        AiCostGuardService guard = new AiCostGuardService(defaultProps(450, 12), clock);

        guard.putPrivateCache(101L, "global-chat", "Dịch câu cảm ơn sang tiếng Nhật", "Arigatou gozaimasu");

        // Same user gets cache hit (normalized whitespace/case)
        assertEquals(
            "Arigatou gozaimasu",
            guard.getPrivateCache(101L, "global-chat", "  dịch câu cảm ơn sang tiếng nhật ", String.class).orElse(null)
        );
        assertEquals(1, guard.getLiveQuotaSnapshot().privateCacheHits());

        // Different user NEVER sees user 101's cached response
        assertTrue(guard.getPrivateCache(202L, "global-chat", "Dịch câu cảm ơn sang tiếng Nhật", String.class).isEmpty());

        // Expires after TTL (15 min)
        clock.advance(Duration.ofMinutes(16));
        assertTrue(guard.getPrivateCache(101L, "global-chat", "Dịch câu cảm ơn sang tiếng Nhật", String.class).isEmpty());
    }
}
