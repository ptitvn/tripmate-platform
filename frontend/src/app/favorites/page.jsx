'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import WorkspaceLayout from '@/components/layouts/WorkspaceLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { errorText } from '@/lib/api';
import { listFavoriteDetails, removeFavorite } from '@/services/explore.service';

function FavoritesContent() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    listFavoriteDetails()
      .then(list => { if (active) setItems(Array.isArray(list) ? list : []); })
      .catch(e => { if (active) setError(errorText(e)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filtered = items.filter(
    it => !search.trim() || it.name.toLowerCase().includes(search.toLowerCase()) || it.province.toLowerCase().includes(search.toLowerCase())
  );

  async function handleRemove(slug) {
    const prev = items;
    setItems(prev.filter(i => i.slug !== slug));
    try {
      await removeFavorite(slug);
    } catch (e) {
      setItems(prev);
      setError(errorText(e));
    }
  }

  return (
    <main className="flex-1 w-full max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-gutter-lg flex flex-col gap-6">
      <section className="rounded-xl border border-border bg-surface p-gutter-lg shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-md text-on-surface">Địa điểm yêu thích</h1>
          <p className="text-sm text-on-surface-muted">Lưu lại các địa điểm bạn quan tâm để dễ dàng lập lịch trình AI hoặc thêm vào chuyến đi.</p>
        </div>
        <Link href="/explore" className="px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-label font-semibold w-fit">
          Khám phá thêm địa điểm
        </Link>
      </section>

      {error && <div role="alert" className="rounded-lg border border-error bg-error-container p-3 text-xs text-on-error-container">{error}</div>}

      <input
        type="text"
        value={search}
        onChange={e => setSearch(e.target.value)}
        placeholder="Tìm trong danh sách yêu thích…"
        className="rounded-lg border border-border bg-surface px-3 py-2 text-xs max-w-sm"
      />

      {loading ? (
        <div className="h-44 rounded-xl border border-border bg-surface animate-pulse" />
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface p-10 text-center text-xs text-on-surface-muted">
          Bạn chưa lưu địa điểm yêu thích nào.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(d => (
            <article key={d.id} className="rounded-xl border border-border bg-surface p-4 shadow-sm flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-label">{d.province}</span>
                  <span className="text-on-surface-muted">{d.category}</span>
                </div>
                <Link href={`/explore/${d.slug}`} className="font-headline text-title-lg text-on-surface hover:text-primary block mt-1.5">
                  {d.name}
                </Link>
                <p className="text-xs text-on-surface-muted mt-1 line-clamp-2">{d.shortDescription}</p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-border text-xs">
                <Link href={`/ai-planner?destination=${encodeURIComponent(d.province)}`} className="font-label text-primary font-semibold">
                  Lập lịch AI →
                </Link>
                <button type="button" onClick={() => handleRemove(d.slug)} className="text-error hover:underline font-label">
                  Bỏ lưu
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export default function FavoritesPage() {
  return (
    <ProtectedRoute>
      <WorkspaceLayout title="Địa điểm yêu thích">
        <FavoritesContent />
      </WorkspaceLayout>
    </ProtectedRoute>
  );
}
