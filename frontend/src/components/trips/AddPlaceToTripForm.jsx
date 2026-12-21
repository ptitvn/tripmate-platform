'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { errorText } from '@/lib/api';
import { addTripActivity, getTripItinerary } from '@/services/trip-management.service';

function toMinutes(hhmm) {
  if (!hhmm || typeof hhmm !== 'string') return null;
  const parts = hhmm.split(':');
  if (parts.length !== 2) return null;
  const h = Number(parts[0]);
  const m = Number(parts[1]);
  if (!Number.isFinite(h) || !Number.isFinite(m) || h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
}

function formatShortDate(iso) {
  if (!iso) return '';
  const parts = String(iso).split('-');
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}`;
}

export default function AddPlaceToTripForm({
  place,
  trips = [],
  initialTripId = '',
  defaultTitlePrefix = 'Tham quan',
  onSuccess,
  onCancel,
}) {
  const [selectedTripId, setSelectedTripId] = useState(
    initialTripId ? String(initialTripId) : trips[0] ? String(trips[0].id) : ''
  );
  const [itinerary, setItinerary] = useState(null);
  const [loadingItin, setLoadingItin] = useState(false);

  const [dayNumber, setDayNumber] = useState(1);
  const [startTime, setStartTime] = useState('14:00');
  const [endTime, setEndTime] = useState('15:30');
  const [estimatedCostVnd, setEstimatedCostVnd] = useState(
    place?.estimatedMinCostVnd != null ? String(place.estimatedMinCostVnd) : '0'
  );
  const [notes, setNotes] = useState(place?.shortDescription || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!selectedTripId) return undefined;
    let active = true;
    getTripItinerary(selectedTripId)
      .then(data => {
        if (!active) return;
        setItinerary(data);
        const days = data?.days || [];
        if (days.length > 0 && !days.some(d => Number(d.dayNumber) === Number(dayNumber))) {
          setDayNumber(days[0].dayNumber);
        }
      })
      .catch(() => {
        if (active) setItinerary(null);
      })
      .finally(() => {
        if (active) setLoadingItin(false);
      });
    return () => {
      active = false;
    };
  }, [selectedTripId, dayNumber]);

  const availableDays = useMemo(() => {
    if (itinerary?.days?.length > 0) return itinerary.days;
    const trip = trips.find(t => String(t.id) === String(selectedTripId));
    const count = Math.max(1, Number(trip?.durationDays || 1));
    return Array.from({ length: count }, (_, idx) => ({
      dayNumber: idx + 1,
      date: '',
      activities: [],
    }));
  }, [itinerary, trips, selectedTripId]);

  const selectedDay = useMemo(
    () => availableDays.find(d => Number(d.dayNumber) === Number(dayNumber)) || availableDays[0],
    [availableDays, dayNumber]
  );

  const conflicts = useMemo(() => {
    const startMin = toMinutes(startTime);
    const endMin = toMinutes(endTime);
    if (startMin === null || endMin === null || endMin <= startMin) return [];
    const acts = selectedDay?.activities || [];
    return acts.filter(act => {
      const aStart = toMinutes(act.startTime);
      const aEnd = toMinutes(act.endTime) ?? (aStart !== null ? aStart + Math.max(30, Number(act.durationMinutes || 60)) : null);
      if (aStart === null || aEnd === null) return false;
      return startMin < aEnd && endMin > aStart;
    });
  }, [selectedDay, startTime, endTime]);

  const duplicateMatches = useMemo(() => {
    const needle = String(place?.name || '').trim().toLowerCase();
    if (!needle) return [];
    const found = [];
    for (const d of availableDays) {
      for (const act of d.activities || []) {
        const pn = String(act.placeName || '').trim().toLowerCase();
        if (pn && (pn === needle || pn.includes(needle) || needle.includes(pn))) {
          found.push({ dayNumber: d.dayNumber, title: act.title, startTime: act.startTime });
        }
      }
    }
    return found;
  }, [availableDays, place]);

  const hasLockedConflict = conflicts.some(c => c.locked);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!place || !selectedTripId || saving) return;
    const startMin = toMinutes(startTime);
    const endMin = toMinutes(endTime);
    if (startMin === null || endMin === null) {
      setError('Vui lòng nhập giờ bắt đầu và kết thúc hợp lệ (định dạng HH:mm).');
      return;
    }
    if (endMin <= startMin) {
      setError('Giờ kết thúc phải sau giờ bắt đầu.');
      return;
    }
    if (hasLockedConflict) {
      setError('Khung giờ này trùng với một hoạt động đã khóa. Vui lòng chọn khung giờ khác.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const costVal = Math.max(0, Number(estimatedCostVnd || 0));
      const trimmedNotes = notes.trim().slice(0, 500);
      await addTripActivity(Number(selectedTripId), Number(dayNumber), {
        date: selectedDay?.date || undefined,
        startTime,
        endTime,
        durationMinutes: Math.max(5, Math.min(1440, endMin - startMin)),
        title: `${defaultTitlePrefix} ${place.name}`.slice(0, 120),
        category: (place.category || 'Tham quan').slice(0, 50),
        placeName: String(place.name || '').slice(0, 150),
        address: place.address || place.province || 'Việt Nam',
        estimatedCostVnd: costVal,
        notes: trimmedNotes || undefined,
        status: 'PLANNED',
        expectedVersion: itinerary?.trip?.version,
      });
      if (onSuccess) {
        onSuccess({
          tripId: Number(selectedTripId),
          dayNumber: Number(dayNumber),
          startTime,
          endTime,
          message: `Đã thêm "${place.name}" vào Ngày ${dayNumber} (${startTime}–${endTime}) của chuyến đi.`,
        });
      }
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSaving(false);
    }
  }

  if (trips.length === 0) {
    return (
      <div className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] p-4 text-xs text-[#64748B] flex flex-wrap items-center justify-between gap-2">
        <span>Bạn chưa có chuyến đi nào có quyền chỉnh sửa.</span>
        <Link href="/app/trips" className="font-label font-semibold text-[#087F73] hover:underline">
          Tạo chuyến đi →
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#087F73]/30 bg-[#F8F7F3] p-4 flex flex-col gap-3 tm-tab-panel"
    >
      <div className="flex items-center justify-between gap-2">
        <strong className="text-xs font-label font-bold text-[#103D35]">
          Thêm &ldquo;{place?.name}&rdquo; vào lịch trình
        </strong>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="text-xs text-[#64748B] hover:text-[#142D29] font-semibold"
          >
            Đóng
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
        <label className="flex flex-col gap-1">
          <span className="font-label font-semibold text-[#142D29]">Chuyến đi</span>
          <select
            value={selectedTripId}
            onChange={e => {
              setLoadingItin(true);
              setSelectedTripId(e.target.value);
              setDayNumber(1);
            }}
            aria-label="Chọn chuyến đi"
            className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#142D29]"
          >
            {trips.map(t => (
              <option key={t.id} value={t.id}>
                {t.title} ({t.destination})
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-label font-semibold text-[#142D29]">Ngày trong chuyến đi</span>
          <select
            value={dayNumber}
            onChange={e => setDayNumber(Number(e.target.value))}
            disabled={loadingItin}
            aria-label="Chọn ngày"
            className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#142D29]"
          >
            {availableDays.map(d => (
              <option key={d.dayNumber} value={d.dayNumber}>
                Ngày {d.dayNumber}
                {d.date ? ` (${formatShortDate(d.date)})` : ''}
                {d.activities?.length > 0 ? ` · ${d.activities.length} hoạt động` : ''}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-label font-semibold text-[#142D29]">Giờ bắt đầu</span>
          <input
            type="time"
            required
            value={startTime}
            onChange={e => setStartTime(e.target.value)}
            aria-label="Giờ bắt đầu"
            className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#142D29] tm-num"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-label font-semibold text-[#142D29]">Giờ kết thúc</span>
          <input
            type="time"
            required
            value={endTime}
            onChange={e => setEndTime(e.target.value)}
            aria-label="Giờ kết thúc"
            className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#142D29] tm-num"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-label font-semibold text-[#142D29]">Chi phí dự kiến (VND)</span>
          <input
            type="number"
            min="0"
            step="10000"
            value={estimatedCostVnd}
            onChange={e => setEstimatedCostVnd(e.target.value)}
            aria-label="Chi phí dự kiến"
            className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#142D29] tm-num"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-label font-semibold text-[#142D29]">Ghi chú</span>
          <input
            type="text"
            maxLength={500}
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Ví dụ: Đặt vé trước, đi buổi sáng..."
            aria-label="Ghi chú hoạt động"
            className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#142D29]"
          />
        </label>
      </div>

      {duplicateMatches.length > 0 && (
        <div role="status" className="rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-[11px] text-sky-900 leading-relaxed">
          <strong>Địa điểm đã có trong chuyến đi:</strong>{' '}
          {duplicateMatches
            .slice(0, 3)
            .map(m => `Ngày ${m.dayNumber} (${m.startTime} · ${m.title})`)
            .join(', ')}
          . Bạn vẫn có thể thêm lại nếu muốn ghé lần nữa.
        </div>
      )}

      {conflicts.length > 0 && (
        <div
          role="alert"
          className={`rounded-xl border px-3 py-2 text-[11px] leading-relaxed ${
            hasLockedConflict
              ? 'border-red-300 bg-red-50 text-red-800'
              : 'border-amber-300 bg-amber-50 text-amber-900'
          }`}
        >
          <strong>
            {hasLockedConflict
              ? 'Trùng khung giờ với hoạt động đã khóa:'
              : 'Cảnh báo trùng khung giờ trong ngày:'}
          </strong>{' '}
          {conflicts
            .map(c => `${c.title} (${c.startTime}${c.endTime ? `–${c.endTime}` : ''}${c.locked ? ', đã khóa' : ''})`)
            .join(', ')}
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-700">
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-2 rounded-full border border-[#E2E8F0] bg-white text-xs font-label font-semibold text-[#64748B] hover:text-[#142D29]"
          >
            Hủy
          </button>
        )}
        <button
          type="submit"
          disabled={saving || !selectedTripId || hasLockedConflict}
          className="px-4 py-2 rounded-full bg-[#087F73] hover:bg-[#06665D] text-white text-xs font-label font-semibold disabled:opacity-50 transition-colors"
        >
          {saving ? 'Đang lưu…' : 'Lưu vào lịch trình'}
        </button>
      </div>
    </form>
  );
}
