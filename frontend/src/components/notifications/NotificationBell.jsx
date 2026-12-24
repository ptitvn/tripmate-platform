'use client';

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useNotifications } from '@/context/NotificationContext';

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

function formatRelativeVi(iso) {
  if (!iso) return '';
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Vừa xong';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} giờ trước`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay === 1) return 'Hôm qua';
  return `${diffDay} ngày trước`;
}

function resolveNotificationTarget(n, isAdmin = false) {
  if (n?.actionUrl && typeof n.actionUrl === 'string' && n.actionUrl.startsWith('/')) {
    return n.actionUrl;
  }
  const refType = String(n?.referenceType || '').toUpperCase();
  const refId = n?.referenceId ? String(n.referenceId).trim() : '';
  const type = String(n?.type || '').toUpperCase();

  if (refType === 'ADMIN_MODERATION' || type === 'COMMUNITY_NEW_REPORT') {
    return isAdmin ? '/admin?tab=moderation' : '/community';
  }
  if (refType === 'AI_QUOTA' || type.includes('CREDIT')) return '/app/billing/credits';
  if (refType === 'COMMUNITY_POST') return refId && /^\d+$/.test(refId) ? `/community?post=${refId}` : '/community';
  if (refType === 'TRIP' && refId && /^\d+$/.test(refId)) {
    if (type.includes('TASK') || type.includes('CHECKLIST')) return `/app/checklist?tripId=${refId}`;
    if (type.includes('SETTLE') || type.includes('EXPENSE')) return `/app/split?tripId=${refId}`;
    if (type.includes('BUDGET')) return `/app/budget?tripId=${refId}`;
    return `/app/trips/${refId}`;
  }
  return '/app/notifications';
}

function categoryMeta(category = '') {
  const c = String(category || '').toUpperCase();
  if (c === 'TRIP') return { icon: 'luggage', cls: 'bg-[#E6F7F7] text-[#007F7B]' };
  if (c === 'AI') return { icon: 'auto_awesome', cls: 'bg-emerald-50 text-emerald-700' };
  if (c === 'FINANCE') return { icon: 'payments', cls: 'bg-amber-50 text-amber-700' };
  if (c === 'CHECKLIST') return { icon: 'task_alt', cls: 'bg-sky-50 text-sky-700' };
  if (c === 'COMMUNITY') return { icon: 'forum', cls: 'bg-purple-50 text-purple-700' };
  if (c === 'SECURITY') return { icon: 'shield', cls: 'bg-red-50 text-red-600' };
  return { icon: 'notifications', cls: 'bg-[#F8F7F3] text-[#102F43]' };
}

