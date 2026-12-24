'use client';
import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useGlobalAiAssistant } from '@/context/GlobalAiAssistantContext';
import { addDaysIso, errorText, money, viDate } from '@/lib/api';
import {
  buildExternalAccommodationLinks,
  createTripAccommodation,
  deleteTripAccommodation,
  listTripAccommodations,
  updateTripAccommodation,
} from '@/services/explore.service';
import { listWorkspaceTrips } from '@/services/trip-management.service';

const STAY_TYPES = [
  ['HOTEL', 'Khách sạn'],
  ['HOMESTAY', 'Homestay'],
  ['RESORT', 'Resort'],
  ['VILLA', 'Villa'],
  ['APARTMENT', 'Căn hộ'],
  ['HOSTEL', 'Hostel'],
  ['CAMPING', 'Cắm trại'],
];

const STATUS_META = {
  CONSIDERING: { label: 'Đang cân nhắc', cls: 'bg-[#F8F7F3] border-[#E2E8F0] text-[#64748B]' },
  SELECTED: { label: 'Đã chọn', cls: 'bg-[#E6F7F7] border-[#007F7B]/30 text-[#0B253B]' },
  BOOKED_BY_USER: { label: 'Đã tự đặt phòng', cls: 'bg-[#0B253B] border-[#0B253B] text-white' },
};

