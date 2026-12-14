'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import AiItineraryMap from '@/components/ai/AiItineraryMap';
import TravelImage from '@/components/ui/TravelImage';
import { mapSearchUrl } from '@/lib/api';
import { getDestinationCategories, searchGlobalPlaces } from '@/services/explore.service';

const QUICK_SUGGESTIONS = [
  'Đài tưởng niệm Tuyên Quang',
  'Hồ Hoàn Kiếm',
  'Hồ Tuyền Lâm',
  'Phố cổ Hội An',
  'Bến Ninh Kiều',
  'Chùa Một Cột',
  'Sân bay Nội Bài',
];

export default function MapContent({ inWorkspace = false } = {}) {
  const [inputQuery, setInputQuery] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [category, setCategory] = useState('ALL');
  const [categories, setCategories] = useState([]);
  const [searchData, setSearchData] = useState(null);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getDestinationCategories()
      .then(c => {
        if (active) setCategories(Array.isArray(c) ? c : []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const runSearch = useCallback(async (queryText, cat) => {
    setLoading(true);
    setError('');
    try {
      const res = await searchGlobalPlaces({ q: queryText, category: cat, limit: 35 });
      setSearchData(res);
      const combined = [...(res.databaseResults || []), ...(res.externalResults || [])];
      if (combined.length > 0) {
        setSelected(combined[0]);
      } else if (queryText.trim()) {
        setSelected({
          id: 'query-fallback',
          source: 'MAPS_QUERY_FALLBACK',
          name: queryText.trim(),
          province: 'Việt Nam',
          category: 'Tìm kiếm trực tiếp',
          address: queryText.trim(),
          shortDescription:
            'Không có bản ghi sẵn trong cơ sở dữ liệu mẫu. Bản đồ đang định vị trực tiếp theo từ khóa trên Google Maps.',
          latitude: null,
          longitude: null,
          verificationStatus: 'UNVERIFIED',
          googleMapsUrl: res.googleMapsSearchUrl || mapSearchUrl(queryText.trim()),
          directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(queryText.trim())}`,
          attribution: 'Google Maps Search',
        });
      } else {
        setSelected(null);
      }
    } catch (e) {
      setError(e?.message || 'Không thể tải dữ liệu tìm kiếm địa điểm.');
      if (queryText.trim()) {
        setSelected({
          id: 'offline-query',
          source: 'MAPS_QUERY_FALLBACK',
          name: queryText.trim(),
          province: 'Việt Nam',
          category: 'Tìm kiếm trực tiếp',
          address: queryText.trim(),
          shortDescription: 'Chế độ tìm kiếm trực tiếp trên Google Maps theo từ khóa bạn đã nhập.',
          latitude: null,
          longitude: null,
          verificationStatus: 'UNVERIFIED',
          googleMapsUrl: mapSearchUrl(queryText.trim()),
          directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(queryText.trim())}`,
          attribution: 'Google Maps Search',
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      runSearch(activeQuery, category);
    }, 250);
    return () => clearTimeout(timer);
  }, [activeQuery, category, runSearch]);

  function handleSubmit(e) {
    e.preventDefault();
    setActiveQuery(inputQuery.trim());
  }

  function handleSuggestion(text) {
    setInputQuery(text);
    setActiveQuery(text);
  }

  function handleClear() {
    setInputQuery('');
    setActiveQuery('');
    setCategory('ALL');
  }

  const dbResults = searchData?.databaseResults || [];
  const extResults = searchData?.externalResults || [];

  return (
    <>
      <main className="w-full max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-gutter-lg flex flex-col gap-5 tm-fade-in">
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h1 className="font-headline text-headline-md text-on-surface">Bản đồ & Tìm kiếm địa điểm Việt Nam</h1>
            <p className="text-xs text-on-surface-muted mt-0.5">
              Tìm kiếm cả địa điểm trong cơ sở dữ liệu TripMate lẫn bất kỳ địa danh, di tích, khách sạn, nhà hàng nào trên toàn quốc (có dấu hoặc không dấu).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link href={inWorkspace ? '/app/explore' : '/explore'} className="px-3.5 py-2 rounded-lg border border-border bg-surface text-xs font-label hover:border-primary transition-colors">
              Xem danh sách Explore
            </Link>
            <Link href={inWorkspace ? '/app/ai-planner' : '/ai-planner'} className="px-3.5 py-2 rounded-lg bg-primary text-on-primary text-xs font-label font-semibold hover:bg-primary-hover transition-colors">
              Lập lịch trình AI
            </Link>
          </div>
        </section>

        {/* Search Bar + Quick Suggestions */}
        <section className="rounded-xl border border-border bg-surface p-4 shadow-sm flex flex-col gap-3">
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <span className="material-symbols-outlined text-[18px] text-on-surface-muted absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true">
                search
              </span>
              <input
                type="text"
                value={inputQuery}
                onChange={e => {
                  setInputQuery(e.target.value);
                  if (!e.target.value.trim()) setActiveQuery('');
                }}
                placeholder="Nhập bất kỳ địa điểm nào (VD: Đài tưởng niệm Tuyên Quang, Chùa Một Cột, Hồ Tuyền Lâm)…"
                aria-label="Tìm kiếm địa điểm trên bản đồ"
                className="w-full rounded-lg border border-border bg-background pl-9 pr-9 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
              />
              {inputQuery && (
                <button
                  type="button"
                  onClick={handleClear}
                  aria-label="Xóa từ khóa tìm kiếm"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-muted hover:text-on-surface"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              )}
            </div>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              aria-label="Lọc theo danh mục"
              className="rounded-lg border border-border bg-background px-3 py-2.5 text-xs text-on-surface"
            >
              <option value="ALL">Tất cả danh mục (DB)</option>
              {categories.map(c => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-primary text-on-primary text-xs font-label font-semibold hover:bg-primary-hover transition-colors shrink-0"
            >
              Tìm kiếm
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="text-on-surface-muted mr-1">Gợi ý nhanh:</span>
            {QUICK_SUGGESTIONS.map(item => (
              <button
                key={item}
                type="button"
                onClick={() => handleSuggestion(item)}
                className="px-2.5 py-1 rounded-full border border-border bg-background hover:border-primary hover:text-primary transition-colors"
              >
                {item}
              </button>
            ))}
          </div>

          {searchData?.providerNotice && (
            <p className="text-[11px] text-on-surface-muted flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[14px] text-primary">info</span>
              <span>{searchData.providerNotice}</span>
            </p>
          )}
        </section>

        {error && (
          <div role="alert" className="rounded-xl border border-warning bg-warning/10 px-4 py-3 text-xs text-on-surface">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Result List */}
          <aside className="lg:col-span-5 rounded-xl border border-border bg-surface p-4 shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between text-xs">
              <strong className="font-title text-on-surface">
                Kết quả tìm kiếm ({dbResults.length + extResults.length})
              </strong>
              {loading && <span className="text-primary animate-pulse">Đang tìm…</span>}
            </div>

            <div className="flex flex-col gap-2 max-h-[520px] overflow-y-auto pr-1">
              {extResults.length > 0 && (
                <div className="flex flex-col gap-2">
                  <span className="text-[11px] font-label uppercase tracking-wider text-primary">
                    Địa điểm mở rộng ({extResults.length})
                  </span>
                  {extResults.map(d => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setSelected(d)}
                      className={`p-3 rounded-lg border text-left transition-all ${
                        selected?.id === d.id
                          ? 'border-primary bg-secondary/70 shadow-sm'
                          : 'border-border bg-background hover:border-primary'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="text-primary font-label truncate">{d.province}</span>
                        <span className="px-1.5 py-0.5 rounded bg-secondary text-primary text-[10px] shrink-0">
                          {d.attribution || 'Mở rộng'}
                        </span>
                      </div>
                      <strong className="font-title text-sm text-on-surface block mt-0.5">{d.name}</strong>
                      {d.address && <p className="text-[11px] text-on-surface-muted line-clamp-1 mt-0.5">{d.address}</p>}
                    </button>
                  ))}
                </div>
              )}

              {dbResults.length > 0 && (
                <div className="flex flex-col gap-2 mt-1">
                  <span className="text-[11px] font-label uppercase tracking-wider text-on-surface-muted">
                    Cơ sở dữ liệu TripMate ({dbResults.length})
                  </span>
                  {dbResults.map(d => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setSelected(d)}
                      className={`p-2.5 rounded-lg border text-left transition-all flex items-center gap-3 ${
                        selected?.id === d.id
                          ? 'border-primary bg-secondary/70 shadow-sm'
                          : 'border-border bg-background hover:border-primary'
                      }`}
                    >
                      <TravelImage
                        slug={d.slug}
                        province={d.province}
                        name={d.name}
                        category={d.category}
                        imageUrl={d.imageUrl}
                        aspectClass="w-14 h-14 shrink-0 rounded-md"
                        hoverZoom={false}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="text-primary font-label truncate">{d.province}</span>
                          <span className="text-on-surface-muted shrink-0">{d.category}</span>
                        </div>
                        <strong className="font-title text-sm text-on-surface block truncate">{d.name}</strong>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {!loading && dbResults.length === 0 && extResults.length === 0 && activeQuery && (
                <div className="rounded-lg border border-dashed border-primary/50 bg-secondary/40 p-4 text-xs flex flex-col gap-2">
                  <strong className="text-on-surface">Tìm trực tiếp “{activeQuery}” trên Google Maps</strong>
                  <p className="text-on-surface-muted">
                    Từ khóa chưa có trong 35 địa điểm mẫu. Bản đồ bên phải đã tự động chuyển sang tìm kiếm trực tiếp cho địa điểm này.
                  </p>
                  <a
                    href={mapSearchUrl(activeQuery)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-label text-primary hover:underline w-fit"
                  >
                    Mở trực tiếp trên Google Maps ↗
                  </a>
                </div>
              )}
            </div>
          </aside>

          {/* Interactive Map + Selected Place Detail */}
          <section className="lg:col-span-7 flex flex-col gap-4">
            <AiItineraryMap
              activity={
                selected
                  ? {
                      title: selected.name,
                      placeName: selected.name,
                      address: selected.address,
                      latitude: selected.latitude,
                      longitude: selected.longitude,
                      verificationStatus: selected.verificationStatus,
                    }
                  : null
              }
              destination={selected?.province || 'Việt Nam'}
              searchQuery={activeQuery}
              heightClass="h-[360px]"
            />

            {selected && (
              <div className="rounded-xl border border-border bg-surface p-5 shadow-sm flex flex-col gap-3 tm-slide-up">
                <div className="flex flex-col sm:flex-row gap-4">
                  <TravelImage
                    slug={selected.slug}
                    province={selected.province}
                    name={selected.name}
                    category={selected.category}
                    imageUrl={selected.imageUrl}
                    aspectClass="w-full sm:w-40 aspect-[16/10] sm:aspect-[4/3] rounded-lg shrink-0"
                  />
                  <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="px-2 py-0.5 rounded-full bg-secondary text-primary font-label">
                        {selected.province || 'Việt Nam'}
                      </span>
                      <span className="text-on-surface-muted">{selected.attribution || selected.source}</span>
                    </div>
                    <h2 className="font-headline text-title-lg text-on-surface">{selected.name}</h2>
                    {selected.address && (
                      <p className="text-xs text-on-surface-muted">{selected.address}</p>
                    )}
                    <p className="text-xs text-on-surface-muted">{selected.shortDescription}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-3 border-t border-border text-xs">
                  {selected.slug && (
                    <Link
                      href={`/explore/${selected.slug}`}
                      className="px-3.5 py-2 rounded-md bg-primary text-on-primary font-label font-semibold hover:bg-primary-hover transition-colors"
                    >
                      Xem chi tiết
                    </Link>
                  )}
                  <a
                    href={selected.directionsUrl || `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(selected.name)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-md border border-border bg-background font-label hover:border-primary transition-colors"
                  >
                    Chỉ đường Google Maps ↗
                  </a>
                  <a
                    href={selected.googleMapsUrl || mapSearchUrl(`${selected.name}, ${selected.province}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-md border border-border bg-background font-label hover:border-primary transition-colors"
                  >
                    Mở trên Google Maps
                  </a>
                  <Link
                    href={`${inWorkspace ? '/app/ai-planner' : '/ai-planner'}?destination=${encodeURIComponent(selected.province || selected.name)}`}
                    className="px-3.5 py-2 rounded-md border border-primary/50 text-primary font-label hover:bg-secondary/50 transition-colors"
                  >
                    Lập lịch trình AI đến đây
                  </Link>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
}
