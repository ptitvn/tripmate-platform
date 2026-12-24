'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import WorkspaceLayout from '@/components/layouts/WorkspaceLayout';
import Modal from '@/components/ui/Modal';
import { useNotifications } from '@/context/NotificationContext';
import { useToast } from '@/context/ToastContext';
import { utilitiesService } from '@/services/utilities.service';
import { formatAdminDateTimeVn } from '@/lib/admin-navigation';

function dateBucketLabel(iso) {
  if (!iso) return 'Trước đó';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Trước đó';
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startYesterday = startToday - 86_400_000;
  const start7Days = startToday - 7 * 86_400_000;
  const t = d.getTime();
  if (t >= startToday) return 'Hôm nay';
  if (t >= startYesterday) return 'Hôm qua';
  if (t >= start7Days) return '7 ngày qua';
  return 'Trước đó';
}

function resolveNotifHref(n) {
  if (n?.actionUrl && typeof n.actionUrl === 'string' && n.actionUrl.startsWith('/')) {
    return n.actionUrl;
  }
  const refType = String(n?.referenceType || '').toUpperCase();
  const refId = n?.referenceId ? String(n.referenceId).trim() : '';
  const type = String(n?.type || '').toUpperCase();
  if (refType === 'AI_QUOTA' || type.includes('CREDIT')) return '/app/billing/credits';
  if (refType === 'COMMUNITY_POST') return refId && /^\d+$/.test(refId) ? `/community?post=${refId}` : '/community';
  if (refType === 'ADMIN_MODERATION') return '/admin?tab=moderation';
  if (refType === 'TRIP' && refId && /^\d+$/.test(refId)) {
    if (type.includes('TASK') || type.includes('CHECKLIST')) return `/app/checklist?tripId=${refId}`;
    if (type.includes('SETTLE') || type.includes('EXPENSE')) return `/app/split?tripId=${refId}`;
    if (type.includes('BUDGET')) return `/app/budget?tripId=${refId}`;
    return `/app/trips/${refId}`;
  }
  return null;
}

const FILTERS = [
  ['ALL', 'Tất cả'],
  ['UNREAD', 'Chưa đọc'],
  ['TRIP', 'Chuyến đi'],
  ['AI', 'AI & Credit'],
  ['FINANCE', 'Chi tiêu'],
  ['CHECKLIST', 'Checklist'],
  ['COMMUNITY', 'Cộng đồng'],
  ['SECURITY', 'Bảo mật'],
  ['SYSTEM', 'Hệ thống'],
  ['ARCHIVED', 'Đã lưu trữ'],
];

function categoryStyle(cat = '') {
  const c = String(cat || '').toUpperCase();
  if (c === 'TRIP') return { icon: 'luggage', label: 'Chuyến đi', cls: 'bg-[#E6F7F7] text-[#007F7B]' };
  if (c === 'AI') return { icon: 'auto_awesome', label: 'AI & Credit', cls: 'bg-emerald-50 text-emerald-700' };
  if (c === 'FINANCE') return { icon: 'payments', label: 'Chi tiêu', cls: 'bg-amber-50 text-amber-700' };
  if (c === 'CHECKLIST') return { icon: 'task_alt', label: 'Checklist', cls: 'bg-sky-50 text-sky-700' };
  if (c === 'COMMUNITY') return { icon: 'forum', label: 'Cộng đồng', cls: 'bg-purple-50 text-purple-700' };
  if (c === 'SECURITY') return { icon: 'shield', label: 'Bảo mật', cls: 'bg-red-50 text-red-600' };
  return { icon: 'notifications', label: 'Hệ thống', cls: 'bg-[#F8F7F3] text-[#102F43]' };
}

