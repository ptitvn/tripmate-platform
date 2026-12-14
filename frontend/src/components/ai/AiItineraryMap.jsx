'use client';
import { mapSearchUrl } from '@/lib/api';

export default function AiItineraryMap({ activity, destination, searchQuery = '', heightClass = 'h-[320px]' }) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY || '';
  const queryText = activity
    ? [activity.placeName || activity.title, activity.address, destination].filter(Boolean).join(', ')
    : searchQuery?.trim() || destination || 'Việt Nam';

  const hasCoords =
    activity &&
    typeof activity.latitude === 'number' &&
    typeof activity.longitude === 'number' &&
    !Number.isNaN(activity.latitude) &&
    !Number.isNaN(activity.longitude);

  const isVerifiedCoords =
    hasCoords && (activity.verificationStatus === 'VERIFIED' || activity.verificationStatus === 'EXTERNAL_VERIFIED' || activity.verificationStatus === 'EXTERNAL_GEOCODED');

  const embedQuery = isVerifiedCoords
    ? `${activity.latitude},${activity.longitude}`
    : encodeURIComponent(queryText);

  const embedUrl = apiKey
    ? `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(apiKey)}&q=${embedQuery}&language=vi`
    : `https://maps.google.com/maps?q=${embedQuery}&hl=vi&z=${isVerifiedCoords ? 15 : 13}&output=embed`;

  const directionsUrl = isVerifiedCoords
    ? `https://www.google.com/maps/dir/?api=1&destination=${activity.latitude},${activity.longitude}`
    : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(queryText)}`;

  return (
    <div className="rounded-xl border border-border bg-surface overflow-hidden flex flex-col shadow-sm">
      <div className="px-4 py-3 border-b border-border flex items-center justify-between gap-2 bg-background">
        <div className="flex items-center gap-2 min-w-0">
          <span className="material-symbols-outlined text-[18px] text-primary shrink-0">map</span>
          <span className="font-title text-sm text-on-surface truncate">
            {activity ? activity.placeName || activity.title : searchQuery?.trim() || destination || 'Bản đồ Việt Nam'}
          </span>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-label text-on-surface-muted hover:text-primary hover:underline"
          >
            Chỉ đường
          </a>
          <a
            href={mapSearchUrl(queryText)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-label text-primary hover:underline"
          >
            Mở Google Maps ↗
          </a>
        </div>
      </div>

      <div className={`w-full ${heightClass} bg-secondary/40 relative`}>
        <iframe
          key={embedUrl}
          title={`Bản đồ ${queryText}`}
          src={embedUrl}
          className="w-full h-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>

      <div className="px-4 py-2.5 border-t border-border bg-surface text-[11px] text-on-surface-muted flex flex-wrap items-center justify-between gap-2">
        <span>
          {isVerifiedCoords
            ? `Tọa độ xác thực (${activity.latitude.toFixed(4)}, ${activity.longitude.toFixed(4)})`
            : `Đang hiển thị bản đồ theo từ khóa: “${queryText}”`}
        </span>
        {activity?.address && <span className="truncate max-w-xs">Địa chỉ: {activity.address}</span>}
      </div>
    </div>
  );
}
