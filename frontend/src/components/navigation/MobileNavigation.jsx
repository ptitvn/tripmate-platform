'use client';
import { Suspense, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import {
  isNavItemActive,
  PUBLIC_NAV_ITEMS,
  USER_SIDEBAR_GROUPS,
} from '@/config/navigation';
import { ADMIN_GROUPS, isAdminNavItemActive } from '@/lib/admin-navigation';

function AdminMobileGroups({ pathname, onClose }) {
  const searchParams = useSearchParams();
  const currentTab = searchParams.get('tab') || 'dashboard';

  return (
    <div className="flex flex-col gap-3.5">
      {ADMIN_GROUPS.map((group) => (
        <div key={group.heading} className="flex flex-col gap-1">
          <span className="px-3 text-[10px] font-label font-semibold uppercase tracking-[0.14em] text-[#A7F3E8]/85">
            {group.heading}
          </span>
          {group.items.map((item) => {
            const active = isAdminNavItemActive(pathname, currentTab, item);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                aria-current={active ? 'page' : undefined}
                className={
                  active
                    ? 'flex items-center gap-3 px-3 h-10 rounded-md bg-primary text-on-primary font-label text-label-md'
                    : 'flex items-center gap-3 px-3 h-10 rounded-md text-on-primary/80 hover:bg-on-primary/10 hover:text-on-primary font-label text-label-md transition-colors duration-state-change'
                }
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export default function MobileNavigation({ open, onClose, variant = 'public' }) {
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const isAdmin = variant === 'admin';
  const isWorkspace = variant === 'workspace';

  return (
    <div
      className="no-print fixed inset-0 z-[120] flex lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Menu điều hướng di động"
    >
      <button
        type="button"
        aria-label="Đóng nền menu"
        className="fixed inset-0 bg-on-background/50 transition-opacity duration-surface-enter"
        onClick={onClose}
      />
      <aside
        className={`relative z-10 w-72 max-w-[85vw] h-screen flex flex-col justify-between shadow-lg ${
          isAdmin
            ? 'bg-[#0B253B] text-on-primary border-r border-on-primary/15'
            : 'bg-surface text-on-surface border-r border-border'
        }`}
      >
        <div
          className={`h-16 px-gutter-md flex items-center justify-between shrink-0 border-b ${
            isAdmin ? 'border-on-primary/15' : 'border-border'
          }`}
        >
          <Link href={isAdmin ? '/admin' : '/'} onClick={onClose} className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-md bg-primary text-on-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {isAdmin ? 'admin_panel_settings' : 'explore'}
              </span>
            </span>
            <span className={`font-headline text-title-md ${isAdmin ? 'text-on-primary' : 'text-on-surface'}`}>
              {isAdmin ? 'TripMate Admin' : 'TripMate AI'}
            </span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng menu"
            className={`w-9 h-9 rounded-md border inline-flex items-center justify-center ${
              isAdmin
                ? 'border-on-primary/20 text-on-primary/80 hover:bg-on-primary/10'
                : 'border-border text-on-surface-muted hover:bg-background'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <nav aria-label="Điều hướng di động" className="flex-1 overflow-y-auto p-gutter-md flex flex-col gap-4">
          {isWorkspace ? (
            USER_SIDEBAR_GROUPS.map((group) => (
              <div key={group.id} className="flex flex-col gap-1">
                <span className="px-3 text-[11px] font-label uppercase tracking-wider text-on-surface-muted">
                  {group.label}
                </span>
                {group.items.map((item) => {
                  const active = isNavItemActive(pathname, item);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      aria-current={active ? 'page' : undefined}
                      className={
                        active
                          ? 'flex items-center gap-3 px-3 h-10 rounded-md bg-secondary text-primary font-label text-label-lg'
                          : 'flex items-center gap-3 px-3 h-10 rounded-md text-on-surface-muted hover:bg-background hover:text-on-surface font-label text-label-lg transition-colors duration-state-change'
                      }
                    >
                      <span className={`material-symbols-outlined text-[20px] ${active ? 'text-primary' : ''}`} aria-hidden="true">
                        {item.icon}
                      </span>
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            ))
          ) : isAdmin ? (
            <Suspense fallback={null}>
              <AdminMobileGroups pathname={pathname} onClose={onClose} />
            </Suspense>
          ) : (
            <div className="flex flex-col gap-1">
              {PUBLIC_NAV_ITEMS.map((item) => {
                const active = isNavItemActive(pathname, item);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    aria-current={active ? 'page' : undefined}
                    className={
                      active
                        ? 'flex items-center gap-3 px-3 h-10 rounded-md bg-secondary text-primary font-label text-label-lg'
                        : 'flex items-center gap-3 px-3 h-10 rounded-md text-on-surface-muted hover:bg-background hover:text-on-surface font-label text-label-lg transition-colors duration-state-change'
                    }
                  >
                    <span className={`material-symbols-outlined text-[20px] ${active ? 'text-primary' : ''}`} aria-hidden="true">
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              <Link
                href="/dashboard"
                onClick={onClose}
                className="flex items-center gap-3 px-3 h-10 rounded-md text-on-surface-muted hover:bg-background hover:text-on-surface font-label text-label-lg mt-2 border-t border-border pt-2"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  dashboard
                </span>
                <span>Không gian cá nhân</span>
              </Link>
            </div>
          )}
        </nav>

        {!isWorkspace && !isAdmin && (
          <div className="p-gutter-md border-t border-border grid grid-cols-2 gap-2 shrink-0">
            <Link
              href="/login"
              onClick={onClose}
              className="py-2.5 rounded-md border border-border bg-surface text-on-surface text-center font-label text-label-md hover:border-primary"
            >
              Đăng nhập
            </Link>
            <Link
              href="/register"
              onClick={onClose}
              className="py-2.5 rounded-md bg-primary text-on-primary text-center font-label text-label-md hover:bg-primary-hover"
            >
              Đăng ký
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
