'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import WorkspaceLayout from '@/components/layouts/WorkspaceLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import TravelImage from '@/components/ui/TravelImage';
import { addDaysIso, errorText, money, viDate } from '@/lib/api';
import {
  acceptInvitation,
  archiveTrip,
  createManualTrip,
  deleteTrip,
  duplicateTrip,
  listWorkspaceTrips,
  restoreTrip,
} from '@/services/trip-management.service';

const FILTERS = [
  ['ALL', 'Tất cả'],
  ['UPCOMING', 'Sắp tới'],
  ['ONGOING', 'Đang thực hiện'],
  ['COMPLETED', 'Đã hoàn thành'],
  ['DRAFT', 'Bản nháp'],
  ['ARCHIVED', 'Lưu trữ'],
];

const STATUS_META = {
  DRAFT: { label: 'Bản nháp', cls: 'bg-white/95 text-[#64748B]' },
  PLANNED: { label: 'Sắp tới', cls: 'bg-[#DCEDE5] text-[#103D35]' },
  ONGOING: { label: 'Đang thực hiện', cls: 'bg-[#087F73] text-white' },
  COMPLETED: { label: 'Đã hoàn thành', cls: 'bg-[#103D35] text-[#E5C992]' },
  CANCELLED: { label: 'Đã hủy', cls: 'bg-rose-100 text-rose-700' },
  ARCHIVED: { label: 'Đã lưu trữ', cls: 'bg-slate-200 text-slate-700' },
};

const ROLE_LABELS = {
  OWNER: 'Chủ sở hữu',
  EDITOR: 'Chỉnh sửa',
  VIEWER: 'Chỉ xem',
};

