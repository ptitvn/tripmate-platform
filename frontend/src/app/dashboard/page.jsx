'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import WorkspaceLayout from '@/components/layouts/WorkspaceLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { errorText, money, viDate } from '@/lib/api';
import { getDashboardSummary } from '@/services/trip-management.service';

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
    <main className="flex-1 w-full max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-gutter-lg flex flex-col gap-6">
      {/* Greeting & AI-First Hero */}
      <section className="rounded-xl border border-border bg-surface p-gutter-lg shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary-container text-primary font-label text-xs w-fit">
            <span className="material-symbols-outlined text-[15px]">auto_awesome</span>
            <span>Không gian du lịch thông minh TripMate AI</span>
          </span>
          <h1 className="font-headline text-headline-md text-on-surface">
            Xin chào, {displayName}
          </h1>
          <p className="font-body text-body-md text-on-surface-muted">
            Tạo lịch trình cá nhân hóa bằng AI trong vài phút hoặc quản lý các chuyến đi thực tế của bạn.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/ai-planner"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-on-primary font-label text-xs font-semibold hover:opacity-95"
          >
            <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
            <span>Lập lịch trình bằng AI</span>
          </Link>
          <Link
            href="/trips"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-border bg-surface text-on-surface hover:border-primary font-label text-xs font-semibold"
          >
            <span className="material-symbols-outlined text-[18px]">luggage</span>
            <span>Chuyến đi của tôi</span>
          </Link>
        </div>
      </section>

      {error && (
        <div role="alert" className="rounded-xl border border-error bg-error-container p-4 text-sm text-on-error-container">
          {error}
        </div>
      )}

      {/* Real KPI Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          ['Tổng chuyến đi', summary ? summary.totalTrips : '…', 'luggage', 'text-primary'],
          ['Sắp khởi hành', summary ? summary.upcomingTrips : '…', 'event_upcoming', 'text-on-surface'],
          ['Lịch trình AI đã tạo', summary ? summary.aiItinerariesCount : '…', 'auto_awesome', 'text-primary'],
          [
            'AI Credits còn lại',
            summary ? `${summary.aiCreditsRemaining} credits` : '…',
            'bolt',
            'text-primary',
          ],
        ].map(([label, val, icon, cls]) => (
          <div key={label} className="rounded-xl border border-border bg-surface p-4 shadow-sm flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-on-surface-muted">
              <span className="font-label text-xs">{label}</span>
              <span className="material-symbols-outlined text-[18px] text-primary">{icon}</span>
            </div>
            <p className={`font-mono text-headline-sm font-bold tabular-nums ${cls}`}>{val}</p>
          </div>
        ))}
      </section>

      {/* Upcoming Trip */}
      {summary?.upcomingTrip && (
        <section className="rounded-xl border-2 border-primary/40 bg-secondary/40 p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-label uppercase text-primary font-semibold">Chuyến đi sắp khởi hành</span>
            <h2 className="font-headline text-title-lg text-on-surface">{summary.upcomingTrip.title}</h2>
            <p className="text-sm text-on-surface-muted">
              {summary.upcomingTrip.destination} • {viDate(summary.upcomingTrip.startDate)} → {viDate(summary.upcomingTrip.endDate)} •{' '}
              {summary.upcomingTrip.travelerCount} người • Ngân sách {money(summary.upcomingTrip.plannedBudgetVnd)}
            </p>
          </div>
          <Link
            href={`/trips/${summary.upcomingTrip.id}`}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-primary text-on-primary font-label text-xs font-semibold shrink-0"
          >
            <span>Mở Trip Workspace</span>
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </Link>
        </section>
      )}

      {/* Recent Trips or Empty State */}
      <section className="rounded-xl border border-border bg-surface p-gutter-lg shadow-sm flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-title-lg text-on-surface">Chuyến đi gần đây</h2>
          <Link href="/trips" className="text-xs font-label text-primary hover:underline">
            Xem tất cả →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 rounded-lg bg-background animate-pulse border border-border" />
            ))}
          </div>
        ) : !summary?.recentTrips?.length ? (
          <div className="rounded-lg border border-dashed border-border bg-background p-8 text-center flex flex-col items-center gap-3">
            <span className="w-12 h-12 rounded-full bg-secondary text-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[24px]">explore</span>
            </span>
            <p className="font-title text-base text-on-surface">Bạn chưa có chuyến đi nào</p>
            <p className="text-xs text-on-surface-muted max-w-md">
              Hãy bắt đầu bằng AI Travel Planner để nhận 3 phương án cá nhân hóa rồi chuyển trực tiếp thành chuyến đi thực tế.
            </p>
            <Link
              href="/ai-planner"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-on-primary font-label text-xs font-semibold"
            >
              <span className="material-symbols-outlined text-[16px]">auto_awesome</span>
              <span>Bắt đầu với AI Planner</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {summary.recentTrips.map(trip => (
              <Link
                key={trip.id}
                href={`/trips/${trip.id}`}
                className="rounded-xl border border-border bg-background p-4 hover:border-primary transition-colors flex flex-col justify-between gap-3"
              >
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-secondary text-on-secondary text-[11px] font-label">
                      {trip.status}
                    </span>
                    <span className="text-[11px] font-mono text-on-surface-muted">{trip.myRole}</span>
                  </div>
                  <h3 className="font-title text-base text-on-surface truncate">{trip.title}</h3>
                  <p className="text-xs text-on-surface-muted">{trip.destination}</p>
                </div>
                <div className="pt-2 border-t border-border flex items-center justify-between text-xs">
                  <span className="font-mono text-on-surface-muted">
                    {viDate(trip.startDate)} • {trip.durationDays} ngày
                  </span>
                  <span className="font-mono font-semibold text-primary">{money(trip.plannedBudgetVnd)}</span>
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
