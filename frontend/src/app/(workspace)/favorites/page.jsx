'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PageHeading, EmptyState } from '@/components/ui';
import { PlaceCard } from '@/components/place-card';
import { api, errorText } from '@/lib/api';
import places from '@/data/places.json';

export default function Page() {
  const [ids, setIds] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api('/favorites')
      .then(v => {
        if (active) setIds(v);
      })
      .catch(e => {
        if (active) setError(errorText(e));
      });
    return () => {
      active = false;
    };
  }, []);

  const saved = places.filter(p => ids?.includes(p.slug));

  return (
    <>
      <PageHeading title="Địa điểm yêu thích" description="Bộ sưu tập những nơi bạn muốn ghé thăm." />
      {error ? (
        <p className="error">{error}</p>
      ) : ids === null ? (
        <p>Đang tải…</p>
      ) : saved.length ? (
        <div className="cards-grid">{saved.map(p => <PlaceCard key={p.slug} place={p} />)}</div>
      ) : (
        <EmptyState
          title="Chưa lưu địa điểm"
          description="Mở trang chi tiết địa điểm và chọn Lưu yêu thích."
          action={<Link className="button primary" href="/explore">Khám phá ngay</Link>}
        />
      )}
    </>
  );
}
