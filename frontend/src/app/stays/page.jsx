'use client';
import { useEffect, useState } from 'react';
import PublicLayout from '@/components/layouts/PublicLayout';
import { useAuth } from '@/context/AuthContext';
import { addDaysIso, errorText } from '@/lib/api';
import { buildExternalAccommodationLinks, createTripAccommodation } from '@/services/explore.service';
import { listWorkspaceTrips } from '@/services/trip-management.service';

export default function StaysDiscoveryPage() {
  const { user } = useAuth();
  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({
    destination: 'Đà Lạt',
    checkIn: addDaysIso(today, 14),
    checkOut: addDaysIso(today, 16),
    guests: 2,
    rooms: 1,
    type: 'HOTEL',
  });
  const [trips, setTrips] = useState([]);
  const [saveForm, setSaveForm] = useState({
    tripId: '',
    accommodationName: '',
    address: '',
    estimatedTotalCost: 1500000,
    externalProvider: 'Booking.com',
    externalUrl: '',
    bookingReference: '',
    status: 'CONSIDERING',
  });
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    let active = true;
    listWorkspaceTrips({ filter: 'ALL' })
      .then(list => {
        if (!active) return;
        const editable = (Array.isArray(list) ? list : []).filter(t => t.myRole === 'OWNER' || t.myRole === 'EDITOR');
        setTrips(editable);
        if (editable.length > 0) setSaveForm(f => ({ ...f, tripId: String(editable[0].id) }));
      })
      .catch(() => {});
    return () => { active = false; };
  }, [user]);

  const dateInvalid = !form.checkOut || !form.checkIn || form.checkOut <= form.checkIn;
  const providers = buildExternalAccommodationLinks(form);

  async function handleSaveToTrip(e) {
    e.preventDefault();
    if (!saveForm.tripId) {
      setError('Vui lòng chọn chuyến đi để lưu chỗ ở.');
      return;
    }
    setSaving(true);
    setError('');
    setBanner('');
    try {
      await createTripAccommodation(Number(saveForm.tripId), {
        accommodationName: saveForm.accommodationName.trim(),
        accommodationType: form.type,
        address: saveForm.address.trim() || form.destination,
        checkInDate: form.checkIn,
        checkOutDate: form.checkOut,
        roomCount: Number(form.rooms) || 1,
        guestCount: Number(form.guests) || 2,
        estimatedTotalCost: Math.max(0, Number(saveForm.estimatedTotalCost) || 0),
        externalProvider: saveForm.externalProvider,
        externalUrl: saveForm.externalUrl.trim() || null,
        bookingReference: saveForm.bookingReference.trim() || null,
        status: saveForm.status,
      });
      setBanner('Đã lưu thông tin chỗ ở vào chuyến đi (0 AI Credit).');
      setSaveForm(f => ({ ...f, accommodationName: '', bookingReference: '', externalUrl: '' }));
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <PublicLayout>
      <main className="w-full max-w-[1140px] mx-auto px-gutter-md lg:px-gutter-lg py-gutter-xl flex flex-col gap-6">
        <section className="rounded-xl border border-border bg-surface p-gutter-lg shadow-sm flex flex-col gap-2">
          <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-primary text-xs font-label w-fit">
            Tìm chỗ ở qua nền tảng bên ngoài
          </span>
          <h1 className="font-headline text-headline-md text-on-surface">Tìm kiếm & Lưu chỗ ở cho chuyến đi</h1>
          <p className="text-xs text-on-surface-muted">
            TripMate hỗ trợ lập kế hoạch và chuyển hướng đến nền tảng đặt phòng bên ngoài. Giá phòng, tình trạng phòng trống và giao dịch do nền tảng đó cung cấp.
          </p>
        </section>

        {/* Search Criteria */}
        <section className="rounded-xl border border-border bg-surface p-gutter-lg shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs">
          <label className="lg:col-span-2 flex flex-col gap-1">
            <span className="text-on-surface-muted">Điểm đến</span>
            <input value={form.destination} onChange={e => setForm(f => ({ ...f, destination: e.target.value }))} className="rounded border border-border bg-background px-3 py-2 text-sm" />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-on-surface-muted">Nhận phòng</span>
            <input type="date" value={form.checkIn} onChange={e => setForm(f => ({ ...f, checkIn: e.target.value }))} className="rounded border border-border bg-background px-3 py-2 text-sm" />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-on-surface-muted">Trả phòng</span>
            <input type="date" value={form.checkOut} onChange={e => setForm(f => ({ ...f, checkOut: e.target.value }))} className="rounded border border-border bg-background px-3 py-2 text-sm" />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-on-surface-muted">Khách / Phòng</span>
            <div className="flex gap-1.5">
              <input type="number" min={1} max={30} value={form.guests} onChange={e => setForm(f => ({ ...f, guests: e.target.value }))} className="w-1/2 rounded border border-border bg-background px-2 py-2 text-sm font-mono" />
              <input type="number" min={1} max={10} value={form.rooms} onChange={e => setForm(f => ({ ...f, rooms: e.target.value }))} className="w-1/2 rounded border border-border bg-background px-2 py-2 text-sm font-mono" />
            </div>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-on-surface-muted">Loại lưu trú</span>
            <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} className="rounded border border-border bg-background px-3 py-2 text-sm">
              {['HOTEL', 'HOMESTAY', 'HOSTEL', 'RESORT', 'VILLA', 'APARTMENT', 'CAMPING'].map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </label>
        </section>

        {dateInvalid && (
          <div role="alert" className="rounded-lg border border-error bg-error-container p-3 text-xs text-on-error-container">
            Ngày trả phòng phải sau ngày nhận phòng.
          </div>
        )}

        {/* External Provider Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {providers.map(p => (
            <article key={p.id} className="rounded-xl border border-border bg-surface p-5 shadow-sm flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="font-headline text-title-lg text-on-surface">{p.name}</h2>
                  <span className="text-[11px] font-mono text-on-surface-muted">{p.domain}</span>
                </div>
                <p className="text-xs text-on-surface-muted mt-1.5">{p.description}</p>
              </div>
              <a
                href={dateInvalid ? '#' : p.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={e => { if (dateInvalid) e.preventDefault(); }}
                className={`w-full text-center py-2.5 rounded-lg bg-primary text-on-primary text-xs font-label font-semibold ${dateInvalid ? 'opacity-50 pointer-events-none' : ''}`}
              >
                Tìm trên {p.name} ↗
              </a>
            </article>
          ))}
        </section>

        {/* Save Accommodation Manually to Trip */}
        {user && (
          <section className="rounded-xl border border-border bg-surface p-gutter-lg shadow-sm flex flex-col gap-4">
            <div>
              <h2 className="font-headline text-title-lg text-on-surface">Lưu chỗ ở đã chọn vào Chuyến đi (0 Credit)</h2>
              <p className="text-xs text-on-surface-muted">
                Sau khi tham khảo hoặc tự đặt phòng trên nền tảng bên ngoài, bạn có thể lưu lại tên khách sạn, mã đặt phòng tham khảo và chi phí dự kiến vào chuyến đi.
              </p>
            </div>
            {banner && <div role="status" className="rounded-lg border border-success/40 bg-success-container p-3 text-xs text-on-success-container">{banner}</div>}
            {error && <div role="alert" className="rounded-lg border border-error bg-error-container p-3 text-xs text-on-error-container">{error}</div>}
            <form onSubmit={handleSaveToTrip} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              <select value={saveForm.tripId} onChange={e => setSaveForm(f => ({ ...f, tripId: e.target.value }))} className="rounded border border-border bg-background px-3 py-2 text-sm">
                {trips.length === 0 && <option value="">Chưa có chuyến đi nào</option>}
                {trips.map(t => <option key={t.id} value={t.id}>{t.title} ({t.destination})</option>)}
              </select>
              <input required placeholder="Tên khách sạn / Homestay *" value={saveForm.accommodationName} onChange={e => setSaveForm(f => ({ ...f, accommodationName: e.target.value }))} className="rounded border border-border bg-background px-3 py-2 text-sm" />
              <input type="number" min={0} step={100000} placeholder="Chi phí dự kiến (VND)" value={saveForm.estimatedTotalCost} onChange={e => setSaveForm(f => ({ ...f, estimatedTotalCost: e.target.value }))} className="rounded border border-border bg-background px-3 py-2 text-sm font-mono" />
              <input placeholder="Liên kết HTTPS tham khảo (tùy chọn)" value={saveForm.externalUrl} onChange={e => setSaveForm(f => ({ ...f, externalUrl: e.target.value }))} className="rounded border border-border bg-background px-3 py-2 text-sm" />
              <input placeholder="Mã đặt phòng do bạn ghi chú (tùy chọn)" value={saveForm.bookingReference} onChange={e => setSaveForm(f => ({ ...f, bookingReference: e.target.value }))} className="rounded border border-border bg-background px-3 py-2 text-sm" />
              <select value={saveForm.status} onChange={e => setSaveForm(f => ({ ...f, status: e.target.value }))} className="rounded border border-border bg-background px-3 py-2 text-sm">
                <option value="CONSIDERING">Đang cân nhắc (CONSIDERING)</option>
                <option value="SELECTED">Đã chọn (SELECTED)</option>
                <option value="BOOKED_BY_USER">Bạn đã tự đặt (BOOKED_BY_USER)</option>
              </select>
              <div className="sm:col-span-2 lg:col-span-3 flex justify-end">
                <button type="submit" disabled={saving || trips.length === 0} className="px-5 py-2 rounded-lg bg-primary text-on-primary text-xs font-label font-semibold disabled:opacity-50">
                  {saving ? 'Đang lưu…' : 'Lưu vào Chuyến đi'}
                </button>
              </div>
            </form>
          </section>
        )}
      </main>
    </PublicLayout>
  );
}
