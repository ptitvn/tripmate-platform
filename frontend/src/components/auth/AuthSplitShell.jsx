'use client';
import Link from 'next/link';

export default function AuthSplitShell({
  imageSrc,
  imageAlt,
  locationLabel,
  imageCredit,
  headline,
  subheadline,
  children,
}) {
  return (
    <div className="bg-background text-on-background font-body antialiased min-h-screen grid grid-cols-1 lg:grid-cols-12">
      <aside className="hidden lg:flex lg:col-span-6 relative bg-on-background overflow-hidden flex-col justify-between p-10 xl:p-14">
        <img
          src={imageSrc}
          alt={imageAlt}
          className="absolute inset-0 w-full h-full object-cover scale-[1.01] transition-transform duration-700 motion-reduce:transition-none"
          loading="eager"
          decoding="async"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-on-background/90 via-on-background/45 to-on-background/35"
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center justify-between gap-4 tm-fade-in">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-lg px-2 py-1 -ml-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 hover:opacity-95 transition-opacity"
          >
            <span className="w-9 h-9 rounded-lg bg-primary text-on-primary flex items-center justify-center shadow-md">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                explore
              </span>
            </span>
            <span className="font-headline text-title-lg text-white drop-shadow-sm">TripMate AI</span>
          </Link>

          {locationLabel && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/35 backdrop-blur-md border border-white/20 px-3 py-1 text-xs font-label text-white/95">
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                location_on
              </span>
              <span>{locationLabel}</span>
            </span>
          )}
        </div>

        <div className="relative z-10 max-w-lg flex flex-col gap-4 tm-slide-up">
          <h2 className="font-headline text-headline-lg text-white text-balance drop-shadow-sm leading-tight">
            {headline}
          </h2>
          <p className="font-body text-body-lg text-white/90 leading-relaxed">{subheadline}</p>
          {imageCredit && (
            <p className="text-[11px] text-white/70 pt-2">Ảnh thực tế: {imageCredit}</p>
          )}
        </div>
      </aside>

      <main className="lg:col-span-6 flex flex-col justify-center px-5 sm:px-10 xl:px-14 py-8 sm:py-12 bg-surface min-h-screen">
        <div className="max-w-md w-full mx-auto flex flex-col gap-6 tm-fade-in">
          <div className="flex items-center justify-between lg:hidden pb-2 border-b border-border/60">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md"
            >
              <span className="w-9 h-9 rounded-lg bg-primary text-on-primary flex items-center justify-center shadow-sm">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  explore
                </span>
              </span>
              <span className="font-headline text-title-lg text-on-surface">TripMate AI</span>
            </Link>
            <Link href="/" className="font-label text-xs text-primary hover:underline">
              ← Trang chủ
            </Link>
          </div>

          {children}
        </div>
      </main>
    </div>
  );
}
