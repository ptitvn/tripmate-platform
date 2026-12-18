'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import WorkspaceLayout from '@/components/layouts/WorkspaceLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import TravelImage from '@/components/ui/TravelImage';
import { AnimatedNumber } from '@/components/ui/MotionPrimitives';
import { useAuth } from '@/context/AuthContext';
import { errorText, money, viDate } from '@/lib/api';
import { getDashboardSummary } from '@/services/trip-management.service';
import { utilitiesService } from '@/services/utilities.service';

const TRIP_STATUS_META = {
  PLANNING: { label: 'Đang lên kế hoạch', cls: 'bg-[#DCEDE5] text-[#103D35]' },
  PLANNED: { label: 'Đã lên kế hoạch', cls: 'bg-[#DCEDE5] text-[#103D35]' },
  CONFIRMED: { label: 'Sẵn sàng khởi hành', cls: 'bg-[#087F73]/15 text-[#087F73]' },
  ONGOING: { label: 'Đang diễn ra', cls: 'bg-success/15 text-success' },
  IN_PROGRESS: { label: 'Đang diễn ra', cls: 'bg-success/15 text-success' },
  COMPLETED: { label: 'Hoàn thành', cls: 'bg-[#F8F7F3] text-[#64748B] border border-[#E2E8F0]' },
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

function DashboardContent() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const [sumData, notifRes] = await Promise.all([
        getDashboardSummary(),
        utilitiesService.listNotifications().catch(() => null),
      ]);
      setSummary(sumData);
      const list = notifRes?.data?.items || notifRes?.data || [];
      setNotifications(Array.isArray(list) ? list : []);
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

  const displayName = user?.fullName || user?.name || 'Bạn';
  const hasTrips = Boolean(summary && summary.totalTrips > 0);
  const unreadNotifs = notifications.filter(n => !n.read && !n.isRead);
  const upcomingCountdown = summary?.upcomingTrip ? daysUntil(summary.upcomingTrip.startDate) : null;

  const quickActions = [
    {
      href: '/app/ai-planner',
      icon: 'auto_awesome',
      label: 'Lập lịch trình AI',
      sub: 'Nhận 3 phương án riêng',
      highlight: true,
    },
    {
      href: '/app/explore',
      icon: 'travel_explore',
      label: 'Khám phá địa điểm',
      sub: '35+ danh thắng Việt Nam',
    },
    {
      href: hasTrips ? '/app/budget' : '/app/trips',
      icon: 'add_card',
      label: 'Thêm khoản chi',
      sub: hasTrips ? 'Ghi chi tiêu & chia nhóm' : 'Tạo chuyến đi trước',
    },
    {
      href: hasTrips ? '/app/checklist' : '/app/trips',
      icon: 'checklist',
      label: 'Xem Checklist',
      sub: hasTrips ? 'Hành lý & công việc' : 'Tạo chuyến đi trước',
    },
    {
      href: '/app/stays',
      icon: 'hotel',
      label: 'Tìm chỗ ở',
      sub: 'So sánh & lưu mã phòng',
    },
  ];

  return (
    <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 flex flex-col gap-8 tm-fade-in">
      {/* ================================================================
          SECTION 01 — PERSONALIZED WELCOME
      ================================================================ */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-label font-semibold uppercase tracking-[0.16em] text-[#C5A46D]">
            {formatTodayVi()}
          </span>
          <h1 className="font-headline text-2xl sm:text-3xl font-extrabold text-[#142D29] tracking-tight">
            Chào mừng trở lại, {displayName}
          </h1>
          <p className="text-sm text-[#64748B]">
            Quản lý các chuyến đi, lịch trình AI và ngân sách của bạn tại một không gian duy nhất.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/app/ai-planner"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#103D35] hover:bg-[#087F73] text-white font-label text-xs font-semibold transition-all shadow-sm"
          >
            <span className="material-symbols-outlined text-[17px] text-[#E5C992]" aria-hidden="true">
              auto_awesome
            </span>
            <span>Lên kế hoạch bằng AI</span>
          </Link>
          <Link
            href="/app/trips"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border border-[#E2E8F0] hover:border-[#087F73] text-[#142D29] font-label text-xs font-semibold transition-colors"
          >
            <span className="material-symbols-outlined text-[17px] text-[#087F73]" aria-hidden="true">
              add
            </span>
            <span>Tạo chuyến đi thủ công</span>
          </Link>
        </div>
      </section>

      {/* Real Error State — Never Mask With Fake Zeros */}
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
          SECTION 02 — COMPACT CINEMATIC TRAVEL HERO
      ================================================================ */}
      <section className="relative rounded-[24px] overflow-hidden bg-[#103D35] min-h-[210px] sm:min-h-[235px] flex items-center shadow-[0_16px_40px_-20px_rgba(16,61,53,0.35)]">
        <img
          src="/images/auth/login-hagiang.webp"
          alt="Hẻm Tu Sản và sông Nho Quế tại Hà Giang"
          className="absolute inset-0 w-full h-full object-cover tm-hero-zoom"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#103D35]/92 via-[#103D35]/65 to-[#103D35]/25"
          aria-hidden="true"
        />
        <div className="relative z-10 p-6 sm:p-8 lg:p-10 max-w-2xl flex flex-col gap-3">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-label font-semibold uppercase tracking-[0.18em] text-[#E5C992]">
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">auto_awesome</span>
            <span>AI Travel Planner • Cá nhân hóa theo gu của bạn</span>
          </span>
          <h2 className="font-headline text-xl sm:text-2xl lg:text-3xl font-bold text-white leading-snug">
            Biến ý tưởng du lịch thành lịch trình chi tiết trong vài phút
          </h2>
          <p className="text-xs sm:text-sm text-white/85 max-w-lg leading-relaxed">
            Nhận 3 phương án khác biệt với dự toán ngân sách minh bạch, rồi tùy chỉnh linh hoạt và lưu thành chuyến đi thực tế.
          </p>
          <div className="pt-1 flex flex-wrap items-center gap-3">
            <Link
              href="/app/ai-planner"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#C5A46D] hover:bg-[#d4b681] text-[#103D35] font-label text-xs font-bold transition-colors shadow-sm"
            >
              <span>Bắt đầu khảo sát AI</span>
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_forward</span>
            </Link>
            <span className="text-[11px] text-white/70">Hẻm Tu Sản – Sông Nho Quế, Hà Giang</span>
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION 03 — SMART OVERVIEW (4 Minimal SaaS Stat Cards)
      ================================================================ */}
      <section aria-label="Tổng quan tài khoản" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Tổng chuyến đi',
            val: summary ? summary.totalTrips : null,
            unit: 'chuyến',
            icon: 'luggage',
            href: '/app/trips',
            accent: 'text-[#142D29]',
          },
          {
            label: 'Chuyến đi sắp tới',
            val: summary ? summary.upcomingTrips : null,
            unit: 'chuyến',
            icon: 'flight_takeoff',
            href: '/app/trips',
            accent: 'text-[#087F73]',
          },
          {
            label: 'AI Credits còn lại',
            val: summary ? summary.aiCreditsRemaining : null,
            unit: 'Credits',
            icon: 'toll',
            href: '/app/billing/credits',
            accent: 'text-[#087F73]',
          },
          {
            label: 'Lịch trình AI đã tạo',
            val: summary ? summary.aiItinerariesCount : null,
            unit: 'lịch trình',
            icon: 'auto_awesome',
            href: '/app/ai-planner',
            accent: 'text-[#142D29]',
          },
        ].map(stat => (
          <Link
            key={stat.label}
            href={stat.href}
            className="rounded-2xl bg-white p-5 shadow-[0_4px_20px_-10px_rgba(16,61,53,0.1)] border border-[#E2E8F0]/70 hover:border-[#087F73]/50 tm-card-hover flex flex-col gap-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-label font-medium text-[#64748B]">{stat.label}</span>
              <span className="w-8 h-8 rounded-xl bg-[#DCEDE5]/75 text-[#087F73] flex items-center justify-center shrink-0">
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
          SECTION 04 — UPCOMING TRIPS (Editorial Photo Cards)
      ================================================================ */}
      <section className="flex flex-col gap-4">
        <div className="flex items-end justify-between gap-2">
          <div>
            <span className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#C5A46D]">
              Hành trình của bạn
            </span>
            <h2 className="font-headline text-xl sm:text-2xl font-bold text-[#142D29] mt-0.5">
              Chuyến đi sắp tới & Gần đây
            </h2>
          </div>
          <Link href="/app/trips" className="text-xs font-label font-semibold text-[#087F73] hover:text-[#103D35]">
            Xem tất cả →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-64 rounded-2xl bg-white border border-[#E2E8F0] animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl bg-white border border-[#E2E8F0] p-6 text-xs text-[#64748B]">
            Không thể tải danh sách chuyến đi lúc này. Vui lòng thử lại ở thanh thông báo phía trên.
          </div>
        ) : !summary?.recentTrips?.length ? (
          <div className="rounded-[24px] bg-white border border-dashed border-[#CBD5E1] p-10 text-center flex flex-col items-center gap-3.5">
            <span className="w-14 h-14 rounded-2xl bg-[#DCEDE5] text-[#087F73] flex items-center justify-center">
              <span className="material-symbols-outlined text-[28px]" aria-hidden="true">luggage</span>
            </span>
            <h3 className="font-headline text-lg font-bold text-[#142D29]">Chưa có chuyến đi nào được tạo</h3>
            <p className="text-sm text-[#64748B] max-w-md leading-relaxed">
              Hãy bắt đầu bằng AI Travel Planner để nhận 3 phương án cá nhân hóa rồi lưu trực tiếp thành chuyến đi thực tế cùng bạn bè.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <Link
                href="/app/ai-planner"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#103D35] hover:bg-[#087F73] text-white font-label text-xs font-semibold transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">auto_awesome</span>
                <span>Lên kế hoạch bằng AI</span>
              </Link>
              <Link
                href="/app/trips"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#E2E8F0] bg-[#F8F7F3] text-[#142D29] hover:border-[#087F73] font-label text-xs font-semibold transition-colors"
              >
                <span>Tạo chuyến đi thủ công</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {summary.recentTrips.slice(0, 6).map(trip => {
              const st = TRIP_STATUS_META[trip.status] || { label: trip.status, cls: 'bg-[#DCEDE5] text-[#103D35]' };
              return (
                <article
                  key={trip.id}
                  className="group rounded-2xl bg-white border border-[#E2E8F0]/80 overflow-hidden shadow-[0_6px_24px_-14px_rgba(16,61,53,0.14)] tm-card-hover flex flex-col"
                >
                  <Link href={`/app/trips/${trip.id}`} className="relative block h-44 overflow-hidden bg-[#103D35]">
                    <TravelImage
                      province={trip.destination}
                      alt={trip.title}
                      aspectClass="h-44 w-full"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent pointer-events-none" />
                    <span className={`absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[11px] font-label font-semibold shadow-xs ${st.cls}`}>
                      {st.label}
                    </span>
                    <span className="absolute bottom-3 left-3 text-xs font-label text-white/95 flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px] text-[#E5C992]" aria-hidden="true">location_on</span>
                      <span className="truncate">{trip.destination}</span>
                    </span>
                  </Link>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-3.5">
                    <div>
                      <h3 className="font-headline text-base font-bold text-[#142D29] group-hover:text-[#087F73] transition-colors line-clamp-1">
                        {trip.title}
                      </h3>
                      <p className="text-xs text-[#64748B] mt-1 tm-num">
                        {viDate(trip.startDate)} → {viDate(trip.endDate)} • {trip.durationDays} ngày • {trip.travelerCount || 1} người
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#E2E8F0]/80 flex items-center justify-between gap-2">
                      <div>
                        <span className="block text-[10px] font-label uppercase tracking-wider text-[#64748B]">Ngân sách</span>
                        <span className="font-headline text-sm font-bold text-[#103D35] tm-num">
                          {money(trip.plannedBudgetVnd)}
                        </span>
                      </div>
                      <Link
                        href={`/app/trips/${trip.id}`}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#F8F7F3] hover:bg-[#103D35] text-[#142D29] hover:text-white font-label text-xs font-semibold transition-colors"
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
        )}
      </section>

      {/* ================================================================
          SECTION 05 — QUICK ACTIONS (5 Intuitive Shortcuts)
      ================================================================ */}
      <section className="flex flex-col gap-3">
        <h2 className="font-headline text-base font-bold text-[#142D29]">Thao tác nhanh</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {quickActions.map(act => (
            <Link
              key={act.label}
              href={act.href}
              className={`rounded-2xl p-4 flex flex-col gap-2.5 border transition-all tm-card-hover ${
                act.highlight
                  ? 'bg-[#DCEDE5]/65 border-[#087F73]/30 hover:border-[#087F73]'
                  : 'bg-white border-[#E2E8F0]/80 hover:border-[#087F73]/50'
              }`}
            >
              <span
                className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                  act.highlight ? 'bg-[#103D35] text-[#E5C992]' : 'bg-[#F8F7F3] text-[#087F73]'
                }`}
              >
                <span className="material-symbols-outlined text-[19px]" aria-hidden="true">{act.icon}</span>
              </span>
              <div>
                <p className="font-label text-xs font-bold text-[#142D29]">{act.label}</p>
                <p className="text-[11px] text-[#64748B] mt-0.5">{act.sub}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ================================================================
          SECTION 06 (TRIP PREPARATION) & SECTION 07 (RECENT ACTIVITY)
      ================================================================ */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Section 06: Trip Preparation (Real Upcoming Countdown & Unread Alerts) */}
        <div className="lg:col-span-6 rounded-2xl bg-white border border-[#E2E8F0]/80 p-6 shadow-xs flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-base font-bold text-[#142D29]">Chuẩn bị chuyến đi</h2>
              <p className="text-xs text-[#64748B] mt-0.5">Nhắc nhở khởi hành và thông báo chưa đọc thực tế.</p>
            </div>
            <Link href="/app/checklist" className="text-xs font-label font-semibold text-[#087F73] hover:underline">
              Mở Checklist →
            </Link>
          </div>

          {summary?.upcomingTrip ? (
            <div className="rounded-xl bg-[#DCEDE5]/55 p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-label font-semibold uppercase tracking-wider text-[#087F73]">
                  {upcomingCountdown !== null && upcomingCountdown >= 0
                    ? `Còn ${upcomingCountdown} ngày khởi hành`
                    : 'Chuyến đi sắp tới'}
                </p>
                <p className="font-headline text-sm font-bold text-[#142D29] truncate mt-0.5">
                  {summary.upcomingTrip.title}
                </p>
                <p className="text-xs text-[#64748B] tm-num">
                  {summary.upcomingTrip.destination} • {viDate(summary.upcomingTrip.startDate)}
                </p>
              </div>
              <Link
                href={`/app/trips/${summary.upcomingTrip.id}`}
                className="px-3.5 py-2 rounded-xl bg-[#103D35] text-white text-xs font-label font-semibold shrink-0 hover:bg-[#087F73] transition-colors"
              >
                Chuẩn bị
              </Link>
            </div>
          ) : (
            <p className="text-xs text-[#64748B] rounded-xl bg-[#F8F7F3] p-4">
              Chưa có chuyến đi sắp khởi hành. Khi bạn tạo chuyến đi, tiến độ chuẩn bị sẽ tự động hiển thị tại đây.
            </p>
          )}

          {unreadNotifs.length > 0 && (
            <div className="flex flex-col gap-2 pt-1">
              <span className="text-[11px] font-label font-semibold text-[#64748B] uppercase tracking-wider">
                Thông báo chưa đọc ({unreadNotifs.length})
              </span>
              {unreadNotifs.slice(0, 3).map((n, idx) => (
                <Link
                  key={n.id || idx}
                  href="/app/notifications"
                  className="rounded-xl border border-[#E2E8F0]/80 p-3 hover:border-[#087F73] transition-colors flex items-start gap-2.5"
                >
                  <span className="w-2 h-2 rounded-full bg-[#087F73] mt-1.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#142D29] truncate">{n.title || 'Thông báo mới'}</p>
                    {n.message && <p className="text-[11px] text-[#64748B] line-clamp-1 mt-0.5">{n.message}</p>}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Section 07: Recent Activity (Real Notifications & Trips) */}
        <div className="lg:col-span-6 rounded-2xl bg-white border border-[#E2E8F0]/80 p-6 shadow-xs flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-base font-bold text-[#142D29]">Hoạt động gần đây</h2>
              <p className="text-xs text-[#64748B] mt-0.5">Cập nhật mới nhất từ tài khoản và các chuyến đi của bạn.</p>
            </div>
            <Link href="/app/notifications" className="text-xs font-label font-semibold text-[#087F73] hover:underline">
              Tất cả thông báo →
            </Link>
          </div>

          {notifications.length === 0 && !summary?.recentTrips?.length ? (
            <div className="flex-1 rounded-xl bg-[#F8F7F3] p-6 text-center flex flex-col items-center justify-center gap-2">
              <span className="material-symbols-outlined text-[24px] text-[#64748B]" aria-hidden="true">history</span>
              <p className="text-xs font-semibold text-[#142D29]">Chưa có hoạt động nào</p>
              <p className="text-[11px] text-[#64748B] max-w-xs">
                Các lịch trình AI vừa tạo, chuyến đi mới và thông báo cộng tác sẽ xuất hiện tại đây.
              </p>
            </div>
          ) : (
            <ul className="flex flex-col divide-y divide-[#E2E8F0]/70">
              {notifications.slice(0, 4).map((n, idx) => (
                <li key={n.id || `notif-${idx}`} className="py-3 first:pt-0 last:pb-0 flex items-start gap-3">
                  <span className="w-8 h-8 rounded-xl bg-[#F8F7F3] text-[#087F73] flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[17px]" aria-hidden="true">notifications</span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#142D29] truncate">{n.title || 'Cập nhật hệ thống'}</p>
                    {n.message && <p className="text-[11px] text-[#64748B] line-clamp-1 mt-0.5">{n.message}</p>}
                  </div>
                </li>
              ))}
              {notifications.length < 3 &&
                (summary?.recentTrips || []).slice(0, 3 - notifications.length).map(trip => (
                  <li key={`trip-act-${trip.id}`} className="py-3 first:pt-0 last:pb-0 flex items-start gap-3">
                    <span className="w-8 h-8 rounded-xl bg-[#DCEDE5]/70 text-[#103D35] flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[17px]" aria-hidden="true">luggage</span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <Link href={`/app/trips/${trip.id}`} className="text-xs font-semibold text-[#142D29] hover:text-[#087F73] truncate block">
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
          SECTION 08 — DESTINATION INSPIRATION (Real Wikimedia Commons Photos)
      ================================================================ */}
      <section className="flex flex-col gap-4 pb-4">
        <div className="flex items-end justify-between gap-2">
          <div>
            <span className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#C5A46D]">
              Cảm hứng hành trình
            </span>
            <h2 className="font-headline text-xl font-bold text-[#142D29] mt-0.5">
              Điểm đến nổi bật tại Việt Nam
            </h2>
          </div>
          <Link href="/app/explore" className="text-xs font-label font-semibold text-[#087F73] hover:text-[#103D35]">
            Khám phá thêm →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {INSPIRATION_DESTINATIONS.map(dest => (
            <div
              key={dest.slug}
              className="group relative rounded-2xl overflow-hidden h-60 bg-[#103D35] shadow-sm flex flex-col justify-end"
            >
              <img
                src={dest.image}
                alt={`${dest.name} — ${dest.province}`}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover tm-editorial-img"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#103D35]/90 via-[#103D35]/25 to-transparent"
                aria-hidden="true"
              />
              <div className="relative z-10 p-4 flex flex-col gap-2">
                <div>
                  <span className="text-[10px] font-label uppercase tracking-wider text-[#E5C992]">
                    {dest.province} • {dest.tag}
                  </span>
                  <h3 className="font-headline text-base font-bold text-white leading-tight mt-0.5">
                    {dest.name}
                  </h3>
                </div>
                <div className="flex items-center gap-2 pt-0.5">
                  <Link
                    href={`/app/ai-planner?destination=${encodeURIComponent(dest.province)}`}
                    className="px-3 py-1 rounded-full bg-white text-[#103D35] hover:bg-[#DCEDE5] font-label text-[11px] font-bold transition-colors"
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
