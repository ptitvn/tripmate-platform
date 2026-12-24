'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import glass from './Sunrise.module.css';

const SHOWCASE_SLIDES = [
  {
    key: 'hagiang',
    src: '/images/auth/login-hagiang.webp',
    alt: 'Hẻm Tu Sản và sông Nho Quế tại Hà Giang, Việt Nam',
    shortLabel: 'Hà Giang',
    location: 'Hẻm Tu Sản – Sông Nho Quế, Hà Giang',
    credit: 'Wikimedia Commons (CC BY-SA 4.0 · NKSTTSSHNVN)',
  },
  {
    key: 'trangan',
    src: '/images/auth/register-trangan.webp',
    alt: 'Danh thắng Tam Cốc – Tràng An tại Ninh Bình, Việt Nam',
    shortLabel: 'Tràng An',
    location: 'Tam Cốc – Tràng An, Ninh Bình',
    credit: 'Wikimedia Commons (CC BY-SA 3.0 · GilVon)',
  },
  {
    key: 'hoian',
    src: '/images/auth/forgot-hoian.webp',
    alt: 'Phố cổ Hội An và Chùa Cầu tại Quảng Nam, Việt Nam',
    shortLabel: 'Hội An',
    location: 'Phố cổ Hội An, Quảng Nam',
    credit: 'Wikimedia Commons (CC BY-SA 4.0 · Steffen Schmitz)',
  },
];

const FEATURE_PILLS = [
  { icon: 'auto_awesome', label: '3 phương án AI' },
  { icon: 'account_balance_wallet', label: 'Chia tiền nhóm' },
  { icon: 'map', label: '35+ điểm đến VN' },
];

