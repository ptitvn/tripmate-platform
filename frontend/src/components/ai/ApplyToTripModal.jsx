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
  const [savedTripId, setSavedTripId] = useState(null);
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
    if (submitting || savedTripId) return;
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
      setSavedTripId(res.tripId);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSubmitting(false);
    }
  }

  const totalActivities = (itinerary?.days || []).reduce((s, d) => s + (d.activities?.length || 0), 0);

  return (
    <div className="fixed inset-0 z-50 bg-[#0B253B]/55 backdrop-blur-xs flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[24px] border border-[#E2E8F0] bg-white p-6 sm:p-7 shadow-2xl flex flex-col gap-5 tm-tab-panel">
        <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E6F7F7] text-[#0B253B] text-[11px] font-label font-semibold">
              Lưu thành Chuyến đi • Miễn phí (0 Credit)
            </span>
            <h3 className="font-headline text-xl font-bold text-[#102F43] mt-1.5">
              {savedTripId ? 'Đã lưu chuyến đi thành công!' : 'Chuyển lịch trình AI thành Chuyến đi thực tế'}
            </h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              {savedTripId
                ? 'Bạn có thể mở ngay Trip Workspace để mời bạn bè, quản lý chi tiêu và theo dõi hành lý.'
                : 'Lịch trình AI gốc luôn được giữ nguyên độc lập. Chuyến đi mới mặc định ở chế độ Riêng tư.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="w-8 h-8 rounded-full hover:bg-[#F8F7F3] flex items-center justify-center text-lg font-bold text-[#64748B]"
          >
            ×
          </button>
        </div>

        {savedTripId ? (
          <div className="flex flex-col items-center text-center gap-4 py-4">
            <span className="w-16 h-16 rounded-2xl bg-[#E6F7F7] text-[#007F7B] flex items-center justify-center">
              <span className="material-symbols-outlined text-[34px]">check_circle</span>
            </span>
            <div>
              <p className="font-headline text-lg font-bold text-[#102F43]">{title.trim() || itinerary.title}</p>
              <p className="text-xs text-[#64748B] mt-1 tm-num">
                {itinerary.destination} • {viDate(itinerary.startDate)} → {viDate(itinerary.endDate)} • {totalActivities} hoạt động
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-full border border-[#E2E8F0] bg-white hover:border-[#007F7B] text-xs font-label font-semibold text-[#102F43]"
              >
                Ở lại lịch trình AI
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  router.push(`/app/trips/${savedTripId}`);
                }}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#0B253B] hover:bg-[#007F7B] text-white text-xs sm:text-sm font-label font-semibold shadow-sm transition-colors"
              >
                <span>Mở Trip Workspace ngay</span>
                <span className="material-symbols-outlined text-[17px]" aria-hidden="true">arrow_forward</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Final Review Summary */}
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8F7F3] p-4 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <span className="text-[#64748B] block">Điểm đến</span>
                <strong className="text-[#102F43]">{itinerary.destination}</strong>
              </div>
              <div>
                <span className="text-[#64748B] block">Thời gian</span>
                <strong className="tm-num text-[#102F43]">
                  {viDate(itinerary.startDate)} → {viDate(itinerary.endDate)} ({itinerary.durationDays} ngày)
                </strong>
              </div>
              <div>
                <span className="text-[#64748B] block">Quy mô</span>
                <strong className="tm-num text-[#102F43]">{itinerary.travelerCount} người • {totalActivities} hoạt động</strong>
              </div>
              <div>
                <span className="text-[#64748B] block">Dự toán tổng</span>
                <strong className="tm-num text-[#007F7B]">{money(itinerary.estimatedTotalCost)}</strong>
              </div>
              <div>
                <span className="text-[#64748B] block">Mỗi người</span>
                <strong className="tm-num text-[#102F43]">{money(itinerary.estimatedCostPerPerson)}</strong>
              </div>
              <div>
                <span className="text-[#64748B] block">Phong cách</span>
                <strong className="text-[#102F43]">{itinerary.travelStyle || 'Cân bằng'}</strong>
              </div>
            </div>

            {error && (
              <div role="alert" className="rounded-xl border border-error bg-error-container p-3 text-xs text-on-error-container">
                {error}
              </div>
            )}

            <form onSubmit={handleConfirm} className="flex flex-col gap-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  ['CREATE_NEW', 'Tạo chuyến đi mới', 'Lưu ở trạng thái Đã lên kế hoạch'],
                  ['SAVE_AS_DRAFT', 'Lưu dạng bản nháp', 'Chỉnh sửa thêm trước khi chốt'],
                  ['APPLY_TO_EXISTING', 'Áp dụng vào chuyến có sẵn', 'Giữ nguyên hoạt động đã khóa'],
                ].map(([val, label, sub]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setMode(val)}
                    className={`p-3.5 rounded-2xl border-2 text-left transition-all ${
                      mode === val
                        ? 'border-[#0B253B] bg-[#E6F7F7]/45'
                        : 'border-[#E2E8F0] bg-white hover:border-[#007F7B]/50'
                    }`}
                  >
                    <div className="font-headline text-xs font-bold text-[#102F43]">{label}</div>
                    <div className="text-[11px] text-[#64748B] mt-0.5">{sub}</div>
                  </button>
                ))}
              </div>

              {mode !== 'APPLY_TO_EXISTING' ? (
                <>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-xs font-semibold text-[#102F43]">Tên chuyến đi *</span>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={e => setTitle(e.target.value)}
                      className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2.5 text-sm text-[#102F43] focus:border-[#007F7B] focus:bg-white"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-xs font-semibold text-[#102F43]">Mô tả chuyến đi</span>
                    <textarea
                      rows={2}
                      value={description}
                      onChange={e => setDescription(e.target.value)}
                      className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2.5 text-sm text-[#102F43] focus:border-[#007F7B] focus:bg-white"
                    />
                  </label>
                </>
              ) : (
                <div className="flex flex-col gap-2.5">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-xs font-semibold text-[#102F43]">Chọn chuyến đi đích</span>
                    <select
                      value={targetTripId}
                      onChange={e => setTargetTripId(e.target.value)}
                      className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2.5 text-sm text-[#102F43]"
                    >
                      {existingTrips.length === 0 && <option value="">Chưa có chuyến đi nào</option>}
                      {existingTrips.map(t => (
                        <option key={t.id} value={t.id}>
                          {t.title} ({t.destination} • {viDate(t.startDate)})
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs text-[#102F43]">
                    <input
                      type="checkbox"
                      checked={replaceExistingUnlocked}
                      onChange={e => setReplaceExistingUnlocked(e.target.checked)}
                      className="rounded border-[#E2E8F0] text-[#007F7B] focus:ring-[#007F7B]"
                    />
                    <span>Thay thế các hoạt động chưa khóa hiện có (các hoạt động đã khóa luôn được giữ nguyên)</span>
                  </label>
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-full border border-[#E2E8F0] text-xs font-label font-semibold text-[#102F43] hover:border-[#007F7B]"
                >
                  Quay lại
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#0B253B] hover:bg-[#007F7B] text-white text-xs font-label font-semibold disabled:opacity-50 transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    {submitting ? 'progress_activity' : 'luggage'}
                  </span>
                  <span>{submitting ? 'Đang lưu chuyến đi…' : 'Xác nhận lưu Chuyến đi (0 Credit)'}</span>
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
