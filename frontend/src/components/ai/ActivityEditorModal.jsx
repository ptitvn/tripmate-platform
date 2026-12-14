'use client';
import { useState } from 'react';
import { errorText } from '@/lib/api';

const CATEGORIES = [
  'Tham quan',
  'Ăn uống',
  'Di chuyển',
  'Nghỉ ngơi',
  'Lưu trú',
  'Mua sắm',
  'Giải trí',
  'Hoạt động ngoài trời',
  'Hoạt động văn hóa',
  'Hoạt động khác',
];

export default function ActivityEditorModal({
  mode = 'add', // 'add' | 'edit' | 'duplicate'
  initialDayNumber = 1,
  totalDays = 1,
  activity = null,
  onSave,
  onClose,
}) {
  const [form, setForm] = useState(() => ({
    dayNumber: initialDayNumber,
    title: mode === 'duplicate' && activity ? `${activity.title} (Bản sao)` : activity?.title || '',
    category: activity?.category || 'Tham quan',
    placeName: activity?.placeName || '',
    address: activity?.address || '',
    description: activity?.description || '',
    startTime: activity?.startTime || '09:00',
    endTime: activity?.endTime || '10:30',
    estimatedCost: activity?.estimatedCost ?? 0,
    transportationSuggestion: activity?.transportationSuggestion || '',
    preparationNotes: activity?.preparationNotes || '',
    locked: mode === 'edit' ? Boolean(activity?.locked) : false,
  }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.placeName.trim()) {
      setError('Vui lòng nhập đầy đủ Tên hoạt động và Địa điểm.');
      return;
    }
    if (Number(form.estimatedCost) < 0) {
      setError('Chi phí dự kiến không được âm.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave({
        dayNumber: Number(form.dayNumber),
        title: form.title.trim(),
        category: form.category,
        placeName: form.placeName.trim(),
        address: form.address.trim(),
        description: form.description.trim(),
        startTime: form.startTime,
        endTime: form.endTime,
        estimatedCost: Math.max(0, Math.round(Number(form.estimatedCost) || 0)),
        transportationSuggestion: form.transportationSuggestion.trim(),
        preparationNotes: form.preparationNotes.trim(),
        locked: Boolean(form.locked),
      });
      onClose();
    } catch (err) {
      // Giữ nguyên dữ liệu form khi request thất bại
      setError(errorText(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-xl border border-border bg-surface p-6 shadow-xl flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
          <div>
            <h3 className="font-headline text-title-lg text-on-surface">
              {mode === 'edit' ? 'Chỉnh sửa hoạt động' : mode === 'duplicate' ? 'Sao chép hoạt động' : 'Thêm hoạt động thủ công'}
            </h3>
            <p className="text-xs text-on-surface-muted">Chỉnh sửa thủ công miễn phí (0 AI Credit) • Tự động tính lại ngân sách.</p>
          </div>
          <button type="button" onClick={onClose} className="text-on-surface-muted hover:text-on-surface text-xl font-bold px-2">
            ×
          </button>
        </div>

        {error && (
          <div role="alert" className="rounded-lg border border-error bg-error-container px-3.5 py-2.5 text-xs text-on-error-container">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-xs text-on-surface-muted">Ngày trong chuyến đi</span>
              <select
                value={form.dayNumber}
                onChange={e => setForm(f => ({ ...f, dayNumber: Number(e.target.value) }))}
                className="rounded-md border border-border bg-background px-3 py-2 text-sm"
              >
                {Array.from({ length: totalDays }, (_, i) => i + 1).map(n => (
                  <option key={n} value={n}>Ngày {n}</option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-xs text-on-surface-muted">Danh mục</span>
              <select
                value={form.category}
                onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                className="rounded-md border border-border bg-background px-3 py-2 text-sm"
              >
                {CATEGORIES.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="font-label text-xs text-on-surface-muted">Tên hoạt động *</span>
            <input
              type="text"
              required
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              placeholder="Ví dụ: Cafe sáng ngắm đồi thông"
              className="rounded-md border border-border bg-background px-3 py-2 text-sm"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-xs text-on-surface-muted">Địa điểm tùy chỉnh *</span>
              <input
                type="text"
                required
                value={form.placeName}
                onChange={e => setForm(f => ({ ...f, placeName: e.target.value }))}
                placeholder="Tên quán, khu tham quan..."
                className="rounded-md border border-border bg-background px-3 py-2 text-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-xs text-on-surface-muted">Địa chỉ / Khu vực</span>
              <input
                type="text"
                value={form.address}
                onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
                placeholder="Tùy chọn"
                className="rounded-md border border-border bg-background px-3 py-2 text-sm"
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-xs text-on-surface-muted">Giờ bắt đầu</span>
              <input
                type="time"
                value={form.startTime}
                onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))}
                className="rounded-md border border-border bg-background px-3 py-2 text-sm font-mono"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-xs text-on-surface-muted">Giờ kết thúc</span>
              <input
                type="time"
                value={form.endTime}
                onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))}
                className="rounded-md border border-border bg-background px-3 py-2 text-sm font-mono"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-xs text-on-surface-muted">Chi phí (VND)</span>
              <input
                type="number"
                min={0}
                step={10000}
                value={form.estimatedCost}
                onChange={e => setForm(f => ({ ...f, estimatedCost: e.target.value }))}
                className="rounded-md border border-border bg-background px-3 py-2 text-sm font-mono"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="font-label text-xs text-on-surface-muted">Mô tả</span>
            <textarea
              rows={2}
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              className="rounded-md border border-border bg-background px-3 py-2 text-sm"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-xs text-on-surface-muted">Phương tiện di chuyển</span>
              <input
                type="text"
                value={form.transportationSuggestion}
                onChange={e => setForm(f => ({ ...f, transportationSuggestion: e.target.value }))}
                placeholder="Xe máy, Taxi..."
                className="rounded-md border border-border bg-background px-3 py-2 text-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-xs text-on-surface-muted">Ghi chú chuẩn bị</span>
              <input
                type="text"
                value={form.preparationNotes}
                onChange={e => setForm(f => ({ ...f, preparationNotes: e.target.value }))}
                placeholder="Đặt bàn trước, mang áo khoác..."
                className="rounded-md border border-border bg-background px-3 py-2 text-sm"
              />
            </label>
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-on-surface cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={form.locked}
              onChange={e => setForm(f => ({ ...f, locked: e.target.checked }))}
              className="rounded border-border"
            />
            <span>Khóa hoạt động này (bảo vệ không bị AI thay đổi khi tạo lại ngày hoặc điều chỉnh tự động)</span>
          </label>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2 rounded-md border border-border bg-surface text-xs font-label text-on-surface"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-md bg-primary text-on-primary text-xs font-label font-semibold disabled:opacity-50"
            >
              {saving ? 'Đang lưu…' : 'Lưu thay đổi (0 Credit)'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
