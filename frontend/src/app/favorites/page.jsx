'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import WorkspaceLayout from '@/components/layouts/WorkspaceLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import TravelImage from '@/components/ui/TravelImage';
import AddPlaceToTripForm from '@/components/trips/AddPlaceToTripForm';
import { errorText, money } from '@/lib/api';
import { listFavoriteDetails, removeFavorite } from '@/services/explore.service';
import { listWorkspaceTrips } from '@/services/trip-management.service';

function FavoritesContent() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [province, setProvince] = useState('ALL');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [banner, setBanner] = useState('');

  const [trips, setTrips] = useState([]);
  const [addingPlace, setAddingPlace] = useState(null);
  const [selectedTripId, setSelectedTripId] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([
      listFavoriteDetails(),
      listWorkspaceTrips({ filter: 'ALL' }).catch(() => []),
    ])
      .then(([list, tripList]) => {
        if (!active) return;
        setItems(Array.isArray(list) ? list : []);
        const editable = (Array.isArray(tripList) ? tripList : []).filter(t => t.myRole === 'OWNER' || t.myRole === 'EDITOR');
        setTrips(editable);
        if (editable.length > 0) setSelectedTripId(String(editable[0].id));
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
  }, []);

  const provinces = useMemo(
    () => Array.from(new Set(items.map(i => i.province).filter(Boolean))).sort(),
    [items]
  );

  const filtered = items.filter(it => {
    const matchProv = province === 'ALL' || it.province === province;
    const q = search.trim().toLowerCase();
    const matchQ = !q || it.name.toLowerCase().includes(q) || (it.province || '').toLowerCase().includes(q);
    return matchProv && matchQ;
  });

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

  function handleTripActivityAdded(result) {
    setBanner(result?.message || `Đã thêm "${addingPlace?.name}" vào lịch trình chuyến đi.`);
    setAddingPlace(null);
  }

  return (
    <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6 tm-tab-panel">
      {/* Header */}
      <section className="rounded-[24px] border border-white/35 bg-[linear-gradient(115deg,#07525F_0%,#007D7A_55%,#07877F_100%)] text-white p-6 sm:p-8 shadow-[0_12px_32px_rgba(0,125,122,0.16)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#A7F3E8]">
            Bộ sưu tập cá nhân • {items.length} địa điểm
          </span>
          <h1 className="font-headline text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Địa điểm yêu thích của bạn
          </h1>
          <p className="text-xs sm:text-sm text-white/80 mt-1">
            Lưu lại những địa danh muốn ghé thăm để thêm nhanh vào chuyến đi hoặc khởi tạo lịch trình AI.
          </p>
        </div>
        <Link
          href="/app/explore"
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#007F7B] hover:bg-[#006C69] text-white text-xs font-label font-semibold w-fit transition-colors shrink-0"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">explore</span>
          <span>Khám phá thêm</span>
        </Link>
      </section>

      {banner && (
        <div role="status" className="rounded-xl border border-[#007F7B]/30 bg-[#E6F7F7]/60 p-3.5 text-xs text-[#0B253B] font-medium flex items-center justify-between">
          <span>{banner}</span>
          <button type="button" onClick={() => setBanner('')} className="font-bold">×</button>
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-xl border border-error bg-error-container p-3.5 text-xs text-on-error-container">
          {error}
        </div>
      )}

      {/* Search & Province Filter (UI-508) */}
      <section className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1 max-w-md flex items-center">
          <span className="material-symbols-outlined text-[18px] text-[#007F7B] absolute left-3.5" aria-hidden="true">search</span>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Tìm theo tên địa điểm hoặc tỉnh thành…"
            className="w-full rounded-full border border-[#E2E8F0] bg-white pl-10 pr-4 py-2 text-xs sm:text-sm text-[#102F43]"
          />
        </div>
        <select
          value={province}
          onChange={e => setProvince(e.target.value)}
          aria-label="Lọc theo tỉnh thành"
          className="rounded-full border border-[#E2E8F0] bg-white px-4 py-2 text-xs sm:text-sm text-[#102F43] sm:w-52"
        >
          <option value="ALL">Tất cả tỉnh / thành ({items.length})</option>
          {provinces.map(p => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
        <div className="inline-flex rounded-full border border-[#E2E8F0] bg-[#F8F7F3] p-0.5 self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`px-3 py-1.5 rounded-full text-xs font-label font-semibold transition-colors ${
              viewMode === 'grid' ? 'bg-[#0B253B] text-white' : 'text-[#64748B]'
            }`}
          >
            Lưới
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`px-3 py-1.5 rounded-full text-xs font-label font-semibold transition-colors ${
              viewMode === 'list' ? 'bg-[#0B253B] text-white' : 'text-[#64748B]'
            }`}
          >
            Danh sách
          </button>
        </div>
      </section>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-64 rounded-[22px] border border-[#E2E8F0] bg-white animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-[22px] border border-dashed border-[#E2E8F0] bg-white p-12 text-center flex flex-col items-center gap-3">
          <span className="w-12 h-12 rounded-2xl bg-[#F8F7F3] text-[#64748B] flex items-center justify-center">
            <span className="material-symbols-outlined text-[26px]">favorite_border</span>
          </span>
          <p className="font-headline text-base font-bold text-[#102F43]">Chưa có địa điểm yêu thích nào</p>
          <p className="text-xs text-[#64748B]">Nhấn biểu tượng trái tim trên bất kỳ địa điểm nào trong mục Khám phá để lưu vào đây.</p>
          <Link href="/app/explore" className="px-5 py-2 rounded-full bg-[#0B253B] text-white text-xs font-label font-semibold">
            Đi tới Khám phá
          </Link>
        </div>
      ) : (
        <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5' : 'flex flex-col gap-4'}>
          {filtered.map(d => (
            <article
              key={d.id}
              className={`group rounded-[22px] border border-[#E2E8F0] bg-white overflow-hidden shadow-[0_8px_24px_-14px_rgba(11,37,59,0.1)] hover:border-[#007F7B]/60 tm-card-hover flex ${
                viewMode === 'list' ? 'flex-col sm:flex-row' : 'flex-col justify-between'
              }`}
            >
              <div className={viewMode === 'list' ? 'flex flex-col sm:flex-row flex-1 min-w-0' : ''}>
                <Link href={`/explore/${d.slug}?from=workspace&source=favorites`} className={viewMode === 'list' ? 'sm:w-56 shrink-0 block' : 'block'}>
                  <TravelImage
                    slug={d.slug}
                    province={d.province}
                    name={d.name}
                    imageUrl={d.imageUrl}
                    aspectClass={viewMode === 'list' ? 'aspect-[16/10] sm:h-full sm:aspect-auto' : 'aspect-[16/10]'}
                  >
                    <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-white/95 text-[#0B253B] text-[11px] font-label font-bold">
                      {d.province}
                    </span>
                  </TravelImage>
                </Link>
                <div className="p-5 flex flex-col gap-1.5">
                  <span className="text-[11px] font-label font-semibold text-[#007F7B]">{d.category}</span>
                  <Link
                    href={`/explore/${d.slug}?from=workspace&source=favorites`}
                    className="font-headline text-lg font-bold text-[#102F43] group-hover:text-[#007F7B] transition-colors"
                  >
                    {d.name}
                  </Link>
                  <p className="text-xs text-[#64748B] line-clamp-2">{d.shortDescription}</p>
                  {d.estimatedMaxCostVnd != null && (
                    <p className="text-[11px] text-[#102F43] tm-num font-semibold pt-1">
                      Tham khảo: {d.estimatedMaxCostVnd === 0 ? 'Miễn phí' : `${money(d.estimatedMinCostVnd)} – ${money(d.estimatedMaxCostVnd)}`}
                    </p>
                  )}
                </div>
              </div>

              <div className="px-5 pb-5 pt-3 border-t border-[#E2E8F0] flex flex-col gap-2.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/app/ai-planner?destination=${encodeURIComponent(d.province)}`}
                      className="px-3 py-1.5 rounded-full bg-[#0B253B] hover:bg-[#007F7B] text-white font-label font-semibold transition-colors"
                    >
                      Lập lịch AI
                    </Link>
                    <button
                      type="button"
                      onClick={() => setAddingPlace(d)}
                      className="px-3 py-1.5 rounded-full border border-[#E2E8F0] bg-[#F8F7F3] hover:border-[#007F7B] font-label font-semibold text-[#102F43]"
                    >
                      + Chuyến đi
                    </button>
                    <Link
                      href={`/app/map?q=${encodeURIComponent(d.name)}`}
                      className="px-2.5 py-1.5 rounded-full border border-[#E2E8F0] bg-white hover:border-[#007F7B] font-label font-semibold text-[#64748B] hover:text-[#0B253B]"
                    >
                      Bản đồ
                    </Link>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemove(d.slug)}
                    className="text-error hover:underline font-label font-semibold"
                  >
                    Bỏ lưu
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Shared AddPlaceToTripForm Modal (No hardcoded Day 1 09:00-11:00) */}
      {addingPlace && (
        <div
          className="fixed inset-0 z-50 bg-[#0B253B]/55 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Thêm ${addingPlace.name} vào chuyến đi`}
        >
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-[24px] border border-[#E2E8F0] bg-white p-6 shadow-2xl">
            <AddPlaceToTripForm
              place={addingPlace}
              trips={trips}
              initialTripId={selectedTripId}
              onSuccess={handleTripActivityAdded}
              onCancel={() => setAddingPlace(null)}
            />
          </div>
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
