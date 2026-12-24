package vn.tripmate.utilities.service;

import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class NotificationEventListener {

    private final NotificationService notificationService;

    public NotificationEventListener(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void onDomainNotification(DomainNotificationEvent ev) {
        notificationService.createIfNotDuplicate(
            ev.userId(),
            ev.actorUserId(),
            ev.type(),
            ev.category(),
            ev.priority(),
            ev.title(),
            ev.message(),
            ev.referenceType(),
            ev.referenceId(),
            ev.actionUrl(),
            ev.dedupeKey(),
            ev.expiresAt()
        );
    }
}