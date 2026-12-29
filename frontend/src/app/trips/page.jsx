'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import WorkspaceLayout from '@/components/layouts/WorkspaceLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import TravelImage from '@/components/ui/TravelImage';
import OceanPageHeader from '@/components/ui/OceanPageHeader';
import TripImportModal from '@/components/trips/TripImportModal';
import { VERIFIED_COVER_PRESETS } from '@/lib/travel-images';
import { addDaysIso, errorText, money, viDate } from '@/lib/api';
import {
  acceptInvitation,
  archiveTrip,
  createManualTrip,
  deleteTrip,
  duplicateTrip,
  listWorkspaceTrips,
  restoreTrip,
  updateTripMetadata,
} from '@/services/trip-management.service';

const SORT_OPTIONS = [
  ['START_ASC', 'Ngày khởi hành'],
  ['CREATED_DESC', 'Mới tạo'],
  ['UPDATED_DESC', 'Cập nhật gần nhất'],
  ['TITLE_ASC', 'Tên chuyến đi (A–Z)'],
];

const TRIPS_VIEW_KEY = 'tripmate_trips_view_prefs';

function readViewPrefs() {
  if (typeof window === 'undefined') return {};
  try {
    return JSON.parse(window.sessionStorage.getItem(TRIPS_VIEW_KEY) || '{}') || {};
  } catch {
    return {};
  }
}

const FILTERS = [
  ['ALL', 'Tất cả'],
  ['UPCOMING', 'Sắp tới'],
  ['ONGOING', 'Đang thực hiện'],
  ['COMPLETED', 'Đã hoàn thành'],
  ['DRAFT', 'Bản nháp'],
  ['ARCHIVED', 'Lưu trữ'],
];

