'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Modal from '@/components/ui/Modal';
import { adminService } from '@/services/admin.service';
import { formatAdminDateTimeVn } from '@/lib/admin-navigation';

function makeIdemKey() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return `adm-not-${crypto.randomUUID()}`;
  return `adm-not-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function statusBadge(status) {
  const s = String(status || 'DRAFT').toUpperCase();
  if (s === 'SENT') return { cls: 'bg-[#E6F7F7] text-[#0B253B] border-[#007F7B]/25', label: 'Đã gửi' };
  if (s === 'SCHEDULED') return { cls: 'bg-sky-50 text-sky-800 border-sky-200', label: 'Đã lên lịch' };
  if (s === 'CANCELLED') return { cls: 'bg-slate-100 text-slate-700 border-slate-300', label: 'Đã hủy' };
  return { cls: 'bg-amber-50 text-amber-800 border-amber-200', label: 'Bản nháp' };
}

export default function AdminNotificationManagement() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState('SYSTEM');
  const [priority, setPriority] = useState('NORMAL');
  const [targetAudience, setTargetAudience] = useState('ALL_USERS');
  const [targetRole, setTargetRole] = useState('USER');
  const [userIdsText, setUserIdsText] = useState('');
  const [actionUrl, setActionUrl] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [confirmSendOpen, setConfirmSendOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const idemRef = useRef(makeIdemKey());

  const loadCampaigns = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminService.listNotificationCampaigns();
      setCampaigns(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      setError(err?.message || 'Không thể tải danh sách thông báo quản trị.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => loadCampaigns(), 0);
    return () => clearTimeout(t);
  }, [loadCampaigns]);

  function buildPayload(saveAsDraft = false) {
    const ids =
      targetAudience === 'SPECIFIC_USERS'
        ? userIdsText
            .split(/[,\s]+/)
            .map((s) => s.trim())
            .filter((s) => /^\d+$/.test(s))
            .map(Number)
        : undefined;
    return {
      title: title.trim(),
      message: message.trim(),
      category,
      priority,
      targetAudience,
      targetRole: targetAudience === 'ROLE' ? targetRole : undefined,
      targetUserIds: ids,
      actionUrl: actionUrl.trim() || undefined,
      scheduledAt: !saveAsDraft && scheduledAt ? new Date(scheduledAt).toISOString() : undefined,
      saveAsDraft,
      idempotencyKey: idemRef.current,
    };
  }

  async function submitCampaign(saveAsDraft = false) {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await adminService.createNotificationCampaign(buildPayload(saveAsDraft));
      setNotice(saveAsDraft ? 'Đã lưu bản nháp thông báo.' : scheduledAt ? 'Đã lên lịch gửi thông báo.' : 'Đã gửi thông báo thành công.');
      setTitle('');
      setMessage('');
      setActionUrl('');
      setScheduledAt('');
      setConfirmSendOpen(false);
      idemRef.current = makeIdemKey();
      await loadCampaigns();
    } catch (err) {
      setError(err?.message || 'Không thể xử lý thông báo.');
    } finally {
      setBusy(false);
    }
  }

  async function handleSendNow(id) {
    setBusy(true);
    setError('');
    try {
      await adminService.sendNotificationCampaign(id);
      setNotice('Đã gửi chiến dịch thông báo.');
      await loadCampaigns();
    } catch (err) {
      setError(err?.message || 'Không thể gửi thông báo.');
    } finally {
      setBusy(false);
    }
  }

  async function handleCancel(id) {
    setBusy(true);
    setError('');
    try {
      await adminService.cancelNotificationCampaign(id);
      setNotice('Đã hủy thông báo chưa gửi.');
      await loadCampaigns();
    } catch (err) {
      setError(err?.message || 'Không thể hủy thông báo.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-6">
      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          {error}
        </div>
      )}
      {notice && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
          {notice}
        </div>
      )}

      {/* Compose + Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-4 text-xs">
          <h2 className="font-headline text-base font-extrabold text-[#102F43]">Soạn thông báo hệ thống</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="font-semibold text-[#102F43]">Tiêu đề thông báo *</span>
              <input
                type="text"
                maxLength={160}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ví dụ: Lịch bảo trì hệ thống TripMate AI"
                className="rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs text-[#102F43]"
              />
            </label>
            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="font-semibold text-[#102F43]">Nội dung (văn bản thuần, tối đa 500 ký tự) *</span>
              <textarea
                rows={3}
                maxLength={500}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Nhập nội dung rõ ràng, không dùng HTML hoặc script..."
                className="rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs text-[#102F43]"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-semibold text-[#102F43]">Nhóm thông báo</span>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-xl border border-[#E2E8F0] px-3 py-2">
                <option value="SYSTEM">Hệ thống</option>
                <option value="AI">AI &amp; Credit</option>
                <option value="COMMUNITY">Cộng đồng</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-semibold text-[#102F43]">Mức độ quan trọng</span>
              <select value={priority} onChange={(e) => setPriority(e.target.value)} className="rounded-xl border border-[#E2E8F0] px-3 py-2">
                <option value="LOW">Thấp (LOW)</option>
                <option value="NORMAL">Bình thường (NORMAL)</option>
                <option value="HIGH">Cao (HIGH)</option>
                <option value="CRITICAL">Khẩn cấp (CRITICAL)</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-semibold text-[#102F43]">Đối tượng nhận</span>
              <select value={targetAudience} onChange={(e) => setTargetAudience(e.target.value)} className="rounded-xl border border-[#E2E8F0] px-3 py-2">
                <option value="ALL_USERS">Tất cả người dùng đang hoạt động</option>
                <option value="ROLE">Theo vai trò hệ thống</option>
                <option value="SPECIFIC_USERS">Danh sách ID người dùng cụ thể</option>
              </select>
            </label>
            {targetAudience === 'ROLE' && (
              <label className="flex flex-col gap-1">
                <span className="font-semibold text-[#102F43]">Vai trò nhận</span>
                <select value={targetRole} onChange={(e) => setTargetRole(e.target.value)} className="rounded-xl border border-[#E2E8F0] px-3 py-2">
                  <option value="USER">USER</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              </label>
            )}
            {targetAudience === 'SPECIFIC_USERS' && (
              <label className="flex flex-col gap-1">
                <span className="font-semibold text-[#102F43]">ID người dùng (phân cách dấu phẩy)</span>
                <input
                  type="text"
                  value={userIdsText}
                  onChange={(e) => setUserIdsText(e.target.value)}
                  placeholder="Ví dụ: 12, 15, 19"
                  className="rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs"
                />
              </label>
            )}
            <label className="flex flex-col gap-1">
              <span className="font-semibold text-[#102F43]">Đường dẫn nội bộ (tuỳ chọn)</span>
              <input
                type="text"
                value={actionUrl}
                onChange={(e) => setActionUrl(e.target.value)}
                placeholder="/app/dashboard"
                className="rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-semibold text-[#102F43]">Hẹn giờ gửi (để trống = gửi ngay)</span>
              <input
                type="datetime-local"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs"
              />
            </label>
          </div>

          <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
            <button
              type="button"
              disabled={busy || !title.trim() || !message.trim()}
              onClick={() => submitCampaign(true)}
              className="rounded-xl border border-[#E2E8F0] px-4 py-2 font-semibold text-[#102F43] disabled:opacity-50"
            >
              Lưu bản nháp
            </button>
            <button
              type="button"
              disabled={busy || !title.trim() || !message.trim()}
              onClick={() => setConfirmSendOpen(true)}
              className="rounded-xl bg-[#007F7B] hover:bg-[#06695F] px-5 py-2 font-semibold text-white disabled:opacity-50"
            >
              {scheduledAt ? 'Lên lịch gửi' : 'Gửi thông báo'}
            </button>
          </div>
        </div>

        {/* Live Preview */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-3 text-xs h-fit">
          <h3 className="font-headline text-sm font-bold text-[#102F43]">Xem trước hiển thị</h3>
          <div className="rounded-2xl border border-[#E2E8F0] bg-[#E5F5EF]/40 p-4 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-headline font-bold text-[#102F43]">{title.trim() || 'Tiêu đề thông báo'}</span>
              <span className="px-2 py-0.5 rounded-full bg-[#0B253B] text-white text-[10px] font-bold">{priority}</span>
            </div>
            <p className="text-[#475569] break-words">{message.trim() || 'Nội dung thông báo sẽ hiển thị tại đây.'}</p>
            {actionUrl.trim() && (
              <span className="inline-block text-[#007F7B] font-semibold pt-1">Điều hướng: {actionUrl.trim()} →</span>
            )}
          </div>
        </div>
      </div>

      {/* History Table */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-base font-extrabold text-[#102F43]">Lịch sử gửi &amp; Tỷ lệ đã đọc</h2>
          <button
            type="button"
            onClick={loadCampaigns}
            disabled={loading}
            className="rounded-xl border border-[#E2E8F0] px-3 py-1.5 text-xs font-semibold text-[#102F43]"
          >
            {loading ? 'Đang tải…' : 'Làm mới'}
          </button>
        </div>

        {campaigns.length === 0 ? (
          <p className="text-xs text-[#64748B] py-6 text-center">Chưa có chiến dịch thông báo nào.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E2E8F0] text-[#64748B]">
                <tr>
                  <th className="py-2.5 pr-3">Tiêu đề</th>
                  <th className="py-2.5 pr-3">Đối tượng</th>
                  <th className="py-2.5 pr-3">Trạng thái</th>
                  <th className="py-2.5 pr-3">Đã gửi / Đã đọc</th>
                  <th className="py-2.5 pr-3">Thời gian</th>
                  <th className="py-2.5 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]/70">
                {campaigns.map((c) => {
                  const st = statusBadge(c.status);
                  return (
                    <tr key={c.id}>
                      <td className="py-3 pr-3 font-semibold text-[#102F43]">{c.title}</td>
                      <td className="py-3 pr-3 text-[#475569]">{c.targetAudience}{c.targetRole ? ` (${c.targetRole})` : ''}</td>
                      <td className="py-3 pr-3">
                        <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${st.cls}`}>{st.label}</span>
                      </td>
                      <td className="py-3 pr-3 tm-num">
                        {c.recipientCount} nhận · {c.readCount} đọc ({c.readRatePercent}%)
                      </td>
                      <td className="py-3 pr-3 tm-num text-[#64748B]">
                        {formatAdminDateTimeVn(c.sentAt || c.scheduledAt || c.createdAt)}
                      </td>
                      <td className="py-3 text-right space-x-2">
                        {(c.status === 'DRAFT' || c.status === 'SCHEDULED') && (
                          <>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleSendNow(c.id)}
                              className="text-[#007F7B] font-semibold hover:underline"
                            >
                              Gửi ngay
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleCancel(c.id)}
                              className="text-red-600 font-semibold hover:underline"
                            >
                              Hủy
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Confirm Bulk Send Modal */}
      <Modal open={confirmSendOpen} onClose={() => !busy && setConfirmSendOpen(false)} ariaLabel="Xác nhận gửi thông báo">
        <div className="p-6 space-y-4 text-xs">
          <h3 className="font-headline text-base font-extrabold text-[#102F43]">Xác nhận gửi thông báo?</h3>
          <p className="text-[#64748B]">
            Thao tác này sẽ gửi thông báo <strong>{title}</strong> tới đối tượng <strong>{targetAudience}</strong> và ghi vào Audit Log.
          </p>
          <div className="flex justify-end gap-2">
            <button type="button" disabled={busy} onClick={() => setConfirmSendOpen(false)} className="rounded-xl border border-[#E2E8F0] px-4 py-2 font-semibold">
              Hủy
            </button>
            <button type="button" disabled={busy} onClick={() => submitCampaign(false)} className="rounded-xl bg-[#007F7B] px-4 py-2 font-semibold text-white">
              {busy ? 'Đang gửi…' : 'Xác nhận gửi'}
            </button>
          </div>
        </div>
      </Modal>
    </section>
  );
}
