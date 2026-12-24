'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import glass from '@/components/layouts/WorkspaceGlass.module.css';
import WorkspaceLayout from '@/components/layouts/WorkspaceLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import TravelImage from '@/components/ui/TravelImage';
import BudgetProgressWidget from '@/components/trips/BudgetProgressWidget';
import { AnimatedNumber } from '@/components/ui/MotionPrimitives';
import { useAuth } from '@/context/AuthContext';
import { errorText, money, viDate } from '@/lib/api';
import { getDashboardSummary } from '@/services/trip-management.service';
import { listFavoriteSlugs, listTripAccommodations } from '@/services/explore.service';
import { utilitiesService } from '@/services/utilities.service';

const TRIP_STATUS_META = {
  DRAFT: { label: 'Bản nháp', cls: 'bg-white/95 text-[#64748B]' },
  PLANNING: { label: 'Đang lên kế hoạch', cls: 'bg-[#E6F7F7] text-[#0B253B]' },
  PLANNED: { label: 'Sắp tới', cls: 'bg-[#E6F7F7] text-[#0B253B]' },
  CONFIRMED: { label: 'Sẵn sàng khởi hành', cls: 'bg-[#007F7B]/15 text-[#007F7B]' },
  ONGOING: { label: 'Đang diễn ra', cls: 'bg-[#007F7B] text-white' },
  IN_PROGRESS: { label: 'Đang diễn ra', cls: 'bg-[#007F7B] text-white' },
  COMPLETED: { label: 'Đã hoàn thành', cls: 'bg-[#F8F7F3] text-[#64748B] border border-[#E2E8F0]' },
  CANCELLED: { label: 'Đã hủy', cls: 'bg-error/10 text-error' },
};

const INSPIRATION_DESTINATIONS = [
  {
    slug: 'vinh-ha-long',
    name: 'Vịnh Hạ Long',
    province: 'Quảng Ninh',
    tag: 'Di sản Thiên nhiên',
    image: '/images/destinations/ha-long/vinh-ha-long.webp',
  },
  {
    slug: 'hoi-an',
    name: 'Phố cổ Hội An',
    province: 'Quảng Nam',
    tag: 'Văn hóa & Phố cổ',
    image: '/images/destinations/hoi-an/hoi-an.webp',
  },
  {
    slug: 'ho-tuyen-lam',
    name: 'Hồ Tuyền Lâm',
    province: 'Đà Lạt',
    tag: 'Nghỉ dưỡng cao nguyên',
    image: '/images/destinations/da-lat/ho-tuyen-lam.webp',
  },
  {
    slug: 'thung-lung-muong-hoa',
    name: 'Thung lũng Mường Hoa',
    province: 'Sa Pa',
    tag: 'Núi rừng Tây Bắc',
    image: '/images/destinations/sa-pa/thung-lung-muong-hoa.webp',
  },
];

function daysUntil(isoDate) {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(`${isoDate}T00:00:00`);
  return Math.round((target.getTime() - today.getTime()) / (24 * 3600 * 1000));
}

function getGreetingPrefix() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Chào buổi sáng';
  if (hour < 18) return 'Chào buổi chiều';
  return 'Chào buổi tối';
}

