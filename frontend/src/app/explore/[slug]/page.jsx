'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import PublicLayout from '@/components/layouts/PublicLayout';
import AiItineraryMap from '@/components/ai/AiItineraryMap';
import TravelImage from '@/components/ui/TravelImage';
import { resolveTravelImage } from '@/lib/travel-images';
import { useAuth } from '@/context/AuthContext';
import { errorText, mapSearchUrl, money } from '@/lib/api';
import {
  addFavorite,
  getDestinationDetail,
  listFavoriteSlugs,
  removeFavorite,
} from '@/services/explore.service';

export default function DestinationDetailPage() {
  const params = useParams();
  const { user } = useAuth();
  const [detail, setDetail] = useState(null);
  const [isFav, setIsFav] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
    if (!user || !detail?.destination?.slug) return;
    let active = true;
    listFavoriteSlugs()
      .then(slugs => {
        if (active) setIsFav(slugs.includes(detail.destination.slug));
      })
      .catch(() => {});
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

  return (
    <PublicLayout>
      <main className="w-full max-w-[1140px] mx-auto px-gutter-md lg:px-gutter-lg py-gutter-xl flex flex-col gap-6">
        <Link href="/explore" className="text-xs font-label text-primary hover:underline">← Quay lại Khám phá</Link>

        {loading ? (
          <div className="h-64 rounded-xl border border-border bg-surface animate-pulse" />
        ) : !detail?.destination ? (
          <div className="rounded-xl border border-error bg-error-container p-6 text-sm text-on-error-container">
            {error || 'Không tìm thấy địa điểm yêu cầu.'}
          </div>
        ) : (
          <>
            {error && <div role="alert" className="rounded-lg border border-error bg-error-container p-3 text-xs text-on-error-container">{error}</div>}
            <section className="rounded-xl border border-border bg-surface overflow-hidden shadow-sm flex flex-col">
              <TravelImage
                slug={detail.destination.slug}
                province={detail.destination.province}
                name={detail.destination.name}
                imageUrl={detail.destination.coverImageUrl}
                aspectClass="aspect-[21/9] max-h-[420px]"
                priority
                hoverZoom={false}
                showAttribution
              />
              {(() => {
                const imgMeta = resolveTravelImage({
                  slug: detail.destination.slug,
                  imageUrl: detail.destination.coverImageUrl,
                });
                return imgMeta.credit ? (
                  <div className="px-gutter-lg py-2 bg-background border-b border-border text-[11px] text-on-surface-muted flex flex-wrap items-center justify-between gap-2">
                    <span>Nguồn ảnh: {imgMeta.credit}</span>
                    {imgMeta.sourceUrl && (
                      <a href={imgMeta.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                        Xem bản gốc trên Wikimedia Commons ↗
                      </a>
                    )}
                  </div>
                ) : null;
              })()}
              <div className="p-gutter-lg flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label">{detail.destination.province}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-background border border-border">{detail.destination.region}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-primary font-label">{detail.destination.category}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-background border border-border text-[11px] text-on-surface-muted">
                  {detail.destination.verificationStatus === 'DATABASE_VERIFIED' ? 'Đã xác minh' : 'Dữ liệu tham khảo • Cần kiểm tra giờ mở cửa'}
                </span>
              </div>

              <h1 className="font-headline text-headline-md text-on-surface">{detail.destination.name}</h1>
              <p className="text-sm text-on-surface leading-relaxed">{detail.destination.description}</p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-background border border-border rounded-lg p-4">
                <div>
                  <span className="text-on-surface-muted block">Khu vực / Địa chỉ</span>
                  <strong className="text-on-surface">{detail.destination.address || detail.destination.province}</strong>
                </div>
                <div>
                  <span className="text-on-surface-muted block">Chi phí tham khảo</span>
                  <strong className="font-mono text-primary">
                    {detail.destination.estimatedMaxCostVnd != null
                      ? `${money(detail.destination.estimatedMinCostVnd)} – ${money(detail.destination.estimatedMaxCostVnd)}`
                      : 'Chưa có thông tin'}
                  </strong>
                </div>
                <div>
                  <span className="text-on-surface-muted block">Thời lượng tham quan gợi ý</span>
                  <strong className="text-on-surface">~{detail.destination.suggestedDurationMinutes} phút</strong>
                </div>
              </div>

              {detail.destination.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 text-xs">
                  {detail.destination.tags.map(t => (
                    <span key={t} className="px-2.5 py-1 rounded-full bg-background border border-border text-on-surface-muted">#{t}</span>
                  ))}
                </div>
              )}

              <p className="text-xs text-on-surface-muted">{detail.dataNotice}</p>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={handleToggleFav}
                  className={`px-4 py-2 rounded-lg border text-xs font-label font-semibold ${
                    isFav ? 'border-error bg-error-container text-error' : 'border-border bg-surface text-on-surface'
                  }`}
                >
                  {isFav ? '♥ Đã lưu yêu thích' : '♡ Lưu yêu thích'}
                </button>
                <Link
                  href={`/ai-planner?destination=${encodeURIComponent(detail.destination.province)}`}
                  className="px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-label font-semibold"
                >
                  Lập lịch trình AI từ địa điểm này →
                </Link>
                <a
                  href={mapSearchUrl(`${detail.destination.name}, ${detail.destination.province}`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-lg border border-border bg-surface text-xs font-label hover:border-primary"
                >
                  Xem trên Google Maps ↗
                </a>
                <Link
                  href={`/stays?destination=${encodeURIComponent(detail.destination.province)}`}
                  className="px-4 py-2 rounded-lg border border-border bg-surface text-xs font-label hover:border-primary"
                >
                  Tìm chỗ ở khu vực này
                </Link>
              </div>
              </div>
            </section>

            {/* Map Embed / Fallback */}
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
            />

            {/* Related Destinations */}
            {detail.relatedDestinations?.length > 0 && (
              <section className="flex flex-col gap-3">
                <h2 className="font-headline text-title-lg text-on-surface">Địa điểm liên quan tại {detail.destination.province}</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {detail.relatedDestinations.map(rel => (
                    <Link key={rel.id} href={`/explore/${rel.slug}`} className="rounded-xl border border-border bg-surface p-4 hover:border-primary transition-colors">
                      <span className="text-[11px] font-label text-primary">{rel.category}</span>
                      <h3 className="font-title text-base text-on-surface mt-0.5">{rel.name}</h3>
                      <p className="text-xs text-on-surface-muted mt-1 line-clamp-2">{rel.shortDescription}</p>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </PublicLayout>
  );
}
