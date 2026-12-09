'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Sparkles, Check } from 'lucide-react';
import { PageHeading, EmptyState } from '@/components/ui';
import { TripQuickActions } from '@/components/trip-quick-actions';
import { api, errorText, money, viDate } from '@/lib/api';

export default function AiPlannerPage() {
  const router = useRouter();
  const [trips, setTrips] = useState(null);
  const [tripId, setTripId] = useState(null);
  const [preferences, setPreferences] = useState('');
  const [drafts, setDrafts] = useState([]);
  const [disclaimer, setDisclaimer] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api('/trips')
      .then(list => {
        if (!active) return;
        setTrips(list);
        if (list.length > 0) setTripId(list[0].id);
      })
      .catch(e => {
        if (active) setError(errorText(e));
      });
    return () => {
      active = false;
    };
  }, []);

  async function generate(offlineTemplate) {
    if (!tripId) return;
    setBusy(true);
    setError('');
    try {
      const res = await api('/ai/suggest', {
        method: 'POST',
        body: JSON.stringify({ tripId, preferences, offlineTemplate }),
      });
      setDrafts(res.activities);
      setDisclaimer(res.disclaimer);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  async function applyToTrip() {
    if (!tripId || drafts.length === 0) return;
    setBusy(true);
    setError('');
    try {
      await api(`/trips/${tripId}/activities/batch`, {
        method: 'POST',
        body: JSON.stringify(drafts),
      });
      router.push(`/trips/${tripId}`);
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  }

  const currentTrip = trips?.find(t => t.id === tripId);

  return (
    <>
      <PageHeading
        eyebrow="TRỢ LÝ LẬP LỊCH TRÌNH"
        title="AI Travel Planner"
        description="Tạo bản nháp lịch trình theo điểm đến, thời gian, ngân sách và sở thích. Hỗ trợ cả chế độ tạo mẫu offline không cần API key."
      />
      {error && <p className="error" role="alert">{error}</p>}

      {trips === null ? (
        <p className="muted">Đang tải chuyến đi…</p>
      ) : trips.length === 0 ? (
        <EmptyState
          title="Chưa có chuyến đi để tạo lịch trình"
          description="Hãy tạo một chuyến đi trước để AI hoặc bộ tạo mẫu biết điểm đến và khoảng ngày của bạn."
          action={<TripQuickActions onError={setError} />}
        />
      ) : (
        <section className="panel form-stack">
          <label>
            Chọn chuyến đi áp dụng
            <select
              className="select-input"
              value={tripId ?? ''}
              onChange={e => {
                setTripId(Number(e.target.value));
                setDrafts([]);
              }}
            >
              {trips.map(t => (
                <option key={t.id} value={t.id}>
                  {t.title} — {t.destination} ({viDate(t.startDate)} → {viDate(t.endDate)} · {money(t.budgetVnd)})
                </option>
              ))}
            </select>
          </label>

          {currentTrip && (
            <p className="notice">
              Điểm đến: <strong>{currentTrip.destination}</strong> · Ngân sách: <strong>{money(currentTrip.budgetVnd)}</strong>.
              Kết quả chỉ là bản nháp tham khảo – hãy kiểm tra địa điểm, giờ mở cửa và giá thực tế trước khi đi.
            </p>
          )}

          <label>
            Sở thích & nhịp độ mong muốn
            <textarea
              className="textarea-input"
              rows={3}
              maxLength={400}
              value={preferences}
              onChange={e => setPreferences(e.target.value)}
              placeholder="Ví dụ: Ăn uống đặc sản địa phương, biển, cà phê view đẹp, đi bộ nhẹ nhàng, tiết kiệm chi phí…"
            />
          </label>

          <div className="row-actions">
            <button type="button" disabled={busy} className="button secondary" onClick={() => generate(true)}>
              Tạo mẫu không cần AI
            </button>
            <button type="button" disabled={busy} className="button primary" onClick={() => generate(false)}>
              <Sparkles size={17} />{busy ? 'Đang tạo gợi ý…' : 'Tạo gợi ý AI'}
            </button>
          </div>

          {drafts.length > 0 && (
            <div className="inline-card">
              <p className="notice" style={{ marginBottom: 12 }}>{disclaimer}</p>
              {drafts.map((d, idx) => (
                <div className="row-item middle" key={`${d.date}-${d.time}-${idx}`}>
                  <div>
                    <strong>{viDate(d.date)} · <span className="time-badge">{d.time}</span>{d.title}</strong>
                    <p className="muted" style={{ fontSize: 13 }}>
                      {d.place && `${d.place} · `}{d.note}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="button danger compact-btn"
                    onClick={() => setDrafts(prev => prev.filter((_, i) => i !== idx))}
                  >
                    Bỏ
                  </button>
                </div>
              ))}
              <div className="form-actions" style={{ marginTop: 14 }}>
                <button type="button" className="button secondary compact-btn" onClick={() => setDrafts([])}>
                  Hủy bản nháp
                </button>
                <button type="button" disabled={busy} className="button primary" onClick={applyToTrip}>
                  <Check size={17} />Áp dụng vào chuyến đi ({drafts.length} hoạt động)
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </>
  );
}
