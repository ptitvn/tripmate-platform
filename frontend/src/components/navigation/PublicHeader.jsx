'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { isNavItemActive, PUBLIC_NAV_ITEMS } from '@/config/navigation';
import { useAuth } from '@/context/AuthContext';
import MobileNavigation from './MobileNavigation';

export default function PublicHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logoutUser } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function onDocClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const displayName = user?.fullName || user?.name || user?.email || 'Tài khoản';
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase() || '')
    .join('');

  async function handleLogout() {
    setMenuOpen(false);
    await logoutUser();
    router.push('/');
  }

  return (
    <>
      <header className="no-print sticky top-0 z-30 h-16 bg-surface/95 backdrop-blur-sm border-b border-border">
        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg h-full flex items-center justify-between gap-gutter-md">
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md"
          >
            <span className="w-9 h-9 rounded-md bg-primary text-on-primary flex items-center justify-center shadow-sm">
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
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen(v => !v)}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full border border-border bg-background hover:border-primary transition-colors"
                >
                  <span className="w-7 h-7 rounded-full bg-primary text-on-primary text-xs font-bold flex items-center justify-center shrink-0">
                    {initials || 'U'}
                  </span>
                  <span className="hidden sm:inline max-w-[130px] truncate font-label text-xs text-on-surface">
                    {displayName}
                  </span>
                  <span className="material-symbols-outlined text-[16px] text-on-surface-muted" aria-hidden="true">
                    {menuOpen ? 'expand_less' : 'expand_more'}
                  </span>
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-surface shadow-lg py-1.5 z-50 tm-fade-in"
                  >
                    <div className="px-3.5 py-2 border-b border-border">
                      <p className="text-xs font-semibold text-on-surface truncate">{displayName}</p>
                      <p className="text-[11px] text-on-surface-muted truncate">{user.email}</p>
                    </div>
                    <Link
                      href="/app/dashboard"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 px-3.5 py-2 text-xs text-on-surface hover:bg-secondary/60"
                    >
                      <span className="material-symbols-outlined text-[16px] text-primary">dashboard</span>
                      <span>Vào không gian làm việc</span>
                    </Link>
                    <Link
                      href="/app/ai-planner"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 px-3.5 py-2 text-xs text-on-surface hover:bg-secondary/60"
                    >
                      <span className="material-symbols-outlined text-[16px] text-primary">auto_awesome</span>
                      <span>AI Travel Planner</span>
                    </Link>
                    <Link
                      href="/app/billing/credits"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 px-3.5 py-2 text-xs text-on-surface hover:bg-secondary/60"
                    >
                      <span className="material-symbols-outlined text-[16px] text-primary">toll</span>
                      <span>AI Credits & Thanh toán</span>
                    </Link>
                    <Link
                      href="/app/profile"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 px-3.5 py-2 text-xs text-on-surface hover:bg-secondary/60"
                    >
                      <span className="material-symbols-outlined text-[16px] text-primary">person</span>
                      <span>Hồ sơ cá nhân</span>
                    </Link>
                    <Link
                      href="/app/settings"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 px-3.5 py-2 text-xs text-on-surface hover:bg-secondary/60"
                    >
                      <span className="material-symbols-outlined text-[16px] text-primary">settings</span>
                      <span>Cài đặt</span>
                    </Link>
                    <div className="border-t border-border mt-1 pt-1">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-3.5 py-2 text-xs text-error hover:bg-error-container/50 text-left"
                      >
                        <span className="material-symbols-outlined text-[16px]">logout</span>
                        <span>Đăng xuất</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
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
