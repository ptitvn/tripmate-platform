'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import PublicLayout from '@/components/layouts/PublicLayout';
import { errorText, money, viDate } from '@/lib/api';
import { getPublicSharedTrip } from '@/services/trip-management.service';

export default function SharedTripPublicPage() {
  const params = useParams();
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getPublicSharedTrip(params.token)
      .then(data => {
        if (active) setTrip(data);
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
  }, [params.token]);

  return (
    <PublicLayout>
      <main className="w-full max-w-[1040px] mx-auto px-gutter-md py-gutter-xl flex flex-col gap-6">
        {loading ? (
          <div className="h-48 rounded-xl border border-border bg-surface animate-pulse" />
        ) : error || !trip ? (
          <div className="rounded-xl border border-error bg-error-container p-6 text-center text-sm text-on-error-container">
            {error || 'Liên kết chia sẻ không tồn tại hoặc đã bị thu hồi.'}
          </div>
        ) : (
          <>
            <section className="rounded-xl border border-border bg-surface p-gutter-lg shadow-sm flex flex-col gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-primary text-xs font-label w-fit">
                Bản xem trước chỉ đọc • TripMate AI
              </span>
              <h1 className="font-headline text-headline-md text-on-surface">{trip.title}</h1>
              {trip.description && <p className="text-sm text-on-surface-muted">{trip.description}</p>}
              <p className="text-xs text-on-surface-muted">
                {trip.destination} • {viDate(trip.startDate)} → {viDate(trip.endDate)} ({trip.durationDays} ngày) •{' '}
                {trip.travelerCount} người • Dự toán {money(trip.plannedBudgetVnd)}
              </p>
            </section>

            <div className="flex flex-col gap-4">
              {(trip.days || []).map(d => (
                <section key={d.dayNumber} className="rounded-xl border border-border bg-surface p-5 shadow-sm flex flex-col gap-3">
                  <h2 className="font-headline text-title-lg text-on-surface">
                    Ngày {d.dayNumber} ({viDate(d.date)}): {d.title}
                  </h2>
                  <div className="flex flex-col gap-2">
                    {(d.activities || []).map((a, idx) => (
                      <div key={idx} className="rounded-lg border border-border bg-background p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div>
                          <span className="font-mono font-bold text-primary mr-2">{a.startTime}{a.endTime ? `–${a.endTime}` : ''}</span>
                          <strong className="text-on-surface">{a.title}</strong>
                          <span className="text-on-surface-muted ml-2">({a.placeName})</span>
                        </div>
                        <span className="font-mono text-on-surface">{money(a.estimatedCostVnd)}</span>
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            <div className="text-center pt-2">
              <Link href="/ai-planner" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-on-primary text-xs font-label font-semibold">
                Tự tạo lịch trình tương tự bằng TripMate AI →
              </Link>
            </div>
          </>
        )}
      </main>
    </PublicLayout>
  );
}
