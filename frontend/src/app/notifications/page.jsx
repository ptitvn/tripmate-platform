'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import WorkspaceLayout from '@/components/layouts/WorkspaceLayout';
import { utilitiesService } from '@/services/utilities.service';

function dateBucketLabel(iso) {
  if (!iso) return 'Trước đó';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Trước đó';
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startYesterday = startToday - 86400000;
  const t = d.getTime();
  if (t >= startToday) return 'Hôm nay';
  if (t >= startYesterday) return 'Hôm qua';
  return 'Trước đó';
}

function resolveNotifHref(n) {
  const refType = String(n?.referenceType || '').toUpperCase();
  const refId = n?.referenceId ? String(n.referenceId).trim() : '';
  const type = String(n?.type || '').toUpperCase();
  if (!refId || !/^\d+$/.test(refId)) return null;
  if (refType === 'TRIP') {
    if (type.includes('TASK') || type.includes('CHECKLIST')) return `/app/checklist?tripId=${refId}`;
    if (type.includes('SETTLE') || type.includes('EXPENSE')) return `/app/split?tripId=${refId}`;
    if (type.includes('BUDGET')) return `/app/budget?tripId=${refId}`;
    return `/app/trips/${refId}`;
  }
  if (refType === 'TASK' || refType === 'CHECKLIST') return '/app/checklist';
  if (refType === 'EXPENSE' || refType === 'SETTLEMENT') return '/app/split';
  return null;
}

const NOTIF_FILTERS = [
  ['ALL', 'Tất cả'],
  ['UNREAD', 'Chưa đọc'],
  ['TRIP', 'Chuyến đi'],
  ['INVITE', 'Lời mời'],
  ['TASK', 'Công việc'],
  ['FINANCE', 'Tài chính'],
  ['SYSTEM', 'Hệ thống'],
];

function classifyNotif(type = '') {
  const t = String(type || '').toUpperCase();
  if (t.includes('INVIT')) return { group: 'INVITE', icon: 'mail', label: 'Lời mời' };
  if (t.includes('TASK') || t.includes('CHECKLIST')) return { group: 'TASK', icon: 'task_alt', label: 'Công việc' };
  if (t.includes('EXPENSE') || t.includes('SETTLE') || t.includes('BUDGET') || t.includes('FINANCE')) {
    return { group: 'FINANCE', icon: 'payments', label: 'Tài chính' };
  }
  if (t.includes('TRIP') || t.includes('DEPARTURE') || t.includes('ITINERARY')) {
    return { group: 'TRIP', icon: 'luggage', label: 'Chuyến đi' };
  }
  return { group: 'SYSTEM', icon: 'notifications', label: 'Hệ thống' };
}

