'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { isNavItemActive, PUBLIC_NAV_ITEMS } from '@/config/navigation';
import { useAuth } from '@/context/AuthContext';
import MobileNavigation from './MobileNavigation';

export default function PublicHeader() {
  const pathname = usePathname();
  const { user } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      <header className="no-print sticky top-0 z-30 h-16 bg-surface border-b border-border">
        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg h-full flex items-center justify-between gap-gutter-md">
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md"
          >
            <span className="w-9 h-9 rounded-md bg-primary text-on-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                explore
              </span>
            </span>
            <span className="font-headline text-title-lg text-on-surface">TripMate AI</span>
          </Link>

          <nav aria-label="Điều hướng chính" className="hidden lg:flex items-center gap-gutter-lg h-full">
            {PUBLIC_NAV_ITEMS.map(item => {
              const active = isNavItemActive(pathname, item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={
                    active
                      ? 'h-full inline-flex items-center font-label text-label-lg text-primary border-b-2 border-primary'
                      : 'h-full inline-flex items-center font-label text-label-lg text-on-surface-muted hover:text-on-surface border-b-2 border-transparent transition-colors duration-state-change'
                  }
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-gutter-sm shrink-0">
            {user ? (
              <Link
                href="/ai-planner"
                className="inline-flex items-center justify-center gap-1.5 px-gutter-md py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  auto_awesome
                </span>
                <span className="max-w-[140px] truncate">{user.fullName || user.name}</span>
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden sm:inline-flex items-center justify-center px-gutter-md py-2 rounded-md bg-surface text-on-surface border border-border hover:border-primary hover:text-primary font-label text-label-lg transition-colors duration-state-change"
                >
                  Đăng nhập
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center px-gutter-md py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg transition-colors duration-state-change"
                >
                  Đăng ký
                </Link>
              </>
            )}
            <button
              type="button"
              aria-label="Mở menu điều hướng"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-border text-on-surface hover:bg-secondary"
            >
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                menu
              </span>
            </button>
          </div>
        </div>
      </header>
      <MobileNavigation open={drawerOpen} onClose={() => setDrawerOpen(false)} variant="public" />
    </>
  );
}
