'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { isNavItemActive, PUBLIC_NAV_ITEMS } from '@/config/navigation';
import { useAuth } from '@/context/AuthContext';
import { useGlobalAiAssistant } from '@/context/GlobalAiAssistantContext';
import UserAvatar from '@/components/auth/UserAvatar';
import MobileNavigation from './MobileNavigation';

export default function PublicHeader({ transparentOverHero = false }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logoutUser } = useAuth();
  const { openGeneralChat, chatAvailable, isHiddenRoute } = useGlobalAiAssistant();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!transparentOverHero) return undefined;
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [transparentOverHero]);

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
  const isTransparent = transparentOverHero && !scrolled;

  async function handleLogout() {
    setMenuOpen(false);
    await logoutUser();
    router.push('/');
  }

  return (
    <>
      <header
        className={`no-print ${
          transparentOverHero ? 'fixed top-0 inset-x-0' : 'sticky top-0'
        } z-40 h-[76px] transition-all duration-300 ${
          isTransparent
            ? 'bg-gradient-to-b from-[#103D35]/70 via-[#103D35]/30 to-transparent border-b border-white/10'
            : 'bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] shadow-[0_2px_16px_-6px_rgba(16,61,53,0.08)]'
        }`}
      >
        <div className="max-w-[1320px] mx-auto px-4 sm:px-8 lg:px-10 h-full flex items-center justify-between gap-2 sm:gap-6">
          {/* Brand Logo */}
          <Link
            href="/"
            className="flex items-center gap-3 shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#087F73] rounded-lg"
          >
            <span
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 ${
                isTransparent
                  ? 'bg-white/15 backdrop-blur-md border border-white/25 text-white group-hover:bg-[#087F73] group-hover:border-[#087F73]'
                  : 'bg-[#103D35] text-white shadow-sm group-hover:bg-[#087F73]'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                explore
              </span>
            </span>
            <div className="flex flex-col leading-none">
              <span
                className={`font-headline text-[19px] font-bold tracking-tight transition-colors ${
                  isTransparent ? 'text-white' : 'text-[#142D29]'
                }`}
              >
                TripMate <span className={isTransparent ? 'text-[#E5C992]' : 'text-[#087F73]'}>AI</span>
              </span>
              <span
                className={`text-[10px] font-label tracking-[0.14em] uppercase mt-0.5 transition-colors ${
                  isTransparent ? 'text-white/70' : 'text-[#64748B]'
                }`}
              >
                Vietnam Travel
              </span>
            </div>
          </Link>

          {/* Editorial Navigation */}
          <nav aria-label="Điều hướng chính" className="hidden lg:flex items-center gap-8 h-full">
            {PUBLIC_NAV_ITEMS.map(item => {
              const active = isNavItemActive(pathname, item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`relative h-full inline-flex items-center font-label text-[14px] font-medium tracking-[-0.01em] transition-colors duration-200 group ${
                    isTransparent
                      ? active
                        ? 'text-white font-semibold'
                        : 'text-white/85 hover:text-white'
                      : active
                      ? 'text-[#087F73] font-semibold'
                      : 'text-[#142D29]/75 hover:text-[#142D29]'
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-4 left-0 right-0 h-[2px] rounded-full transition-transform duration-200 origin-left ${
                      isTransparent ? 'bg-[#C5A46D]' : 'bg-[#087F73]'
                    } ${active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}
                  />
                </Link>
              );
            })}
          </nav>

          {/* Auth / Account Actions */}
          <div className="flex items-center gap-3 shrink-0">
            {user ? (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen(v => !v)}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  className={`inline-flex items-center gap-2.5 pl-1.5 pr-3.5 py-1.5 rounded-full border transition-all ${
                    isTransparent
                      ? 'border-white/30 bg-white/15 backdrop-blur-md text-white hover:bg-white/25'
                      : 'border-[#E2E8F0] bg-[#F8F7F3] text-[#142D29] hover:border-[#087F73]'
                  }`}
                >
                  <UserAvatar user={user} sizeClass="w-7 h-7" textClass="text-xs" />
                  <span className="hidden sm:inline max-w-[130px] truncate font-label text-xs font-semibold">
                    {displayName}
                  </span>
                  <span className="material-symbols-outlined text-[16px] opacity-75" aria-hidden="true">
                    {menuOpen ? 'expand_less' : 'expand_more'}
                  </span>
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2.5 w-60 rounded-2xl border border-[#E2E8F0] bg-white shadow-xl py-2 z-50 tm-fade-in"
                  >
                    <div className="px-4 py-2.5 border-b border-[#E2E8F0]">
                      <p className="text-xs font-bold text-[#142D29] truncate">{displayName}</p>
                      <p className="text-[11px] text-[#64748B] truncate mt-0.5">{user.email}</p>
                    </div>
                    <div className="py-1">
                      {[
                        ['/app/dashboard', 'dashboard', 'Không gian làm việc'],
                        ['/app/ai-planner', 'auto_awesome', 'AI Travel Planner'],
                        ['/app/billing/credits', 'toll', 'Quản lý AI Credits'],
                        ['/app/profile', 'person', 'Hồ sơ cá nhân'],
                        ['/app/settings', 'settings', 'Cài đặt'],
                      ].map(([href, icon, label]) => (
                        <Link
                          key={href}
                          href={href}
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#142D29] hover:bg-[#DCEDE5]/50 transition-colors"
                        >
                          <span className="material-symbols-outlined text-[17px] text-[#087F73]">{icon}</span>
                          <span>{label}</span>
                        </Link>
                      ))}
                    </div>
                    <div className="border-t border-[#E2E8F0] pt-1 mt-1">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-error hover:bg-error-container/50 text-left transition-colors"
                      >
                        <span className="material-symbols-outlined text-[17px]">logout</span>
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
                  className={`hidden sm:inline-flex items-center justify-center px-4 py-2.5 rounded-full font-label text-[13px] font-semibold transition-all duration-200 ${
                    isTransparent
                      ? 'text-white hover:bg-white/15'
                      : 'text-[#142D29] hover:text-[#087F73] hover:bg-[#DCEDE5]/40'
                  }`}
                >
                  Đăng nhập
                </Link>
                <Link
                  href="/register"
                  className={`inline-flex items-center justify-center px-3.5 py-2 sm:px-5 sm:py-2.5 rounded-full font-label text-xs sm:text-[13px] font-semibold transition-all duration-200 whitespace-nowrap ${
                    isTransparent
                      ? 'bg-white text-[#103D35] hover:bg-[#F8F7F3] shadow-sm'
                      : 'bg-[#103D35] text-white hover:bg-[#087F73] shadow-sm'
                  }`}
                >
                  Đăng ký
                </Link>
              </>
            )}

            {chatAvailable && !isHiddenRoute && (
              <button
                type="button"
                onClick={openGeneralChat}
                aria-label="Mở trợ lý Hỏi TripMate"
                title="Hỏi TripMate"
                className={`lg:hidden inline-flex items-center justify-center gap-1 h-9 px-2.5 rounded-full font-label text-xs font-semibold transition-colors shrink-0 ${
                  isTransparent
                    ? 'bg-white/15 border border-white/30 text-white hover:bg-white/25 backdrop-blur-md'
                    : 'bg-[#103D35] text-white hover:bg-[#087F73]'
                }`}
              >
                <span className="material-symbols-outlined text-[17px] text-[#E5C992]" aria-hidden="true">
                  auto_awesome
                </span>
                <span className="hidden sm:inline">Hỏi AI</span>
              </button>
            )}

            <button
              type="button"
              aria-label="Mở menu điều hướng"
              onClick={() => setDrawerOpen(true)}
              className={`lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border transition-colors ${
                isTransparent
                  ? 'border-white/30 bg-white/10 text-white hover:bg-white/20'
                  : 'border-[#E2E8F0] text-[#142D29] hover:bg-[#DCEDE5]/50'
              }`}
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
