'use client';
import { useState } from 'react';
import { FALLBACK_TRAVEL_SVG, resolveTravelImage } from '@/lib/travel-images';

function InnerTravelImage({
  resolved,
  alt,
  showAttribution,
  className,
  imgClassName,
  hoverZoom,
  priority,
  aspectClass,
  children,
}) {
  const [src, setSrc] = useState(resolved.url);
  const [loaded, setLoaded] = useState(!resolved.hasImage);

  return (
    <div className={`relative overflow-hidden bg-secondary/70 ${aspectClass} ${className}`}>
      {!loaded && (
        <div
          className="absolute inset-0 bg-gradient-to-r from-secondary via-background to-secondary tm-shimmer"
          aria-hidden="true"
        />
      )}
      <img
        src={src}
        alt={alt || resolved.alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (resolved.fallbackUrl && src !== resolved.fallbackUrl && src !== FALLBACK_TRAVEL_SVG) {
            setSrc(resolved.fallbackUrl);
          } else if (src !== FALLBACK_TRAVEL_SVG) {
            setSrc(FALLBACK_TRAVEL_SVG);
          }
          setLoaded(true);
        }}
        className={`h-full w-full object-cover transition-all duration-500 ease-out ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${hoverZoom && resolved.hasImage ? 'group-hover:scale-105' : ''} ${imgClassName}`}
      />
      {resolved.isRegionalIllustration && (
        <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/60 text-white text-[10px] backdrop-blur-sm">
          Ảnh minh họa khu vực
        </span>
      )}
      {showAttribution && resolved.license && (
        <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/60 text-white text-[10px] backdrop-blur-sm max-w-[75%] truncate">
          {resolved.license}{resolved.url?.includes('wikimedia.org') || resolved.url?.startsWith('/images/destinations/') ? ' • Wikimedia Commons' : ''}
        </span>
      )}
      {children}
    </div>
  );
}

export default function TravelImage({
  slug,
  province,
  name,
  destination,
  imageUrl,
  alt,
  allowRegionalFallback = false,
  variantIndex = 0,
  showAttribution = false,
  className = '',
  imgClassName = '',
  hoverZoom = true,
  priority = false,
  aspectClass = 'aspect-[16/10]',
  children,
}) {
  const resolved = resolveTravelImage({
    slug,
    province,
    name,
    destination,
    imageUrl,
    allowRegionalFallback,
    variantIndex,
  });

  return (
    <InnerTravelImage
      key={resolved.url}
      resolved={resolved}
      alt={alt}
      showAttribution={showAttribution}
      className={className}
      imgClassName={imgClassName}
      hoverZoom={hoverZoom}
      priority={priority}
      aspectClass={aspectClass}
    >
      {children}
    </InnerTravelImage>
  );
}
