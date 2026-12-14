'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { errorText, money, viDate } from '@/lib/api';
import { applyAiItineraryToTrip, listWorkspaceTrips } from '@/services/trip-management.service';

export default function ApplyToTripModal({ itinerary, onClose }) {
  const router = useRouter();
  const [mode, setMode] = useState('CREATE_NEW'); // CREATE_NEW | SAVE_AS_DRAFT | APPLY_TO_EXISTING
  const [title, setTitle] = useState(itinerary?.title || '');
  const [description, setDescription] = useState(itinerary?.description || '');
  const [targetTripId, setTargetTripId] = useState('');
  const [replaceExistingUnlocked, setReplaceExistingUnlocked] = useState(false);
  const [existingTrips, setExistingTrips] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    listWorkspaceTrips({ filter: 'ALL' })
      .then(list => {
        if (!active) return;
        const editable = (Array.isArray(list) ? list : []).filter(t => t.myRole === 'OWNER' || t.myRole === 'EDITOR');
        setExistingTrips(editable);
        if (editable.length > 0) setTargetTripId(String(editable[0].id));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function handleConfirm(e) {
    e.preventDefault();
    if (submitting) return;
    if (mode === 'APPLY_TO_EXISTING' && !targetTripId) {
      setError('Vui lòng chọn chuyến đi hiện có để áp dụng.');
      return;
    }
    setSubmitting(true);
    setError('');
    const idempotencyKey =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `apply-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    try {
      const res = await applyAiItineraryToTrip(itinerary.itineraryId, {
        mode,
        title: title.trim() || itinerary.title,
        description: description.trim(),
        targetTripId: mode === 'APPLY_TO_EXISTING' ? Number(targetTripId) : null,
        status: mode === 'SAVE_AS_DRAFT' ? 'DRAFT' : 'PLANNED',
        replaceExistingUnlocked,
        idempotencyKey,
      });
      onClose();
      router.push(`/trips/${res.tripId}`);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSubmitting(false);
    }
  }

  const totalActivities = (itinerary?.days || []).reduce((s, d) => s + (d.activities?.length || 0), 0);

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border border-border bg-surface p-6 shadow-xl flex flex-col gap-4">
        <div className="flex items-start justify-between gap-2 border-b border-border pb-3">
          <div>
            <span className="px-2 py-0.5 rounded-full bg-primary-container text-primary text-[11px] font-label">
              AI → Active Trip • 0 AI Credit
            </span>
            <h3 className="font-headline text-title-lg text-on-surface mt-1">
              Xác nhận chuyển lịch trình AI thành Chuyến đi thực tế
            </h3>
            <p className="text-xs text-on-surface-muted">
              Lịch trình AI gốc được giữ nguyên độc lập. Chuyến đi mới mặc định ở chế độ Riêng tư (PRIVATE).
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-xl font-bold text-on-surface-muted px-2">×</button>
        </div>

        {/* Final Review Summary */}
        <div className="rounded-lg border border-border bg-background p-4 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <span className="text-on-surface-muted block">Điểm đến</span>
            <strong className="text-on-surface">{itinerary.destination}</strong>
          </div>
          <div>
            <span className="text-on-surface-muted block">Thời gian</span>
            <strong className="font-mono text-on-surface">
              {viDate(itinerary.startDate)} → {viDate(itinerary.endDate)} ({itinerary.durationDays} ngày)
            </strong>
          </div>
          <div>
            <span className="text-on-surface-muted block">Số người & Hoạt động</span>
            <strong className="text-on-surface">{itinerary.travelerCount} người • {totalActivities} hoạt động</strong>
          </div>
          <div>
            <span className="text-on-surface-muted block">Dự toán tổng</span>
            <strong className="font-mono text-primary">{money(itinerary.estimatedTotalCost)}</strong>
          </div>
          <div>
            <span className="text-on-surface-muted block">Mỗi người</span>
            <strong className="font-mono text-on-surface">{money(itinerary.estimatedCostPerPerson)}</strong>
          </div>
          <div>
            <span className="text-on-surface-muted block">Phong cách</span>
            <strong className="text-on-surface">{itinerary.travelStyle || 'Cân bằng'}</strong>
          </div>
        </div>

        {error && (
          <div role="alert" className="rounded-lg border border-error bg-error-container p-3 text-xs text-on-error-container">
            {error}
          </div>
        )}

        <form onSubmit={handleConfirm} className="flex flex-col gap-3.5 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {[
              ['CREATE_NEW', 'Tạo chuyến đi mới', 'Lưu ở trạng thái Đã lên kế hoạch'],
              ['SAVE_AS_DRAFT', 'Lưu dạng bản nháp', 'Chỉnh sửa thêm trước khi chốt'],
              ['APPLY_TO_EXISTING', 'Áp dụng vào chuyến có sẵn', 'Giữ nguyên hoạt động đã khóa'],
            ].map(([val, label, sub]) => (
              <button
                key={val}
                type="button"
                onClick={() => setMode(val)}
                className={`p-3 rounded-lg border text-left transition-colors ${
                  mode === val ? 'border-primary bg-secondary/60' : 'border-border bg-background hover:border-primary'
                }`}
              >
                <div className="font-title text-xs font-semibold text-on-surface">{label}</div>
                <div className="text-[11px] text-on-surface-muted mt-0.5">{sub}</div>
              </button>
            ))}
          </div>

          {mode !== 'APPLY_TO_EXISTING' ? (
            <>
              <label className="flex flex-col gap-1">
                <span className="font-label text-xs text-on-surface-muted">Tên chuyến đi *</span>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="rounded-md border border-border bg-background px-3 py-2 text-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-xs text-on-surface-muted">Mô tả chuyến đi</span>
                <textarea
                  rows={2}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  className="rounded-md border border-border bg-background px-3 py-2 text-sm"
                />
              </label>
            </>
          ) : (
            <div className="flex flex-col gap-2">
              <label className="flex flex-col gap-1">
                <span className="font-label text-xs text-on-surface-muted">Chọn chuyến đi đích</span>
                <select
                  value={targetTripId}
                  onChange={e => setTargetTripId(e.target.value)}
                  className="rounded-md border border-border bg-background px-3 py-2 text-sm"
                >
                  {existingTrips.length === 0 && <option value="">Chưa có chuyến đi nào</option>}
                  {existingTrips.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.title} ({t.destination} • {viDate(t.startDate)})
                    </option>
                  ))}
                </select>
              </label>
              <label className="inline-flex items-center gap-2 text-xs text-on-surface">
                <input
                  type="checkbox"
                  checked={replaceExistingUnlocked}
                  onChange={e => setReplaceExistingUnlocked(e.target.checked)}
                />
                <span>Thay thế các hoạt động chưa khóa hiện có (các hoạt động đã khóa luôn được giữ nguyên)</span>
              </label>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="px-4 py-2 rounded-md border border-border text-xs font-label"
            >
              Quay lại chỉnh sửa
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-md bg-primary text-on-primary text-xs font-label font-semibold disabled:opacity-50"
            >
              {submitting ? 'Đang lưu vào Database…' : 'Xác nhận lưu Chuyến đi (0 Credit)'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
