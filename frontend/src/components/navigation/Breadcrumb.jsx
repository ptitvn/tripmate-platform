'use client';
import Link from 'next/link';

export default function Breadcrumb({ items = [], dark = false }) {
  if (!items.length) return null;
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 min-w-0 text-body-md font-body">
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5 min-w-0">
            {idx > 0 && (
              <span className={dark ? 'text-on-primary/40' : 'text-on-surface-muted/60'} aria-hidden="true">
                /
              </span>
            )}
            {item.href && !isLast ? (
              <Link
                href={item.href}
                className={
                  dark
                    ? 'text-on-primary/75 hover:text-on-primary truncate transition-colors duration-state-change'
                    : 'text-on-surface-muted hover:text-primary truncate transition-colors duration-state-change'
                }
              >
                {item.label}
              </Link>
            ) : (
              <span
                aria-current={isLast ? 'page' : undefined}
                className={
                  dark
                    ? 'font-label text-label-lg text-on-primary truncate'
                    : 'font-label text-label-lg text-on-surface truncate'
                }
              >
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
