'use client';
import { mapSearchUrl } from '@/lib/api';

export default function AiItineraryMap({ activity, destination }) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY || '';
  const queryText = activity
    ? [activity.placeName || activity.title, activity.address, destination].filter(Boolean).join(', ')
    : destination || 'Việt Nam';

  const hasVerifiedCoords =
    activity &&
    typeof activity.latitude === 'number' &&
    typeof activity.longitude === 'number' &&
    activity.verificationStatus === 'VERIFIED';

  const embedQuery = hasVerifiedCoords
    ? `${activity.latitude},${activity.longitude}`
    : encodeURIComponent(queryText);

  const embedUrl = apiKey
    ? `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(apiKey)}&q=${embedQuery}&language=vi`
    : '';

  return (
    <div className="rounded-xl border border-border bg-surface overflow-hidden flex flex-col">
      <div className="px-4 py-3 border-b border-border flex items-center justify-between gap-2 bg-background">
        <div className="flex items-center gap-2 min-w-0">
          <span className="material-symbols-outlined text-[18px] text-primary shrink-0">map</span>
          <span className="font-title text-sm text-on-surface truncate">
            {activity ? activity.placeName || activity.title : destination}
          </span>
        </div>
        <a
          href={mapSearchUrl(queryText)}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-label text-primary hover:underline shrink-0"
        >
          Mở Google Maps ↗
        </a>
      </div>

      {embedUrl ? (
        <div className="w-full h-[260px] bg-background">
          <iframe
            title={`Bản đồ ${queryText}`}
            src={embedUrl}
            className="w-full h-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      ) : (
        <div className="p-6 bg-background text-center flex flex-col items-center gap-2.5">
          <span className="w-11 h-11 rounded-full bg-secondary text-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px]">location_on</span>
          </span>
          <p className="font-title text-sm text-on-surface">{queryText}</p>
          <p className="text-xs text-on-surface-muted max-w-sm">
            Google Maps Embed API chưa được cấu hình trên môi trường này. Bạn vẫn có thể xem đầy đủ thông tin địa điểm hoặc mở trực tiếp trên Google Maps.
          </p>
          <a
            href={mapSearchUrl(queryText)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-primary text-on-primary font-label text-xs"
          >
            <span className="material-symbols-outlined text-[16px]">open_in_new</span>
            <span>Tìm trên Google Maps</span>
          </a>
        </div>
      )}

      <div className="px-4 py-2.5 border-t border-border bg-surface text-[11px] text-on-surface-muted flex flex-wrap items-center justify-between gap-2">
        <span>
          {hasVerifiedCoords
            ? 'Tọa độ đã xác minh.'
            : 'Tìm kiếm theo tên địa điểm (tọa độ & tuyến đường chưa được xác minh tự động).'}
        </span>
        {activity?.address && <span className="truncate max-w-xs">Khu vực: {activity.address}</span>}
      </div>
    </div>
  );
}
