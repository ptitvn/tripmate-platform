'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import TravelImage from '@/components/ui/TravelImage';
import { useAuth } from '@/context/AuthContext';
import { errorText, money } from '@/lib/api';
import {
  addFavorite,
  getDestinationCategories,
  getProvinces,
  listFavoriteSlugs,
  removeFavorite,
  searchDestinations,
} from '@/services/explore.service';

export default function ExploreContent({ inWorkspace = false } = {}) {
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [category, setCategory] = useState('ALL');
  const [province, setProvince] = useState('ALL');
  const [region, setRegion] = useState('ALL');
  const [sort, setSort] = useState('name');
  const [page, setPage] = useState(0);
  const [viewMode, setViewMode] = useState('grid');

  const [categories, setCategories] = useState([]);
  const [provinces, setProvinces] = useState([]);
  const [result, setResult] = useState({ items: [], page: 0, totalItems: 0, totalPages: 1 });
  const [favSlugs, setFavSlugs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQuery(query);
      setPage(0);
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    let active = true;
    Promise.all([getDestinationCategories(), getProvinces()])
      .then(([cats, provs]) => {
        if (!active) return;
        setCategories(Array.isArray(cats) ? cats : []);
        setProvinces(Array.isArray(provs) ? provs : []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;
    listFavoriteSlugs()
      .then(slugs => {
        if (active) setFavSlugs(slugs);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    let active = true;
    searchDestinations({ q: debouncedQuery, category, province, region, sort, page, size: 12 })
      .then(data => {
        if (active) setResult(data);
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
  }, [debouncedQuery, category, province, region, sort, page]);

  async function handleToggleFavorite(slug) {
    if (!user) {
      setError('Vui lòng đăng nhập để lưu địa điểm yêu thích.');
      return;
    }
    const exists = favSlugs.includes(slug);
    const prev = favSlugs;
    setFavSlugs(exists ? prev.filter(s => s !== slug) : [...prev, slug]);
    try {
      if (exists) await removeFavorite(slug);
      else await addFavorite(slug);
    } catch (e) {
      setFavSlugs(prev); // Rollback optimistic update on failure
      setError(errorText(e));
    }
  }

  return (
    <>
      <main className="w-full max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-gutter-xl flex flex-col gap-6">
        <section className="rounded-xl border border-border bg-surface p-gutter-lg shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-primary text-xs font-label">
              Khám phá Việt Nam • Dữ liệu thực từ Database
            </span>
            <h1 className="font-headline text-headline-md text-on-surface mt-1.5">
              Khám phá địa điểm du lịch nổi bật
            </h1>
            <p className="text-sm text-on-surface-muted mt-0.5">
              Tìm kiếm tiếng Việt có dấu/không dấu, lọc theo tỉnh thành & danh mục, lưu yêu thích hoặc đưa thẳng vào AI Travel Planner.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <Link href={inWorkspace ? '/app/map' : '/map'} className="px-3.5 py-2 rounded-lg border border-border bg-surface text-xs font-label hover:border-primary">
              Xem trên Bản đồ
            </Link>
            <Link href={inWorkspace ? '/app/ai-planner' : '/ai-planner'} className="px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-label font-semibold">
              Lập lịch trình bằng AI
            </Link>
          </div>
        </section>

        {error && (
          <div role="alert" className="rounded-lg border border-error bg-error-container px-4 py-2.5 text-xs text-on-error-container flex justify-between">
            <span>{error}</span>
            <button type="button" onClick={() => setError('')} className="font-bold">×</button>
          </div>
        )}

        {/* Filter Bar */}
        <section className="rounded-xl border border-border bg-surface p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs">
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Tìm địa điểm (ví dụ: Da Lat, Ho Guom)…"
            className="lg:col-span-2 rounded-md border border-border bg-background px-3 py-2 text-sm"
          />
          <select value={province} onChange={e => { setProvince(e.target.value); setPage(0); }} className="rounded-md border border-border bg-background px-3 py-2">
            <option value="ALL">Tất cả tỉnh/thành</option>
            {provinces.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          <select value={category} onChange={e => { setCategory(e.target.value); setPage(0); }} className="rounded-md border border-border bg-background px-3 py-2">
            <option value="ALL">Tất cả danh mục</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={region} onChange={e => { setRegion(e.target.value); setPage(0); }} className="rounded-md border border-border bg-background px-3 py-2">
            <option value="ALL">Tất cả vùng miền</option>
            <option value="Miền Bắc">Miền Bắc</option>
            <option value="Miền Trung">Miền Trung</option>
            <option value="Miền Nam">Miền Nam</option>
          </select>
          <select value={sort} onChange={e => setSort(e.target.value)} className="rounded-md border border-border bg-background px-3 py-2">
            <option value="name">Sắp xếp: Tên A–Z</option>
            <option value="cost_asc">Chi phí tham khảo tăng dần</option>
            <option value="cost_desc">Chi phí tham khảo giảm dần</option>
            <option value="duration">Thời lượng ngắn nhất</option>
          </select>
        </section>

        <div className="flex items-center justify-between text-xs text-on-surface-muted">
          <span>Tìm thấy <strong className="text-on-surface">{result.totalItems}</strong> địa điểm</span>
          <div className="inline-flex rounded-md border border-border bg-surface p-0.5">
            <button type="button" onClick={() => setViewMode('grid')} className={`px-2.5 py-1 rounded ${viewMode === 'grid' ? 'bg-primary text-on-primary' : ''}`}>Lưới</button>
            <button type="button" onClick={() => setViewMode('list')} className={`px-2.5 py-1 rounded ${viewMode === 'list' ? 'bg-primary text-on-primary' : ''}`}>Danh sách</button>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-52 rounded-xl border border-border bg-surface animate-pulse" />
            ))}
          </div>
        ) : result.items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-surface p-10 text-center text-sm text-on-surface-muted">
            Không tìm thấy địa điểm nào phù hợp bộ lọc hiện tại.
          </div>
        ) : (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4' : 'flex flex-col gap-3'}>
            {result.items.map(d => {
              const isFav = favSlugs.includes(d.slug);
              return (
                <article
                  key={d.id}
                  className={`group rounded-xl border border-border bg-surface overflow-hidden shadow-sm flex ${
                    viewMode === 'list' ? 'flex-col sm:flex-row' : 'flex-col justify-between'
                  } hover:border-primary/60 tm-card-hover`}
                >
                  <Link
                    href={`/explore/${d.slug}`}
                    className={viewMode === 'list' ? 'sm:w-56 shrink-0 block' : 'block'}
                  >
                    <TravelImage
                      slug={d.slug}
                      province={d.province}
                      name={d.name}
                      category={d.category}
                      imageUrl={d.imageUrl}
                      aspectClass={viewMode === 'list' ? 'aspect-[16/10] sm:h-full sm:aspect-auto' : 'aspect-[16/10]'}
                    />
                  </Link>
                  <div className="p-4 flex flex-col justify-between gap-3 flex-1">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap gap-1.5">
                          <span className="px-2 py-0.5 rounded-full bg-secondary text-on-secondary text-[11px] font-label">{d.province}</span>
                          <span className="px-2 py-0.5 rounded-full bg-background border border-border text-[11px]">{d.category}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleToggleFavorite(d.slug)}
                          aria-label={isFav ? 'Bỏ yêu thích' : 'Lưu yêu thích'}
                          className={`text-sm px-2 py-0.5 rounded-full border transition-colors ${isFav ? 'border-error bg-error-container text-error' : 'border-border text-on-surface-muted hover:border-error hover:text-error'}`}
                        >
                          {isFav ? '♥' : '♡'}
                        </button>
                      </div>
                      <Link href={`/explore/${d.slug}`} className="font-headline text-title-lg text-on-surface hover:text-primary transition-colors">
                        {d.name}
                      </Link>
                      <p className="text-xs text-on-surface-muted line-clamp-2">{d.shortDescription}</p>
                      <p className="text-[11px] text-on-surface-muted">
                        Thời lượng gợi ý: ~{d.suggestedDurationMinutes} phút •{' '}
                        {d.estimatedMaxCostVnd != null
                          ? `Tham khảo: ${money(d.estimatedMinCostVnd)} – ${money(d.estimatedMaxCostVnd)}`
                          : 'Chưa có thông tin chi phí'}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-border text-xs">
                      <Link href={`/explore/${d.slug}`} className="font-label text-primary font-semibold hover:underline">
                        Xem chi tiết →
                      </Link>
                      <Link href={`${inWorkspace ? '/app/ai-planner' : '/ai-planner'}?destination=${encodeURIComponent(d.province)}`} className="px-2.5 py-1 rounded bg-secondary text-primary font-label hover:bg-primary hover:text-on-primary transition-colors">
                        Lập lịch AI
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {result.totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-2 text-xs">
            <button
              type="button"
              disabled={page <= 0}
              onClick={() => setPage(p => Math.max(0, p - 1))}
              className="px-3 py-1.5 rounded border border-border bg-surface disabled:opacity-40"
            >
              ← Trang trước
            </button>
            <span className="font-mono">Trang {page + 1} / {result.totalPages}</span>
            <button
              type="button"
              disabled={page + 1 >= result.totalPages}
              onClick={() => setPage(p => p + 1)}
              className="px-3 py-1.5 rounded border border-border bg-surface disabled:opacity-40"
            >
              Trang sau →
            </button>
          </div>
        )}
      </main>
    </>
  );
}
