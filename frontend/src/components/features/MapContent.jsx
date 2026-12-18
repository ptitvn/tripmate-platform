'use client';
import { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import AiItineraryMap from '@/components/ai/AiItineraryMap';
import TravelImage from '@/components/ui/TravelImage';
import { useAuth } from '@/context/AuthContext';
import { errorText, mapSearchUrl } from '@/lib/api';
import {
  addFavorite,
  getDestinationCategories,
  listFavoriteSlugs,
  removeFavorite,
  searchGlobalPlaces,
} from '@/services/explore.service';
import { addTripActivity, listWorkspaceTrips } from '@/services/trip-management.service';

const QUICK_SUGGESTIONS = [
  'Đài tưởng niệm Tuyên Quang',
  'Hồ Hoàn Kiếm',
  'Hồ Tuyền Lâm',
  'Phố cổ Hội An',
  'Bến Ninh Kiều',
  'Đại Nội Huế',
];

function MapContentInner({ inWorkspace = false } = {}) {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlQ = searchParams.get('q') || '';
  const urlCategory = searchParams.get('category') || 'ALL';

  const [inputQuery, setInputQuery] = useState(urlQ);
  const [activeQuery, setActiveQuery] = useState(urlQ);
  const [category, setCategory] = useState(urlCategory);
  const [categories, setCategories] = useState([]);
  const [searchData, setSearchData] = useState(null);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mobilePane, setMobilePane] = useState('map'); // 'list' | 'map'

  // Favorites & Quick Add to Trip
  const [favSlugs, setFavSlugs] = useState([]);
  const [trips, setTrips] = useState([]);
  const [selectedTripId, setSelectedTripId] = useState('');
  const [showAddTrip, setShowAddTrip] = useState(false);
  const [addingTrip, setAddingTrip] = useState(false);
  const [actionBanner, setActionBanner] = useState('');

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

  useEffect(() => {
    if (!user) return;
    let active = true;
    Promise.all([
      listFavoriteSlugs().catch(() => []),
      listWorkspaceTrips({ filter: 'ALL' }).catch(() => []),
    ]).then(([slugs, tripList]) => {
      if (!active) return;
      setFavSlugs(slugs);
      const editable = (Array.isArray(tripList) ? tripList : []).filter(t => t.myRole === 'OWNER' || t.myRole === 'EDITOR');
      setTrips(editable);
      if (editable.length > 0) setSelectedTripId(prev => prev || String(editable[0].id));
    });
    return () => {
      active = false;
    };
  }, [user]);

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
            'Địa điểm chưa có bản ghi trong danh mục 35 địa danh mẫu. Bản đồ đang định vị trực tiếp theo từ khóa trên Google Maps.',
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
          shortDescription: 'Đang hiển thị tìm kiếm trực tiếp trên Google Maps theo từ khóa bạn đã nhập.',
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

  const urlSig = `${urlQ}|${urlCategory}`;
  const [prevUrlSig, setPrevUrlSig] = useState(urlSig);
  if (prevUrlSig !== urlSig) {
    setPrevUrlSig(urlSig);
    setInputQuery(urlQ);
    setActiveQuery(urlQ);
    setCategory(urlCategory);
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      runSearch(activeQuery, category);
    }, 250);
    return () => clearTimeout(timer);
  }, [activeQuery, category, runSearch]);

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = inputQuery.trim();
    setActiveQuery(trimmed);
    const params = new URLSearchParams();
    if (trimmed) params.set('q', trimmed);
    if (category && category !== 'ALL') params.set('category', category);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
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
      setFavSlugs(prev);
      setError(errorText(e));
    }
  }

  async function handleAddSelectedToTrip() {
    if (!selected || !selectedTripId || addingTrip) return;
    setAddingTrip(true);
    setError('');
    setActionBanner('');
    try {
      await addTripActivity(Number(selectedTripId), 1, {
        title: `Ghé thăm ${selected.name}`,
        category: selected.category || 'Tham quan',
        placeName: selected.name,
        address: selected.address || selected.province || 'Việt Nam',
        description: selected.shortDescription || '',
        startTime: '09:00',
        endTime: '11:00',
        estimatedCost: 0,
      });
      setActionBanner(`Đã thêm "${selected.name}" vào chuyến đi.`);
      setShowAddTrip(false);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setAddingTrip(false);
    }
  }

  const dbResults = searchData?.databaseResults || [];
  const extResults = searchData?.externalResults || [];
  const totalCount = dbResults.length + extResults.length;
  const exploreHref = inWorkspace ? '/app/explore' : '/explore';
  const plannerHref = inWorkspace ? '/app/ai-planner' : '/ai-planner';

  return (
    <main className={`w-full mx-auto ${inWorkspace ? 'max-w-[1440px] px-4 sm:px-6 py-4' : 'max-w-[1360px] px-4 sm:px-6 lg:px-8 py-6'} flex flex-col gap-4 tm-tab-panel`}>
      {/* Compact Header */}
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#C5A46D]">
            Bản đồ tương tác
          </span>
          <h1 className="font-headline text-xl sm:text-2xl font-extrabold text-[#142D29]">
            Bản đồ & Tìm kiếm địa điểm Việt Nam
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={exploreHref}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#E2E8F0] bg-white hover:border-[#087F73] text-xs font-label font-semibold text-[#142D29] transition-colors"
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">explore</span>
            <span>Khám phá</span>
          </Link>
          <Link
            href={plannerHref}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#103D35] hover:bg-[#087F73] text-white text-xs font-label font-semibold transition-colors"
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">auto_awesome</span>
            <span>Lập lịch trình AI</span>
          </Link>
        </div>
      </section>

      {actionBanner && (
        <div role="status" className="rounded-xl border border-[#087F73]/30 bg-[#DCEDE5]/60 px-4 py-2.5 text-xs text-[#103D35] font-medium flex items-center justify-between">
          <span>{actionBanner}</span>
          <button type="button" onClick={() => setActionBanner('')} className="font-bold">×</button>
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-900 flex items-center justify-between">
          <span>{error}</span>
          <button type="button" onClick={() => setError('')} className="font-bold">×</button>
        </div>
      )}

      {/* Mobile Pane Toggle (UI-509) */}
      <div className="flex lg:hidden rounded-full border border-[#E2E8F0] bg-[#F8F7F3] p-1">
        <button
          type="button"
          onClick={() => setMobilePane('list')}
          className={`flex-1 py-2 rounded-full text-xs font-label font-semibold transition-all ${
            mobilePane === 'list' ? 'bg-[#103D35] text-white' : 'text-[#64748B]'
          }`}
        >
          Danh sách ({totalCount})
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('map')}
          className={`flex-1 py-2 rounded-full text-xs font-label font-semibold transition-all ${
            mobilePane === 'map' ? 'bg-[#103D35] text-white' : 'text-[#64748B]'
          }`}
        >
          Bản đồ
        </button>
      </div>

      {/* Desktop Two-Pane Layout (Left 360px Panel + Right Remaining Map Space — UI-504) */}
      <div className="flex flex-col lg:flex-row gap-5 items-stretch">
        {/* LEFT PANE: Search + Filter + Results List (360px on Desktop) */}
        <aside
          className={`w-full lg:w-[360px] shrink-0 rounded-[22px] border border-[#E2E8F0] bg-white p-4 shadow-[0_8px_28px_-14px_rgba(16,61,53,0.1)] flex flex-col gap-3.5 ${
            mobilePane === 'list' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          <form onSubmit={handleSubmit} className="flex flex-col gap-2">
            <div className="relative flex items-center">
              <span className="material-symbols-outlined text-[18px] text-[#087F73] absolute left-3" aria-hidden="true">
                search
              </span>
              <input
                type="text"
                value={inputQuery}
                onChange={e => {
                  setInputQuery(e.target.value);
                  if (!e.target.value.trim()) setActiveQuery('');
                }}
                placeholder="Tìm địa điểm (có dấu hoặc không dấu)…"
                aria-label="Tìm kiếm địa điểm trên bản đồ"
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] pl-9 pr-9 py-2.5 text-xs sm:text-sm text-[#142D29] focus:border-[#087F73] focus:bg-white"
              />
              {inputQuery && (
                <button
                  type="button"
                  onClick={handleClear}
                  aria-label="Xóa từ khóa tìm kiếm"
                  className="absolute right-2.5 text-[#64748B] hover:text-[#142D29]"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                aria-label="Lọc theo danh mục"
                className="flex-1 rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3 py-2 text-xs text-[#142D29]"
              >
                <option value="ALL">Tất cả danh mục</option>
                {categories.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#103D35] hover:bg-[#087F73] text-white text-xs font-label font-semibold transition-colors shrink-0"
              >
                Tìm
              </button>
            </div>
          </form>

          {/* Quick Suggestions */}
          <div className="flex flex-wrap gap-1.5 text-[11px]">
            {QUICK_SUGGESTIONS.map(item => (
              <button
                key={item}
                type="button"
                onClick={() => handleSuggestion(item)}
                className={`px-2.5 py-1 rounded-full border transition-colors ${
                  activeQuery === item
                    ? 'border-[#103D35] bg-[#103D35] text-white'
                    : 'border-[#E2E8F0] bg-[#F8F7F3] text-[#64748B] hover:border-[#087F73] hover:text-[#142D29]'
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          {searchData?.providerNotice && (
            <p className="text-[11px] text-[#64748B] bg-[#F8F7F3] rounded-xl px-3 py-2 border border-[#E2E8F0] leading-relaxed">
              {searchData.providerNotice}
            </p>
          )}

          <div className="flex items-center justify-between text-xs pt-1 border-t border-[#E2E8F0]">
            <strong className="font-headline text-[#142D29] tm-num">Kết quả ({totalCount})</strong>
            {loading && <span className="text-[#087F73] animate-pulse font-label">Đang tìm…</span>}
          </div>

          {/* Scrollable List */}
          <div className="flex flex-col gap-2 max-h-[520px] overflow-y-auto pr-1 tm-scroll-thin">
            {extResults.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-label font-semibold uppercase tracking-wider text-[#087F73]">
                  Địa điểm mở rộng ({extResults.length})
                </span>
                {extResults.map(d => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => { setSelected(d); setMobilePane('map'); }}
                    className={`p-3 rounded-xl border-2 text-left transition-all ${
                      selected?.id === d.id
                        ? 'border-[#103D35] bg-[#DCEDE5]/45'
                        : 'border-[#E2E8F0] bg-[#F8F7F3]/50 hover:border-[#087F73]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="text-[#087F73] font-label font-semibold truncate">{d.province}</span>
                      <span className="px-2 py-0.5 rounded-full bg-white text-[#64748B] text-[10px] shrink-0">
                        {d.attribution || 'Mở rộng'}
                      </span>
                    </div>
                    <strong className="font-headline text-sm font-bold text-[#142D29] block mt-0.5">{d.name}</strong>
                    {d.address && <p className="text-[11px] text-[#64748B] line-clamp-1 mt-0.5">{d.address}</p>}
                  </button>
                ))}
              </div>
            )}

            {dbResults.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-label font-semibold uppercase tracking-wider text-[#64748B]">
                  Danh mục TripMate ({dbResults.length})
                </span>
                {dbResults.map(d => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => { setSelected(d); setMobilePane('map'); }}
                    className={`p-2.5 rounded-xl border-2 text-left transition-all flex items-center gap-3 ${
                      selected?.id === d.id
                        ? 'border-[#103D35] bg-[#DCEDE5]/45'
                        : 'border-[#E2E8F0] bg-[#F8F7F3]/50 hover:border-[#087F73]/50'
                    }`}
                  >
                    <TravelImage
                      slug={d.slug}
                      province={d.province}
                      name={d.name}
                      imageUrl={d.imageUrl}
                      aspectClass="w-14 h-14 shrink-0 rounded-lg"
                      hoverZoom={false}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="text-[#087F73] font-label font-semibold truncate">{d.province}</span>
                        <span className="text-[#64748B] shrink-0">{d.category}</span>
                      </div>
                      <strong className="font-headline text-sm font-bold text-[#142D29] block truncate">{d.name}</strong>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {!loading && dbResults.length === 0 && extResults.length === 0 && activeQuery && (
              <div className="rounded-xl border border-dashed border-[#087F73]/50 bg-[#DCEDE5]/35 p-4 text-xs flex flex-col gap-2">
                <strong className="text-[#142D29]">Tìm trực tiếp “{activeQuery}” trên Google Maps</strong>
                <p className="text-[#64748B]">
                  Địa điểm này chưa có trong danh mục 35 địa danh mẫu của TripMate. Bản đồ bên cạnh đã tự động định vị theo từ khóa bạn nhập.
                </p>
                <a
                  href={mapSearchUrl(activeQuery)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-label font-semibold text-[#087F73] hover:underline w-fit"
                >
                  Mở trên Google Maps ↗
                </a>
              </div>
            )}
          </div>
        </aside>

        {/* RIGHT PANE: Full Remaining Map + Selected Place Bar */}
        <section
          className={`flex-1 min-w-0 flex flex-col gap-4 ${
            mobilePane === 'map' ? 'flex' : 'hidden lg:flex'
          }`}
        >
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
            heightClass="h-[440px] lg:h-[480px]"
          />

          {selected && (
            <div className="rounded-[22px] border border-[#E2E8F0] bg-white p-5 shadow-[0_8px_24px_-14px_rgba(16,61,53,0.1)] flex flex-col gap-3.5 tm-tab-panel">
              <div className="flex flex-col sm:flex-row gap-4">
                {selected.slug && (
                  <TravelImage
                    slug={selected.slug}
                    province={selected.province}
                    name={selected.name}
                    imageUrl={selected.imageUrl}
                    aspectClass="w-full sm:w-40 aspect-[16/10] sm:aspect-[4/3] rounded-xl shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#DCEDE5] text-[#103D35] font-label font-semibold">
                      {selected.province || 'Việt Nam'}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F8F7F3] border border-[#E2E8F0] text-[#64748B]">
                      {selected.attribution || selected.source}
                    </span>
                  </div>
                  <h2 className="font-headline text-lg font-bold text-[#142D29]">{selected.name}</h2>
                  {selected.address && <p className="text-xs text-[#64748B]">{selected.address}</p>}
                  {selected.shortDescription && (
                    <p className="text-xs sm:text-sm text-[#64748B] line-clamp-2">{selected.shortDescription}</p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#E2E8F0] text-xs">
                {selected.slug && (
                  <button
                    type="button"
                    onClick={() => handleToggleFavorite(selected.slug)}
                    className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full border font-label font-semibold transition-colors ${
                      favSlugs.includes(selected.slug)
                        ? 'border-rose-300 bg-rose-50 text-rose-600'
                        : 'border-[#E2E8F0] bg-white text-[#142D29] hover:border-rose-300'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                      {favSlugs.includes(selected.slug) ? 'favorite' : 'favorite_border'}
                    </span>
                    <span>{favSlugs.includes(selected.slug) ? 'Đã thích' : 'Yêu thích'}</span>
                  </button>
                )}
                {user && (
                  <button
                    type="button"
                    onClick={() => setShowAddTrip(v => !v)}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full border border-[#087F73] bg-[#DCEDE5]/50 text-[#103D35] font-label font-semibold hover:bg-[#DCEDE5] transition-colors"
                  >
                    <span className="material-symbols-outlined text-[15px]" aria-hidden="true">add_circle</span>
                    <span>Thêm vào chuyến đi</span>
                  </button>
                )}
                {selected.slug && (
                  <Link
                    href={inWorkspace ? `/explore/${selected.slug}?from=workspace&source=map` : `/explore/${selected.slug}`}
                    className="px-3.5 py-1.5 rounded-full border border-[#E2E8F0] bg-white hover:border-[#087F73] font-label font-semibold text-[#142D29]"
                  >
                    Xem chi tiết
                  </Link>
                )}
                <Link
                  href={`${plannerHref}?destination=${encodeURIComponent(selected.province || selected.name)}`}
                  className="px-4 py-1.5 rounded-full bg-[#103D35] hover:bg-[#087F73] text-white font-label font-semibold transition-colors"
                >
                  Lập lịch AI
                </Link>
              </div>

              {showAddTrip && user && (
                <div className="rounded-xl border border-[#087F73]/30 bg-[#F8F7F3] p-3 flex flex-col sm:flex-row gap-2.5 tm-tab-panel">
                  <select
                    value={selectedTripId}
                    onChange={e => setSelectedTripId(e.target.value)}
                    className="flex-1 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#142D29]"
                  >
                    {trips.length === 0 && <option value="">Chưa có chuyến đi nào</option>}
                    {trips.map(t => (
                      <option key={t.id} value={t.id}>{t.title} ({t.destination})</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={addingTrip || !selectedTripId}
                    onClick={handleAddSelectedToTrip}
                    className="px-4 py-2 rounded-full bg-[#087F73] hover:bg-[#06665D] text-white text-xs font-label font-semibold disabled:opacity-50"
                  >
                    {addingTrip ? 'Đang thêm…' : 'Lưu vào chuyến đi'}
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default function MapContent(props) {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-[#64748B]">Đang tải bản đồ du lịch…</div>}>
      <MapContentInner {...props} />
    </Suspense>
  );
}
