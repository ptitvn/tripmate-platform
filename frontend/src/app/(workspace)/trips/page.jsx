'use client';
import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { PageHeading, EmptyState } from '@/components/ui';
import { TripCard } from '@/components/trip-card';
import { TripQuickActions } from '@/components/trip-quick-actions';
import { api, errorText } from '@/lib/api';

export default function Page() {
  const [trips, setTrips] = useState(null);
  const [q, setQ] = useState('');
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

  const filtered = trips?.filter(t => `${t.title} ${t.destination}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <PageHeading
        title="Chuyến đi của tôi"
        description="Lưu, nhập/xuất JSON và quản lý toàn bộ chuyến du lịch trong một nơi."
        action={<TripQuickActions onError={setError} />}
      />
      <label className="searchbox standalone">
        <Search size={19} />
        <input placeholder="Tìm theo tên chuyến hoặc điểm đến…" value={q} onChange={e => setQ(e.target.value)} />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      {!filtered ? (
        <p className="muted">Đang tải…</p>
      ) : filtered.length ? (
        <div className="cards-grid">{filtered.map(t => <TripCard key={t.id} trip={t} />)}</div>
      ) : (
        <EmptyState
          title="Không có chuyến đi"
          description="Tạo chuyến đi mới, dùng chuyến mẫu để trải nghiệm hoặc nhập file JSON đã lưu."
          action={<TripQuickActions onError={setError} />}
        />
      )}
    </>
  );
}
