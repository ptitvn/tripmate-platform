'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { isNavItemActive, TRIP_TABS } from '@/config/navigation';

export function TripHeader({
  tripTitle = 'Đà Lạt 4N3Đ (Mẫu xem trước)',
  destination = 'Đà Lạt, Lâm Đồng',
  dateRange = '18/12/2026 – 21/12/2026',
  membersCount = 4,
  status = 'Đang lập kế hoạch',
}) {
  return (
    <section className="bg-surface border-b border-border px-gutter-md lg:px-gutter-lg pt-gutter-md">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3">
        <div className="min-w-0 flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-headline text-headline-sm text-on-surface truncate">{tripTitle}</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-primary font-label text-label-sm">
              {status}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-body text-body-md text-on-surface-muted">
            <span className="inline-flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">
                location_on
              </span>
              {destination}
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                calendar_month
              </span>
              {dateRange}
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                groups
              </span>
              {membersCount} thành viên
            </span>
          </div>
        </div>

        <div className="no-print flex items-center gap-2 shrink-0">
          <Link
            href="/screens/trip-15"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-border bg-surface text-on-surface hover:border-primary font-label text-label-md transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              share
            </span>
            <span>Chia sẻ</span>
          </Link>
          <Link
            href="/screens/trip-14"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              edit
            </span>
            <span>Chỉnh sửa</span>
          </Link>
        </div>
      </div>
      <TripNavigation />
    </section>
  );
}

export default function TripNavigation() {
  const pathname = usePathname();

  return (
    <nav aria-label="Điều hướng chi tiết chuyến đi" className="no-print flex items-center gap-1 overflow-x-auto -mb-px">
      {TRIP_TABS.map(tab => {
        const active = isNavItemActive(pathname, tab);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? 'page' : undefined}
            className={`inline-flex items-center gap-1.5 px-3 py-2.5 border-b-2 font-label text-label-md whitespace-nowrap transition-colors duration-state-change ${
              active
                ? 'border-primary text-primary font-semibold'
                : 'border-transparent text-on-surface-muted hover:text-on-surface hover:border-border-strong'
            }`}
          >
            <span className={`material-symbols-outlined text-[17px] ${active ? 'text-primary' : ''}`} aria-hidden="true">
              {tab.icon}
            </span>
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