function getShortName(fullName = '') {
  const parts = String(fullName || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'bạn';
  return parts[parts.length - 1];
}

function formatTodayVi() {
  try {
    return new Date().toLocaleDateString('vi-VN', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

function isTripOngoing(trip) {
  if (!trip) return false;
  if (trip.status === 'ONGOING' || trip.status === 'IN_PROGRESS') return true;
  const dStart = daysUntil(trip.startDate);
  const dEnd = daysUntil(trip.endDate);
  return dStart !== null && dEnd !== null && dStart <= 0 && dEnd >= 0 && trip.status !== 'COMPLETED' && trip.status !== 'DRAFT';
}

function currentTripDayNumber(trip) {
  if (!trip?.startDate) return 1;
  const d = daysUntil(trip.startDate);
  if (d === null) return 1;
  return Math.max(1, Math.min(trip.durationDays || 1, Math.abs(d) + 1));
}

function DashboardContent() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [favoriteCount, setFavoriteCount] = useState(null);
  const [featuredChecklist, setFeaturedChecklist] = useState(null);
  const [featuredAccommodations, setFeaturedAccommodations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const [sumData, notifRes, favSlugs] = await Promise.all([
        getDashboardSummary(),
        utilitiesService.listNotifications().catch(() => null),
        listFavoriteSlugs().catch(() => null),
      ]);
      setSummary(sumData);
      const list = notifRes?.data?.items || notifRes?.data || [];
      setNotifications(Array.isArray(list) ? list : []);
      setFavoriteCount(Array.isArray(favSlugs) ? favSlugs.length : null);

      // Load real checklist & accommodation counts for the featured trip (no AI call, 0 Credit)
      const recent = Array.isArray(sumData?.recentTrips) ? sumData.recentTrips : [];
      const ongoing = recent.find(t => isTripOngoing(t));
      const featured = ongoing || sumData?.upcomingTrip || recent[0] || null;
      if (featured?.id) {
        const [chk, accs] = await Promise.all([
          utilitiesService.getChecklist(featured.id).then(r => r?.data ?? r).catch(() => null),
          listTripAccommodations(featured.id).catch(() => []),
        ]);
        setFeaturedChecklist(chk);
        setFeaturedAccommodations(Array.isArray(accs) ? accs : []);
      } else {
        setFeaturedChecklist(null);
        setFeaturedAccommodations([]);
      }
    } catch (e) {
      setError(errorText(e));
      setSummary(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      loadDashboard();
    }, 0);
    return () => clearTimeout(id);
  }, [loadDashboard]);

  const displayName = getShortName(user?.fullName || user?.name || '');
  const recentTrips = Array.isArray(summary?.recentTrips) ? summary.recentTrips : [];
  const ongoingTrip = recentTrips.find(t => isTripOngoing(t)) || null;
  const featuredTrip = ongoingTrip || summary?.upcomingTrip || recentTrips[0] || null;
  const featuredIsOngoing = isTripOngoing(featuredTrip);
  const featuredCountdown = featuredTrip ? daysUntil(featuredTrip.startDate) : null;
  const unreadNotifs = notifications.filter(n => !n.read && !n.isRead);

  const checklistItems = featuredChecklist?.items || [];
  const checkedCount = checklistItems.filter(i => i.checked).length;
  const uncheckedCount = checklistItems.length - checkedCount;
  const checklistPct = checklistItems.length > 0 ? Math.round((checkedCount / checklistItems.length) * 100) : 0;

  // Dynamic personalized subtitle from real DB state
  const welcomeSubtitle = useMemo(() => {
    if (!summary) return 'Quản lý các chuyến đi, lịch trình AI và ngân sách của bạn tại một không gian duy nhất.';
    if (ongoingTrip) {
      return `Bạn đang ở ngày ${currentTripDayNumber(ongoingTrip)} của chuyến đi ${ongoingTrip.destination}.`;
    }
    if (featuredTrip && featuredCountdown !== null && featuredCountdown > 0) {
      if (uncheckedCount > 0) {
        return `Còn ${featuredCountdown} ngày đến chuyến đi ${featuredTrip.destination} • ${uncheckedCount} mục checklist chưa hoàn thành.`;
      }
      return `Bạn còn ${featuredCountdown} ngày nữa là khởi hành đến ${featuredTrip.destination}.`;
    }
    if (unreadNotifs.length > 0) {
      return `Bạn có ${unreadNotifs.length} thông báo mới chưa đọc về hành trình của mình.`;
    }
    return 'Bạn đã sẵn sàng cho hành trình tiếp theo chưa?';
  }, [summary, ongoingTrip, featuredTrip, featuredCountdown, uncheckedCount, unreadNotifs.length]);

  // Business-rule smart suggestions (0 Gemini call, 0 Credit)
  const smartSuggestions = useMemo(() => {
    if (!featuredTrip) return [];
    const items = [];
    if (uncheckedCount > 0) {
      items.push({
        id: 'checklist',
        icon: 'checklist',
        tone: 'text-[#007F7B] bg-[#E6F7F7]',
        title: `Bạn còn ${uncheckedCount} mục checklist chưa hoàn thành`,
        sub: `Chuẩn bị cho chuyến đi ${featuredTrip.destination}`,
        href: `/app/checklist?tripId=${featuredTrip.id}`,
        cta: 'Mở Checklist',
      });
    }
    if (featuredAccommodations.length === 0) {
      items.push({
        id: 'stays',
        icon: 'hotel',
        tone: 'text-[#0B253B] bg-[#F8F7F3]',
        title: 'Chuyến đi của bạn chưa có chỗ ở đã lưu',
        sub: `Tìm & lưu thông tin phòng tại ${featuredTrip.destination}`,
        href: `/app/stays?destination=${encodeURIComponent(featuredTrip.destination)}`,
        cta: 'Tìm chỗ ở',
      });
    }
    const planned = Number(featuredTrip.plannedBudgetVnd) || 0;
    const est = Number(featuredTrip.estimatedActivitiesCostVnd) || 0;
    if (planned > 0 && est / planned >= 0.8) {
      const pct = Math.round((est / planned) * 100);
      items.push({
        id: 'budget',
        icon: 'account_balance_wallet',
        tone: est > planned ? 'text-error bg-error/10' : 'text-[#8B6F47] bg-[#007F7B]/20',
        title: `Dự toán đã sử dụng ${pct}% ngân sách`,
        sub: est > planned ? 'Cân nhắc điều chỉnh hoạt động để tránh vượt mức' : 'Theo dõi sát các khoản chi thực tế',
        href: `/app/budget?tripId=${featuredTrip.id}`,
        cta: 'Xem ngân sách',
      });
    }
    if ((featuredTrip.activityCount || 0) === 0) {
      items.push({
        id: 'itinerary',
        icon: 'event_note',
        tone: 'text-[#007F7B] bg-[#E6F7F7]',
        title: 'Chuyến đi chưa có hoạt động nào',
        sub: 'Thêm địa điểm thủ công hoặc nhờ AI gợi ý lịch trình',
        href: `/app/trips/${featuredTrip.id}`,
        cta: 'Thêm hoạt động',
      });
    }
    if ((featuredTrip.travelerCount || 1) > 1 && (featuredTrip.collaboratorCount || 1) < featuredTrip.travelerCount) {
      items.push({
        id: 'members',
        icon: 'group_add',
        tone: 'text-[#0B253B] bg-[#F8F7F3]',
        title: 'Bạn chưa mời đủ thành viên tham gia',
        sub: `Dự kiến ${featuredTrip.travelerCount} người • đã tham gia ${featuredTrip.collaboratorCount || 1}`,
        href: `/app/trips/${featuredTrip.id}`,
        cta: 'Mời bạn bè',
      });
    }
    return items.slice(0, 4);
  }, [featuredTrip, uncheckedCount, featuredAccommodations.length]);

  const tripIdQuery = featuredTrip ? `?tripId=${featuredTrip.id}` : '';
  const quickActions = [
    { href: '/app/trips?create=1', icon: 'add_circle', label: 'Tạo chuyến đi', sub: 'Khởi tạo thủ công' },
    { href: '/app/ai-planner', icon: 'auto_awesome', label: 'Lập lịch trình AI', sub: '3 phương án riêng', highlight: true },
    { href: '/app/explore', icon: 'travel_explore', label: 'Khám phá', sub: '35+ địa danh thật' },
    { href: '/app/stays', icon: 'hotel', label: 'Tìm chỗ ở', sub: 'Lưu thông tin phòng' },
    { href: featuredTrip ? `/app/map?destination=${encodeURIComponent(featuredTrip.destination)}` : '/app/map', icon: 'map', label: 'Mở bản đồ', sub: 'Xem điểm đến' },
    { href: featuredTrip ? `/app/budget${tripIdQuery}` : '/app/trips', icon: 'add_card', label: 'Thêm chi tiêu', sub: featuredTrip ? 'Ghi & chia nhóm' : 'Tạo chuyến đi trước' },
    { href: featuredTrip ? `/app/checklist${tripIdQuery}` : '/app/trips', icon: 'checklist', label: 'Checklist', sub: featuredTrip ? 'Hành lý & việc cần làm' : 'Tạo chuyến đi trước' },
    { href: featuredTrip ? `/app/trips/${featuredTrip.id}` : '/app/trips', icon: 'group_add', label: 'Mời bạn bè', sub: 'Cộng tác chuyến đi' },
  ];

  const featuredStatus = featuredTrip
    ? TRIP_STATUS_META[featuredTrip.status] || { label: featuredTrip.status, cls: 'bg-[#E6F7F7] text-[#0B253B]' }
    : null;

  return (
    <main className={`${glass.board} flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-5 lg:py-7 flex flex-col gap-7 tm-fade-in`}>
      {/* ================================================================
          SECTION 01 — COMPACT PERSONALIZED WELCOME HEADER
      ================================================================ */}
      <section data-reveal style={{ '--step': 0 }} className={`${glass.welcome} flex flex-col md:flex-row md:items-end justify-between gap-4`}>
        <div className="flex flex-col gap-1 min-w-0">
          <span className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#007F7B]">
            {formatTodayVi()}
          </span>
          <h1 className="font-headline text-2xl sm:text-3xl font-extrabold text-[#102F43] tracking-tight truncate">
            {getGreetingPrefix()}, {displayName}!
          </h1>
          <p className="text-sm text-[#64748B]">{welcomeSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/app/ai-planner"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B253B] hover:bg-[#007F7B] text-white font-label text-xs font-semibold transition-all shadow-sm"
          >
            <span className="material-symbols-outlined text-[17px] text-[#A7F3E8]" aria-hidden="true">
              auto_awesome
            </span>
            <span>Lập lịch trình AI</span>
          </Link>
          <Link
            href="/app/trips?create=1"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border border-[#E2E8F0] hover:border-[#007F7B] text-[#102F43] font-label text-xs font-semibold transition-colors"
          >
            <span className="material-symbols-outlined text-[17px] text-[#007F7B]" aria-hidden="true">
              add
            </span>
            <span>Tạo chuyến đi</span>
          </Link>
        </div>
      </section>

      {/* Real Error State */}
      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-error/40 bg-error-container p-4 text-sm text-on-error-container flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-[20px] shrink-0" aria-hidden="true">error</span>
            <span>Không thể tải dữ liệu Dashboard: {error}</span>
          </div>
          <button
            type="button"
            onClick={loadDashboard}
            className="px-3.5 py-1.5 rounded-lg bg-white text-error font-label text-xs font-semibold border border-error/30 hover:bg-error/5"
          >
            Thử lại
          </button>
        </div>
      )}

      {/* ================================================================
          SECTION 02 — 12-COL FEATURED TRIP HERO (8) + SMART TRIP INFO (4)
      ================================================================ */}
      <section data-reveal style={{ '--step': 1 }} className={`${glass.feature} grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch`}>
        {loading ? (
          <>
            <div className="lg:col-span-8 h-[280px] sm:h-[310px] rounded-[24px] bg-white border border-[#E2E8F0] animate-pulse" />
            <div className="lg:col-span-4 h-[280px] sm:h-[310px] rounded-[24px] bg-white border border-[#E2E8F0] animate-pulse" />
          </>
        ) : featuredTrip ? (
          <>
            {/* Featured Trip Hero (8 cols) */}
            <article className="lg:col-span-8 relative rounded-[24px] overflow-hidden bg-[#0B253B] min-h-[290px] sm:min-h-[320px] shadow-[0_16px_40px_-20px_rgba(11,37,59,0.35)] flex flex-col justify-between group">
              <div className="absolute inset-0 w-full h-full">
                <TravelImage
                  imageUrl={featuredTrip.coverImageUrl}
                  destination={featuredTrip.destination}
                  province={featuredTrip.destination}
                  name={featuredTrip.title}
                  allowRegionalFallback
                  variantIndex={0}
                  priority
                  aspectClass="h-full w-full"
                  imgClassName="tm-hero-zoom"
                />
              </div>
              <div
                className={glass.scrim}
                aria-hidden="true"
              />

              {/* Top badges */}
              <div className="relative z-10 p-5 sm:p-7 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-[11px] font-label font-bold shadow-xs ${featuredStatus.cls}`}>
                    {featuredStatus.label}
                  </span>
                  {featuredIsOngoing ? (
                    <span className="px-3 py-1 rounded-full bg-[#007F7B] text-white text-[11px] font-label font-bold tm-num">
                      Ngày {currentTripDayNumber(featuredTrip)} / {featuredTrip.durationDays}
                    </span>
                  ) : featuredCountdown !== null && featuredCountdown > 0 ? (
                    <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white text-[11px] font-label font-semibold tm-num">
                      Còn {featuredCountdown} ngày khởi hành
                    </span>
                  ) : null}
                  {featuredTrip.sourceType === 'AI_GENERATED' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-md text-[#A7F3E8] text-[11px] font-label font-semibold">
                      <span className="material-symbols-outlined text-[13px]" aria-hidden="true">auto_awesome</span>
                      AI Planner
                    </span>
                  )}
                </div>

                <Link
                  href={`/app/trips/${featuredTrip.id}`}
                  className="px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white text-[11px] font-label font-semibold transition-colors"
                >
                  Quản lý chuyến đi →
                </Link>
              </div>

              {/* Bottom Trip Info & CTAs */}
              <div className="relative z-10 p-5 sm:p-7 flex flex-col gap-3">
                <div>
                  <p className="text-[11px] font-label font-semibold uppercase tracking-[0.18em] text-[#A7F3E8] flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">location_on</span>
                    <span>{featuredTrip.destination}</span>
                  </p>
                  <h2 className="font-headline text-2xl sm:text-3xl font-extrabold text-white leading-tight mt-1">
                    {featuredTrip.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-white/85 mt-1.5 tm-num flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <span>{viDate(featuredTrip.startDate)} – {viDate(featuredTrip.endDate)}</span>
                    <span>•</span>
                    <span>{featuredTrip.durationDays} ngày {Math.max(0, (featuredTrip.durationDays || 1) - 1)} đêm</span>
                    <span>•</span>
                    <span>{featuredTrip.travelerCount || 1} người</span>
                    <span>•</span>
                    <span>{featuredTrip.activityCount || 0} hoạt động</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <Link
                    href={`/app/trips/${featuredTrip.id}`}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-[#E6F7F7] text-[#0B253B] shadow-sm font-label text-xs font-bold transition-colors shadow-sm"
                  >
                    <span>{featuredIsOngoing ? 'Xem lịch trình hôm nay' : 'Tiếp tục lên kế hoạch'}</span>
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_forward</span>
                  </Link>
                  {featuredIsOngoing ? (
                    <>
                      <Link
                        href={`/app/map?destination=${encodeURIComponent(featuredTrip.destination)}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white font-label text-xs font-semibold transition-colors"
                      >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">map</span>
                        <span>Xem bản đồ</span>
                      </Link>
                      <Link
                        href={`/app/budget?tripId=${featuredTrip.id}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white font-label text-xs font-semibold transition-colors"
                      >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">add_card</span>
                        <span>Thêm chi tiêu</span>
                      </Link>
                    </>
                  ) : (
                    <Link
                      href={`/app/budget?tripId=${featuredTrip.id}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white font-label text-xs font-semibold transition-colors"
                    >
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">account_balance_wallet</span>
                      <span>Ngân sách</span>
                    </Link>
                  )}
                </div>
              </div>
            </article>

            {/* Smart Trip Information Side Panel (4 cols) */}
            <aside className="lg:col-span-4 rounded-[24px] bg-white border border-[#E2E8F0] p-5 sm:p-6 shadow-[0_8px_28px_-16px_rgba(11,37,59,0.14)] flex flex-col justify-between gap-4">
              <BudgetProgressWidget
                plannedBudgetVnd={featuredTrip.plannedBudgetVnd}
                spentVnd={featuredTrip.estimatedActivitiesCostVnd}
                spentLabel="Dự toán lịch trình"
                compact
              />

              <div className="h-px bg-[#E2E8F0]/80" />

              {/* Checklist progress */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-label font-semibold text-[#102F43]">Tiến độ Checklist</span>
                  <span className="font-headline font-bold text-[#007F7B] tm-num">
                    {checklistItems.length > 0 ? `${checkedCount}/${checklistItems.length} (${checklistPct}%)` : 'Chưa tạo'}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#E2E8F0]/80 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0B253B] transition-all duration-300 ease-out motion-reduce:transition-none"
                    style={{ width: `${checklistPct}%` }}
                  />
                </div>
                <Link
                  href={`/app/checklist?tripId=${featuredTrip.id}`}
                  className="text-[11px] font-label font-semibold text-[#007F7B] hover:underline self-start"
                >
                  {uncheckedCount > 0 ? `Còn ${uncheckedCount} mục cần chuẩn bị →` : 'Mở Checklist hành lý →'}
                </Link>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E2E8F0]/80 text-[11px]">
                <span className="text-[#64748B]">Chỗ ở đã lưu</span>
                <Link href="/app/stays" className="font-headline font-bold text-[#102F43] hover:text-[#007F7B] tm-num">
                  {featuredAccommodations.length} nơi lưu trú →
                </Link>
              </div>
            </aside>
          </>
        ) : (
          /* New User Empty Hero (12 cols) */
          <div className="lg:col-span-12 relative rounded-[24px] overflow-hidden bg-[#0B253B] min-h-[230px] flex items-center shadow-[0_16px_40px_-20px_rgba(11,37,59,0.35)]">
            <img
              src="/images/auth/login-hagiang.webp"
              alt="Hẻm Tu Sản và sông Nho Quế tại Hà Giang"
              className="absolute inset-0 w-full h-full object-cover tm-hero-zoom"
            />
            <div className={glass.scrim} aria-hidden="true" />
            <div className="relative z-10 p-6 sm:p-9 max-w-2xl flex flex-col gap-3">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-label font-semibold uppercase tracking-[0.18em] text-[#A7F3E8]">
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">auto_awesome</span>
                <span>Bắt đầu hành trình đầu tiên</span>
              </span>
              <h2 className="font-headline text-2xl sm:text-3xl font-bold text-white leading-snug">
                Biến ý tưởng du lịch thành lịch trình chi tiết trong vài phút
              </h2>
              <p className="text-xs sm:text-sm text-white/85 max-w-lg leading-relaxed">
                Khảo sát sở thích miễn phí, nhận 3 phương án khác biệt kèm dự toán ngân sách rồi lưu thành chuyến đi thực tế cùng bạn bè.
              </p>
              <div className="pt-1 flex flex-wrap items-center gap-2.5">
                <Link
                  href="/app/ai-planner"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-[#E6F7F7] text-[#0B253B] shadow-sm font-label text-xs font-bold transition-colors"
                >
                  <span>Bắt đầu khảo sát AI</span>
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_forward</span>
                </Link>
                <Link
                  href="/app/trips?create=1"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white font-label text-xs font-semibold transition-colors"
                >
                  <span>Tạo chuyến đi thủ công</span>
                </Link>
                <Link
                  href="/app/explore"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-white/90 hover:text-white font-label text-xs font-semibold underline underline-offset-4"
                >
                  Khám phá địa điểm
                </Link>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ================================================================
          SECTION 03 — 4 STANDARDIZED KPI STATS (Real Data Only)
      ================================================================ */}
      <section aria-label="Tổng quan tài khoản" className={`${glass.stats} grid grid-cols-2 lg:grid-cols-4 gap-4`}>
        {[
          { label: 'Tổng chuyến đi', val: summary ? summary.totalTrips : null, unit: 'chuyến', icon: 'luggage', href: '/app/trips', accent: 'text-[#102F43]' },
          { label: 'Chuyến đi sắp tới', val: summary ? summary.upcomingTrips : null, unit: 'chuyến', icon: 'flight_takeoff', href: '/app/trips', accent: 'text-[#007F7B]' },
          { label: 'Địa điểm yêu thích', val: favoriteCount, unit: 'địa điểm', icon: 'favorite', href: '/app/favorites', accent: 'text-[#102F43]' },
          { label: 'AI Credits còn lại', val: summary ? summary.aiCreditsRemaining : null, unit: 'Credits', icon: 'toll', href: '/app/billing/credits', accent: 'text-[#007F7B]' },
        ].map(stat => (
          <Link
            key={stat.label}
            href={stat.href}
            className="rounded-2xl bg-white p-5 shadow-[0_4px_20px_-10px_rgba(11,37,59,0.1)] border border-[#E2E8F0]/70 hover:border-[#007F7B]/50 tm-card-hover flex flex-col gap-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-label font-medium text-[#64748B]">{stat.label}</span>
              <span className="w-8 h-8 rounded-xl bg-[#E6F7F7]/75 text-[#007F7B] flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">{stat.icon}</span>
              </span>
            </div>
            <div className="flex items-baseline gap-1.5">
              {loading ? (
                <span className="h-7 w-14 rounded-md bg-[#F8F7F3] animate-pulse inline-block" />
              ) : stat.val === null ? (
                <span className="font-headline text-2xl font-bold text-[#64748B]">—</span>
              ) : (
                <>
                  <span className={`font-headline text-2xl sm:text-3xl font-extrabold tm-num ${stat.accent}`}>
                    <AnimatedNumber value={stat.val} />
                  </span>
                  <span className="text-xs text-[#64748B]">{stat.unit}</span>
                </>
              )}
            </div>
          </Link>
        ))}
      </section>

      {/* ================================================================
          SECTION 04 — QUICK ACTIONS (8 Shortcuts, Mobile Scrollable)
      ================================================================ */}
      <section className={`${glass.actions} flex flex-col gap-3`}>
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-base font-bold text-[#102F43]">Thao tác nhanh</h2>
          <span className="text-[11px] text-[#64748B] sm:hidden">Vuốt ngang →</span>
        </div>
        <div className="flex sm:grid sm:grid-cols-4 lg:grid-cols-8 gap-2.5 overflow-x-auto pb-1 tm-scroll-thin">
          {quickActions.map(act => (
            <Link
              key={act.label}
              href={act.href}
              className={`min-w-[126px] sm:min-w-0 rounded-2xl p-3.5 flex flex-col gap-2 border transition-all tm-card-hover ${
                act.highlight
                  ? 'bg-[#E6F7F7]/65 border-[#007F7B]/30 hover:border-[#007F7B]'
                  : 'bg-white border-[#E2E8F0]/80 hover:border-[#007F7B]/50'
              }`}
            >
              <span
                className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                  act.highlight ? 'bg-[#0B253B] text-[#A7F3E8]' : 'bg-[#F8F7F3] text-[#007F7B]'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">{act.icon}</span>
              </span>
              <div className="min-w-0">
                <p className="font-label text-xs font-bold text-[#102F43] truncate">{act.label}</p>
                <p className="text-[10px] text-[#64748B] truncate mt-0.5">{act.sub}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ================================================================
          SECTION 05 — SMART SUGGESTIONS (Rule-based) & RECENT ACTIVITIES
      ================================================================ */}
      <section className={`${glass.updates} grid grid-cols-1 lg:grid-cols-12 gap-5`}>
        <div className="lg:col-span-6 rounded-2xl bg-white border border-[#E2E8F0]/80 p-6 shadow-xs flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-base font-bold text-[#102F43]">Gợi ý dành cho bạn</h2>
              <p className="text-xs text-[#64748B] mt-0.5">Dựa trên lịch trình và danh sách chuẩn bị của bạn.</p>
            </div>
            {featuredTrip && (
              <Link href="/app/ai-planner" className="text-xs font-label font-semibold text-[#007F7B] hover:underline shrink-0">
                Tư vấn AI →
              </Link>
            )}
          </div>

          {!featuredTrip ? (
            <div className="rounded-xl bg-[#F8F7F3] p-5 text-xs text-[#64748B]">
              Tạo chuyến đi đầu tiên để TripMate phân tích checklist, chỗ ở và ngân sách giúp bạn.
            </div>
          ) : smartSuggestions.length === 0 ? (
            <div className="rounded-xl bg-[#E6F7F7]/45 p-5 text-xs text-[#0B253B] flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[20px] text-[#007F7B]" aria-hidden="true">task_alt</span>
              <span>Tuyệt vời! Chuyến đi <strong>{featuredTrip.title}</strong> đã sẵn sàng về checklist, chỗ ở và ngân sách.</span>
            </div>
          ) : (
            <ul className="flex flex-col gap-2.5">
              {smartSuggestions.map(item => (
                <li key={item.id} className="rounded-xl border border-[#E2E8F0]/80 p-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${item.tone}`}>
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">{item.icon}</span>
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#102F43] truncate">{item.title}</p>
                      <p className="text-[11px] text-[#64748B] truncate mt-0.5">{item.sub}</p>
                    </div>
                  </div>
                  <Link
                    href={item.href}
                    className="px-3 py-1.5 rounded-full bg-[#F8F7F3] hover:bg-[#0B253B] text-[#102F43] hover:text-white font-label text-[11px] font-semibold shrink-0 transition-colors"
                  >
                    {item.cta}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="lg:col-span-6 rounded-2xl bg-white border border-[#E2E8F0]/80 p-6 shadow-xs flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-base font-bold text-[#102F43]">Hoạt động gần đây</h2>
              <p className="text-xs text-[#64748B] mt-0.5">Cập nhật mới nhất từ tài khoản và chuyến đi của bạn.</p>
            </div>
            <Link href="/app/notifications" className="text-xs font-label font-semibold text-[#007F7B] hover:underline shrink-0">
              Tất cả →
            </Link>
          </div>

          {notifications.length === 0 && recentTrips.length === 0 ? (
            <div className="flex-1 rounded-xl bg-[#F8F7F3] p-6 text-center flex flex-col items-center justify-center gap-2">
              <span className="material-symbols-outlined text-[24px] text-[#64748B]" aria-hidden="true">history</span>
              <p className="text-xs font-semibold text-[#102F43]">Chưa có hoạt động nào</p>
              <p className="text-[11px] text-[#64748B] max-w-xs">
                Các chuyến đi mới, thông báo cộng tác và cập nhật lịch trình sẽ xuất hiện tại đây.
              </p>
            </div>
          ) : (
            <ul className="flex flex-col divide-y divide-[#E2E8F0]/70">
              {notifications.slice(0, 4).map((n, idx) => (
                <li key={n.id || `notif-${idx}`} className="py-3 first:pt-0 last:pb-0 flex items-start gap-3">
                  <span className="w-8 h-8 rounded-xl bg-[#F8F7F3] text-[#007F7B] flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[17px]" aria-hidden="true">notifications</span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#102F43] truncate">{n.title || 'Cập nhật chuyến đi'}</p>
                    {n.message && <p className="text-[11px] text-[#64748B] line-clamp-1 mt-0.5">{n.message}</p>}
                  </div>
                </li>
              ))}
              {notifications.length < 4 &&
                recentTrips.slice(0, 4 - notifications.length).map(trip => (
                  <li key={`trip-act-${trip.id}`} className="py-3 first:pt-0 last:pb-0 flex items-start gap-3">
                    <span className="w-8 h-8 rounded-xl bg-[#E6F7F7]/70 text-[#0B253B] flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[17px]" aria-hidden="true">luggage</span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <Link href={`/app/trips/${trip.id}`} className="text-xs font-semibold text-[#102F43] hover:text-[#007F7B] truncate block">
                        Chuyến đi: {trip.title}
                      </Link>
                      <p className="text-[11px] text-[#64748B] tm-num mt-0.5">
                        {trip.destination} • {viDate(trip.startDate)}
                      </p>
                    </div>
                  </li>
                ))}
            </ul>
          )}
        </div>
      </section>

      {/* ================================================================
          SECTION 06 — UPCOMING & RECENT TRIPS (Unified Real Cover Image)
      ================================================================ */}
      {recentTrips.length > 0 && (
        <section className="flex flex-col gap-4">
          <div className="flex items-end justify-between gap-2">
            <div>
              <span className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#007F7B]">
                Hành trình của bạn
              </span>
              <h2 className="font-headline text-xl font-bold text-[#102F43] mt-0.5">
                Chuyến đi gần đây
              </h2>
            </div>
            <Link href="/app/trips" className="text-xs font-label font-semibold text-[#007F7B] hover:text-[#0B253B]">
              Xem tất cả →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {recentTrips.slice(0, 6).map(trip => {
              const st = TRIP_STATUS_META[trip.status] || { label: trip.status, cls: 'bg-[#E6F7F7] text-[#0B253B]' };
              return (
                <article
                  key={trip.id}
                  className="group rounded-2xl bg-white border border-[#E2E8F0]/80 overflow-hidden shadow-[0_6px_24px_-14px_rgba(11,37,59,0.14)] tm-card-hover flex flex-col"
                >
                  <Link href={`/app/trips/${trip.id}`} className="relative block h-44 overflow-hidden bg-[#0B253B]">
                    <TravelImage
                      imageUrl={trip.coverImageUrl}
                      destination={trip.destination}
                      province={trip.destination}
                      name={trip.title}
                      allowRegionalFallback
                      variantIndex={0}
                      aspectClass="h-44 w-full"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent pointer-events-none" />
                    <span className={`absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[11px] font-label font-semibold shadow-xs ${st.cls}`}>
                      {st.label}
                    </span>
                    <span className="absolute bottom-3 left-3 text-xs font-label text-white/95 flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px] text-[#A7F3E8]" aria-hidden="true">location_on</span>
                      <span className="truncate">{trip.destination}</span>
                    </span>
                  </Link>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-3.5">
                    <div>
                      <h3 className="font-headline text-base font-bold text-[#102F43] group-hover:text-[#007F7B] transition-colors line-clamp-1">
                        {trip.title}
                      </h3>
                      <p className="text-xs text-[#64748B] mt-1 tm-num">
                        {viDate(trip.startDate)} → {viDate(trip.endDate)} • {trip.durationDays} ngày • {trip.travelerCount || 1} người
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#E2E8F0]/80 flex items-center justify-between gap-2">
                      <div>
                        <span className="block text-[10px] font-label uppercase tracking-wider text-[#64748B]">Ngân sách</span>
                        <span className="font-headline text-sm font-bold text-[#0B253B] tm-num">
                          {money(trip.plannedBudgetVnd)}
                        </span>
                      </div>
                      <Link
                        href={`/app/trips/${trip.id}`}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#F8F7F3] hover:bg-[#0B253B] text-[#102F43] hover:text-white font-label text-xs font-semibold transition-colors"
                      >
                        <span>Xem chuyến đi</span>
                        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">arrow_forward</span>
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* ================================================================
          SECTION 07 — DESTINATION INSPIRATION (Verified Wikimedia Commons)
      ================================================================ */}
      <section className="flex flex-col gap-4 pb-4">
        <div className="flex items-end justify-between gap-2">
          <div>
            <span className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#007F7B]">
              Cảm hứng hành trình
            </span>
            <h2 className="font-headline text-xl font-bold text-[#102F43] mt-0.5">
              Điểm đến nổi bật tại Việt Nam
            </h2>
          </div>
          <Link href="/app/explore" className="text-xs font-label font-semibold text-[#007F7B] hover:text-[#0B253B]">
            Khám phá thêm →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {INSPIRATION_DESTINATIONS.map(dest => (
            <div
              key={dest.slug}
              className="group relative rounded-2xl overflow-hidden h-60 bg-[#0B253B] shadow-sm flex flex-col justify-end"
            >
              <img
                src={dest.image}
                alt={`${dest.name} — ${dest.province}`}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover tm-editorial-img"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#0B253B]/90 via-[#0B253B]/25 to-transparent"
                aria-hidden="true"
              />
              <div className="relative z-10 p-4 flex flex-col gap-2">
                <div>
                  <span className="text-[10px] font-label uppercase tracking-wider text-[#A7F3E8]">
                    {dest.province} • {dest.tag}
                  </span>
                  <h3 className="font-headline text-base font-bold text-white leading-tight mt-0.5">
                    {dest.name}
                  </h3>
                </div>
                <div className="flex items-center gap-2 pt-0.5">
                  <Link
                    href={`/app/ai-planner?destination=${encodeURIComponent(dest.province)}`}
                    className="px-3 py-1 rounded-full bg-white text-[#0B253B] hover:bg-[#E6F7F7] font-label text-[11px] font-bold transition-colors"
                  >
                    Lập lịch AI
                  </Link>
                  <Link
                    href={`/explore/${dest.slug}?from=workspace&source=dashboard`}
                    className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-white hover:bg-white/25 font-label text-[11px] font-medium transition-colors"
                  >
                    Chi tiết
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <WorkspaceLayout title="Tổng quan">
        <DashboardContent />
      </WorkspaceLayout>
    </ProtectedRoute>
  );
}
