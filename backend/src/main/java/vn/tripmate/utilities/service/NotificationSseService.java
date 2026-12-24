package vn.tripmate.utilities.service;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
import vn.tripmate.utilities.dto.Phase06cDtos.NotificationDto;

/**
 * Per-user SSE connection registry for near-realtime notification updates (TASK 11).
 * Cookie-authenticated same-origin SSE; never puts tokens in URL query strings.
 */
@Service
public class NotificationSseService {

    private static final long EMITTER_TIMEOUT_MS = 180_000L; // 3 minutes; browser EventSource auto-reconnects
    private final Map<Long, CopyOnWriteArrayList<SseEmitter>> emittersByUser = new ConcurrentHashMap<>();

    public SseEmitter subscribe(Long userId, long initialUnreadCount) {
        SseEmitter emitter = new SseEmitter(EMITTER_TIMEOUT_MS);
        emittersByUser.computeIfAbsent(userId, k -> new CopyOnWriteArrayList<>()).add(emitter);

        Runnable cleanup = () -> removeEmitter(userId, emitter);
        emitter.onCompletion(cleanup);
        emitter.onTimeout(cleanup);
        emitter.onError(ex -> cleanup.run());

        try {
            emitter.send(SseEmitter.event()
                .name("connected")
                .data(Map.of("unreadCount", initialUnreadCount)));
        } catch (IOException ex) {
            cleanup.run();
        }
        return emitter;
    }

    public void pushNewNotification(Long userId, NotificationDto dto, long unreadCount) {
        sendEvent(userId, "notification", Map.of("notification", dto, "unreadCount", unreadCount));
    }

    public void pushUnreadCount(Long userId, long unreadCount) {
        sendEvent(userId, "unread-count", Map.of("unreadCount", unreadCount));
    }

    @Scheduled(fixedDelay = 25_000L)
    public void sendHeartbeats() {
        if (emittersByUser.isEmpty()) return;
        for (Map.Entry<Long, CopyOnWriteArrayList<SseEmitter>> entry : emittersByUser.entrySet()) {
            Long userId = entry.getKey();
            for (SseEmitter emitter : entry.getValue()) {
                try {
                    emitter.send(SseEmitter.event().name("ping").data("ok"));
                } catch (Exception ex) {
                    removeEmitter(userId, emitter);
                }
            }
        }
    }

    private void sendEvent(Long userId, String eventName, Object payload) {
        List<SseEmitter> list = emittersByUser.get(userId);
        if (list == null || list.isEmpty()) return;
        for (SseEmitter emitter : list) {
            try {
                emitter.send(SseEmitter.event().name(eventName).data(payload));
            } catch (Exception ex) {
                removeEmitter(userId, emitter);
            }
        }
    }

    private void removeEmitter(Long userId, SseEmitter emitter) {
        CopyOnWriteArrayList<SseEmitter> list = emittersByUser.get(userId);
        if (list != null) {
            list.remove(emitter);
            if (list.isEmpty()) {
                emittersByUser.remove(userId, list);
            }
        }
    }
}