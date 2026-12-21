'use client';
import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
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

const BUDGET_PRESETS = [
  ['', 'Mọi mức chi phí'],
  ['0', 'Miễn phí'],
  ['150000', 'Dưới 150.000 ₫'],
  ['500000', 'Dưới 500.000 ₫'],
  ['1000000', 'Dưới 1.000.000 ₫'],
];

function ExploreContentInner({ inWorkspace = false } = {}) {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlQ = searchParams.get('q') || '';
  const urlCategory = searchParams.get('category') || 'ALL';
  const urlProvince = searchParams.get('province') || 'ALL';
  const urlRegion = searchParams.get('region') || 'ALL';
  const urlMaxBudget = searchParams.get('maxBudget') || '';
  const urlSort = searchParams.get('sort') || 'name';
  const urlPageRaw = Number.parseInt(searchParams.get('page') || '1', 10);
  const urlPage = Number.isFinite(urlPageRaw) && urlPageRaw > 1 ? urlPageRaw - 1 : 0;

  const [query, setQuery] = useState(urlQ);
  const [debouncedQuery, setDebouncedQuery] = useState(urlQ);
  const [category, setCategory] = useState(urlCategory);
  const [province, setProvince] = useState(urlProvince);
  const [region, setRegion] = useState(urlRegion);
  const [maxBudget, setMaxBudget] = useState(urlMaxBudget);
  const [sort, setSort] = useState(urlSort);
  const [page, setPage] = useState(urlPage);
  const [viewMode, setViewMode] = useState(() => {
    if (typeof window === 'undefined') return 'grid';
    try {
      const saved = window.sessionStorage.getItem('tripmate:explore-view');
      return saved === 'list' ? 'list' : 'grid';
    } catch {
      return 'grid';
    }
  });

  useEffect(() => {
    try {
      window.sessionStorage.setItem('tripmate:explore-view', viewMode);
    } catch {
      // ignore storage errors
    }
  }, [viewMode]);

  const [categories, setCategories] = useState([]);
  const [provinces, setProvinces] = useState([]);
  const [result, setResult] = useState({ items: [], page: 0, totalItems: 0, totalPages: 1 });
  const [favSlugs, setFavSlugs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const urlSig = `${urlQ}|${urlCategory}|${urlProvince}|${urlRegion}|${urlMaxBudget}|${urlSort}|${urlPage}`;
  const [prevUrlSig, setPrevUrlSig] = useState(urlSig);
  if (prevUrlSig !== urlSig) {
    setPrevUrlSig(urlSig);
    setQuery(urlQ);
    setDebouncedQuery(urlQ);
    setCategory(urlCategory);
    setProvince(urlProvince);
    setRegion(urlRegion);
    setMaxBudget(urlMaxBudget);
    setSort(urlSort);
    setPage(urlPage);
  }

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('tripmate:explore-query-changed', { detail: { q: urlQ } }));
    }
  }, [urlQ]);

  useEffect(() => {
    if (query === debouncedQuery) return undefined;
    const t = setTimeout(() => {
      setDebouncedQuery(query);
      setPage(0);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('tripmate:explore-query-changed', { detail: { q: query } }));
      }
    }, 300);
    return () => clearTimeout(t);
  }, [query, debouncedQuery]);

  // Keep URL query params (including page) synced with active filters so reload & Back preserve exact state
  useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedQuery.trim()) params.set('q', debouncedQuery.trim());
    if (category && category !== 'ALL') params.set('category', category);
    if (province && province !== 'ALL') params.set('province', province);
    if (region && region !== 'ALL') params.set('region', region);
    if (maxBudget !== '') params.set('maxBudget', maxBudget);
    if (sort && sort !== 'name') params.set('sort', sort);
    if (page > 0) params.set('page', String(page + 1));

    const nextQs = params.toString();
    const curParams = new URLSearchParams();
    if (urlQ.trim()) curParams.set('q', urlQ.trim());
    if (urlCategory && urlCategory !== 'ALL') curParams.set('category', urlCategory);
    if (urlProvince && urlProvince !== 'ALL') curParams.set('province', urlProvince);
    if (urlRegion && urlRegion !== 'ALL') curParams.set('region', urlRegion);
    if (urlMaxBudget !== '') curParams.set('maxBudget', urlMaxBudget);
    if (urlSort && urlSort !== 'name') curParams.set('sort', urlSort);
    if (urlPage > 0) curParams.set('page', String(urlPage + 1));

    if (nextQs !== curParams.toString()) {
      router.replace(nextQs ? `${pathname}?${nextQs}` : pathname, { scroll: false });
    }
  }, [debouncedQuery, category, province, region, maxBudget, sort, page, urlQ, urlCategory, urlProvince, urlRegion, urlMaxBudget, urlSort, urlPage, pathname, router]);

  // Restore scroll position when returning from destination detail page
  useEffect(() => {
    if (loading || typeof window === 'undefined') return;
    try {
      const raw = window.sessionStorage.getItem('tripmate:explore-scroll');
      if (!raw) return;
      const saved = JSON.parse(raw);
      const currentUrl = `${window.location.pathname}${window.location.search}`;
      if (saved && saved.restore && saved.path === currentUrl && Number.isFinite(saved.scrollY)) {
        window.sessionStorage.removeItem('tripmate:explore-scroll');
        requestAnimationFrame(() => {
          window.scrollTo({ top: saved.scrollY, behavior: 'auto' });
        });
      }
    } catch {
      // ignore storage errors
    }
  }, [loading, result.items.length]);

  function rememberExploreScroll() {
    if (typeof window === 'undefined') return;
    try {
      const currentUrl = `${window.location.pathname}${window.location.search}`;
      window.sessionStorage.setItem(
        'tripmate:explore-scroll',
        JSON.stringify({ path: currentUrl, scrollY: window.scrollY, restore: true })
      );
    } catch {
      // ignore storage errors
    }
  }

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
    searchDestinations({ q: debouncedQuery, category, province, region, maxBudget, sort, page, size: 12 })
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
  }, [debouncedQuery, category, province, region, maxBudget, sort, page]);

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

  const hasFilters = Boolean(query.trim() || category !== 'ALL' || province !== 'ALL' || region !== 'ALL' || maxBudget !== '');
  const mapBase = inWorkspace ? '/app/map' : '/map';
  const mapHref = query.trim() ? `${mapBase}?q=${encodeURIComponent(query.trim())}` : mapBase;
  const plannerBase = inWorkspace ? '/app/ai-planner' : '/ai-planner';

  function clearFilters() {
    setQuery('');
    setDebouncedQuery('');
    setCategory('ALL');
    setProvince('ALL');
    setRegion('ALL');
    setMaxBudget('');
    setSort('name');
    setPage(0);
  }

  return (
    <main className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 flex flex-col gap-6 tm-tab-panel">
      {/* Editorial Hero Banner (UI-501) */}
      <section className="relative rounded-[26px] overflow-hidden bg-[#103D35] text-white shadow-[0_16px_42px_-16px_rgba(16,61,53,0.4)]">
        <img
          src="/images/destinations/ha-long/vinh-ha-long.webp"
          alt="Vịnh Hạ Long — Khám phá Việt Nam"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#103D35]/95 via-[#103D35]/80 to-[#087F73]/55" />

        <div className="relative z-10 p-6 sm:p-8 lg:p-10 flex flex-col gap-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-[11px] font-label font-semibold uppercase tracking-[0.14em] text-[#E5C992]">
                Khám phá Việt Nam • Ảnh địa danh xác minh
              </span>
              <h1 className="font-headline text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight mt-2.5">
                Khám phá điểm đến tiếp theo của bạn
              </h1>
              <p className="text-xs sm:text-sm text-white/85 mt-2 leading-relaxed">
                Tìm những địa điểm phù hợp với sở thích, ngân sách và phong cách du lịch của bạn.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                href={mapHref}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white text-xs font-label font-semibold transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">map</span>
                <span>Mở bản đồ</span>
              </Link>
              <Link
                href={plannerBase}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#087F73] hover:bg-[#06665D] text-white text-xs font-label font-bold shadow-md transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">auto_awesome</span>
                <span>Lập lịch trình bằng AI</span>
              </Link>
            </div>
          </div>

          {/* Integrated Large Search Bar */}
          <div className="rounded-2xl bg-white p-2 sm:p-2.5 shadow-lg flex flex-col md:flex-row items-stretch md:items-center gap-2 text-[#142D29]">
            <div className="relative flex-1 flex items-center">
              <span className="material-symbols-outlined text-[20px] text-[#087F73] absolute left-3.5" aria-hidden="true">
                search
              </span>
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Tìm địa danh, tỉnh thành (ví dụ: Đà Lạt, Phố cổ Hội An, Vịnh Hạ Long)…"
                aria-label="Tìm kiếm địa điểm du lịch"
                className="w-full border-0 bg-transparent pl-11 pr-9 py-2.5 text-sm text-[#142D29] placeholder:text-[#64748B] focus:ring-0"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Xóa từ khóa"
                  className="absolute right-2.5 text-[#64748B] hover:text-[#142D29]"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              )}
            </div>
            <div className="hidden md:block w-px h-7 bg-[#E2E8F0]" />
            <select
              value={province}
              onChange={e => { setProvince(e.target.value); setPage(0); }}
              aria-label="Lọc theo tỉnh thành"
              className="border-0 bg-[#F8F7F3] md:bg-transparent rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#142D29] focus:ring-0 md:w-48"
            >
              <option value="ALL">Tất cả tỉnh / thành</option>
              {provinces.map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <div className="hidden md:block w-px h-7 bg-[#E2E8F0]" />
            <select
              value={maxBudget}
              onChange={e => { setMaxBudget(e.target.value); setPage(0); }}
              aria-label="Lọc theo chi phí tham khảo"
              className="border-0 bg-[#F8F7F3] md:bg-transparent rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#142D29] focus:ring-0 md:w-44"
            >
              {BUDGET_PRESETS.map(([val, label]) => (
                <option key={val || 'all'} value={val}>{label}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {error && (
        <div role="alert" className="rounded-xl border border-error bg-error-container px-4 py-3 text-xs text-on-error-container flex items-center justify-between gap-2">
          <span>{error}</span>
          <button type="button" onClick={() => setError('')} className="font-bold">×</button>
        </div>
      )}

      {/* Compact Experience Category Pills + Secondary Filters */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 tm-scroll-thin">
          <button
            type="button"
            onClick={() => { setCategory('ALL'); setPage(0); }}
            className={`px-4 py-2 rounded-full text-xs font-label font-semibold shrink-0 border transition-all ${
              category === 'ALL'
                ? 'bg-[#103D35] text-white border-[#103D35] shadow-xs'
                : 'bg-white text-[#64748B] border-[#E2E8F0] hover:border-[#087F73] hover:text-[#142D29]'
            }`}
          >
            Tất cả trải nghiệm
          </button>
          {categories.map(c => (
            <button
              key={c}
              type="button"
              onClick={() => { setCategory(c); setPage(0); }}
              className={`px-4 py-2 rounded-full text-xs font-label font-semibold shrink-0 border transition-all ${
                category === c
                  ? 'bg-[#103D35] text-white border-[#103D35] shadow-xs'
                  : 'bg-white text-[#64748B] border-[#E2E8F0] hover:border-[#087F73] hover:text-[#142D29]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Results Count + Region / Sort / View Mode Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#64748B]">
            <span>
              Hiển thị <strong className="text-[#142D29] tm-num">{result.totalItems}</strong> địa điểm thực tế
            </span>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#DCEDE5] text-[#103D35] font-label font-semibold hover:bg-[#087F73] hover:text-white transition-colors"
              >
                <span>Xóa bộ lọc</span>
                <span aria-hidden="true">×</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={region}
              onChange={e => { setRegion(e.target.value); setPage(0); }}
              aria-label="Lọc theo vùng miền"
              className="rounded-full border border-[#E2E8F0] bg-white px-3.5 py-1.5 text-xs text-[#142D29] font-medium"
            >
              <option value="ALL">Cả nước</option>
              <option value="Miền Bắc">Miền Bắc</option>
              <option value="Miền Trung">Miền Trung</option>
              <option value="Miền Nam">Miền Nam</option>
            </select>
            <select
              value={sort}
              onChange={e => setSort(e.target.value)}
              aria-label="Sắp xếp kết quả"
              className="rounded-full border border-[#E2E8F0] bg-white px-3.5 py-1.5 text-xs text-[#142D29] font-medium"
            >
              <option value="name">Sắp xếp: Tên A–Z</option>
              <option value="cost_asc">Chi phí tham khảo tăng dần</option>
              <option value="cost_desc">Chi phí tham khảo giảm dần</option>
              <option value="duration">Thời lượng ngắn nhất</option>
            </select>
            <div className="inline-flex rounded-full border border-[#E2E8F0] bg-[#F8F7F3] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-label font-semibold transition-all ${
                  viewMode === 'grid' ? 'bg-[#103D35] text-white' : 'text-[#64748B] hover:text-[#142D29]'
                }`}
              >
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">grid_view</span>
                <span>Lưới</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-label font-semibold transition-all ${
                  viewMode === 'list' ? 'bg-[#103D35] text-white' : 'text-[#64748B] hover:text-[#142D29]'
                }`}
              >
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">view_list</span>
                <span>Danh sách</span>
              </button>
              <Link
                href={`${mapHref}${debouncedQuery.trim() || (category && category !== 'ALL') ? `?${new URLSearchParams({ ...(debouncedQuery.trim() ? { q: debouncedQuery.trim() } : {}), ...(category && category !== 'ALL' ? { category } : {}) }).toString()}` : ''}`}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-label font-semibold text-[#64748B] hover:text-[#103D35] transition-all"
              >
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">map</span>
                <span>Bản đồ</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Destination Cards (UI-502) */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="rounded-[22px] border border-[#E2E8F0] bg-white overflow-hidden">
              <div className="aspect-[16/10] bg-[#DCEDE5]/60 animate-pulse" />
              <div className="p-5 flex flex-col gap-2.5">
                <div className="h-4 w-1/3 rounded bg-[#E2E8F0]/70 animate-pulse" />
                <div className="h-5 w-3/4 rounded bg-[#E2E8F0] animate-pulse" />
                <div className="h-3.5 w-full rounded bg-[#E2E8F0]/60 animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      ) : result.items.length === 0 ? (
        <div className="rounded-[22px] border border-dashed border-[#E2E8F0] bg-white p-12 text-center flex flex-col items-center gap-3">
          <span className="w-12 h-12 rounded-2xl bg-[#F8F7F3] text-[#64748B] flex items-center justify-center">
            <span className="material-symbols-outlined text-[26px]">explore_off</span>
          </span>
          <p className="font-headline text-base font-bold text-[#142D29]">Không tìm thấy địa điểm phù hợp</p>
          <p className="text-xs text-[#64748B] max-w-md">
            Thử đổi từ khóa hoặc xóa bớt bộ lọc, hoặc chuyển sang Bản đồ để tìm trực tiếp bất kỳ địa danh nào trên toàn quốc.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="px-4 py-2 rounded-full bg-[#103D35] text-white text-xs font-label font-semibold"
              >
                Đặt lại bộ lọc
              </button>
            )}
            <Link
              href={mapHref}
              className="px-4 py-2 rounded-full border border-[#E2E8F0] bg-white text-xs font-label font-semibold text-[#142D29] hover:border-[#087F73]"
            >
              Tìm trên Bản đồ
            </Link>
          </div>
        </div>
      ) : (
        <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'flex flex-col gap-4'}>
          {result.items.map((d, idx) => {
            const isFav = favSlugs.includes(d.slug);
            const currentQs = searchParams.toString();
            const exploreReturnUrl = `${pathname}${currentQs ? `?${currentQs}` : ''}`;
            const detailHref = inWorkspace
              ? `/explore/${d.slug}?from=workspace&source=explore&returnTo=${encodeURIComponent(exploreReturnUrl)}`
              : `/explore/${d.slug}?returnTo=${encodeURIComponent(exploreReturnUrl)}`;
            return (
              <article
                key={d.id}
                style={{ animationDelay: `${Math.min(idx, 6) * 45}ms` }}
                className={`group rounded-[22px] border border-[#E2E8F0] bg-white overflow-hidden shadow-[0_8px_24px_-14px_rgba(16,61,53,0.1)] hover:border-[#087F73]/60 tm-card-hover tm-slide-up flex ${
                  viewMode === 'list' ? 'flex-col sm:flex-row' : 'flex-col justify-between'
                }`}
              >
                <div className={`relative ${viewMode === 'list' ? 'sm:w-64 shrink-0' : ''}`}>
                  <Link href={detailHref} onClick={rememberExploreScroll} className="block h-full">
                    <TravelImage
                      slug={d.slug}
                      province={d.province}
                      name={d.name}
                      imageUrl={d.imageUrl}
                      aspectClass={viewMode === 'list' ? 'aspect-[16/10] sm:h-full sm:aspect-auto' : 'aspect-[16/10]'}
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/15" />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm text-[#103D35] text-[11px] font-label font-bold shadow-xs">
                        {d.province}
                      </span>
                      <span className="absolute bottom-3 left-3 px-2.5 py-0.5 rounded-full bg-[#103D35]/85 backdrop-blur-sm text-[#E5C992] text-[10px] font-label font-semibold">
                        {d.category}
                      </span>
                    </TravelImage>
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleToggleFavorite(d.slug)}
                    aria-label={isFav ? 'Bỏ yêu thích' : 'Lưu yêu thích'}
                    className={`absolute top-3 right-3 w-8 h-8 rounded-full backdrop-blur-md flex items-center justify-center transition-all shadow-xs ${
                      isFav
                        ? 'bg-rose-500 text-white'
                        : 'bg-white/90 text-[#142D29] hover:bg-white hover:text-rose-500'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                      {isFav ? 'favorite' : 'favorite_border'}
                    </span>
                  </button>
                </div>

                <div className="p-5 flex flex-col justify-between gap-4 flex-1">
                  <div className="flex flex-col gap-2">
                    <Link
                      href={detailHref}
                      onClick={rememberExploreScroll}
                      className="font-headline text-lg font-bold text-[#142D29] group-hover:text-[#087F73] transition-colors leading-snug"
                    >
                      {d.name}
                    </Link>
                    <p className="text-xs sm:text-sm text-[#64748B] line-clamp-2 leading-relaxed">
                      {d.shortDescription}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#64748B] pt-1">
                      <span className="inline-flex items-center gap-1 tm-num">
                        <span className="material-symbols-outlined text-[14px] text-[#087F73]" aria-hidden="true">schedule</span>
                        ~{d.suggestedDurationMinutes} phút
                      </span>
                      <span className="inline-flex items-center gap-1 tm-num font-semibold text-[#142D29]">
                        <span className="material-symbols-outlined text-[14px] text-[#C5A46D]" aria-hidden="true">payments</span>
                        {d.estimatedMaxCostVnd != null
                          ? d.estimatedMaxCostVnd === 0
                            ? 'Miễn phí tham khảo'
                            : `${money(d.estimatedMinCostVnd)} – ${money(d.estimatedMaxCostVnd)}`
                          : 'Chi phí tham khảo tại chỗ'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#E2E8F0] text-xs">
                    <Link
                      href={detailHref}
                      onClick={rememberExploreScroll}
                      className="inline-flex items-center gap-1 font-label font-semibold text-[#103D35] hover:text-[#087F73] transition-colors"
                    >
                      <span>Xem chi tiết</span>
                      <span className="material-symbols-outlined text-[15px]" aria-hidden="true">arrow_forward</span>
                    </Link>
                    <Link
                      href={`${plannerBase}?destination=${encodeURIComponent(d.province)}`}
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#DCEDE5] text-[#103D35] hover:bg-[#103D35] hover:text-white font-label font-semibold transition-colors"
                    >
                      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">auto_awesome</span>
                      <span>Lập lịch AI</span>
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
        <div className="flex items-center justify-center gap-3 pt-2 text-xs">
          <button
            type="button"
            disabled={page <= 0}
            onClick={() => setPage(p => Math.max(0, p - 1))}
            className="px-4 py-2 rounded-full border border-[#E2E8F0] bg-white hover:border-[#087F73] font-label font-semibold text-[#142D29] disabled:opacity-40 transition-colors"
          >
            ← Trang trước
          </button>
          <span className="tm-num font-semibold text-[#64748B]">
            Trang {page + 1} / {result.totalPages}
          </span>
          <button
            type="button"
            disabled={page + 1 >= result.totalPages}
            onClick={() => setPage(p => p + 1)}
            className="px-4 py-2 rounded-full border border-[#E2E8F0] bg-white hover:border-[#087F73] font-label font-semibold text-[#142D29] disabled:opacity-40 transition-colors"
          >
            Trang sau →
          </button>
        </div>
      )}
    </main>
  );
}

export default function ExploreContent(props) {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-[#64748B]">Đang tải danh sách địa điểm…</div>}>
      <ExploreContentInner {...props} />
    </Suspense>
  );
}
