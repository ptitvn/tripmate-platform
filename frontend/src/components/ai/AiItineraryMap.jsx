'use client';
import { mapSearchUrl } from '@/lib/api';

export default function AiItineraryMap({ activity, destination, searchQuery = '', heightClass = 'h-[340px]' }) {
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
    hasCoords &&
    (activity.verificationStatus === 'VERIFIED' ||
      activity.verificationStatus === 'EXTERNAL_VERIFIED' ||
      activity.verificationStatus === 'EXTERNAL_GEOCODED');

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
    <div className="rounded-[22px] border border-[#E2E8F0] bg-white overflow-hidden flex flex-col shadow-[0_8px_28px_-14px_rgba(16,61,53,0.1)]">
      <div className="px-4 py-3.5 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 bg-[#F8F7F3]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-8 h-8 rounded-xl bg-[#DCEDE5] text-[#103D35] flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">location_on</span>
          </span>
          <div className="min-w-0">
            <p className="font-headline text-sm font-bold text-[#142D29] truncate">
              {activity ? activity.placeName || activity.title : searchQuery?.trim() || destination || 'Bản đồ Việt Nam'}
            </p>
            <p className="text-[11px] text-[#64748B] truncate">
              {isVerifiedCoords
                ? `Tọa độ xác thực (${activity.latitude.toFixed(4)}, ${activity.longitude.toFixed(4)})`
                : 'Hiển thị theo tên địa điểm trên Google Maps'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#E2E8F0] bg-white hover:border-[#087F73] text-xs font-label font-semibold text-[#142D29] transition-colors"
          >
            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">directions</span>
            <span>Chỉ đường</span>
          </a>
          <a
            href={mapSearchUrl(queryText)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#103D35] hover:bg-[#087F73] text-xs font-label font-semibold text-white transition-colors"
          >
            <span>Google Maps ↗</span>
          </a>
        </div>
      </div>

      <div className={`w-full ${heightClass} bg-[#DCEDE5]/40 relative`}>
        <iframe
          key={embedUrl}
          title={`Bản đồ ${queryText}`}
          src={embedUrl}
          className="w-full h-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>

      <div className="px-4 py-2.5 border-t border-[#E2E8F0] bg-white text-[11px] text-[#64748B] flex flex-wrap items-center justify-between gap-2">
        <span className="truncate">
          {activity?.address
            ? `Địa chỉ: ${activity.address}`
            : !apiKey
              ? 'Chế độ nhúng Google Maps tiêu chuẩn (không cần cấu hình API key riêng).'
              : `Tìm kiếm bản đồ: “${queryText}”`}
        </span>
        {!isVerifiedCoords && (
          <span className="px-2 py-0.5 rounded-full bg-[#F8F7F3] border border-[#E2E8F0] text-[10px] font-label text-[#64748B] shrink-0">
            Vị trí tham khảo
          </span>
        )}
      </div>
    </div>
  );
}
