'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Luggage, Wallet, Heart, Compass, ArrowRight } from 'lucide-react';
import { useUser } from '@/components/app-shell';
import { PageHeading, EmptyState } from '@/components/ui';
import { TripCard } from '@/components/trip-card';
import { PlaceCard } from '@/components/place-card';
import { TripQuickActions } from '@/components/trip-quick-actions';
import { api, money, errorText } from '@/lib/api';
import places from '@/data/places.json';

export default function Dashboard() {
  const user = useUser();
  const [trips, setTrips] = useState(null);
  const [favorites, setFavorites] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([api('/trips'), api('/favorites')])
      .then(([t, f]) => {
        if (active) {
          setTrips(t);
          setFavorites(f.length);
        }
      })
      .catch(e => {
        if (active) setError(errorText(e));
      });
    return () => {
      active = false;
    };
  }, []);

  const totalSpent = trips ? trips.reduce((s, t) => s + (t.spentVnd ?? 0), 0) : 0;
  const totalBudget = trips ? trips.reduce((s, t) => s + t.budgetVnd, 0) : 0;

  return (
    <>
      <PageHeading
        eyebrow="KHÔNG GIAN CỦA BẠN"
        title={`Xin chào, ${user?.name || 'bạn'}!`}
        description="Một hành trình mới bắt đầu từ một kế hoạch nhỏ."
        action={<TripQuickActions onError={setError} />}
      />
      {error && <p className="error" role="alert">{error}</p>}
      <div className="dashboard-hero">
        <div>
          <p className="eyebrow">HÀNH TRÌNH TIẾP THEO</p>
          <h2>Bạn muốn đi đâu?</h2>
          <p>Khám phá địa điểm yêu thích, lên lịch trình chi tiết và chia tiền minh bạch cùng nhóm bạn.</p>
          <Link className="button light" href="/explore"><Compass size={18} />Khám phá ngay</Link>
        </div>
      </div>
      <div className="stats-grid">
        {[
          { i: Luggage, t: 'Chuyến đi của tôi', v: trips?.length ?? '—' },
          { i: Wallet, t: 'Đã chi / Ngân sách', v: trips ? `${money(totalSpent)} / ${money(totalBudget)}` : '—' },
          { i: Heart, t: 'Địa điểm đã lưu', v: favorites ?? '—' },
        ].map(x => (
          <div className="stat-card" key={x.t}>
            <span className="round-icon"><x.i size={22} /></span>
            <div>
              <p className="muted">{x.t}</p>
              <strong>{x.v}</strong>
            </div>
          </div>
        ))}
      </div>
      <section className="section">
        <div className="section-heading">
          <h2>Chuyến đi của tôi</h2>
          <Link href="/trips" className="text-link">Xem tất cả <ArrowRight size={16} /></Link>
        </div>
        {trips === null ? (
          <p className="muted">Đang tải…</p>
        ) : trips.length ? (
          <div className="cards-grid">{trips.slice(0, 3).map(t => <TripCard trip={t} key={t.id} />)}</div>
        ) : (
          <EmptyState
            title="Chưa có chuyến đi nào"
            description="Tạo chuyến đi đầu tiên, thêm chuyến mẫu hoặc nhập file JSON sao lưu từ bản trước."
            action={<TripQuickActions onError={setError} />}
          />
        )}
      </section>
      <section className="section">
        <div className="section-heading">
          <h2>Gợi ý khám phá</h2>
          <Link href="/explore" className="text-link">Xem địa điểm <ArrowRight size={16} /></Link>
        </div>
        <div className="cards-grid">{places.slice(0, 3).map(p => <PlaceCard key={p.slug} place={p} />)}</div>
      </section>
    </>
  );
}
