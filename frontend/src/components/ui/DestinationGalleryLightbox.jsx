'use client';
import { useEffect, useRef, useState } from 'react';
import { getImageSourceLabel } from '@/lib/travel-images';

export default function DestinationGalleryLightbox({ gallery = [], destinationName = '' }) {
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [zoomed, setZoomed] = useState(false);
  const touchStartXRef = useRef(null);

  const count = gallery.length;

  useEffect(() => {
    if (lightboxIndex === null) return undefined;
    const onKey = e => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
        setZoomed(false);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex(i => (i + 1) % count);
        setZoomed(false);
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex(i => (i - 1 + count) % count);
        setZoomed(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex, count]);

  if (count <= 1) return null;

  const active = lightboxIndex !== null ? gallery[lightboxIndex] : null;

  return (
    <>
      <div className="px-6 py-3 bg-white border-b border-[#E2E8F0] flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-label font-semibold text-[#142D29]">
            Thư viện hình ảnh ({count})
          </span>
          <button
            type="button"
            onClick={() => { setLightboxIndex(0); setZoomed(false); }}
            className="text-[#087F73] hover:text-[#103D35] font-label font-semibold"
          >
            Xem tất cả ảnh →
          </button>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {gallery.slice(0, 8).map((img, idx) => (
            <button
              key={img.id || img.imageUrl}
              type="button"
              onClick={() => { setLightboxIndex(idx); setZoomed(false); }}
              className="relative w-24 h-16 sm:w-28 sm:h-[70px] rounded-xl overflow-hidden border border-[#E2E8F0] hover:border-[#087F73] shrink-0 bg-[#F8F7F3] group"
              aria-label={`Xem ảnh ${idx + 1} của ${destinationName}`}
            >
              <img
                src={img.thumbnailUrl || img.imageUrl}
                alt={img.altText || `${destinationName} ${idx + 1}`}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
              />
              {img.isCover && (
                <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/65 text-white text-[9px] font-semibold">
                  Bìa
                </span>
              )}
              {idx === 7 && count > 8 && (
                <span className="absolute inset-0 bg-black/55 text-white text-xs font-bold flex items-center justify-center">
                  +{count - 8}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {active && (
        <div
          className="fixed inset-0 z-50 bg-black/92 flex flex-col justify-between p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Bộ sưu tập ảnh ${destinationName}`}
          onTouchStart={e => { touchStartXRef.current = e.touches[0]?.clientX ?? null; }}
          onTouchEnd={e => {
            if (touchStartXRef.current === null) return;
            const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartXRef.current;
            if (Math.abs(dx) > 45) {
              setLightboxIndex(i => (dx < 0 ? (i + 1) % count : (i - 1 + count) % count));
              setZoomed(false);
            }
            touchStartXRef.current = null;
          }}
        >
          <div className="flex items-center justify-between text-white text-xs max-w-6xl w-full mx-auto">
            <span className="font-mono">
              {lightboxIndex + 1} / {count} · {destinationName}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomed(z => !z)}
                className="px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 font-semibold"
              >
                {zoomed ? 'Thu nhỏ' : 'Phóng to'}
              </button>
              <button
                type="button"
                onClick={() => { setLightboxIndex(null); setZoomed(false); }}
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-lg flex items-center justify-center"
                aria-label="Đóng bộ sưu tập"
              >
                ×
              </button>
            </div>
          </div>

          <div className="relative flex-1 flex items-center justify-center overflow-hidden my-3">
            <button
              type="button"
              onClick={() => { setLightboxIndex(i => (i - 1 + count) % count); setZoomed(false); }}
              className="absolute left-2 sm:left-6 z-10 w-10 h-10 rounded-full bg-black/55 hover:bg-black/80 text-white text-xl flex items-center justify-center"
              aria-label="Ảnh trước"
            >
              ‹
            </button>
            <img
              src={active.imageUrl}
              alt={active.altText || destinationName}
              onClick={() => setZoomed(z => !z)}
              className={`max-h-[76vh] max-w-full object-contain rounded-lg transition-transform duration-300 cursor-zoom-in ${
                zoomed ? 'scale-150 cursor-zoom-out' : 'scale-100'
              }`}
            />
            <button
              type="button"
              onClick={() => { setLightboxIndex(i => (i + 1) % count); setZoomed(false); }}
              className="absolute right-2 sm:right-6 z-10 w-10 h-10 rounded-full bg-black/55 hover:bg-black/80 text-white text-xl flex items-center justify-center"
              aria-label="Ảnh tiếp theo"
            >
              ›
            </button>
          </div>

          <div className="max-w-4xl w-full mx-auto text-center text-white/85 text-xs space-y-1">
            {active.description && <p className="text-white">{active.description}</p>}
            <p>
              {getImageSourceLabel(active.sourceType, active.imageUrl)}
              {active.author ? ` · Tác giả: ${active.author}` : ''}
              {active.license ? ` · Giấy phép: ${active.license}` : ''}
              {active.sourceUrl && (
                <>
                  {' · '}
                  <a href={active.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline text-[#E5C992]">
                    Xem nguồn gốc ↗
                  </a>
                </>
              )}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