function MyTripsContent() {
  const router = useRouter();
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [banner, setBanner] = useState('');

  // Modals
  const [showCreate, setShowCreate] = useState(false);
  const [createMode, setCreateMode] = useState('manual'); // 'manual' | 'ai'
  const [showJoin, setShowJoin] = useState(false);
  const [inviteToken, setInviteToken] = useState('');
  const [creating, setCreating] = useState(false);

  const today = new Date().toISOString().slice(0, 10);
  const [newTrip, setNewTrip] = useState({
    title: '',
    destination: '',
    startDate: addDaysIso(today, 7),
    endDate: addDaysIso(today, 9),
    travelerCount: 2,
    budgetVnd: 5000000,
    description: '',
  });

  const refresh = useCallback(
    async (f = filter, q = search) => {
      setLoading(true);
      setError('');
      try {
        const list = await listWorkspaceTrips({ filter: f, q });
        setTrips(Array.isArray(list) ? list : []);
      } catch (e) {
        setError(errorText(e));
      } finally {
        setLoading(false);
      }
    },
    [filter, search]
  );

  useEffect(() => {
    let active = true;
    listWorkspaceTrips({ filter, q: search })
      .then(list => {
        if (active) setTrips(Array.isArray(list) ? list : []);
      })
      .catch(e => {
        if (active) setError(errorText(e));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [filter, search]);

  async function handleCreateManual(e) {
    e.preventDefault();
    if (!newTrip.startDate || !newTrip.endDate || newTrip.endDate < newTrip.startDate) {
      setError('Ngày kết thúc phải cùng ngày hoặc sau ngày bắt đầu.');
      return;
    }
    setCreating(true);
    setError('');
    try {
      const created = await createManualTrip({
        title: newTrip.title.trim(),
        destination: newTrip.destination.trim(),
        startDate: newTrip.startDate,
        endDate: newTrip.endDate,
        travelerCount: Math.max(1, Number(newTrip.travelerCount) || 2),
        budgetVnd: Math.max(0, Number(newTrip.budgetVnd) || 0),
        description: newTrip.description.trim() || undefined,
      });
      setShowCreate(false);
      setNewTrip({
        title: '',
        destination: '',
        startDate: addDaysIso(today, 7),
        endDate: addDaysIso(today, 9),
        travelerCount: 2,
        budgetVnd: 5000000,
        description: '',
      });
      setBanner('Đã tạo chuyến đi mới thành công.');
      if (created?.id) {
        router.push(`/app/trips/${created.id}`);
      } else {
        refresh();
      }
    } catch (err) {
      setError(errorText(err));
    } finally {
      setCreating(false);
    }
  }

  function handleLaunchAiFromModal() {
    const params = new URLSearchParams();
    if (newTrip.destination.trim()) params.set('destination', newTrip.destination.trim());
    if (newTrip.startDate) params.set('startDate', newTrip.startDate);
    if (newTrip.endDate) params.set('endDate', newTrip.endDate);
    if (newTrip.travelerCount) params.set('travelers', String(newTrip.travelerCount));
    setShowCreate(false);
    const qs = params.toString();
    router.push(`/app/ai-planner${qs ? `?${qs}` : ''}`);
  }

  async function handleJoinByToken(e) {
    e.preventDefault();
    if (!inviteToken.trim()) return;
    setError('');
    try {
      await acceptInvitation(inviteToken.trim());
      setShowJoin(false);
      setInviteToken('');
      setBanner('Đã tham gia chuyến đi thành công!');
      refresh();
    } catch (err) {
      setError(errorText(err));
    }
  }

  async function handleDuplicate(tripId) {
    setError('');
    try {
      const copy = await duplicateTrip(tripId);
      setBanner(`Đã sao chép thành "${copy.title}" (Bản nháp riêng tư, 0 Credit).`);
      refresh();
    } catch (e) {
      setError(errorText(e));
    }
  }

  async function handleArchiveToggle(trip) {
    setError('');
    try {
      if (trip.status === 'ARCHIVED') {
        await restoreTrip(trip.id);
        setBanner(`Đã khôi phục "${trip.title}".`);
      } else {
        await archiveTrip(trip.id);
        setBanner(`Đã lưu trữ "${trip.title}".`);
      }
      refresh();
    } catch (e) {
      setError(errorText(e));
    }
  }

  async function handleDelete(trip) {
    if (!window.confirm(`Xóa vĩnh viễn chuyến đi "${trip.title}"? Thao tác không thể hoàn tác.`)) return;
    setError('');
    try {
      await deleteTrip(trip.id);
      setBanner(`Đã xóa chuyến đi "${trip.title}".`);
      refresh();
    } catch (e) {
      setError(errorText(e));
    }
  }

  return (
    <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6 tm-tab-panel">
      {/* Header Banner (UI-601) */}
      <section className="rounded-[24px] bg-[#103D35] text-white p-6 sm:p-8 shadow-[0_14px_38px_-16px_rgba(16,61,53,0.4)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#E5C992]">
            Không gian chuyến đi • {trips.length} chuyến đi
          </span>
          <h1 className="font-headline text-2xl sm:text-3xl font-extrabold text-white mt-1">Chuyến đi của tôi</h1>
          <p className="text-xs sm:text-sm text-white/80 mt-1 max-w-2xl">
            Quản lý tập trung lịch trình, thành viên, ghi chú, ngân sách và chia sẻ cho mọi hành trình của bạn.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowJoin(true)}
            className="px-4 py-2.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-label font-semibold transition-colors"
          >
            Nhập mã mời
          </button>
          <button
            type="button"
            onClick={() => {
              setCreateMode('manual');
              setShowCreate(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white text-[#103D35] hover:bg-[#DCEDE5] text-xs font-label font-bold transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">add</span>
            <span>Tạo chuyến đi</span>
          </button>
          <Link
            href="/app/ai-planner"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#087F73] hover:bg-[#06665D] text-white text-xs font-label font-bold shadow-md transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">auto_awesome</span>
            <span>Lập lịch trình AI</span>
          </Link>
        </div>
      </section>

      {banner && (
        <div role="status" className="rounded-xl border border-[#087F73]/30 bg-[#DCEDE5]/60 px-4 py-3 text-xs text-[#103D35] font-medium flex justify-between">
          <span>{banner}</span>
          <button type="button" onClick={() => setBanner('')} className="font-bold">×</button>
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-xl border border-error bg-error-container px-4 py-3 text-xs text-on-error-container flex justify-between">
          <span>{error}</span>
          <button type="button" onClick={() => setError('')} className="font-bold">×</button>
        </div>
      )}

      {/* Filters, Search & View Toggle */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 tm-scroll-thin">
          {FILTERS.map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-4 py-2 rounded-full text-xs font-label font-semibold border shrink-0 transition-all ${
                filter === key
                  ? 'border-[#103D35] bg-[#103D35] text-white shadow-xs'
                  : 'border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#087F73] hover:text-[#142D29]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative flex-1 lg:w-64 flex items-center">
            <span className="material-symbols-outlined text-[17px] text-[#087F73] absolute left-3" aria-hidden="true">search</span>
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Tìm tên chuyến đi, điểm đến…"
              className="w-full rounded-full border border-[#E2E8F0] bg-white pl-9 pr-4 py-2 text-xs text-[#142D29]"
            />
          </div>
          <div className="inline-flex rounded-full border border-[#E2E8F0] bg-[#F8F7F3] p-0.5 shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 rounded-full text-xs font-label font-semibold transition-colors ${
                viewMode === 'grid' ? 'bg-[#103D35] text-white' : 'text-[#64748B]'
              }`}
            >
              Lưới
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 rounded-full text-xs font-label font-semibold transition-colors ${
                viewMode === 'list' ? 'bg-[#103D35] text-white' : 'text-[#64748B]'
              }`}
            >
              Danh sách
            </button>
          </div>
        </div>
      </section>

      {/* Trips Grid / List (Travel Cards with Real Cover Image — UI-601) */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="rounded-[22px] border border-[#E2E8F0] bg-white overflow-hidden">
              <div className="aspect-[16/10] bg-[#DCEDE5]/60 animate-pulse" />
              <div className="p-5 flex flex-col gap-2.5">
                <div className="h-5 w-3/4 rounded bg-[#E2E8F0] animate-pulse" />
                <div className="h-3.5 w-1/2 rounded bg-[#E2E8F0]/60 animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      ) : trips.length === 0 ? (
        <section className="rounded-[24px] border border-dashed border-[#E2E8F0] bg-white p-12 text-center flex flex-col items-center gap-3">
          <span className="w-14 h-14 rounded-2xl bg-[#DCEDE5] text-[#103D35] flex items-center justify-center">
            <span className="material-symbols-outlined text-[30px]">luggage</span>
          </span>
          <p className="font-headline text-lg font-bold text-[#142D29]">Chưa có chuyến đi nào trong mục này</p>
          <p className="text-xs text-[#64748B] max-w-md">
            Bắt đầu bằng cách tạo chuyến đi thủ công hoặc để TripMate AI đề xuất 3 phương án du lịch cá nhân hóa.
          </p>
          <div className="flex flex-wrap gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                setCreateMode('manual');
                setShowCreate(true);
              }}
              className="px-4 py-2 rounded-full border border-[#E2E8F0] bg-white hover:border-[#087F73] text-xs font-label font-semibold text-[#142D29]"
            >
              + Tạo thủ công
            </button>
            <Link
              href="/app/ai-planner"
              className="px-5 py-2 rounded-full bg-[#103D35] hover:bg-[#087F73] text-white text-xs font-label font-semibold"
            >
              Lập lịch trình cùng AI
            </Link>
          </div>
        </section>
      ) : (
        <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'flex flex-col gap-4'}>
          {trips.map((trip, idx) => {
            const st = STATUS_META[trip.status] || STATUS_META.PLANNED;
            return (
              <article
                key={trip.id}
                style={{ animationDelay: `${Math.min(idx, 6) * 45}ms` }}
                className={`group rounded-[22px] border border-[#E2E8F0] bg-white overflow-hidden shadow-[0_8px_24px_-14px_rgba(16,61,53,0.1)] hover:border-[#087F73]/60 tm-card-hover tm-slide-up flex ${
                  viewMode === 'list' ? 'flex-col sm:flex-row' : 'flex-col justify-between'
                }`}
              >
                <Link
                  href={`/app/trips/${trip.id}`}
                  className={viewMode === 'list' ? 'sm:w-60 shrink-0 block' : 'block'}
                >
                  <TravelImage
                    destination={trip.destination}
                    province={trip.destination}
                    name={trip.title}
                    allowRegionalFallback
                    variantIndex={idx}
                    aspectClass={viewMode === 'list' ? 'aspect-[16/10] sm:h-full sm:aspect-auto' : 'aspect-[16/10]'}
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-[#103D35]/75 via-transparent to-black/15" />
                    <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-label font-bold shadow-xs ${st.cls}`}>
                        {st.label}
                      </span>
                      {trip.sourceType === 'AI_GENERATED' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#103D35]/85 backdrop-blur-sm text-[#E5C992] text-[10px] font-label font-semibold">
                          <span className="material-symbols-outlined text-[12px]" aria-hidden="true">auto_awesome</span>
                          AI
                        </span>
                      )}
                    </div>
                    <span className="absolute bottom-3 left-3 px-2.5 py-0.5 rounded-full bg-black/45 backdrop-blur-sm text-white text-[11px] font-label font-medium">
                      {trip.destination}
                    </span>
                    <span className="absolute bottom-3 right-3 px-2.5 py-0.5 rounded-full bg-black/45 backdrop-blur-sm text-white text-[10px] font-label">
                      {ROLE_LABELS[trip.myRole] || trip.myRole}
                    </span>
                  </TravelImage>
                </Link>

                <div className="p-5 flex flex-col justify-between gap-4 flex-1">
                  <div className="flex flex-col gap-1.5">
                    <Link
                      href={`/app/trips/${trip.id}`}
                      className="font-headline text-lg font-bold text-[#142D29] group-hover:text-[#087F73] transition-colors truncate"
                    >
                      {trip.title}
                    </Link>
                    <p className="text-xs text-[#64748B] tm-num">
                      {viDate(trip.startDate)} → {viDate(trip.endDate)} ({trip.durationDays} ngày)
                    </p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#64748B] pt-1 tm-num">
                      <span>{trip.travelerCount} thành viên</span>
                      <span>• {trip.activityCount} hoạt động</span>
                      <span>
                        • <strong className="text-[#087F73] font-bold">{money(trip.plannedBudgetVnd)}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-[#E2E8F0] text-[11px]">
                    <Link
                      href={`/app/trips/${trip.id}`}
                      className="px-3.5 py-1.5 rounded-full bg-[#103D35] hover:bg-[#087F73] text-white font-label font-semibold transition-colors"
                    >
                      Mở Workspace
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDuplicate(trip.id)}
                      className="px-3 py-1.5 rounded-full border border-[#E2E8F0] bg-[#F8F7F3] hover:border-[#087F73] font-label font-semibold text-[#142D29]"
                    >
                      Sao chép
                    </button>
                    {trip.myRole === 'OWNER' && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleArchiveToggle(trip)}
                          className="px-3 py-1.5 rounded-full border border-[#E2E8F0] bg-[#F8F7F3] hover:border-[#087F73] font-label font-semibold text-[#142D29]"
                        >
                          {trip.status === 'ARCHIVED' ? 'Khôi phục' : 'Lưu trữ'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(trip)}
                          className="px-2.5 py-1.5 rounded-full border border-error/40 text-error hover:bg-error-container font-label font-semibold ml-auto"
                        >
                          Xóa
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Dual-Mode Create Trip Modal (UI-602) */}
      {showCreate && (
        <div className="fixed inset-0 z-50 bg-[#103D35]/55 backdrop-blur-xs flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-[24px] border border-[#E2E8F0] bg-white p-6 shadow-2xl flex flex-col gap-4 tm-tab-panel">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
              <div>
                <span className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#C5A46D]">
                  Khởi tạo hành trình mới
                </span>
                <h3 className="font-headline text-xl font-bold text-[#142D29] mt-0.5">Tạo chuyến đi</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                aria-label="Đóng"
                className="w-8 h-8 rounded-full hover:bg-[#F8F7F3] text-lg font-bold text-[#64748B]"
              >
                ×
              </button>
            </div>

            {/* Mode Switcher */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setCreateMode('manual')}
                className={`p-3 rounded-2xl border-2 text-left transition-all ${
                  createMode === 'manual' ? 'border-[#103D35] bg-[#DCEDE5]/45' : 'border-[#E2E8F0] bg-[#F8F7F3]/50'
                }`}
              >
                <div className="font-headline text-xs font-bold text-[#142D29]">Tạo thủ công</div>
                <div className="text-[11px] text-[#64748B] mt-0.5">Tự sắp xếp lịch trình & ngân sách (0 Credit)</div>
              </button>
              <button
                type="button"
                onClick={() => setCreateMode('ai')}
                className={`p-3 rounded-2xl border-2 text-left transition-all ${
                  createMode === 'ai' ? 'border-[#103D35] bg-[#DCEDE5]/45' : 'border-[#E2E8F0] bg-[#F8F7F3]/50'
                }`}
              >
                <div className="font-headline text-xs font-bold text-[#103D35]">Lập lịch trình cùng AI</div>
                <div className="text-[11px] text-[#64748B] mt-0.5">Nhận 3 phương án cá nhân hóa tự động</div>
              </button>
            </div>

            {createMode === 'ai' ? (
              <div className="flex flex-col gap-3.5 text-sm">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-label font-semibold text-[#142D29]">Điểm đến mong muốn</span>
                  <input
                    value={newTrip.destination}
                    onChange={e => setNewTrip(s => ({ ...s, destination: e.target.value }))}
                    placeholder="Ví dụ: Đà Lạt, Phú Quốc, Hội An (có thể để trống)"
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2.5 text-sm"
                  />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-label font-semibold text-[#142D29]">Ngày đi</span>
                    <input type="date" value={newTrip.startDate} onChange={e => setNewTrip(s => ({ ...s, startDate: e.target.value }))} className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3 py-2 text-sm tm-num" />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-label font-semibold text-[#142D29]">Ngày về</span>
                    <input type="date" value={newTrip.endDate} onChange={e => setNewTrip(s => ({ ...s, endDate: e.target.value }))} className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3 py-2 text-sm tm-num" />
                  </label>
                </div>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-label font-semibold text-[#142D29]">Số thành viên dự kiến</span>
                  <input type="number" min={1} max={30} value={newTrip.travelerCount} onChange={e => setNewTrip(s => ({ ...s, travelerCount: e.target.value }))} className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2 text-sm tm-num" />
                </label>
                <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
                  <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 rounded-full border border-[#E2E8F0] text-xs font-label font-semibold">
                    Hủy
                  </button>
                  <button
                    type="button"
                    onClick={handleLaunchAiFromModal}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#103D35] hover:bg-[#087F73] text-white text-xs font-label font-semibold"
                  >
                    <span className="material-symbols-outlined text-[15px]" aria-hidden="true">auto_awesome</span>
                    <span>Tiếp tục sang AI Planner</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCreateManual} className="flex flex-col gap-3.5 text-sm">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-label font-semibold text-[#142D29]">Tên chuyến đi *</span>
                  <input
                    required
                    value={newTrip.title}
                    onChange={e => setNewTrip(s => ({ ...s, title: e.target.value }))}
                    placeholder="Ví dụ: Nghỉ dưỡng Đà Lạt cuối tuần"
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2.5 text-sm"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-label font-semibold text-[#142D29]">Điểm đến *</span>
                  <input
                    required
                    value={newTrip.destination}
                    onChange={e => setNewTrip(s => ({ ...s, destination: e.target.value }))}
                    placeholder="Ví dụ: Đà Lạt, Đà Nẵng, Hà Giang…"
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2.5 text-sm"
                  />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-label font-semibold text-[#142D29]">Ngày bắt đầu *</span>
                    <input type="date" required value={newTrip.startDate} onChange={e => setNewTrip(s => ({ ...s, startDate: e.target.value }))} className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3 py-2 text-sm tm-num" />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-label font-semibold text-[#142D29]">Ngày kết thúc *</span>
                    <input type="date" required value={newTrip.endDate} onChange={e => setNewTrip(s => ({ ...s, endDate: e.target.value }))} className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3 py-2 text-sm tm-num" />
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-label font-semibold text-[#142D29]">Số thành viên</span>
                    <input type="number" min={1} max={30} value={newTrip.travelerCount} onChange={e => setNewTrip(s => ({ ...s, travelerCount: e.target.value }))} className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2 text-sm tm-num" />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-label font-semibold text-[#142D29]">Ngân sách dự kiến (VND)</span>
                    <input type="number" min={0} step={100000} value={newTrip.budgetVnd} onChange={e => setNewTrip(s => ({ ...s, budgetVnd: e.target.value }))} className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2 text-sm tm-num" />
                  </label>
                </div>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-label font-semibold text-[#142D29]">Mô tả ngắn (tùy chọn)</span>
                  <textarea rows={2} value={newTrip.description} onChange={e => setNewTrip(s => ({ ...s, description: e.target.value }))} placeholder="Mục tiêu hoặc ghi chú chung cho chuyến đi…" className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2 text-sm" />
                </label>
                <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
                  <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 rounded-full border border-[#E2E8F0] text-xs font-label font-semibold">
                    Hủy
                  </button>
                  <button type="submit" disabled={creating} className="px-5 py-2 rounded-full bg-[#103D35] hover:bg-[#087F73] text-white text-xs font-label font-semibold disabled:opacity-50">
                    {creating ? 'Đang tạo…' : 'Tạo chuyến đi'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Join by Invitation Token Modal */}
      {showJoin && (
        <div className="fixed inset-0 z-50 bg-[#103D35]/55 backdrop-blur-xs flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <form onSubmit={handleJoinByToken} className="w-full max-w-md rounded-[24px] border border-[#E2E8F0] bg-white p-6 shadow-2xl flex flex-col gap-4 text-sm tm-tab-panel">
            <div>
              <h3 className="font-headline text-lg font-bold text-[#142D29]">Tham gia chuyến đi qua mã mời</h3>
              <p className="text-xs text-[#64748B] mt-0.5">Dán mã mời do chủ chuyến đi gửi để tham gia cộng tác.</p>
            </div>
            <input
              required
              value={inviteToken}
              onChange={e => setInviteToken(e.target.value)}
              placeholder="Dán mã mời (inviteToken)…"
              className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2.5 text-xs"
            />
            <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
              <button type="button" onClick={() => setShowJoin(false)} className="px-4 py-2 rounded-full border border-[#E2E8F0] text-xs font-label font-semibold">
                Hủy
              </button>
              <button type="submit" className="px-5 py-2 rounded-full bg-[#103D35] hover:bg-[#087F73] text-white text-xs font-label font-semibold">
                Tham gia ngay
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}

export default function MyTripsPage() {
  return (
    <ProtectedRoute>
      <WorkspaceLayout title="Chuyến đi của tôi">
        <MyTripsContent />
      </WorkspaceLayout>
    </ProtectedRoute>
  );
}