function AccommodationInner({ inWorkspace = false }) {
  const searchParams = useSearchParams();
  const initialDest = searchParams.get('destination') || 'Đà Lạt';
  const { user } = useAuth();
  const { openGeneralChat } = useGlobalAiAssistant();
  const today = new Date().toISOString().slice(0, 10);

  const [form, setForm] = useState({
    destination: initialDest,
    checkIn: addDaysIso(today, 14),
    checkOut: addDaysIso(today, 16),
    guests: 2,
    rooms: 1,
    type: 'HOTEL',
    budgetVnd: 2000000,
  });

  const [trips, setTrips] = useState([]);
  const [selectedTripId, setSelectedTripId] = useState('');
  const [savedList, setSavedList] = useState([]);
  const [loadingSaved, setLoadingSaved] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [saveForm, setSaveForm] = useState({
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
        if (editable.length > 0) setSelectedTripId(prev => prev || String(editable[0].id));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user]);

  const loadSaved = useCallback(async tripId => {
    if (!tripId) {
      setSavedList([]);
      return;
    }
    setLoadingSaved(true);
    try {
      const list = await listTripAccommodations(Number(tripId));
      setSavedList(Array.isArray(list) ? list : []);
    } catch {
      setSavedList([]);
    } finally {
      setLoadingSaved(false);
    }
  }, []);

  useEffect(() => {
    if (!user || !selectedTripId) return;
    const id = setTimeout(() => {
      loadSaved(selectedTripId);
    }, 0);
    return () => clearTimeout(id);
  }, [user, selectedTripId, loadSaved]);

  const nights = useMemo(() => {
    if (!form.checkIn || !form.checkOut || form.checkOut <= form.checkIn) return 0;
    return Math.round((new Date(form.checkOut) - new Date(form.checkIn)) / 86400000);
  }, [form.checkIn, form.checkOut]);

  const dateInvalid = nights <= 0;
  const budgetPerNight = nights > 0 && Number(form.budgetVnd) > 0 ? Math.round(Number(form.budgetVnd) / nights) : 0;
  const providers = buildExternalAccommodationLinks(form);
  const currentTrip = trips.find(t => String(t.id) === String(selectedTripId));

  async function handleSaveToTrip(e) {
    e.preventDefault();
    if (!selectedTripId) {
      setError('Vui lòng chọn chuyến đi để lưu chỗ ở.');
      return;
    }
    setSaving(true);
    setError('');
    setBanner('');
    const payload = {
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
    };
    try {
      if (editingId) {
        await updateTripAccommodation(Number(selectedTripId), editingId, payload);
        setBanner('Đã cập nhật thông tin chỗ ở (không tính trùng vào ngân sách).');
      } else {
        await createTripAccommodation(Number(selectedTripId), payload);
        setBanner('Đã lưu thông tin chỗ ở vào chuyến đi (0 AI Credit).');
      }
      setEditingId(null);
      setSaveForm({
        accommodationName: '',
        address: '',
        estimatedTotalCost: 1500000,
        externalProvider: 'Booking.com',
        externalUrl: '',
        bookingReference: '',
        status: 'CONSIDERING',
      });
      loadSaved(selectedTripId);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSaving(false);
    }
  }

  function startEdit(item) {
    setEditingId(item.id);
    setSaveForm({
      accommodationName: item.accommodationName || '',
      address: item.address || '',
      estimatedTotalCost: item.estimatedTotalCost ?? 0,
      externalProvider: item.externalProvider || 'Booking.com',
      externalUrl: item.externalUrl || '',
      bookingReference: item.bookingReference || '',
      status: item.status || 'CONSIDERING',
    });
    if (item.checkInDate && item.checkOutDate) {
      setForm(f => ({
        ...f,
        checkIn: item.checkInDate,
        checkOut: item.checkOutDate,
        rooms: item.roomCount || f.rooms,
        guests: item.guestCount || f.guests,
        type: item.accommodationType || f.type,
      }));
    }
  }

  async function handleDelete(item) {
    if (!window.confirm(`Xóa chỗ ở "${item.accommodationName}" khỏi chuyến đi?`)) return;
    setError('');
    try {
      await deleteTripAccommodation(Number(selectedTripId), item.id);
      setSavedList(prev => prev.filter(s => s.id !== item.id));
      setBanner(`Đã xóa "${item.accommodationName}".`);
    } catch (err) {
      setError(errorText(err));
    }
  }

  return (
    <main className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 flex flex-col gap-6 tm-tab-panel">
      {/* Hero Banner (UI-506) */}
      <section className="rounded-[24px] border border-white/35 bg-[linear-gradient(115deg,#07525F_0%,#007D7A_55%,#07877F_100%)] text-white p-6 sm:p-8 shadow-[0_12px_32px_rgba(0,125,122,0.16)] flex flex-col gap-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[11px] font-label font-semibold uppercase tracking-[0.14em] text-[#A7F3E8] w-fit">
          Công cụ hỗ trợ lập kế hoạch lưu trú
        </span>
        <h1 className="font-headline text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Tìm kiếm & Quản lý chỗ ở cho chuyến đi
        </h1>
        <p className="text-xs sm:text-sm text-white/80 max-w-3xl leading-relaxed">
          Nhập thông tin điểm đến, ngày nhận – trả phòng và ngân sách dự kiến để mở nhanh trang tìm kiếm trên các nền tảng đặt phòng phổ biến, sau đó lưu lại lựa chọn của bạn vào chuyến đi. Giá phòng, tình trạng trống và giao dịch do nền tảng bên ngoài cung cấp.
        </p>
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() =>
              openGeneralChat(
                `Mình đang tìm chỗ ở tại ${form.destination || 'Việt Nam'} (${nights > 0 ? `${nights} đêm, ` : ''}${form.guests} người, ngân sách khoảng ${money(form.budgetVnd)}). Nên ở khu vực nào và chọn homestay hay khách sạn?`
              )
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-label font-semibold transition-colors"
          >
            <span className="material-symbols-outlined text-[15px] text-[#A7F3E8]" aria-hidden="true">auto_awesome</span>
            <span>Hỏi AI nên ở khu vực nào</span>
          </button>
        </div>
      </section>

      {/* Search Criteria Bar */}
      <section className="rounded-[22px] border border-[#E2E8F0] bg-white p-5 sm:p-6 shadow-[0_8px_28px_-14px_rgba(11,37,59,0.08)] flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs">
          <label className="flex flex-col gap-1.5">
            <span className="font-label font-semibold text-[#102F43]">Điểm đến</span>
            <input
              value={form.destination}
              onChange={e => setForm(f => ({ ...f, destination: e.target.value }))}
              placeholder="Ví dụ: Đà Lạt, Hội An, Phú Quốc…"
              className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2.5 text-sm text-[#102F43] focus:border-[#007F7B] focus:bg-white"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label font-semibold text-[#102F43]">Ngày nhận phòng</span>
            <input
              type="date"
              value={form.checkIn}
              onChange={e => setForm(f => ({ ...f, checkIn: e.target.value }))}
              className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2.5 text-sm text-[#102F43] tm-num"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label font-semibold text-[#102F43]">Ngày trả phòng</span>
            <input
              type="date"
              value={form.checkOut}
              onChange={e => setForm(f => ({ ...f, checkOut: e.target.value }))}
              className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2.5 text-sm text-[#102F43] tm-num"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label font-semibold text-[#102F43]">Loại hình lưu trú</span>
            <select
              value={form.type}
              onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
              className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2.5 text-sm text-[#102F43]"
            >
              {STAY_TYPES.map(([val, label]) => (
                <option key={val} value={val}>{label}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label font-semibold text-[#102F43]">Số khách</span>
            <input
              type="number"
              min={1}
              max={30}
              value={form.guests}
              onChange={e => setForm(f => ({ ...f, guests: e.target.value }))}
              className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2.5 text-sm text-[#102F43] tm-num"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label font-semibold text-[#102F43]">Số phòng</span>
            <input
              type="number"
              min={1}
              max={10}
              value={form.rooms}
              onChange={e => setForm(f => ({ ...f, rooms: e.target.value }))}
              className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2.5 text-sm text-[#102F43] tm-num"
            />
          </label>
          <label className="sm:col-span-2 flex flex-col gap-1.5">
            <span className="font-label font-semibold text-[#102F43]">Dự toán ngân sách lưu trú (VND)</span>
            <input
              type="number"
              min={0}
              step={200000}
              value={form.budgetVnd}
              onChange={e => setForm(f => ({ ...f, budgetVnd: e.target.value }))}
              className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2.5 text-sm text-[#102F43] tm-num"
            />
          </label>
        </div>

        {!dateInvalid && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E2E8F0] text-xs text-[#64748B]">
            <span className="tm-num">
              Lưu trú <strong className="text-[#102F43]">{nights} đêm</strong> • {form.guests} khách • {form.rooms} phòng tại{' '}
              <strong className="text-[#102F43]">{form.destination || 'Việt Nam'}</strong>
            </span>
            {budgetPerNight > 0 && (
              <span className="tm-num">
                Mục tiêu bình quân: <strong className="text-[#007F7B]">{money(budgetPerNight)} / đêm</strong>
              </span>
            )}
          </div>
        )}
      </section>

      {dateInvalid && (
        <div role="alert" className="rounded-xl border border-error bg-error-container p-3.5 text-xs text-on-error-container">
          Ngày trả phòng phải sau ngày nhận phòng.
        </div>
      )}

      {/* External Platform Cards (Booking.com, Agoda, Traveloka, Expedia — UI-506) */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-headline text-lg font-bold text-[#102F43]">Mở tìm kiếm trên nền tảng bên ngoài</h2>
          <span className="text-[11px] text-[#64748B]">
            Mở tab mới trên tên miền được phép; chưa tự động đặt phòng hay thanh toán
          </span>
        </div>
        <p className="text-[11px] text-[#64748B] bg-[#F8F7F3] border border-[#E2E8F0] rounded-xl px-3.5 py-2">
          TripMate truyền sẵn điểm đến, ngày nhận/trả, số khách và số phòng qua liên kết chuẩn. Một số nền tảng có thể yêu cầu chọn lại ngày hoặc số phòng tùy phiên truy cập — mở liên kết không đồng nghĩa với đã giữ phòng.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {providers.map(p => (
            <article
              key={p.id}
              className="rounded-[22px] border border-[#E2E8F0] bg-white p-6 shadow-[0_8px_24px_-14px_rgba(11,37,59,0.1)] hover:border-[#007F7B]/60 tm-card-hover flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-headline text-lg font-bold text-[#102F43]">{p.name}</h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F8F7F3] border border-[#E2E8F0] text-[10px] font-label text-[#64748B]">
                    Nền tảng ngoài
                  </span>
                </div>
                <p className="text-xs text-[#64748B] mt-2 leading-relaxed">{p.description}</p>
              </div>
              <a
                href={dateInvalid ? '#' : p.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={e => {
                  if (dateInvalid) e.preventDefault();
                }}
                className={`w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full bg-[#0B253B] hover:bg-[#007F7B] text-white text-xs font-label font-semibold transition-colors ${
                  dateInvalid ? 'opacity-50 pointer-events-none' : ''
                }`}
              >
                <span>Mở {p.name}</span>
                <span aria-hidden="true">↗</span>
              </a>
            </article>
          ))}
        </div>
      </section>

      {/* Saved Accommodations List & CRUD Form (UI-507) */}
      {user ? (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Create / Edit Form */}
          <div className="lg:col-span-5 rounded-[22px] border border-[#E2E8F0] bg-white p-6 shadow-[0_8px_28px_-14px_rgba(11,37,59,0.08)] flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#007F7B]">
                  {editingId ? 'Đang chỉnh sửa' : 'Lưu vào chuyến đi • 0 Credit'}
                </span>
                <h2 className="font-headline text-lg font-bold text-[#102F43]">
                  {editingId ? 'Cập nhật chỗ ở đã lưu' : 'Ghi nhận chỗ ở đã chọn'}
                </h2>
              </div>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setSaveForm({
                      accommodationName: '',
                      address: '',
                      estimatedTotalCost: 1500000,
                      externalProvider: 'Booking.com',
                      externalUrl: '',
                      bookingReference: '',
                      status: 'CONSIDERING',
                    });
                  }}
                  className="text-xs font-label text-[#64748B] hover:text-[#102F43]"
                >
                  Hủy sửa
                </button>
              )}
            </div>

            {banner && (
              <div role="status" className="rounded-xl border border-[#007F7B]/30 bg-[#E6F7F7]/60 p-3 text-xs text-[#0B253B] font-medium">
                {banner}
              </div>
            )}
            {error && (
              <div role="alert" className="rounded-xl border border-error bg-error-container p-3 text-xs text-on-error-container">
                {error}
              </div>
            )}

            <form onSubmit={handleSaveToTrip} className="flex flex-col gap-3 text-xs">
              <label className="flex flex-col gap-1">
                <span className="font-label font-semibold text-[#102F43]">Chuyến đi liên quan</span>
                <select
                  value={selectedTripId}
                  onChange={e => setSelectedTripId(e.target.value)}
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2.5 text-sm text-[#102F43]"
                >
                  {trips.length === 0 && <option value="">Chưa có chuyến đi nào</option>}
                  {trips.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.title} ({t.destination})
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label font-semibold text-[#102F43]">Tên chỗ ở *</span>
                <input
                  required
                  placeholder="Ví dụ: Ana Mandara Villas, Homestay Đồi Thông…"
                  value={saveForm.accommodationName}
                  onChange={e => setSaveForm(f => ({ ...f, accommodationName: e.target.value }))}
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2.5 text-sm text-[#102F43]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label font-semibold text-[#102F43]">Địa chỉ</span>
                <input
                  placeholder="Địa chỉ cụ thể (tùy chọn)"
                  value={saveForm.address}
                  onChange={e => setSaveForm(f => ({ ...f, address: e.target.value }))}
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2.5 text-sm text-[#102F43]"
                />
              </label>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="flex flex-col gap-1">
                  <span className="font-label font-semibold text-[#102F43]">Chi phí dự kiến (VND)</span>
                  <input
                    type="number"
                    min={0}
                    step={100000}
                    value={saveForm.estimatedTotalCost}
                    onChange={e => setSaveForm(f => ({ ...f, estimatedTotalCost: e.target.value }))}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3 py-2.5 text-sm text-[#102F43] tm-num"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label font-semibold text-[#102F43]">Trạng thái</span>
                  <select
                    value={saveForm.status}
                    onChange={e => setSaveForm(f => ({ ...f, status: e.target.value }))}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3 py-2.5 text-sm text-[#102F43]"
                  >
                    <option value="CONSIDERING">Đang cân nhắc</option>
                    <option value="SELECTED">Đã chọn</option>
                    <option value="BOOKED_BY_USER">Đã tự đặt phòng</option>
                  </select>
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label font-semibold text-[#102F43]">Liên kết trang đặt phòng (tùy chọn)</span>
                <input
                  placeholder="https://www.booking.com/..."
                  value={saveForm.externalUrl}
                  onChange={e => setSaveForm(f => ({ ...f, externalUrl: e.target.value }))}
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2.5 text-sm text-[#102F43]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label font-semibold text-[#102F43]">Mã đặt phòng ghi chú (tùy chọn)</span>
                <input
                  placeholder="Ghi chú mã đặt phòng cá nhân"
                  value={saveForm.bookingReference}
                  onChange={e => setSaveForm(f => ({ ...f, bookingReference: e.target.value }))}
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2.5 text-sm text-[#102F43]"
                />
              </label>

              <button
                type="submit"
                disabled={saving || trips.length === 0}
                className="mt-1 py-2.5 px-5 rounded-full bg-[#007F7B] hover:bg-[#006C69] text-white text-xs font-label font-semibold disabled:opacity-50 transition-colors"
              >
                {saving ? 'Đang lưu…' : editingId ? 'Lưu thay đổi' : 'Lưu chỗ ở vào Chuyến đi'}
              </button>
            </form>
          </div>

          {/* Saved Accommodations List */}
          <div className="lg:col-span-7 rounded-[22px] border border-[#E2E8F0] bg-white p-6 shadow-[0_8px_28px_-14px_rgba(11,37,59,0.08)] flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
              <div>
                <span className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#64748B]">
                  Danh sách đã lưu ({savedList.length})
                </span>
                <h2 className="font-headline text-lg font-bold text-[#102F43]">
                  Chỗ ở của {currentTrip ? currentTrip.title : 'chuyến đi'}
                </h2>
              </div>
              {currentTrip && (
                <Link
                  href={inWorkspace ? `/app/trips/${currentTrip.id}` : `/trips/${currentTrip.id}`}
                  className="text-xs font-label font-semibold text-[#007F7B] hover:underline"
                >
                  Mở Trip Workspace →
                </Link>
              )}
            </div>

            {loadingSaved ? (
              <div className="h-32 rounded-2xl bg-[#F8F7F3] animate-pulse" />
            ) : savedList.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#E2E8F0] bg-[#F8F7F3]/50 p-10 text-center text-xs text-[#64748B]">
                Chưa có chỗ ở nào được lưu cho chuyến đi này. Hãy tham khảo trên Booking.com, Agoda hoặc Traveloka rồi lưu lại ở khung bên trái.
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {savedList.map(item => {
                  const st = STATUS_META[item.status] || STATUS_META.CONSIDERING;
                  return (
                    <article
                      key={item.id}
                      className="rounded-2xl border border-[#E2E8F0] bg-[#F8F7F3]/60 p-4 flex flex-col gap-2.5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-headline text-base font-bold text-[#102F43]">{item.accommodationName}</h3>
                            <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-label font-semibold ${st.cls}`}>
                              {st.label}
                            </span>
                          </div>
                          {item.address && <p className="text-xs text-[#64748B] mt-0.5">{item.address}</p>}
                        </div>
                        <span className="tm-num text-sm font-extrabold text-[#007F7B]">
                          {money(item.estimatedTotalCost || 0)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#64748B] tm-num">
                        <span>{viDate(item.checkInDate)} → {viDate(item.checkOutDate)}</span>
                        <span>{item.guestCount || 2} khách • {item.roomCount || 1} phòng</span>
                        {item.bookingReference && <span>Mã: <strong className="text-[#102F43]">{item.bookingReference}</strong></span>}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E2E8F0] text-xs">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(item)}
                            className="px-3 py-1 rounded-full border border-[#E2E8F0] bg-white hover:border-[#007F7B] font-label font-semibold text-[#102F43]"
                          >
                            Sửa
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            className="px-3 py-1 rounded-full border border-error/40 text-error hover:bg-error-container font-label font-semibold"
                          >
                            Xóa
                          </button>
                        </div>
                        {item.externalUrl && (
                          <a
                            href={item.externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-label font-semibold text-[#007F7B] hover:underline"
                          >
                            Mở trang đặt phòng ↗
                          </a>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      ) : (
        <section className="rounded-[22px] border border-dashed border-[#E2E8F0] bg-white p-8 text-center flex flex-col items-center gap-3">
          <p className="font-headline text-base font-bold text-[#102F43]">Đăng nhập để lưu chỗ ở vào chuyến đi của bạn</p>
          <p className="text-xs text-[#64748B]">Lưu tên khách sạn, ngày nhận – trả phòng, mã đặt phòng và dự toán chi phí hoàn toàn miễn phí.</p>
          <Link href="/login?next=/app/stays" className="px-5 py-2.5 rounded-full bg-[#0B253B] text-white text-xs font-label font-semibold">
            Đăng nhập ngay
          </Link>
        </section>
      )}
    </main>
  );
}

export default function AccommodationContent(props) {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-[#64748B]">Đang tải công cụ tìm chỗ ở…</div>}>
      <AccommodationInner {...props} />
    </Suspense>
  );
}