export default function NotificationsPage() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [prefs, setPrefs] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function loadAll() {
    setError('');
    try {
      const [listRes, prefRes] = await Promise.all([
        utilitiesService.listNotifications(),
        utilitiesService.getNotificationPreferences(),
      ]);
      setItems(listRes?.data || []);
      setPrefs(prefRes?.data || null);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('tripmate:notifications-changed'));
      }
    } catch (err) {
      setError(err?.message || 'Không thể tải danh sách thông báo.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const [listRes, prefRes] = await Promise.all([
          utilitiesService.listNotifications(),
          utilitiesService.getNotificationPreferences(),
        ]);
        if (!active) return;
        setItems(listRes?.data || []);
        setPrefs(prefRes?.data || null);
      } catch (err) {
        if (!active) return;
        setError(err?.message || 'Vui lòng đăng nhập để xem thông báo.');
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => { active = false; };
  }, []);

  async function handleReadAll() {
    setError('');
    try {
      await utilitiesService.markAllNotificationsRead();
      setNotice('Đã đánh dấu tất cả thông báo là đã đọc.');
      await loadAll();
    } catch (err) {
      setError(err?.message || 'Không thể cập nhật thông báo.');
    }
  }

  async function handleMarkRead(id) {
    try {
      await utilitiesService.markNotificationRead(id);
      await loadAll();
    } catch (err) {
      setError(err?.message || 'Không thể đánh dấu đã đọc.');
    }
  }

  async function handleDelete(id) {
    try {
      await utilitiesService.deleteNotification(id);
      await loadAll();
    } catch (err) {
      setError(err?.message || 'Không thể xóa thông báo.');
    }
  }

  async function handleSavePrefs(e) {
    e.preventDefault();
    if (!prefs) return;
    setError('');
    setNotice('');
    try {
      const res = await utilitiesService.updateNotificationPreferences(prefs);
      setPrefs(res?.data || prefs);
      setNotice('Đã lưu cấu hình thông báo và nhắc nhở.');
    } catch (err) {
      setError(err?.message || 'Không thể lưu cấu hình thông báo.');
    }
  }

  const unreadCount = items.filter((n) => !n.read).length;
  const filteredItems = items.filter((n) => {
    if (filter === 'ALL') return true;
    if (filter === 'UNREAD') return !n.read;
    return classifyNotif(n.type).group === filter;
  });

  return (
    <WorkspaceLayout title="Trung tâm thông báo">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6 tm-tab-panel">
        <div className="rounded-[24px] bg-[#103D35] text-white p-6 sm:p-8 shadow-[0_14px_38px_-16px_rgba(16,61,53,0.4)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#E5C992]">
              Trung tâm thông báo
            </p>
            <h1 className="font-headline text-2xl sm:text-3xl font-extrabold text-white mt-1 tm-num">
              Thông báo &amp; Nhắc nhở ({unreadCount} chưa đọc)
            </h1>
          </div>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleReadAll}
              className="rounded-full bg-[#087F73] hover:bg-[#06665D] px-5 py-2.5 text-xs font-label font-semibold text-white transition-colors shrink-0"
            >
              Đánh dấu tất cả đã đọc
            </button>
          )}
        </div>

        {/* Filter Pills (UI-805) */}
        <div className="flex flex-wrap gap-1.5">
          {NOTIF_FILTERS.map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-label font-semibold border transition-all ${
                filter === key
                  ? 'border-[#103D35] bg-[#103D35] text-white'
                  : 'border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#087F73] hover:text-[#142D29]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {error && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 flex items-center justify-between gap-3">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                loadAll();
              }}
              className="rounded-md border border-red-300 bg-white px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-50 shrink-0"
            >
              Thử lại
            </button>
          </div>
        )}
        {notice && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-2xl border border-border bg-surface divide-y divide-border">
            {loading ? (
              <p className="p-6 text-xs text-on-surface-muted">Đang tải thông báo...</p>
            ) : error ? (
              <p className="p-8 text-center text-xs text-red-600">
                Không thể hiển thị danh sách thông báo do lỗi tải dữ liệu. Vui lòng nhấn &ldquo;Thử lại&rdquo; ở phía trên.
              </p>
            ) : filteredItems.length === 0 ? (
              <p className="p-8 text-center text-xs text-on-surface-muted">
                Không có thông báo nào trong mục này. Thông báo sẽ tự động xuất hiện khi bạn có công việc được giao, chuyến đi sắp khởi hành hoặc giao dịch nhóm.
              </p>
            ) : (
              ['Hôm nay', 'Hôm qua', 'Trước đó'].map((bucket) => {
                const groupItems = filteredItems.filter((n) => dateBucketLabel(n.createdAt) === bucket);
                if (groupItems.length === 0) return null;
                return (
                  <div key={bucket}>
                    <div className="bg-[#F8F7F3] px-4 py-2 text-[11px] font-label font-bold uppercase tracking-wider text-[#64748B] border-b border-[#E2E8F0]">
                      {bucket} ({groupItems.length})
                    </div>
                    <div className="divide-y divide-border">
                      {groupItems.map((n) => {
                        const meta = classifyNotif(n.type);
                        const href = resolveNotifHref(n);
                        return (
                          <div key={n.id} className={`p-4 flex items-start justify-between gap-3 ${n.read ? '' : 'bg-[#DCEDE5]/35'}`}>
                            <div className="flex items-start gap-3 min-w-0">
                              <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${n.read ? 'bg-[#F8F7F3] text-[#64748B]' : 'bg-[#103D35] text-[#E5C992]'}`}>
                                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">{meta.icon}</span>
                              </span>
                              <div className="space-y-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  {!n.read && <span className="h-2 w-2 rounded-full bg-[#087F73] shrink-0" />}
                                  {href ? (
                                    <Link
                                      href={href}
                                      onClick={() => { if (!n.read) handleMarkRead(n.id); }}
                                      className="text-sm font-semibold text-[#142D29] hover:text-[#087F73] hover:underline truncate"
                                    >
                                      {n.title}
                                    </Link>
                                  ) : (
                                    <p className="text-sm font-semibold text-[#142D29]">{n.title}</p>
                                  )}
                                </div>
                                <p className="text-xs text-[#64748B]">{n.message}</p>
                                <p className="text-[11px] text-[#64748B] tm-num">
                                  {meta.label}{n.createdAt ? ` · ${new Date(n.createdAt).toLocaleString('vi-VN')}` : ''}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0 text-xs">
                              {href && (
                                <Link
                                  href={href}
                                  onClick={() => { if (!n.read) handleMarkRead(n.id); }}
                                  className="text-[#087F73] font-semibold hover:underline"
                                >
                                  Mở
                                </Link>
                              )}
                              {!n.read && (
                                <button type="button" onClick={() => handleMarkRead(n.id)} className="text-primary hover:underline">
                                  Đã đọc
                                </button>
                              )}
                              <button type="button" onClick={() => handleDelete(n.id)} className="text-red-600 hover:underline">
                                Xóa
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {prefs && (
            <form onSubmit={handleSavePrefs} className="rounded-2xl border border-border bg-surface p-5 space-y-3 h-fit">
              <h2 className="text-base font-semibold text-on-surface">Tùy chọn nhắc nhở</h2>
              {[
                ['tripInvitationsEnabled', 'Lời mời & thành viên chuyến đi'],
                ['taskRemindersEnabled', 'Công việc được giao & sắp đến hạn'],
                ['departureRemindersEnabled', 'Nhắc lịch khởi hành chuyến đi'],
                ['checklistRemindersEnabled', 'Nhắc vật dụng checklist chưa xong'],
                ['financeAlertsEnabled', 'Chi tiêu & xác nhận thanh toán'],
                ['aiAlertsEnabled', 'Trạng thái tạo lịch trình AI'],
              ].map(([key, label]) => (
                <label key={key} className="flex items-center gap-2 text-xs text-on-surface">
                  <input
                    type="checkbox"
                    checked={Boolean(prefs[key])}
                    onChange={(e) => setPrefs((prev) => ({ ...prev, [key]: e.target.checked }))}
                  />
                  {label}
                </label>
              ))}
              <div>
                <label className="block text-xs text-on-surface-muted mb-1">Múi giờ nhắc nhở</label>
                <input
                  type="text"
                  value={prefs.timezone || 'Asia/Ho_Chi_Minh'}
                  onChange={(e) => setPrefs((prev) => ({ ...prev, timezone: e.target.value }))}
                  className="w-full rounded-lg border border-border px-3 py-1.5 text-xs"
                />
              </div>
              <button type="submit" className="w-full rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-on-primary">
                Lưu cấu hình
              </button>
            </form>
          )}
        </div>
      </div>
    </WorkspaceLayout>
  );
}
