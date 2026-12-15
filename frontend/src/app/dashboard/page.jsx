'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import WorkspaceLayout from '@/components/layouts/WorkspaceLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import TravelImage from '@/components/ui/TravelImage';
import { useAuth } from '@/context/AuthContext';
import { errorText, money, viDate } from '@/lib/api';
import { getDashboardSummary } from '@/services/trip-management.service';

const QUICK_ACTIONS = [
  { href: '/app/ai-planner', icon: 'auto_awesome', title: 'Lập lịch trình AI', desc: 'Nhận 3 phương án du lịch cá nhân hóa' },
  { href: '/app/trips', icon: 'luggage', title: 'Chuyến đi của tôi', desc: 'Quản lý lịch trình và thành viên nhóm' },
  { href: '/app/explore', icon: 'travel_explore', title: 'Khám phá địa điểm', desc: '35+ điểm đến Việt Nam kèm ảnh thực tế' },
  { href: '/app/billing/credits', icon: 'toll', title: 'Quản lý AI Credits', desc: 'Xem số dư, gói ưu đãi & lịch sử' },
];

const TRIP_STATUS_VI = {
  PLANNING: 'Đang lên kế hoạch',
  CONFIRMED: 'Đã xác nhận',
  IN_PROGRESS: 'Đang diễn ra',
  COMPLETED: 'Hoàn thành',
  CANCELLED: 'Đã hủy',
};

