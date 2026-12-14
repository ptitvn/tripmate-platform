'use client';
import { useState } from 'react';
import { FALLBACK_TRAVEL_SVG, resolveTravelImage } from '@/lib/travel-images';

export default function TravelImage({
  slug,
  province,
  name,
  destination,
  category,
  imageUrl,
  alt,
  className = '',
  imgClassName = '',
  hoverZoom = true,
  priority = false,
  aspectClass = 'aspect-[16/10]',
  children,
}) {
  const resolved = resolveTravelImage({ slug, province, name, destination, category, imageUrl });
  const [src, setSrc] = useState(resolved.url);
  const [loaded, setLoaded] = useState(false);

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
          if (src !== FALLBACK_TRAVEL_SVG) {
            setSrc(FALLBACK_TRAVEL_SVG);
          }
          setLoaded(true);
        }}
        className={`h-full w-full object-cover transition-all duration-500 ease-out ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${hoverZoom ? 'group-hover:scale-105' : ''} ${imgClassName}`}
      />
      {children}
    </div>
  );
}
