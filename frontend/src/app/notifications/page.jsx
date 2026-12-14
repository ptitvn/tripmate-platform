'use client';

import { useEffect, useState } from 'react';
import WorkspaceLayout from '@/components/layouts/WorkspaceLayout';
import { utilitiesService } from '@/services/utilities.service';

export default function NotificationsPage() {
  const [items, setItems] = useState([]);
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

  return (
    <WorkspaceLayout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-border pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">Trung tâm thông báo</p>
            <h1 className="text-2xl font-bold text-on-surface mt-1">
              Thông báo &amp; Nhắc nhở ({unreadCount} chưa đọc)
            </h1>
          </div>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleReadAll}
              className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-on-primary"
            >
              Đánh dấu tất cả đã đọc
            </button>
          )}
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
            ) : items.length === 0 ? (
              <p className="p-8 text-center text-xs text-on-surface-muted">
                Chưa có thông báo nào. Thông báo sẽ tự động xuất hiện khi bạn có công việc được giao, chuyến đi sắp khởi hành hoặc giao dịch nhóm.
              </p>
            ) : (
              items.map((n) => (
                <div key={n.id} className={`p-4 flex items-start justify-between gap-3 ${n.read ? '' : 'bg-emerald-50/40'}`}>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      {!n.read && <span className="h-2 w-2 rounded-full bg-primary" />}
                      <p className="text-sm font-semibold text-on-surface">{n.title}</p>
                    </div>
                    <p className="text-xs text-on-surface-muted">{n.message}</p>
                    <p className="text-[11px] text-on-surface-muted">{n.type}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 text-xs">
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
              ))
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