const STATUS_META = {
  DRAFT: { label: 'Bản nháp', cls: 'bg-white/95 text-[#526D7E]' },
  PLANNED: { label: 'Sắp tới', cls: 'bg-[#E6F7F7] text-[#006C69]' },
  ONGOING: { label: 'Đang thực hiện', cls: 'bg-[#007F7B] text-white' },
  COMPLETED: { label: 'Đã hoàn thành', cls: 'bg-[#0B253B] text-[#A7F3E8]' },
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
  const [filter, setFilter] = useState(() => readViewPrefs().filter || 'ALL');
  const [sortBy, setSortBy] = useState(() => readViewPrefs().sortBy || 'START_ASC');
  const [search, setSearch] = useState(() => readViewPrefs().search || '');
  const [viewMode, setViewMode] = useState(() => readViewPrefs().viewMode || 'grid'); // 'grid' | 'list'
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [banner, setBanner] = useState('');
  const [openMenuId, setOpenMenuId] = useState(null);
  const [coverTrip, setCoverTrip] = useState(null);
  const [coverInput, setCoverInput] = useState('');
  const [savingCover, setSavingCover] = useState(false);

  // Modals
  const [showCreate, setShowCreate] = useState(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('create') === '1';
  });
  const [createMode, setCreateMode] = useState('manual'); // 'manual' | 'ai'
  const [showJoin, setShowJoin] = useState(false);
  const [showImport, setShowImport] = useState(false);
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
    coverImageUrl: '',
  });

  useEffect(() => {
    try {
      window.sessionStorage.setItem(TRIPS_VIEW_KEY, JSON.stringify({ filter, sortBy, search, viewMode }));
    } catch {
      // ignore storage errors
    }
  }, [filter, sortBy, search, viewMode]);

  useEffect(() => {
    if (!openMenuId) return undefined;
    const onDocClick = () => setOpenMenuId(null);
    window.addEventListener('click', onDocClick);
    return () => window.removeEventListener('click', onDocClick);
  }, [openMenuId]);

  const sortedTrips = useMemo(() => {
    const arr = [...trips];
    arr.sort((a, b) => {
      if (sortBy === 'TITLE_ASC') return String(a.title || '').localeCompare(String(b.title || ''), 'vi');
      if (sortBy === 'CREATED_DESC') return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
      if (sortBy === 'UPDATED_DESC') return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
      return String(a.startDate || '9999-12-31').localeCompare(String(b.startDate || '9999-12-31'));
    });
    return arr;
  }, [trips, sortBy]);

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
        coverImageUrl: newTrip.coverImageUrl.trim() || undefined,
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
        coverImageUrl: '',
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

  async function handleSaveCover(e) {
    e.preventDefault();
    if (!coverTrip) return;
    setSavingCover(true);
    setError('');
    try {
      await updateTripMetadata(coverTrip.id, {
        coverImageUrl: coverInput.trim() || '',
        expectedVersion: coverTrip.version,
      });
      setBanner(`Đã cập nhật ảnh bìa cho "${coverTrip.title}".`);
      setCoverTrip(null);
      setCoverInput('');
      refresh();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSavingCover(false);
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
      {/* Header Banner (Ocean Glass · Phase 17.1J.1) */}
      <OceanPageHeader
        eyebrow={`Không gian chuyến đi • ${trips.length} chuyến đi`}
        title="Chuyến đi của tôi"
        description="Quản lý lịch trình, thành viên và ngân sách cho từng hành trình của bạn."
        actions={
          <>
            <button
              type="button"
              onClick={() => setShowImport(true)}
              className="ocean-btn-glass"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">upload_file</span>
              <span>Nhập chuyến đi</span>
            </button>
            <button
              type="button"
              onClick={() => setShowJoin(true)}
              className="ocean-btn-glass"
            >
              Nhập mã mời
            </button>
            <button
              type="button"
              onClick={() => {
                setCreateMode('manual');
                setShowCreate(true);
              }}
              className="ocean-btn-white"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">add</span>
              <span>Tạo chuyến đi</span>
            </button>
            <Link href="/app/ai-planner" className="ocean-btn-ai">
              <span className="material-symbols-outlined text-[16px] text-[#A7F3E8]" aria-hidden="true">auto_awesome</span>
              <span>Lập lịch trình AI</span>
            </Link>
          </>
        }
      />

      {banner && (
        <div role="status" className="rounded-2xl border border-[#007F7B]/25 bg-[#E6F7F7]/90 px-4 py-3 text-xs text-[#102F43] font-medium flex justify-between backdrop-blur-sm">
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
      <section className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 tm-scroll-thin">
          {FILTERS.map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`ocean-tab !px-3.5 !py-2 !text-[12px] ${filter === key ? 'ocean-tab-active' : ''}`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
          <div className="relative flex-1 min-w-[180px] xl:w-56 flex items-center">
            <span className="material-symbols-outlined text-[17px] text-[#007F7B] absolute left-3.5" aria-hidden="true">search</span>
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Tìm tên chuyến đi, điểm đến…"
              className="w-full rounded-[20px] border border-[#94BCC7]/35 bg-white/80 backdrop-blur-sm pl-10 pr-4 py-2 text-xs text-[#102F43] placeholder:text-[#526D7E]/80 focus:outline-none focus:border-[#007F7B] focus:ring-2 focus:ring-[#14B8A6]/25 transition-all"
            />
          </div>
          <select
            aria-label="Sắp xếp chuyến đi"
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            className="rounded-[20px] border border-[#94BCC7]/35 bg-white/80 backdrop-blur-sm px-3.5 py-2 text-xs font-label font-semibold text-[#102F43] focus:outline-none focus:border-[#007F7B] focus:ring-2 focus:ring-[#14B8A6]/25 shrink-0"
          >
            {SORT_OPTIONS.map(([val, label]) => (
              <option key={val} value={val}>{label}</option>
            ))}
          </select>
          <div className="inline-flex rounded-[20px] border border-[#94BCC7]/35 bg-white/75 backdrop-blur-sm p-0.5 shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 rounded-full text-xs font-label font-semibold transition-all ${
                viewMode === 'grid' ? 'bg-[#007F7B] text-white shadow-sm' : 'text-[#526D7E] hover:text-[#006C69]'
              }`}
            >
              Lưới
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 rounded-full text-xs font-label font-semibold transition-all ${
                viewMode === 'list' ? 'bg-[#007F7B] text-white shadow-sm' : 'text-[#526D7E] hover:text-[#006C69]'
              }`}
            >
              Danh sách
            </button>
          </div>
        </div>
      </section>

      {/* Trips Grid / List (Ocean Glass Travel Cards — Phase 17.1J.1) */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="rounded-[24px] border border-white/70 bg-white/80 overflow-hidden shadow-[0_8px_24px_rgba(11,37,59,0.06)]">
              <div className="aspect-[16/10] bg-[#E6F7F7] animate-pulse" />
              <div className="p-5 flex flex-col gap-2.5">
                <div className="h-5 w-3/4 rounded bg-[#E2E8F0] animate-pulse" />
                <div className="h-3.5 w-1/2 rounded bg-[#E2E8F0]/60 animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      ) : trips.length === 0 ? (
        <section className="rounded-[24px] border border-dashed border-[#94BCC7]/50 bg-white/80 backdrop-blur-sm p-12 text-center flex flex-col items-center gap-3">
          <span className="w-14 h-14 rounded-2xl bg-[#E6F7F7] text-[#007F7B] flex items-center justify-center">
            <span className="material-symbols-outlined text-[30px]">luggage</span>
          </span>
          <p className="font-headline text-lg font-bold text-[#102F43]">Chưa có chuyến đi nào trong mục này</p>
          <p className="text-xs text-[#526D7E] max-w-md">
            Bắt đầu bằng cách tạo chuyến đi thủ công hoặc để TripMate AI đề xuất 3 phương án du lịch cá nhân hóa.
          </p>
          <div className="flex flex-wrap gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                setCreateMode('manual');
                setShowCreate(true);
              }}
              className="ocean-btn-secondary"
            >
              + Tạo thủ công
            </button>
            <Link href="/app/ai-planner" className="ocean-btn-ai">
              <span className="material-symbols-outlined text-[16px] text-[#A7F3E8]" aria-hidden="true">auto_awesome</span>
              <span>Lập lịch trình cùng AI</span>
            </Link>
          </div>
        </section>
      ) : (
        <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'flex flex-col gap-4'}>
          {sortedTrips.map((trip, idx) => {
            const st = STATUS_META[trip.status] || STATUS_META.PLANNED;
            const isMenuOpen = openMenuId === trip.id;
            return (
              <article
                key={trip.id}
                style={{ animationDelay: `${Math.min(idx, 6) * 45}ms` }}
                className={`group relative rounded-[24px] border border-white/75 bg-white/85 backdrop-blur-md overflow-visible shadow-[0_10px_28px_-12px_rgba(11,37,59,0.12)] hover:-translate-y-0.5 hover:shadow-[0_16px_36px_-14px_rgba(0,125,122,0.18)] hover:border-[#14B8A6]/45 transition-all duration-200 tm-slide-up flex ${
                  viewMode === 'list' ? 'flex-col sm:flex-row' : 'flex-col justify-between'
                }`}
              >
                <Link
                  href={`/app/trips/${trip.id}`}
                  className={`overflow-hidden ${viewMode === 'list' ? 'sm:w-64 shrink-0 block rounded-t-[24px] sm:rounded-l-[24px] sm:rounded-tr-none' : 'block rounded-t-[24px]'} [&_img]:transition-transform [&_img]:duration-300 group-hover:[&_img]:scale-[1.04]`}
                >
                  <TravelImage
                    imageUrl={trip.coverImageUrl}
                    destination={trip.destination}
                    province={trip.destination}
                    name={trip.title}
                    allowRegionalFallback
                    variantIndex={0}
                    aspectClass={viewMode === 'list' ? 'aspect-[16/10] sm:h-full sm:aspect-auto' : 'aspect-[16/10]'}
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B253B]/75 via-[#0B253B]/15 to-black/10" />
                    <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-label font-bold shadow-xs ${st.cls}`}>
                        {st.label}
                      </span>
                      {trip.sourceType === 'AI_GENERATED' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#0B253B]/85 backdrop-blur-sm text-[#A7F3E8] text-[10px] font-label font-semibold">
                          <span className="material-symbols-outlined text-[12px]" aria-hidden="true">auto_awesome</span>
                          AI
                        </span>
                      )}
                    </div>
                    <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#0B253B]/55 backdrop-blur-sm text-white text-[11px] font-label font-medium">
                      <span className="material-symbols-outlined text-[13px] text-[#A7F3E8]" aria-hidden="true">location_on</span>
                      {trip.destination}
                    </span>
                    <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-[#0B253B]/55 backdrop-blur-sm text-white text-[10px] font-label font-semibold">
                      {ROLE_LABELS[trip.myRole] || trip.myRole}
                    </span>
                  </TravelImage>
                </Link>

                <div className="p-5 flex flex-col justify-between gap-4 flex-1">
                  <div className="flex flex-col gap-2">
                    <Link
                      href={`/app/trips/${trip.id}`}
                      className="font-headline text-[17px] leading-[1.35] font-bold text-[#0B253B] group-hover:text-[#007F7B] transition-colors line-clamp-2"
                    >
                      {trip.title}
                    </Link>
                    <p className="inline-flex items-center gap-1.5 text-xs text-[#526D7E] tm-num">
                      <span className="material-symbols-outlined text-[15px] text-[#007F7B]" aria-hidden="true">calendar_today</span>
                      <span>{viDate(trip.startDate)} → {viDate(trip.endDate)} ({trip.durationDays} ngày)</span>
                    </p>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-[#526D7E] pt-1 tm-num">
                      <span className="inline-flex items-center gap-1.5 min-w-0">
                        <span className="material-symbols-outlined text-[15px] text-[#00958C] shrink-0" aria-hidden="true">group</span>
                        <span className="truncate">{trip.travelerCount || 1} người{typeof trip.collaboratorCount === 'number' && trip.collaboratorCount > 0 ? ` (${trip.collaboratorCount} tham gia)` : ''}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 min-w-0">
                        <span className="material-symbols-outlined text-[15px] text-[#00958C] shrink-0" aria-hidden="true">event_note</span>
                        <span className="truncate">{trip.activityCount} hoạt động</span>
                      </span>
                      <span className="col-span-2 inline-flex items-center gap-1.5 min-w-0">
                        <span className="material-symbols-outlined text-[15px] text-[#007F7B] shrink-0" aria-hidden="true">payments</span>
                        <strong className="text-[#007F7B] font-bold">{money(trip.plannedBudgetVnd)}</strong>
                      </span>
                    </div>
                    {trip.description && (
                      <p className="text-xs text-[#526D7E] line-clamp-2 pt-0.5">{trip.description}</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#94BCC7]/25 text-[11px]">
                    <Link
                      href={`/app/trips/${trip.id}`}
                      className="ocean-btn-primary !min-h-[36px] !px-4 !text-[12px]"
                    >
                      Mở chuyến đi
                    </Link>

                    <div className="relative">
                      <button
                        type="button"
                        aria-label={`Tùy chọn cho ${trip.title}`}
                        aria-expanded={isMenuOpen}
                        onClick={e => {
                          e.stopPropagation();
                          setOpenMenuId(isMenuOpen ? null : trip.id);
                        }}
                        className="w-9 h-9 rounded-full border border-[#94BCC7]/35 bg-white/80 hover:border-[#007F7B] hover:bg-[#E6F7F7] text-[#102F43] flex items-center justify-center transition-colors"
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">more_horiz</span>
                      </button>

                      {isMenuOpen && (
                        <div
                          role="menu"
                          onClick={e => e.stopPropagation()}
                          className="absolute right-0 bottom-10 z-30 w-44 rounded-2xl border border-[#E2E8F0] bg-white shadow-xl p-1.5 flex flex-col gap-0.5 text-xs"
                        >
                          <Link
                            role="menuitem"
                            href={`/app/trips/${trip.id}`}
                            className="px-3 py-2 rounded-xl hover:bg-[#F8F7F3] text-[#102F43] font-medium"
                          >
                            Xem chuyến đi
                          </Link>
                          {trip.myRole === 'OWNER' && (
                            <button
                              role="menuitem"
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                setCoverTrip(trip);
                                setCoverInput(trip.coverImageUrl || '');
                              }}
                              className="text-left px-3 py-2 rounded-xl hover:bg-[#F8F7F3] text-[#102F43] font-medium"
                            >
                              Đổi ảnh bìa
                            </button>
                          )}
                          <button
                            role="menuitem"
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              handleDuplicate(trip.id);
                            }}
                            className="text-left px-3 py-2 rounded-xl hover:bg-[#F8F7F3] text-[#102F43] font-medium"
                          >
                            Sao chép
                          </button>
                          {trip.myRole === 'OWNER' && (
                            <>
                              <button
                                role="menuitem"
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  handleArchiveToggle(trip);
                                }}
                                className="text-left px-3 py-2 rounded-xl hover:bg-[#F8F7F3] text-[#102F43] font-medium"
                              >
                                {trip.status === 'ARCHIVED' ? 'Khôi phục' : 'Lưu trữ'}
                              </button>
                              <div className="h-px bg-[#E2E8F0] my-0.5" />
                              <button
                                role="menuitem"
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  handleDelete(trip);
                                }}
                                className="text-left px-3 py-2 rounded-xl hover:bg-error-container text-error font-semibold"
                              >
                                Xóa chuyến đi
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Dual-Mode Create Trip Modal (UI-602) */}
      {showCreate && (
        <div className="fixed inset-0 z-50 bg-[#0B253B]/55 backdrop-blur-xs flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-[24px] border border-[#E2E8F0] bg-white p-6 shadow-2xl flex flex-col gap-4 tm-tab-panel">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
              <div>
                <span className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#007F7B]">
                  Khởi tạo hành trình mới
                </span>
                <h3 className="font-headline text-xl font-bold text-[#102F43] mt-0.5">Tạo chuyến đi</h3>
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
                  createMode === 'manual' ? 'border-[#0B253B] bg-[#E6F7F7]/45' : 'border-[#E2E8F0] bg-[#F8F7F3]/50'
                }`}
              >
                <div className="font-headline text-xs font-bold text-[#102F43]">Tạo thủ công</div>
                <div className="text-[11px] text-[#64748B] mt-0.5">Tự sắp xếp lịch trình & ngân sách (0 Credit)</div>
              </button>
              <button
                type="button"
                onClick={() => setCreateMode('ai')}
                className={`p-3 rounded-2xl border-2 text-left transition-all ${
                  createMode === 'ai' ? 'border-[#0B253B] bg-[#E6F7F7]/45' : 'border-[#E2E8F0] bg-[#F8F7F3]/50'
                }`}
              >
                <div className="font-headline text-xs font-bold text-[#0B253B]">Lập lịch trình cùng AI</div>
                <div className="text-[11px] text-[#64748B] mt-0.5">Nhận 3 phương án cá nhân hóa tự động</div>
              </button>
            </div>

            {createMode === 'ai' ? (
              <div className="flex flex-col gap-3.5 text-sm">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-label font-semibold text-[#102F43]">Điểm đến mong muốn</span>
                  <input
                    value={newTrip.destination}
                    onChange={e => setNewTrip(s => ({ ...s, destination: e.target.value }))}
                    placeholder="Ví dụ: Đà Lạt, Phú Quốc, Hội An (có thể để trống)"
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2.5 text-sm"
                  />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-label font-semibold text-[#102F43]">Ngày đi</span>
                    <input type="date" value={newTrip.startDate} onChange={e => setNewTrip(s => ({ ...s, startDate: e.target.value }))} className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3 py-2 text-sm tm-num" />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-label font-semibold text-[#102F43]">Ngày về</span>
                    <input type="date" value={newTrip.endDate} onChange={e => setNewTrip(s => ({ ...s, endDate: e.target.value }))} className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3 py-2 text-sm tm-num" />
                  </label>
                </div>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-label font-semibold text-[#102F43]">Số thành viên dự kiến</span>
                  <input type="number" min={1} max={30} value={newTrip.travelerCount} onChange={e => setNewTrip(s => ({ ...s, travelerCount: e.target.value }))} className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2 text-sm tm-num" />
                </label>
                <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
                  <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 rounded-full border border-[#E2E8F0] text-xs font-label font-semibold">
                    Hủy
                  </button>
                  <button
                    type="button"
                    onClick={handleLaunchAiFromModal}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#0B253B] hover:bg-[#007F7B] text-white text-xs font-label font-semibold"
                  >
                    <span className="material-symbols-outlined text-[15px]" aria-hidden="true">auto_awesome</span>
                    <span>Tiếp tục sang AI Planner</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCreateManual} className="flex flex-col gap-3.5 text-sm">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-label font-semibold text-[#102F43]">Tên chuyến đi *</span>
                  <input
                    required
                    value={newTrip.title}
                    onChange={e => setNewTrip(s => ({ ...s, title: e.target.value }))}
                    placeholder="Ví dụ: Nghỉ dưỡng Đà Lạt cuối tuần"
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2.5 text-sm"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-label font-semibold text-[#102F43]">Điểm đến *</span>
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
                    <span className="text-xs font-label font-semibold text-[#102F43]">Ngày bắt đầu *</span>
                    <input type="date" required value={newTrip.startDate} onChange={e => setNewTrip(s => ({ ...s, startDate: e.target.value }))} className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3 py-2 text-sm tm-num" />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-label font-semibold text-[#102F43]">Ngày kết thúc *</span>
                    <input type="date" required value={newTrip.endDate} onChange={e => setNewTrip(s => ({ ...s, endDate: e.target.value }))} className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3 py-2 text-sm tm-num" />
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-label font-semibold text-[#102F43]">Số thành viên</span>
                    <input type="number" min={1} max={30} value={newTrip.travelerCount} onChange={e => setNewTrip(s => ({ ...s, travelerCount: e.target.value }))} className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2 text-sm tm-num" />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-label font-semibold text-[#102F43]">Ngân sách dự kiến (VND)</span>
                    <input type="number" min={0} step={100000} value={newTrip.budgetVnd} onChange={e => setNewTrip(s => ({ ...s, budgetVnd: e.target.value }))} className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2 text-sm tm-num" />
                  </label>
                </div>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-label font-semibold text-[#102F43]">Mô tả ngắn (tùy chọn)</span>
                  <textarea rows={2} value={newTrip.description} onChange={e => setNewTrip(s => ({ ...s, description: e.target.value }))} placeholder="Mục tiêu hoặc ghi chú chung cho chuyến đi…" className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2 text-sm" />
                </label>
                <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
                  <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 rounded-full border border-[#E2E8F0] text-xs font-label font-semibold">
                    Hủy
                  </button>
                  <button type="submit" disabled={creating} className="px-5 py-2 rounded-full bg-[#0B253B] hover:bg-[#007F7B] text-white text-xs font-label font-semibold disabled:opacity-50">
                    {creating ? 'Đang tạo…' : 'Tạo chuyến đi'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Change Cover Image Modal (Verified Wikimedia Commons Presets + Custom URL) */}
      {coverTrip && (
        <div className="fixed inset-0 z-50 bg-[#0B253B]/55 backdrop-blur-xs flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <form onSubmit={handleSaveCover} className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-[24px] border border-[#E2E8F0] bg-white p-6 shadow-2xl flex flex-col gap-4 text-sm tm-tab-panel">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-headline text-lg font-bold text-[#102F43]">Đổi ảnh bìa chuyến đi</h3>
                <p className="text-xs text-[#64748B] mt-0.5">{coverTrip.title}</p>
              </div>
              <button type="button" onClick={() => setCoverTrip(null)} aria-label="Đóng" className="w-8 h-8 rounded-full hover:bg-[#F8F7F3] text-lg font-bold text-[#64748B]">×</button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {VERIFIED_COVER_PRESETS.map(p => {
                const active = coverInput === p.url;
                return (
                  <button
                    key={p.url}
                    type="button"
                    onClick={() => setCoverInput(p.url)}
                    className={`rounded-xl overflow-hidden border-2 text-left transition-all ${
                      active ? 'border-[#007F7B] ring-2 ring-[#007F7B]/25' : 'border-transparent hover:border-[#CBD5E1]'
                    }`}
                  >
                    <img src={p.url} alt={p.label} className="w-full h-16 object-cover" />
                    <span className="block px-1.5 py-1 text-[10px] font-medium text-[#102F43] truncate bg-[#F8F7F3]">
                      {p.region}
                    </span>
                  </button>
                );
              })}
            </div>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-label font-semibold text-[#102F43]">Hoặc dán đường dẫn ảnh bìa (tùy chọn)</span>
              <input
                value={coverInput}
                onChange={e => setCoverInput(e.target.value)}
                placeholder="/images/destinations/... hoặc https://..."
                className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2 text-xs"
              />
            </label>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
              <button type="button" onClick={() => setCoverTrip(null)} className="px-4 py-2 rounded-full border border-[#E2E8F0] text-xs font-label font-semibold">
                Hủy
              </button>
              <button type="submit" disabled={savingCover} className="px-5 py-2 rounded-full bg-[#0B253B] hover:bg-[#007F7B] text-white text-xs font-label font-semibold disabled:opacity-50">
                {savingCover ? 'Đang lưu…' : 'Lưu ảnh bìa'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Join by Invitation Token Modal */}
      {showJoin && (
        <div className="fixed inset-0 z-50 bg-[#0B253B]/55 backdrop-blur-xs flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <form onSubmit={handleJoinByToken} className="w-full max-w-md rounded-[24px] border border-[#E2E8F0] bg-white p-6 shadow-2xl flex flex-col gap-4 text-sm tm-tab-panel">
            <div>
              <h3 className="font-headline text-lg font-bold text-[#102F43]">Tham gia chuyến đi qua mã mời</h3>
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
              <button type="submit" className="px-5 py-2 rounded-full bg-[#0B253B] hover:bg-[#007F7B] text-white text-xs font-label font-semibold">
                Tham gia ngay
              </button>
            </div>
          </form>
        </div>
      )}

      <TripImportModal
        open={showImport}
        onClose={() => setShowImport(false)}
        onImported={(created) => {
          setBanner(`Đã nhập chuyến đi "${created?.title || ''}" thành công.`);
          refresh();
        }}
      />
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
