'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { utilitiesService } from '@/services/utilities.service';

const NotificationContext = createContext({
  unreadCount: 0,
  recentNotifs: [],
  loadingRecent: false,
  sseConnected: false,
  pulseBell: false,
  refreshNotifications: async () => {},
  markRead: async () => {},
  markUnread: async () => {},
  markAllRead: async () => {},
  archiveNotif: async () => {},
  deleteNotif: async () => {},
});

const CHANNEL_NAME = 'tripmate-notifications-sync';

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [unreadCount, setUnreadCount] = useState(0);
  const [recentNotifs, setRecentNotifs] = useState([]);
  const [loadingRecent, setLoadingRecent] = useState(false);
  const [sseConnected, setSseConnected] = useState(false);
  const [pulseBell, setPulseBell] = useState(false);

  const seenIdsRef = useRef(new Set());
  const channelRef = useRef(null);
  const sseRef = useRef(null);
  const userId = user?.id ? String(user.id) : null;

  const broadcastSync = useCallback((payload = { type: 'SYNC' }) => {
    try {
      channelRef.current?.postMessage(payload);
    } catch {
      // BroadcastChannel unavailable in older/restricted contexts
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('tripmate:notifications-changed'));
    }
  }, []);

  const refreshNotifications = useCallback(async ({ includeRecent = true } = {}) => {
    if (!userId) return;
    try {
      if (includeRecent) {
        setLoadingRecent(true);
        const res = await utilitiesService.queryNotifications({ status: 'ALL', page: 0, size: 12 });
        const d = res?.data || {};
        const items = Array.isArray(d.items) ? d.items : [];
        items.forEach((it) => seenIdsRef.current.add(it.id));
        setRecentNotifs(items);
        setUnreadCount(Number(d.unreadCount ?? 0));
      } else {
        const res = await utilitiesService.getUnreadCount();
        setUnreadCount(Number(res?.data?.unreadCount ?? 0));
      }
    } catch {
      // Silent network error; fallback polling or reconnect will retry
    } finally {
      if (includeRecent) setLoadingRecent(false);
    }
  }, [userId]);

  // Reset state immediately when user logs out or switches accounts (TASK 11)
  useEffect(() => {
    if (!userId) {
      if (sseRef.current) {
        sseRef.current.close();
        sseRef.current = null;
      }
      seenIdsRef.current.clear();
      return undefined;
    }

    const initTimer = setTimeout(() => {
      refreshNotifications({ includeRecent: true });
    }, 0);

    // Multi-tab BroadcastChannel sync (TASK 11 / Scenario 06)
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      channelRef.current = ch;
      ch.onmessage = (ev) => {
        const msg = ev?.data;
        if (!msg || (msg.userId && String(msg.userId) !== userId)) return;
        refreshNotifications({ includeRecent: true });
      };
    }

    // SSE Realtime stream (cookie-authenticated same-origin /api/notifications/stream)
    let pollTimer = null;
    const startPollingFallback = () => {
      if (pollTimer) return;
      pollTimer = setInterval(() => {
        if (typeof document !== 'undefined' && document.hidden) return;
        refreshNotifications({ includeRecent: false });
      }, 45_000);
    };

    if (typeof EventSource !== 'undefined') {
      const es = new EventSource('/api/notifications/stream', { withCredentials: true });
      sseRef.current = es;

      es.addEventListener('connected', (ev) => {
        setSseConnected(true);
        if (pollTimer) {
          clearInterval(pollTimer);
          pollTimer = null;
        }
        try {
          const data = JSON.parse(ev.data || '{}');
          if (typeof data.unreadCount === 'number') setUnreadCount(data.unreadCount);
        } catch {}
      });

      es.addEventListener('unread-count', (ev) => {
        try {
          const data = JSON.parse(ev.data || '{}');
          if (typeof data.unreadCount === 'number') setUnreadCount(data.unreadCount);
        } catch {}
      });

      es.addEventListener('notification', (ev) => {
        try {
          const data = JSON.parse(ev.data || '{}');
          if (typeof data.unreadCount === 'number') setUnreadCount(data.unreadCount);
          const n = data.notification;
          if (n && n.id && !seenIdsRef.current.has(n.id)) {
            seenIdsRef.current.add(n.id);
            setRecentNotifs((prev) => [n, ...prev.filter((x) => x.id !== n.id)].slice(0, 12));
            setPulseBell(true);
            setTimeout(() => setPulseBell(false), 1800);
            if (n.priority === 'HIGH' || n.priority === 'CRITICAL') {
              showToast({ type: 'info', title: n.title, message: n.message });
            }
          }
        } catch {}
      });

      es.onerror = () => {
        setSseConnected(false);
        startPollingFallback();
      };
    } else {
      startPollingFallback();
    }

    const onVisibility = () => {
      if (!document.hidden) refreshNotifications({ includeRecent: true });
    };
    const onOnline = () => refreshNotifications({ includeRecent: true });
    const onChanged = () => refreshNotifications({ includeRecent: false });

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('online', onOnline);
    window.addEventListener('tripmate:notifications-changed', onChanged);

    return () => {
      clearTimeout(initTimer);
      if (sseRef.current) {
        sseRef.current.close();
        sseRef.current = null;
      }
      if (pollTimer) clearInterval(pollTimer);
      if (channelRef.current) {
        channelRef.current.close();
        channelRef.current = null;
      }
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('tripmate:notifications-changed', onChanged);
    };
  }, [userId, refreshNotifications, showToast]);

  const markRead = useCallback(async (id) => {
    await utilitiesService.markNotificationRead(id);
    setRecentNotifs((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    await refreshNotifications({ includeRecent: false });
    broadcastSync({ type: 'SYNC', userId });
  }, [refreshNotifications, broadcastSync, userId]);

  const markUnread = useCallback(async (id) => {
    await utilitiesService.markNotificationUnread(id);
    setRecentNotifs((prev) => prev.map((n) => (n.id === id ? { ...n, read: false } : n)));
    await refreshNotifications({ includeRecent: false });
    broadcastSync({ type: 'SYNC', userId });
  }, [refreshNotifications, broadcastSync, userId]);

  const markAllRead = useCallback(async () => {
    await utilitiesService.markAllNotificationsRead();
    setRecentNotifs((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
    broadcastSync({ type: 'SYNC', userId });
  }, [broadcastSync, userId]);

  const archiveNotif = useCallback(async (id) => {
    await utilitiesService.archiveNotification(id);
    setRecentNotifs((prev) => prev.filter((n) => n.id !== id));
    await refreshNotifications({ includeRecent: false });
    broadcastSync({ type: 'SYNC', userId });
  }, [refreshNotifications, broadcastSync, userId]);

  const deleteNotif = useCallback(async (id) => {
    await utilitiesService.deleteNotification(id);
    setRecentNotifs((prev) => prev.filter((n) => n.id !== id));
    await refreshNotifications({ includeRecent: false });
    broadcastSync({ type: 'SYNC', userId });
  }, [refreshNotifications, broadcastSync, userId]);

  const value = useMemo(
    () => ({
      unreadCount: userId ? unreadCount : 0,
      recentNotifs: userId ? recentNotifs : [],
      loadingRecent: userId ? loadingRecent : false,
      sseConnected: userId ? sseConnected : false,
      pulseBell: userId ? pulseBell : false,
      refreshNotifications,
      markRead,
      markUnread,
      markAllRead,
      archiveNotif,
      deleteNotif,
    }),
    [userId, unreadCount, recentNotifs, loadingRecent, sseConnected, pulseBell, refreshNotifications, markRead, markUnread, markAllRead, archiveNotif, deleteNotif]
  );

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export function useNotifications() {
  return useContext(NotificationContext);
}