export default function AuthSplitShell({
  immersive = false,
  imageSrc,
  imageAlt,
  locationLabel,
  imageCredit,
  headline,
  subheadline,
  children,
}) {
  const pathname = usePathname();
  const isLoginRoute = pathname === '/login';
  const isRegisterRoute = pathname === '/register';
  const showModeTabs = isLoginRoute || isRegisterRoute;

  const slides = useMemo(() => {
    const matchedIdx = SHOWCASE_SLIDES.findIndex(s => s.src === imageSrc);
    if (matchedIdx >= 0) {
      return [
        SHOWCASE_SLIDES[matchedIdx],
        ...SHOWCASE_SLIDES.filter((_, idx) => idx !== matchedIdx),
      ];
    }
    return [
      {
        key: 'custom',
        src: imageSrc,
        alt: imageAlt || 'Du lịch Việt Nam cùng TripMate AI',
        shortLabel: locationLabel?.split(',')[0] || 'Việt Nam',
        location: locationLabel || 'Việt Nam',
        credit: imageCredit || '',
      },
      ...SHOWCASE_SLIDES.slice(0, 2),
    ];
  }, [imageSrc, imageAlt, locationLabel, imageCredit]);

  const [selectedKey, setSelectedKey] = useState(null);

  const activeIdx = useMemo(() => {
    if (!selectedKey) return 0;
    const found = slides.findIndex(s => s.key === selectedKey);
    return found >= 0 ? found : 0;
  }, [selectedKey, slides]);

  useEffect(() => {
    const media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (media?.matches) return undefined;
    const timer = setInterval(() => {
      setSelectedKey(prev => {
        const curIdx = prev ? slides.findIndex(s => s.key === prev) : 0;
        const nextIdx = ((curIdx >= 0 ? curIdx : 0) + 1) % slides.length;
        return slides[nextIdx].key;
      });
    }, 9000);
    return () => clearInterval(timer);
  }, [slides]);

  const currentSlide = slides[activeIdx] || slides[0];

  if (immersive) {
    const fallbackBg = isRegisterRoute
      ? '/images/auth/hills.webp'
      : pathname?.includes('forgot-password')
      ? '/images/destinations/ha-giang/song-nho-que-hem-tu-san.webp'
      : pathname?.includes('reset-password')
      ? '/images/destinations/sa-pa/dinh-fansipan.webp'
      : pathname?.includes('verify-email')
      ? '/images/destinations/da-nang/my-khe.webp'
      : '/images/auth/beach.webp';

    const resolvedLocation = isRegisterRoute
      ? 'Ảnh minh họa AI'
      : pathname?.includes('forgot-password')
      ? 'Hẻm Tu Sản – Sông Nho Quế, Hà Giang'
      : pathname?.includes('reset-password')
      ? 'Đỉnh Fansipan, Sa Pa'
      : pathname?.includes('verify-email')
      ? 'Biển Mỹ Khê, Đà Nẵng'
      : 'Ảnh minh họa AI';

    return (
      <main
        className={glass.scene}
        style={{ '--auth-bg-image': `url('${fallbackBg}')` }}
      >
        <section className={glass.card}>
          <div className={glass.cardTopRow}>
            <Link href="/" className={glass.brand} aria-label="TripMate AI – Trang chủ">
              <span className={glass.brandIcon}>
                <span className="material-symbols-outlined text-[19px]" aria-hidden="true">explore</span>
              </span>
              <span>TripMate <span style={{ color: '#007F7B' }}>AI</span></span>
            </Link>
            <Link href="/" className={glass.backHome}>
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">arrow_back</span>
              <span>Trang chủ</span>
            </Link>
          </div>
          {children}
        </section>
        <div className={glass.cardLocation} aria-hidden="true">
          <span className="material-symbols-outlined text-[14px] text-[#A7F3E8]">location_on</span>
          <span>{resolvedLocation}</span>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-background text-on-background font-body antialiased grid grid-cols-1 lg:grid-cols-12">
      {/* Left Editorial Photography Showcase (Desktop) */}
      <aside className="hidden lg:flex lg:col-span-6 xl:col-span-7 p-4 xl:p-5 bg-background">
        <div
          className="relative w-full h-full min-h-[640px] overflow-hidden flex flex-col justify-between p-8 xl:p-10"
          style={{ borderRadius: '24px', backgroundColor: '#0C2D27', boxShadow: '0 22px 54px -24px rgba(12,45,39,0.45)' }}
        >
          {/* Background crossfade photography */}
          {slides.map((slide, idx) => (
            <img
              key={slide.key}
              src={slide.src}
              alt={slide.alt}
              className={`absolute inset-0 w-full h-full object-cover transition-all duration-1000 ease-out motion-reduce:transition-none ${
                idx === activeIdx ? 'opacity-100 scale-100' : 'opacity-0 scale-105 pointer-events-none'
              }`}
              loading={idx === 0 ? 'eager' : 'lazy'}
              decoding="async"
            />
          ))}

          {/* High-contrast multi-stop editorial scrim */}
          <div className="absolute inset-0 tm-auth-photo-scrim" aria-hidden="true" />

          {/* Top Bar: High-Contrast Dark Frosted Brand Pill + Location Badge */}
          <div className="relative z-10 flex items-center justify-between gap-4 tm-fade-in">
            <Link
              href="/"
              className="tm-auth-brand-pill inline-flex items-center gap-2.5 rounded-full px-3.5 py-2 hover:opacity-95 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            >
              <span className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center shadow-sm">
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  explore
                </span>
              </span>
              <span className="font-headline text-sm font-extrabold tracking-tight text-white">
                TripMate <span style={{ color: '#F2D08B' }}>AI</span>
              </span>
            </Link>

            <span className="tm-auth-brand-pill inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-label font-semibold text-white">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: '#34D399', boxShadow: '0 0 8px #34D399' }}
                aria-hidden="true"
              />
              <span>{currentSlide.location}</span>
            </span>
          </div>

          {/* Bottom Storytelling Stack — Clean, Uncluttered, Crisp Contrast */}
          <div className="relative z-10 flex flex-col gap-5 max-w-xl tm-slide-up">
            {/* Sleek Single-Row Capability Chips */}
            <div className="flex flex-wrap items-center gap-2">
              {FEATURE_PILLS.map(item => (
                <span
                  key={item.label}
                  className="tm-auth-chip-dark inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-label font-medium text-white"
                >
                  <span className="material-symbols-outlined text-[15px]" style={{ color: '#6EE7B7' }} aria-hidden="true">
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </span>
              ))}
            </div>

            <div className="flex flex-col gap-2">
              <h2
                className="font-headline text-3xl xl:text-4xl font-extrabold text-white leading-tight tracking-tight"
                style={{ textShadow: '0 2px 14px rgba(0,0,0,0.45)' }}
              >
                {headline}
              </h2>
              <p
                className="font-body text-sm xl:text-base leading-relaxed max-w-lg"
                style={{ color: 'rgba(255,255,255,0.9)', textShadow: '0 1px 8px rgba(0,0,0,0.4)' }}
              >
                {subheadline}
              </p>
            </div>

            {/* Destination Switcher + Real Photo Attribution */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/20">
              <div className="flex items-center gap-1.5" role="tablist" aria-label="Điểm đến nổi bật">
                {slides.map((slide, idx) => {
                  const active = idx === activeIdx;
                  return (
                    <button
                      key={slide.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedKey(slide.key)}
                      className={`px-3 py-1 rounded-full text-xs font-label font-semibold transition-all duration-200 ${
                        active
                          ? 'bg-white text-on-surface shadow-sm'
                          : 'tm-auth-chip-dark text-white/90 hover:text-white'
                      }`}
                    >
                      {slide.shortLabel}
                    </button>
                  );
                })}
              </div>
              {currentSlide.credit && (
                <p className="text-[11px]" style={{ color: 'rgba(255,255,255,0.72)' }}>
                  Ảnh thực tế: {currentSlide.credit}
                </p>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Right Auth Panel */}
      <main className="lg:col-span-6 xl:col-span-5 relative flex flex-col justify-between px-4 sm:px-8 xl:px-10 py-4 sm:py-6 min-h-screen">
        {/* Top Utility Navigation */}
        <header className="relative z-10 w-full max-w-[440px] mx-auto flex items-center justify-between gap-3">
          <Link
            href="/"
            className="group inline-flex items-center gap-1.5 rounded-full bg-surface border border-border hover:border-primary px-3.5 py-1.5 text-xs font-label font-semibold text-on-surface shadow-sm transition-colors"
          >
            <span
              className="material-symbols-outlined text-[15px] text-primary transition-transform duration-150 group-hover:-translate-x-0.5"
              aria-hidden="true"
            >
              arrow_back
            </span>
            <span>Trang chủ</span>
          </Link>

          {showModeTabs ? (
            <nav
              aria-label="Chuyển đổi đăng nhập hoặc đăng ký"
              className="inline-flex items-center rounded-full p-1 border border-border"
              style={{ backgroundColor: '#EDF2F0' }}
            >
              <Link
                href="/login"
                className={`px-3.5 py-1 rounded-full text-xs font-label font-semibold transition-all ${
                  isLoginRoute
                    ? 'bg-surface text-on-surface shadow-sm'
                    : 'text-on-surface-muted hover:text-on-surface'
                }`}
              >
                Đăng nhập
              </Link>
              <Link
                href="/register"
                className={`px-3.5 py-1 rounded-full text-xs font-label font-semibold transition-all ${
                  isRegisterRoute
                    ? 'bg-surface text-on-surface shadow-sm'
                    : 'text-on-surface-muted hover:text-on-surface'
                }`}
              >
                Đăng ký
              </Link>
            </nav>
          ) : (
            <Link
              href="/login"
              className="text-xs font-label font-semibold text-primary hover:underline"
            >
              Đăng nhập →
            </Link>
          )}
        </header>

        {/* Center Elevated Auth Card */}
        <div className="relative z-10 w-full max-w-[440px] mx-auto my-4 flex flex-col gap-3.5 tm-fade-in">
          {/* Mobile Compact Editorial Banner */}
          <div className="lg:hidden relative rounded-xl overflow-hidden h-32 shadow-md" style={{ backgroundColor: '#0C2D27' }}>
            <img
              src={currentSlide.src}
              alt={currentSlide.alt}
              className="absolute inset-0 w-full h-full object-cover"
              loading="eager"
              decoding="async"
            />
            <div className="absolute inset-0 tm-auth-photo-scrim" aria-hidden="true" />
            <div className="relative z-10 h-full p-3.5 flex flex-col justify-between">
              <span className="tm-auth-brand-pill inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-label font-semibold text-white">
                <span>{currentSlide.shortLabel}</span>
              </span>
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center shadow">
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    explore
                  </span>
                </span>
                <span className="font-headline text-sm font-extrabold text-white">
                  TripMate <span style={{ color: '#F2D08B' }}>AI</span>
                </span>
              </div>
            </div>
          </div>

          <div className="tm-auth-card p-6 sm:p-7">
            {children}
          </div>
        </div>

        {/* Bottom Trust & Legal Footer */}
        <footer className="relative z-10 w-full max-w-[440px] mx-auto flex flex-wrap items-center justify-between gap-2 text-[11px] text-on-surface-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[14px] text-primary" aria-hidden="true">
              verified_user
            </span>
            <span>Bảo mật phiên &amp; chống giả mạo CSRF</span>
          </span>
          <div className="flex items-center gap-3">
            <Link href="/privacy" className="hover:text-primary transition-colors">
              Bảo mật
            </Link>
            <Link href="/terms" className="hover:text-primary transition-colors">
              Điều khoản
            </Link>
          </div>
        </footer>
      </main>
    </div>
  );
}