export default function NotificationsPage() {
  const { unreadCount, refreshNotifications, markAllRead } = useNotifications();
  const { showToast } = useToast();

  const [filter, setFilter] = useState('ALL');
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [daysFilter, setDaysFilter] = useState('');
  const [page, setPage] = useState(0);

  const [items, setItems] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [confirmDeleteIds, setConfirmDeleteIds] = useState(null);
  const [busyBatch, setBusyBatch] = useState(false);

  const loadFeed = useCallback(async (targetPage = 0, append = false) => {
    setLoading(true);
    setError('');
    try {
      const statusParam = filter === 'UNREAD' ? 'UNREAD' : filter === 'ARCHIVED' ? 'ARCHIVED' : 'ALL';
      const categoryParam = filter === 'ALL' || filter === 'UNREAD' || filter === 'ARCHIVED' ? '' : filter;
      const res = await utilitiesService.queryNotifications({
        status: statusParam,
        category: categoryParam,
        q: searchQuery,
        days: daysFilter ? Number(daysFilter) : undefined,
        page: targetPage,
        size: 20,
      });
      const d = res?.data || {};
      const nextItems = Array.isArray(d.items) ? d.items : [];
      setItems((prev) => (append ? [...prev, ...nextItems] : nextItems));
      setTotalItems(Number(d.totalItems ?? nextItems.length));
      setTotalPages(Math.max(1, Number(d.totalPages ?? 1)));
      setPage(Number(d.page ?? targetPage));
      if (!append) setSelectedIds([]);
    } catch (err) {
      setError(err?.message || 'Không thể tải danh sách thông báo.');
    } finally {
      setLoading(false);
    }
  }, [filter, searchQuery, daysFilter]);

  useEffect(() => {
    const t = setTimeout(() => loadFeed(0, false), 0);
    return () => clearTimeout(t);
  }, [loadFeed]);

  useEffect(() => {
    const onSync = () => {
      loadFeed(0, false);
    };
    window.addEventListener('tripmate:notifications-changed', onSync);
    return () => window.removeEventListener('tripmate:notifications-changed', onSync);
  }, [loadFeed]);

  const grouped = useMemo(() => {
    const map = new Map([
      ['Hôm nay', []],
      ['Hôm qua', []],
      ['7 ngày qua', []],
      ['Trước đó', []],
    ]);
    for (const item of items) {
      const b = dateBucketLabel(item.createdAt);
      map.get(b)?.push(item);
    }
    return Array.from(map.entries()).filter(([, list]) => list.length > 0);
  }, [items]);

  function toggleSelect(id) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  async function runSingleAction(id, actionFn, successMsg) {
    try {
      await actionFn(id);
      showToast({ type: 'success', message: successMsg });
      await loadFeed(0, false);
      await refreshNotifications({ includeRecent: true });
    } catch (err) {
      showToast({ type: 'error', message: err?.message || 'Không thể xử lý thông báo.' });
    }
  }

  async function runBatch(action, idsOverride = selectedIds) {
    if (!idsOverride || idsOverride.length === 0) return;
    setBusyBatch(true);
    try {
      const res = await utilitiesService.batchNotifications(idsOverride, action);
      showToast({ type: 'success', message: res?.message || 'Đã cập nhật thông báo.' });
      setSelectedIds([]);
      setConfirmDeleteIds(null);
      await loadFeed(0, false);
      await refreshNotifications({ includeRecent: true });
    } catch (err) {
      showToast({ type: 'error', message: err?.message || 'Không thể xử lý hàng loạt.' });
    } finally {
      setBusyBatch(false);
    }
  }

  return (
    <WorkspaceLayout title="Trung tâm thông báo">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        {/* Header */}
        <div className="rounded-[24px] border border-white/35 bg-[linear-gradient(115deg,#07525F_0%,#007D7A_55%,#07877F_100%)] text-white p-6 shadow-[0_12px_32px_rgba(0,125,122,0.16)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
          <div>
            <span className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#A7F3E8]">
              Trung tâm thông báo • Dữ liệu thời gian thực
            </span>
            <h1 className="font-headline text-2xl font-extrabold mt-0.5">
              Thông báo <span className="text-sm font-normal text-white/80 tm-num">({unreadCount} chưa đọc · {totalItems} mục)</span>
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={async () => {
                  await markAllRead();
                  showToast({ type: 'success', message: 'Đã đánh dấu tất cả là đã đọc.' });
                  await loadFeed(0, false);
                }}
                className="rounded-full bg-white text-[#0B253B] hover:bg-[#E6F7F7] px-4 py-2 text-xs font-label font-semibold transition-colors"
              >
                Đánh dấu tất cả đã đọc
              </button>
            )}
            <Link
              href="/app/settings?tab=notifications"
              className="rounded-full border border-white/25 bg-white/10 hover:bg-white/20 px-4 py-2 text-xs font-label font-semibold text-white transition-colors"
            >
              Cài đặt thông báo
            </Link>
          </div>
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTERS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-label font-semibold border transition-colors ${
                filter === id
                  ? 'bg-[#0B253B] text-white border-[#0B253B]'
                  : 'bg-white text-[#475569] border-[#E2E8F0] hover:border-[#007F7B]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Search & Time Filter */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSearchQuery(searchInput.trim());
          }}
          className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#E2E8F0] bg-white p-3"
        >
          <input
            type="text"
            placeholder="Tìm theo tiêu đề hoặc nội dung thông báo..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="flex-1 min-w-[200px] rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs text-[#102F43]"
          />
          <select
            value={daysFilter}
            onChange={(e) => setDaysFilter(e.target.value)}
            aria-label="Lọc theo thời gian"
            className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#102F43]"
          >
            <option value="">Tất cả thời gian</option>
            <option value="1">24 giờ qua</option>
            <option value="7">7 ngày qua</option>
            <option value="30">30 ngày qua</option>
          </select>
          <button
            type="submit"
            className="rounded-xl bg-[#007F7B] hover:bg-[#06695F] px-4 py-2 text-xs font-label font-semibold text-white"
          >
            Tìm kiếm
          </button>
          {(searchQuery || daysFilter) && (
            <button
              type="button"
              onClick={() => {
                setSearchInput('');
                setSearchQuery('');
                setDaysFilter('');
              }}
              className="rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs text-[#64748B] hover:text-[#102F43]"
            >
              Đặt lại
            </button>
          )}
        </form>

        {/* Batch Action Bar */}
        {selectedIds.length > 0 && (
          <div className="rounded-2xl border border-[#007F7B]/30 bg-[#E5F5EF] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#0B253B] tm-num">Đã chọn {selectedIds.length} thông báo</span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={busyBatch}
                onClick={() => runBatch('MARK_READ')}
                className="rounded-lg bg-white border border-[#E2E8F0] px-3 py-1.5 font-semibold text-[#102F43]"
              >
                Đánh dấu đã đọc
              </button>
              <button
                type="button"
                disabled={busyBatch}
                onClick={() => runBatch('MARK_UNREAD')}
                className="rounded-lg bg-white border border-[#E2E8F0] px-3 py-1.5 font-semibold text-[#102F43]"
              >
                Đánh dấu chưa đọc
              </button>
              {filter === 'ARCHIVED' ? (
                <button
                  type="button"
                  disabled={busyBatch}
                  onClick={() => runBatch('RESTORE')}
                  className="rounded-lg bg-white border border-[#E2E8F0] px-3 py-1.5 font-semibold text-[#007F7B]"
                >
                  Khôi phục
                </button>
              ) : (
                <button
                  type="button"
                  disabled={busyBatch}
                  onClick={() => runBatch('ARCHIVE')}
                  className="rounded-lg bg-white border border-[#E2E8F0] px-3 py-1.5 font-semibold text-[#102F43]"
                >
                  Lưu trữ
                </button>
              )}
              <button
                type="button"
                disabled={busyBatch}
                onClick={() => setConfirmDeleteIds(selectedIds)}
                className="rounded-lg bg-red-600 px-3 py-1.5 font-semibold text-white"
              >
                Xóa
              </button>
            </div>
          </div>
        )}

        {error && (
          <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 flex items-center justify-between gap-2">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => loadFeed(0, false)}
              className="rounded-lg border border-red-300 bg-white px-3 py-1 font-semibold text-red-700"
            >
              Thử lại
            </button>
          </div>
        )}

        {loading && items.length === 0 ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-20 rounded-2xl bg-white border border-[#E2E8F0] animate-pulse" />
            ))}
          </div>
        ) : grouped.length === 0 ? (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center space-y-2">
            <span className="material-symbols-outlined text-3xl text-[#94A3B8]">notifications_off</span>
            <p className="text-sm font-semibold text-[#102F43]">
              {searchQuery ? 'Không tìm thấy thông báo phù hợp' : 'Chưa có thông báo nào trong mục này'}
            </p>
            <p className="text-xs text-[#64748B]">
              Các cập nhật về chuyến đi, AI Credit, chi tiêu nhóm và cộng đồng sẽ xuất hiện tại đây.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {grouped.map(([bucket, list]) => (
              <section key={bucket} className="space-y-2.5">
                <h2 className="text-xs font-label font-bold uppercase tracking-wider text-[#64748B] px-1">
                  {bucket}
                </h2>
                <div className="rounded-2xl border border-[#E2E8F0] bg-white divide-y divide-[#E2E8F0] overflow-hidden">
                  {list.map((n) => {
                    const meta = categoryStyle(n.category);
                    const href = resolveNotifHref(n);
                    const checked = selectedIds.includes(n.id);
                    return (
                      <div
                        key={n.id}
                        className={`p-4 flex items-start gap-3 transition-colors ${
                          n.read ? 'bg-white' : 'bg-[#E5F5EF]/30'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleSelect(n.id)}
                          aria-label={`Chọn thông báo ${n.title}`}
                          className="mt-2 accent-[#007F7B]"
                        />
                        <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${meta.cls}`}>
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            {meta.icon}
                          </span>
                        </span>
                        <div className="flex-1 min-w-0 space-y-1 text-xs">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-headline font-bold text-sm text-[#102F43]">{n.title}</span>
                            {!n.read && (
                              <span className="px-2 py-0.5 rounded-full bg-[#007F7B] text-white text-[10px] font-bold">
                                Mới
                              </span>
                            )}
                            <span className="text-[11px] text-[#64748B] tm-num">
                              {formatAdminDateTimeVn(n.createdAt)}
                            </span>
                          </div>
                          <p className="text-[#475569] break-words">{n.message}</p>
                          <div className="flex flex-wrap items-center gap-3 pt-1">
                            {href && (
                              <Link
                                href={href}
                                onClick={() => {
                                  if (!n.read) utilitiesService.markNotificationRead(n.id).catch(() => {});
                                }}
                                className="font-label font-semibold text-[#007F7B] hover:underline"
                              >
                                Mở nội dung →
                              </Link>
                            )}
                            {n.read ? (
                              <button
                                type="button"
                                onClick={() =>
                                  runSingleAction(n.id, utilitiesService.markNotificationUnread, 'Đã đánh dấu chưa đọc.')
                                }
                                className="text-[#64748B] hover:text-[#102F43] font-medium"
                              >
                                Đánh dấu chưa đọc
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  runSingleAction(n.id, utilitiesService.markNotificationRead, 'Đã đánh dấu đã đọc.')
                                }
                                className="text-[#007F7B] hover:underline font-semibold"
                              >
                                Đánh dấu đã đọc
                              </button>
                            )}
                            {filter === 'ARCHIVED' ? (
                              <button
                                type="button"
                                onClick={() =>
                                  runSingleAction(n.id, utilitiesService.restoreNotification, 'Đã khôi phục thông báo.')
                                }
                                className="text-[#007F7B] hover:underline font-medium"
                              >
                                Khôi phục
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  runSingleAction(n.id, utilitiesService.archiveNotification, 'Đã lưu trữ thông báo.')
                                }
                                className="text-[#64748B] hover:text-[#102F43] font-medium"
                              >
                                Lưu trữ
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteIds([n.id])}
                              className="text-red-600 hover:underline font-medium"
                            >
                              Xóa
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}

            {page + 1 < totalPages && (
              <div className="text-center pt-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => loadFeed(page + 1, true)}
                  className="rounded-full border border-[#E2E8F0] bg-white hover:border-[#007F7B] px-6 py-2 text-xs font-label font-semibold text-[#102F43]"
                >
                  {loading ? 'Đang tải…' : 'Xem thêm thông báo'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Confirm Delete Modal */}
      <Modal
        open={Boolean(confirmDeleteIds)}
        onClose={() => !busyBatch && setConfirmDeleteIds(null)}
        ariaLabel="Xác nhận xóa thông báo"
        closeOnBackdrop={!busyBatch}
      >
        {confirmDeleteIds && (
          <div className="p-6 space-y-4 text-xs">
            <h3 className="font-headline text-base font-extrabold text-[#102F43]">
              Xác nhận xóa {confirmDeleteIds.length} thông báo?
            </h3>
            <p className="text-[#64748B]">
              Thông báo sau khi xóa sẽ không thể khôi phục trong trung tâm thông báo cá nhân.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={busyBatch}
                onClick={() => setConfirmDeleteIds(null)}
                className="rounded-xl border border-[#E2E8F0] px-4 py-2 font-semibold text-[#102F43]"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={busyBatch}
                onClick={() => runBatch('DELETE', confirmDeleteIds)}
                className="rounded-xl bg-red-600 hover:bg-red-700 px-4 py-2 font-semibold text-white"
              >
                {busyBatch ? 'Đang xóa…' : 'Xác nhận xóa'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </WorkspaceLayout>
  );
}