export default function NotificationBell({ variant = 'user' }) {
  const router = useRouter();
  const isClient = useSyncExternalStore(emptySubscribe, getClientSnapshot, getServerSnapshot);
  const { unreadCount, recentNotifs, loadingRecent, pulseBell, refreshNotifications, markRead, markAllRead, archiveNotif } =
    useNotifications();

  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState('ALL'); // 'ALL' | 'UNREAD'
  const [coords, setCoords] = useState({ top: 68, right: 16 });
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const wasOpenRef = useRef(false);

  const isAdmin = variant === 'admin';
  const badgeText = unreadCount > 99 ? '99+' : String(unreadCount);

  const visibleItems = useMemo(() => {
    const list = Array.isArray(recentNotifs) ? recentNotifs : [];
    return tab === 'UNREAD' ? list.filter((n) => !n.read) : list;
  }, [recentNotifs, tab]);

  useEffect(() => {
    if (!open) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        triggerRef.current?.focus();
      }
      return undefined;
    }
    wasOpenRef.current = true;

    const updatePosition = () => {
      if (!triggerRef.current) return;
      const rect = triggerRef.current.getBoundingClientRect();
      setCoords({
        top: Math.round(rect.bottom + 8),
        right: Math.max(12, Math.round(window.innerWidth - rect.right)),
      });
    };
    updatePosition();

    const onOutside = (e) => {
      if (
        panelRef.current &&
        !panelRef.current.contains(e.target) &&
        triggerRef.current &&
        !triggerRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };

    window.addEventListener('resize', updatePosition);
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('resize', updatePosition);
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  function handleToggle() {
    const next = !open;
    setOpen(next);
    if (next) {
      refreshNotifications({ includeRecent: true });
    }
  }

  async function handleItemClick(n) {
    if (!n.read) {
      markRead(n.id).catch(() => {});
    }
    setOpen(false);
    router.push(resolveNotificationTarget(n, isAdmin));
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={handleToggle}
        title="Thông báo"
        aria-label={`Thông báo (${unreadCount} chưa đọc)`}
        aria-expanded={open}
        aria-haspopup="dialog"
        className={`relative w-9 h-9 rounded-full border border-[#E2E8F0] bg-white hover:bg-[#E6F7F7]/60 inline-flex items-center justify-center text-[#102F43] transition-colors ${
          pulseBell ? 'ring-2 ring-[#007F7B]/40' : ''
        }`}
      >
        <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
          notifications
        </span>
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center tm-num shadow-xs">
            {badgeText}
          </span>
        )}
      </button>

      {isClient &&
        open &&
        createPortal(
          <div className="fixed inset-0 z-[1300] pointer-events-none">
            {/* Mobile backdrop */}
            <div
              aria-hidden="true"
              onClick={() => setOpen(false)}
              className="sm:hidden fixed inset-0 bg-black/40 pointer-events-auto"
            />

            <section
              ref={panelRef}
              role="dialog"
              aria-modal="false"
              aria-label="Hộp thông báo nhanh"
              style={{ top: `${coords.top}px`, right: `${coords.right}px` }}
              className="pointer-events-auto fixed bottom-0 left-0 right-0 sm:bottom-auto sm:left-auto sm:w-[410px] max-h-[82dvh] sm:max-h-[min(560px,calc(100dvh-88px))] rounded-t-3xl sm:rounded-2xl border border-[#E2E8F0] bg-white shadow-2xl flex flex-col overflow-hidden"
            >
              {/* Header */}
              <div className="shrink-0 px-4 py-3.5 border-b border-[#E2E8F0] flex items-center justify-between gap-2 bg-white">
                <div className="flex items-center gap-2">
                  <span className="font-headline text-sm font-extrabold text-[#102F43]">Thông báo</span>
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-[#E6F7F7] text-[#0B253B] text-[10px] font-bold tm-num">
                      {unreadCount} chưa đọc
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={() => markAllRead().catch(() => {})}
                      className="text-[11px] font-label font-semibold text-[#007F7B] hover:underline px-2 py-1 rounded-lg hover:bg-[#E5F5EF]/60"
                    >
                      Đọc tất cả
                    </button>
                  )}
                  <Link
                    href="/app/settings?tab=notifications"
                    onClick={() => setOpen(false)}
                    aria-label="Cài đặt thông báo"
                    title="Cài đặt thông báo"
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-[#64748B] hover:text-[#102F43] hover:bg-[#F8F7F3]"
                  >
                    <span className="material-symbols-outlined text-[16px]">settings</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Đóng thông báo"
                    className="sm:hidden w-7 h-7 rounded-lg flex items-center justify-center text-[#64748B] hover:text-[#102F43]"
                  >
                    <span className="material-symbols-outlined text-[18px]">close</span>
                  </button>
                </div>
              </div>

              {/* Tabs */}
              <div className="shrink-0 px-4 py-2 border-b border-[#E2E8F0] bg-[#F8FAF9] flex items-center gap-2 text-xs">
                {[
                  ['ALL', 'Tất cả'],
                  ['UNREAD', 'Chưa đọc'],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTab(id)}
                    className={`rounded-lg px-3 py-1 font-label font-semibold transition-colors ${
                      tab === id ? 'bg-[#0B253B] text-white' : 'text-[#64748B] hover:text-[#102F43]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Scrollable Body */}
              <div data-tm-scroll-region="true" className="flex-1 min-h-0 overflow-y-auto overscroll-contain divide-y divide-[#E2E8F0]/70">
                {loadingRecent && visibleItems.length === 0 ? (
                  <div className="p-4 space-y-2.5">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-14 rounded-xl bg-[#F1F5F3] animate-pulse" />
                    ))}
                  </div>
                ) : visibleItems.length === 0 ? (
                  <div className="px-4 py-10 text-center text-xs text-[#64748B]">
                    {tab === 'UNREAD' ? 'Không có thông báo chưa đọc.' : 'Chưa có thông báo nào.'}
                  </div>
                ) : (
                  visibleItems.map((n) => {
                    const meta = categoryMeta(n.category);
                    return (
                      <div
                        key={n.id}
                        className={`px-4 py-3 flex items-start gap-3 transition-colors hover:bg-[#F8FAF9] ${
                          n.read ? 'bg-white' : 'bg-[#E5F5EF]/35'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleItemClick(n)}
                          className="flex items-start gap-3 flex-1 min-w-0 text-left"
                        >
                          <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${meta.cls}`}>
                            <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                              {meta.icon}
                            </span>
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-semibold text-[#102F43] line-clamp-1">{n.title}</p>
                              {!n.read && <span className="w-2 h-2 rounded-full bg-[#007F7B] shrink-0" aria-label="Chưa đọc" />}
                            </div>
                            <p className="text-[11px] text-[#475569] line-clamp-2 mt-0.5">{n.message}</p>
                            <span className="block text-[10px] text-[#64748B] mt-1 tm-num">
                              {formatRelativeVi(n.createdAt)}
                            </span>
                          </div>
                        </button>
                        <button
                          type="button"
                          title="Lưu trữ thông báo"
                          aria-label="Lưu trữ thông báo"
                          onClick={() => archiveNotif(n.id).catch(() => {})}
                          className="w-6 h-6 rounded-md flex items-center justify-center text-[#94A3B8] hover:text-[#102F43] hover:bg-white shrink-0"
                        >
                          <span className="material-symbols-outlined text-[15px]">archive</span>
                        </button>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Footer */}
              <div className="shrink-0 px-4 py-2.5 border-t border-[#E2E8F0] bg-[#F8F7F3] text-center">
                <Link
                  href="/app/notifications"
                  onClick={() => setOpen(false)}
                  className="text-xs font-label font-semibold text-[#007F7B] hover:underline"
                >
                  Xem tất cả thông báo →
                </Link>
              </div>
            </section>
          </div>,
          document.body
        )}
    </>
  );
}
