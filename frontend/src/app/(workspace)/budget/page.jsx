'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Wallet, ArrowRight, TrendingUp, PiggyBank } from 'lucide-react';
import { PageHeading, EmptyState } from '@/components/ui';
import { TripQuickActions } from '@/components/trip-quick-actions';
import { api, errorText, money, viDate } from '@/lib/api';

export default function BudgetPage() {
  const [trips, setTrips] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api('/trips')
      .then(v => {
        if (active) setTrips(v);
      })
      .catch(e => {
        if (active) setError(errorText(e));
      });
    return () => {
      active = false;
    };
  }, []);

  const totalBudget = trips ? trips.reduce((s, t) => s + t.budgetVnd, 0) : 0;
  const totalSpent = trips ? trips.reduce((s, t) => s + (t.spentVnd ?? 0), 0) : 0;
  const remaining = totalBudget - totalSpent;

  return (
    <>
      <PageHeading
        eyebrow="QUẢN LÝ TÀI CHÍNH"
        title="Ngân sách chuyến đi"
        description="Theo dõi tổng ngân sách dự kiến, chi tiêu thực tế và hạn mức còn lại của từng chuyến đi."
        action={<TripQuickActions onError={setError} />}
      />
      {error && <p className="error" role="alert">{error}</p>}

      <div className="stats-grid">
        <div className="stat-card">
          <span className="round-icon"><Wallet size={22} /></span>
          <div>
            <p className="muted">Tổng ngân sách</p>
            <strong>{trips ? money(totalBudget) : '—'}</strong>
          </div>
        </div>
        <div className="stat-card">
          <span className="round-icon"><TrendingUp size={22} /></span>
          <div>
            <p className="muted">Tổng đã chi</p>
            <strong>{trips ? money(totalSpent) : '—'}</strong>
          </div>
        </div>
        <div className="stat-card">
          <span className="round-icon"><PiggyBank size={22} /></span>
          <div>
            <p className="muted">Ngân sách còn lại</p>
            <strong className={remaining < 0 ? 'negative' : 'positive'}>
              {trips ? money(remaining) : '—'}
            </strong>
          </div>
        </div>
      </div>

      {trips === null ? (
        <p className="muted">Đang tải dữ liệu ngân sách…</p>
      ) : trips.length === 0 ? (
        <EmptyState
          title="Chưa có chuyến đi để thống kê ngân sách"
          description="Tạo chuyến đi hoặc thêm chuyến mẫu để bắt đầu ghi nhận các khoản chi."
          action={<TripQuickActions onError={setError} />}
        />
      ) : (
        <section className="panel">
          <h2>Chi tiết ngân sách theo chuyến đi</h2>
          {trips.map(t => {
            const spent = t.spentVnd ?? 0;
            const rem = t.budgetVnd - spent;
            const pct = t.budgetVnd > 0 ? Math.min(100, Math.round((spent / t.budgetVnd) * 100)) : 0;
            return (
              <div className="row-item middle" key={t.id}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <strong>{t.title}</strong>
                  <p className="muted" style={{ fontSize: 13 }}>
                    {t.destination} · {viDate(t.startDate)} → {viDate(t.endDate)}
                  </p>
                  <div className="budget-bar" style={{ maxWidth: 460 }}>
                    <div className={rem < 0 ? 'over' : ''} style={{ width: `${pct}%` }} />
                  </div>
                  <p className="micro" style={{ marginTop: 6 }}>
                    Đã chi <strong>{money(spent)}</strong> / {money(t.budgetVnd)} · Còn lại:{' '}
                    <strong className={rem < 0 ? 'negative' : 'positive'}>{money(rem)}</strong>
                  </p>
                </div>
                <Link href={`/trips/${t.id}`} className="button secondary compact-btn">
                  Quản lý chi phí <ArrowRight size={15} />
                </Link>
              </div>
            );
          })}
        </section>
      )}
    </>
  );
}
