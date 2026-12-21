'use client';
import { Suspense, useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import PublicLayout from '@/components/layouts/PublicLayout';
import WorkspaceLayout from '@/components/layouts/WorkspaceLayout';
import AiItineraryMap from '@/components/ai/AiItineraryMap';
import AddPlaceToTripForm from '@/components/trips/AddPlaceToTripForm';
import TravelImage from '@/components/ui/TravelImage';
import DestinationGalleryLightbox from '@/components/ui/DestinationGalleryLightbox';
import { resolveTravelImage } from '@/lib/travel-images';
import { useAuth } from '@/context/AuthContext';
import { useGlobalAiAssistant } from '@/context/GlobalAiAssistantContext';
import { errorText, mapSearchUrl, money } from '@/lib/api';
import {
  addFavorite,
  getDestinationDetail,
  listFavoriteSlugs,
  removeFavorite,
} from '@/services/explore.service';
import { listWorkspaceTrips } from '@/services/trip-management.service';

function DestinationDetailInner() {
  const params = useParams();
  const searchParams = useSearchParams();
  const fromParam = searchParams.get('from') || '';
  const sourceParam = searchParams.get('source') || (['dashboard', 'favorites', 'map', 'explore'].includes(fromParam) ? fromParam : 'explore');
  const fromWorkspace = ['workspace', 'dashboard', 'favorites', 'map', 'explore'].includes(fromParam);
  const rawReturnTo = searchParams.get('returnTo') || '';
  const safeReturnTo = rawReturnTo.startsWith('/') && !rawReturnTo.startsWith('//') ? rawReturnTo : '';
  const { user } = useAuth();
  const { openGeneralChat } = useGlobalAiAssistant();

  const [detail, setDetail] = useState(null);
  const [isFav, setIsFav] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [banner, setBanner] = useState('');

  // Quick Add to Trip state
  const [trips, setTrips] = useState([]);
  const [showAddTrip, setShowAddTrip] = useState(false);
  const [selectedTripId, setSelectedTripId] = useState('');

  useEffect(() => {
    let active = true;
    getDestinationDetail(params.slug)
      .then(data => {
        if (active) setDetail(data);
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
  }, [params.slug]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    Promise.all([
      listFavoriteSlugs().catch(() => []),
      listWorkspaceTrips({ filter: 'ALL' }).catch(() => []),
    ]).then(([slugs, tripList]) => {
      if (!active) return;
      if (detail?.destination?.slug) {
        setIsFav(slugs.includes(detail.destination.slug));
      }
      const editable = (Array.isArray(tripList) ? tripList : []).filter(t => t.myRole === 'OWNER' || t.myRole === 'EDITOR');
      setTrips(editable);
      if (editable.length > 0) setSelectedTripId(prev => prev || String(editable[0].id));
    });
    return () => {
      active = false;
    };
  }, [user, detail]);

  async function handleToggleFav() {
    if (!user) {
      setError('Vui lòng đăng nhập để lưu địa điểm yêu thích.');
      return;
    }
    const slug = detail.destination.slug;
    const next = !isFav;
    setIsFav(next);
    try {
      if (next) await addFavorite(slug);
      else await removeFavorite(slug);
    } catch (e) {
      setIsFav(!next);
      setError(errorText(e));
    }
  }

  function handleTripActivityAdded(result) {
    setBanner(result?.message || `Đã thêm "${detail?.destination?.name}" vào lịch trình chuyến đi.`);
    setShowAddTrip(false);
  }

  const inAuthWorkspace = Boolean(fromWorkspace && user);
  const backMeta = !inAuthWorkspace
    ? { href: safeReturnTo || '/explore', label: 'Quay lại Khám phá' }
    : sourceParam === 'dashboard'
      ? { href: '/app/dashboard', label: 'Quay lại Tổng quan' }
      : sourceParam === 'favorites'
        ? { href: '/app/favorites', label: 'Quay lại Địa điểm yêu thích' }
        : sourceParam === 'map'
          ? { href: safeReturnTo || '/app/map', label: 'Quay lại Bản đồ' }
          : { href: safeReturnTo || '/app/explore', label: 'Quay lại Khám phá' };
  const plannerHref = inAuthWorkspace ? '/app/ai-planner' : '/ai-planner';
  const staysHref = inAuthWorkspace ? '/app/stays' : '/stays';

  const content = (
    <main className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 flex flex-col gap-6 tm-tab-panel">
      <Link
        href={backMeta.href}
        className="inline-flex items-center gap-1.5 text-xs font-label font-semibold text-[#087F73] hover:text-[#103D35] w-fit"
      >
        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
        <span>{backMeta.label}</span>
      </Link>

      {loading ? (
        <div className="rounded-[24px] border border-[#E2E8F0] bg-white overflow-hidden">
          <div className="aspect-[21/9] bg-[#DCEDE5]/60 animate-pulse" />
          <div className="p-8 flex flex-col gap-3">
            <div className="h-7 w-1/2 rounded bg-[#E2E8F0] animate-pulse" />
            <div className="h-4 w-full rounded bg-[#E2E8F0]/60 animate-pulse" />
          </div>
        </div>
      ) : !detail?.destination ? (
        <div className="rounded-2xl border border-error bg-error-container p-6 text-sm text-on-error-container">
          {error || 'Không tìm thấy địa điểm yêu cầu.'}
        </div>
      ) : (
        <>
          {banner && (
            <div role="status" className="rounded-xl border border-[#087F73]/30 bg-[#DCEDE5]/60 px-4 py-3 text-xs text-[#103D35] font-medium flex items-center justify-between gap-2">
              <span>{banner}</span>
              <button type="button" onClick={() => setBanner('')} className="font-bold">×</button>
            </div>
          )}
          {error && (
            <div role="alert" className="rounded-xl border border-error bg-error-container px-4 py-3 text-xs text-on-error-container flex items-center justify-between gap-2">
              <span>{error}</span>
              <button type="button" onClick={() => setError('')} className="font-bold">×</button>
            </div>
          )}

          {/* Editorial Hero & Attribution (UI-503) */}
          <section className="rounded-[26px] border border-[#E2E8F0] bg-white overflow-hidden shadow-[0_12px_36px_-16px_rgba(16,61,53,0.14)]">
            <TravelImage
              slug={detail.destination.slug}
              province={detail.destination.province}
              name={detail.destination.name}
              imageUrl={detail.destination.coverImageUrl}
              aspectClass="aspect-[21/9] min-h-[240px] max-h-[440px] w-full"
              priority
              hoverZoom={false}
              showAttribution={false}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-[#103D35]/85 via-transparent to-black/15" />
              <div className="absolute bottom-5 left-6 right-6 flex flex-wrap items-end justify-between gap-4 text-white">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="px-3 py-1 rounded-full bg-white/95 text-[#103D35] text-xs font-label font-bold">
                      {detail.destination.province}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-xs font-label">
                      {detail.destination.region}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-[#087F73] text-white text-xs font-label font-semibold">
                      {detail.destination.category}
                    </span>
                  </div>
                  <h1 className="font-headline text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                    {detail.destination.name}
                  </h1>
                </div>
              </div>
            </TravelImage>

            {(() => {
              const imgMeta = resolveTravelImage({
                slug: detail.destination.slug,
                imageUrl: detail.destination.coverImageUrl,
              });
              return imgMeta.credit ? (
                <div className="px-6 py-2.5 bg-[#F8F7F3] border-b border-[#E2E8F0] text-[11px] text-[#64748B] flex flex-wrap items-center justify-between gap-2">
                  <span>Nguồn ảnh & giấy phép: {imgMeta.credit}</span>
                  {imgMeta.sourceUrl && (
                    <a
                      href={imgMeta.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#087F73] font-label font-semibold hover:underline"
                    >
                      Xem bản gốc ↗
                    </a>
                  )}
                </div>
              ) : null;
            })()}

            <DestinationGalleryLightbox
              gallery={Array.isArray(detail.gallery) ? detail.gallery : []}
              destinationName={detail.destination.name}
            />

            <div className="p-6 sm:p-8 flex flex-col gap-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-8 flex flex-col gap-4">
                  <div>
                    <span className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#C5A46D]">
                      Giới thiệu địa điểm
                    </span>
                    <p className="text-sm sm:text-base text-[#142D29] leading-relaxed mt-1.5">
                      {detail.destination.description}
                    </p>
                  </div>

                  {detail.destination.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 text-xs">
                      {detail.destination.tags.map(t => (
                        <span key={t} className="px-3 py-1 rounded-full bg-[#F8F7F3] border border-[#E2E8F0] text-[#64748B]">
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="rounded-2xl bg-[#F8F7F3] border border-[#E2E8F0] p-4 text-xs text-[#64748B]">
                    <strong className="text-[#142D29] block mb-1">Lưu ý thông tin tham quan</strong>
                    {detail.dataNotice || 'Giờ mở cửa và giá vé có thể thay đổi theo mùa lễ hội. Vui lòng kiểm tra thực tế trước khi khởi hành.'}
                  </div>
                </div>

                {/* Right Practical Info Box */}
                <aside className="lg:col-span-4 rounded-2xl border border-[#E2E8F0] bg-[#F8F7F3] p-5 flex flex-col gap-3.5 text-xs">
                  <h2 className="font-headline text-sm font-bold text-[#142D29]">Thông tin thực tế</h2>
                  <div className="flex flex-col gap-2.5">
                    <div>
                      <span className="text-[#64748B] block">Khu vực / Địa chỉ</span>
                      <strong className="text-[#142D29] text-sm">{detail.destination.address || detail.destination.province}</strong>
                    </div>
                    <div className="pt-2 border-t border-[#E2E8F0]">
                      <span className="text-[#64748B] block">Chi phí tham khảo</span>
                      <strong className="tm-num text-sm font-extrabold text-[#087F73]">
                        {detail.destination.estimatedMaxCostVnd != null
                          ? detail.destination.estimatedMaxCostVnd === 0
                            ? 'Miễn phí (tham khảo)'
                            : `${money(detail.destination.estimatedMinCostVnd)} – ${money(detail.destination.estimatedMaxCostVnd)}`
                          : 'Chưa có thông tin chi phí'}
                      </strong>
                    </div>
                    <div className="pt-2 border-t border-[#E2E8F0]">
                      <span className="text-[#64748B] block">Thời lượng tham quan gợi ý</span>
                      <strong className="tm-num text-sm text-[#142D29]">~{detail.destination.suggestedDurationMinutes} phút</strong>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        openGeneralChat(
                          `Tư vấn về địa điểm ${detail.destination.name} (${detail.destination.province}): nên đi vào thời điểm nào, phù hợp với ai và kết hợp với điểm nào gần đó?`
                        )
                      }
                      className="mt-1 w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#103D35] hover:bg-[#087F73] text-white px-3.5 py-2.5 text-xs font-label font-semibold transition-colors"
                    >
                      <span className="material-symbols-outlined text-[15px] text-[#E5C992]" aria-hidden="true">auto_awesome</span>
                      <span>Hỏi AI về địa điểm này</span>
                    </button>
                    <div className="pt-2 border-t border-[#E2E8F0]">
                      <span className="text-[#64748B] block">Trạng thái dữ liệu</span>
                      <strong className="text-[#142D29]">
                        {detail.destination.verificationStatus === 'DATABASE_VERIFIED'
                          ? 'Đã xác minh tọa độ'
                          : 'Dữ liệu tham khảo'}
                      </strong>
                    </div>
                  </div>
                </aside>
              </div>

              {/* Action Buttons Bar */}
              <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={handleToggleFav}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border text-xs font-label font-semibold transition-colors ${
                    isFav
                      ? 'border-rose-300 bg-rose-50 text-rose-600'
                      : 'border-[#E2E8F0] bg-white text-[#142D29] hover:border-rose-300'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    {isFav ? 'favorite' : 'favorite_border'}
                  </span>
                  <span>{isFav ? 'Đã lưu yêu thích' : 'Lưu yêu thích'}</span>
                </button>

                {user && (
                  <button
                    type="button"
                    onClick={() => setShowAddTrip(v => !v)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#087F73] bg-[#DCEDE5]/50 text-[#103D35] hover:bg-[#DCEDE5] text-xs font-label font-semibold transition-colors"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">add_circle</span>
                    <span>Thêm vào chuyến đi</span>
                  </button>
                )}

                <Link
                  href={`${plannerHref}?destination=${encodeURIComponent(detail.destination.province)}`}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#103D35] hover:bg-[#087F73] text-white text-xs font-label font-semibold transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">auto_awesome</span>
                  <span>Lập kế hoạch AI</span>
                </Link>

                <Link
                  href={`${staysHref}?destination=${encodeURIComponent(detail.destination.province)}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#E2E8F0] bg-white hover:border-[#087F73] text-[#142D29] text-xs font-label font-semibold transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">hotel</span>
                  <span>Tìm chỗ ở gần đây</span>
                </Link>

                <a
                  href={mapSearchUrl(`${detail.destination.name}, ${detail.destination.province}`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#E2E8F0] bg-white hover:border-[#087F73] text-[#142D29] text-xs font-label font-semibold transition-colors"
                >
                  <span>Chỉ đường Google Maps ↗</span>
                </a>
              </div>

              {showAddTrip && user && (
                <AddPlaceToTripForm
                  key={`${detail.destination.slug}-${selectedTripId}`}
                  place={detail.destination}
                  trips={trips}
                  initialTripId={selectedTripId}
                  defaultTitlePrefix="Tham quan"
                  onSuccess={handleTripActivityAdded}
                  onCancel={() => setShowAddTrip(false)}
                />
              )}
            </div>
          </section>

          {/* Interactive Map */}
          <AiItineraryMap
            activity={{
              title: detail.destination.name,
              placeName: detail.destination.name,
              address: detail.destination.address,
              latitude: detail.destination.latitude,
              longitude: detail.destination.longitude,
              verificationStatus: detail.destination.verificationStatus,
            }}
            destination={detail.destination.province}
            heightClass="h-[380px]"
          />

          {/* Related Destinations */}
          {detail.relatedDestinations?.length > 0 && (
            <section className="flex flex-col gap-4">
              <div>
                <span className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#C5A46D]">
                  Khám phá lân cận
                </span>
                <h2 className="font-headline text-xl font-bold text-[#142D29]">
                  Địa điểm gần đó tại {detail.destination.province}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {detail.relatedDestinations.map(rel => (
                  <Link
                    key={rel.id}
                    href={inAuthWorkspace ? `/explore/${rel.slug}?from=workspace&source=${encodeURIComponent(sourceParam)}` : `/explore/${rel.slug}`}
                    className="group rounded-[20px] border border-[#E2E8F0] bg-white overflow-hidden shadow-xs hover:border-[#087F73]/60 tm-card-hover flex flex-col"
                  >
                    <TravelImage
                      slug={rel.slug}
                      province={rel.province || detail.destination.province}
                      name={rel.name}
                      imageUrl={rel.imageUrl}
                      aspectClass="aspect-[16/10]"
                    />
                    <div className="p-4 flex flex-col gap-1">
                      <span className="text-[11px] font-label font-semibold text-[#087F73]">{rel.category}</span>
                      <h3 className="font-headline text-base font-bold text-[#142D29] group-hover:text-[#087F73] transition-colors">
                        {rel.name}
                      </h3>
                      <p className="text-xs text-[#64748B] line-clamp-2">{rel.shortDescription}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </main>
  );

  if (fromWorkspace && user) {
    return <WorkspaceLayout title="Chi tiết địa điểm">{content}</WorkspaceLayout>;
  }
  return <PublicLayout>{content}</PublicLayout>;
}

export default function DestinationDetailPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-[#64748B]">Đang tải chi tiết địa điểm…</div>}>
      <DestinationDetailInner />
    </Suspense>
  );
}
