'use client';

/**
 * Shared Ocean Glass page hero banner for Workspace modules (Phase 17.1J.1).
 * Purely decorative SVG contour / flight-path motif stays at 5–12% opacity and never blocks clicks.
 */
export default function OceanPageHeader({
  eyebrow,
  title,
  description,
  actions,
  children,
  className = '',
  compact = false,
}) {
  return (
    <section
      className={`relative overflow-hidden rounded-[24px] border border-white/35 text-white shadow-[0_12px_32px_rgba(0,125,122,0.12)] ${
        compact ? 'px-5 py-5 sm:px-7 sm:py-6' : 'px-5 py-6 sm:px-8 sm:py-7'
      } ${className}`}
      style={{
        background: 'linear-gradient(115deg, #07525F 0%, #007D7A 55%, #07877F 100%)',
      }}
    >
      {/* Subtle mint radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(167,243,232,0.22) 0%, rgba(167,243,232,0) 70%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(20,184,166,0.2) 0%, rgba(20,184,166,0) 72%)',
        }}
      />

      {/* Decorative topographic contour lines, dashed flight path & outline plane (opacity 5–12%) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 800 200"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.11]"
      >
        <path
          d="M-20 158 C 120 110, 220 190, 380 132 C 520 82, 640 165, 830 105"
          stroke="#A7F3E8"
          strokeWidth="1.25"
        />
        <path
          d="M-20 182 C 150 132, 260 205, 420 150 C 560 102, 680 175, 830 130"
          stroke="#FFFFFF"
          strokeWidth="1"
        />
        <path
          d="M420 168 C 495 100, 565 82, 650 54 C 695 40, 735 32, 775 26"
          stroke="#FFFFFF"
          strokeWidth="1.4"
          strokeDasharray="6 6"
          strokeLinecap="round"
        />
        <g transform="translate(692,36) rotate(-14)">
          <path
            d="M0 10 L26 2 L19 11 L24 19 L17 19 L12 13 L5 15 L6 20 L2 21 L0 15 L-5 13 L0 10 Z"
            stroke="#FFFFFF"
            strokeWidth="1.3"
            strokeLinejoin="round"
            fill="none"
          />
        </g>
        <circle cx="420" cy="168" r="3.5" fill="#A7F3E8" />
      </svg>

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0">
          {eyebrow && (
            <span className="inline-block text-[11px] sm:text-[12px] font-label font-semibold uppercase tracking-[0.14em] text-[#A7F3E8]">
              {eyebrow}
            </span>
          )}
          <h1 className="font-headline text-[24px] sm:text-[30px] lg:text-[34px] font-extrabold leading-[1.15] tracking-[-0.025em] text-white mt-1.5">
            {title}
          </h1>
          {description && (
            <p className="text-[14px] sm:text-[15px] leading-[1.55] text-white/90 mt-1.5 max-w-2xl">
              {description}
            </p>
          )}
        </div>
        {actions && (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {actions}
          </div>
        )}
      </div>

      {children && <div className="relative z-10 mt-4">{children}</div>}
    </section>
  );
}