function DashboardContent() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getDashboardSummary()
      .then(data => {
        if (active) setSummary(data);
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
  }, []);

  const displayName = user?.fullName || user?.name || 'Bạn';

  return (
    <main className="flex-1 w-full max-w-[1200px] mx-auto px-gutter-md lg:px-gutter-lg py-gutter-lg flex flex-col gap-6 tm-fade-in">
      {/* Greeting & AI-First Hero */}
      <section className="rounded-2xl bg-gradient-to-br from-primary to-primary-hover text-white p-6 lg:p-8 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex flex-col gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-white font-label text-xs font-semibold w-fit">
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">auto_awesome</span>
            <span>Không gian du lịch thông minh TripMate AI</span>
          </span>
          <h1 className="font-headline text-2xl lg:text-3xl font-bold tracking-tight">
            Xin chào, {displayName}
          </h1>
          <p className="font-body text-sm text-white/85 max-w-xl leading-relaxed">
            Lên kế hoạch chuyến đi cá nhân hóa bằng AI trong vài phút, mời bạn bè cùng chỉnh sửa và theo dõi chi tiêu nhóm minh bạch.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/app/ai-planner"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-primary font-label text-xs font-bold hover:bg-secondary transition-colors shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">auto_awesome</span>
            <span>Lập lịch trình bằng AI</span>
          </Link>
          <Link
            href="/app/trips"
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white/15 text-white border border-white/25 hover:bg-white/25 font-label text-xs font-semibold transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">luggage</span>
            <span>Chuyến đi của tôi</span>
          </Link>
        </div>
      </section>

      {error && (
        <div role="alert" className="rounded-xl border border-error bg-error-container p-4 text-sm text-on-error-container flex items-center gap-2.5">
          <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">error</span>
          <span>{error}</span>
        </div>
      )}

      {/* Real KPI Cards — Tabular Sans-Serif */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Tổng chuyến đi', val: summary ? summary.totalTrips : '…', unit: 'chuyến', icon: 'luggage', href: '/app/trips', accent: 'text-on-surface' },
          { label: 'Sắp khởi hành', val: summary ? summary.upcomingTrips : '…', unit: 'chuyến', icon: 'event_upcoming', href: '/app/trips', accent: 'text-primary' },
          { label: 'Lịch trình AI đã tạo', val: summary ? summary.aiItinerariesCount : '…', unit: 'lịch trình', icon: 'auto_awesome', href: '/app/ai-planner', accent: 'text-primary' },
          { label: 'AI Credits còn lại', val: summary ? summary.aiCreditsRemaining : '…', unit: 'credits', icon: 'bolt', href: '/app/billing/credits', accent: 'text-primary' },
        ].map(kpi => (
          <Link
            key={kpi.label}
            href={kpi.href}
            className="rounded-xl border border-border bg-surface p-5 shadow-xs tm-card-hover flex flex-col gap-2"
          >
            <div className="flex items-center justify-between text-on-surface-muted">
              <span className="font-label text-xs font-medium">{kpi.label}</span>
              <span className="w-8 h-8 rounded-lg bg-secondary text-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">{kpi.icon}</span>
              </span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <p className={`font-headline text-2xl font-extrabold tm-num ${kpi.accent}`}>{kpi.val}</p>
              <span className="text-xs text-on-surface-muted">{kpi.unit}</span>
            </div>
          </Link>
        ))}
      </section>

      {/* Upcoming Trip Spotlight with Real Destination Cover */}
      {summary?.upcomingTrip && (
        <section className="rounded-2xl border border-primary/35 bg-surface overflow-hidden shadow-xs grid grid-cols-1 md:grid-cols-12 items-stretch tm-slide-up">
          <div className="md:col-span-4 relative min-h-[160px] bg-secondary/40">
            <TravelImage
              province={summary.upcomingTrip.destination}
              alt={summary.upcomingTrip.title}
              aspectClass="h-full min-h-[160px] w-full"
            />
          </div>
          <div className="md:col-span-8 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-secondary/35 to-surface">
            <div className="flex flex-col gap-1.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-label uppercase tracking-wide text-primary font-bold">
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">flight_takeoff</span>
                <span>Chuyến đi sắp khởi hành</span>
              </span>
              <h2 className="font-headline text-xl font-bold text-on-surface">{summary.upcomingTrip.title}</h2>
              <p className="text-sm text-on-surface-muted tm-num">
                {summary.upcomingTrip.destination} • {viDate(summary.upcomingTrip.startDate)} → {viDate(summary.upcomingTrip.endDate)} •{' '}
                {summary.upcomingTrip.travelerCount} người • Ngân sách {money(summary.upcomingTrip.plannedBudgetVnd)}
              </p>
            </div>
            <Link
              href={`/app/trips/${summary.upcomingTrip.id}`}
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary text-on-primary font-label text-xs font-semibold hover:bg-primary-hover transition-colors shrink-0 shadow-sm"
            >
              <span>Mở không gian chuyến đi</span>
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_forward</span>
            </Link>
          </div>
        </section>
      )}

      {/* Quick Actions Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {QUICK_ACTIONS.map(act => (
          <Link
            key={act.href}
            href={act.href}
            className="rounded-xl border border-border bg-surface p-4 hover:border-primary/60 transition-all tm-card-hover flex items-start gap-3"
          >
            <span className="w-10 h-10 rounded-xl bg-secondary text-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">{act.icon}</span>
            </span>
            <div className="min-w-0">
              <p className="font-label text-sm font-semibold text-on-surface">{act.title}</p>
              <p className="text-xs text-on-surface-muted mt-0.5 leading-snug">{act.desc}</p>
            </div>
          </Link>
        ))}
      </section>

      {/* Recent Trips or Helpful Empty State */}
      <section className="rounded-2xl border border-border bg-surface p-6 shadow-xs flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-headline text-title-lg text-on-surface">Chuyến đi gần đây</h2>
            <p className="text-xs text-on-surface-muted mt-0.5">Các chuyến đi bạn đang tổ chức hoặc tham gia cùng nhóm.</p>
          </div>
          <Link href="/app/trips" className="text-xs font-label font-semibold text-primary hover:underline">
            Xem tất cả →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 rounded-xl bg-background animate-pulse border border-border" />
            ))}
          </div>
        ) : !summary?.recentTrips?.length ? (
          <div className="rounded-xl border border-dashed border-border bg-background/70 p-8 text-center flex flex-col items-center gap-3">
            <span className="w-12 h-12 rounded-2xl bg-secondary text-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[26px]" aria-hidden="true">explore</span>
            </span>
            <p className="font-headline text-base font-bold text-on-surface">Bạn chưa có chuyến đi nào</p>
            <p className="text-xs text-on-surface-muted max-w-md leading-relaxed">
              Hãy bắt đầu bằng AI Travel Planner để nhận 3 phương án cá nhân hóa phù hợp sở thích và ngân sách, sau đó lưu trực tiếp thành chuyến đi thực tế.
            </p>
            <Link
              href="/app/ai-planner"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary text-on-primary font-label text-xs font-semibold hover:bg-primary-hover transition-colors shadow-sm"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">auto_awesome</span>
              <span>Bắt đầu với AI Planner</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {summary.recentTrips.map(trip => (
              <Link
                key={trip.id}
                href={`/app/trips/${trip.id}`}
                className="rounded-xl border border-border bg-background/60 p-4 hover:border-primary/70 transition-all tm-card-hover flex flex-col justify-between gap-3"
              >
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-secondary text-primary text-[11px] font-label font-semibold">
                      {TRIP_STATUS_VI[trip.status] || trip.status}
                    </span>
                    <span className="text-[11px] font-label text-on-surface-muted">{trip.myRole}</span>
                  </div>
                  <h3 className="font-headline text-base font-bold text-on-surface truncate">{trip.title}</h3>
                  <p className="text-xs text-on-surface-muted">{trip.destination}</p>
                </div>
                <div className="pt-2.5 border-t border-border flex items-center justify-between text-xs tm-num">
                  <span className="text-on-surface-muted">
                    {viDate(trip.startDate)} • {trip.durationDays} ngày
                  </span>
                  <span className="font-headline font-bold text-primary">{money(trip.plannedBudgetVnd)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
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
