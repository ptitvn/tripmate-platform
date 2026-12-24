package vn.tripmate.utilities.service;

import java.time.Instant;

/**
 * Domain event published inside business transactions and consumed strictly AFTER_COMMIT
 * so notifications are never persisted or pushed when a transaction rolls back (TASK 03).
 */
public record DomainNotificationEvent(
    Long userId,
    Long actorUserId,
    String type,
    String category,
    String priority,
    String title,
    String message,
    String referenceType,
    String referenceId,
    String actionUrl,
    String dedupeKey,
    Instant expiresAt
) {
    public DomainNotificationEvent(
        Long userId, String type, String title, String message,
        String referenceType, String referenceId, String dedupeKey
    ) {
        this(userId, null, type, null, "NORMAL", title, message, referenceType, referenceId, null, dedupeKey, null);
    }
}