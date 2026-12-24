'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { getWorkspaceBreadcrumb } from '@/config/navigation';
import { useAuth } from '@/context/AuthContext';
import { useGlobalAiAssistant } from '@/context/GlobalAiAssistantContext';
import { useWorkspaceShell } from '@/components/layouts/WorkspaceLayout';
import UserAvatar from '@/components/auth/UserAvatar';
import NotificationBell from '@/components/notifications/NotificationBell';
import Breadcrumb from './Breadcrumb';
import MobileNavigation from './MobileNavigation';

export default function WorkspaceTopbar({ title }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logoutUser } = useAuth();
  const { openGeneralChat, chatAvailable, isHiddenRoute } = useGlobalAiAssistant();
  const { collapsed, toggleCollapsed } = useWorkspaceShell();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [query, setQuery] = useState('');
  const menuRef = useRef(null);

  async function handleLogout() {
    setAccountOpen(false);
    await logoutUser();
    router.push('/login');
  }

  const breadcrumbs = getWorkspaceBreadcrumb(pathname, title);

  useEffect(() => {
    if (!accountOpen) return undefined;
    const onOutside = e => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setAccountOpen(false);
    };
    const onKey = e => {
      if (e.key === 'Escape') {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [accountOpen]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const syncFromUrl = () => {
      const q = new URLSearchParams(window.location.search).get('q') || '';
      setQuery(q);
    };
    syncFromUrl();
    const onExploreQuery = e => {
      const nextQ = e?.detail?.q;
      if (typeof nextQ === 'string') setQuery(nextQ);
    };
    window.addEventListener('tripmate:explore-query-changed', onExploreQuery);
    window.addEventListener('popstate', syncFromUrl);
    return () => {
      window.removeEventListener('tripmate:explore-query-changed', onExploreQuery);
      window.removeEventListener('popstate', syncFromUrl);
    };
  }, [pathname]);

  function handleSearch(e) {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/app/explore?q=${encodeURIComponent(q)}` : '/app/explore');
  }

  return (
    <>
      <header className="no-print sticky top-0 z-20 h-16 bg-white/90 backdrop-blur-md border-b border-[#E2E8F0]/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Mở menu không gian làm việc"
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[#E2E8F0] text-[#102F43] hover:bg-[#E6F7F7]/50 shrink-0 transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              menu
            </span>
          </button>

          {/* Desktop Sidebar Expand/Collapse Trigger */}
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label={collapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}
            title={collapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}
            className="hidden lg:inline-flex items-center justify-center w-9 h-9 rounded-xl text-[#64748B] hover:bg-[#F8F7F3] hover:text-[#102F43] shrink-0 transition-colors"
          >
            <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
              {collapsed ? 'left_panel_open' : 'left_panel_close'}
            </span>
          </button>

          <div className="hidden sm:block min-w-0">
            <Breadcrumb items={breadcrumbs} />
          </div>
          <span className="sm:hidden font-headline text-sm font-bold text-[#102F43] truncate">
            {breadcrumbs[breadcrumbs.length - 1]?.label || 'TripMate AI'}
          </span>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {/* Real Global Search */}
          <form onSubmit={handleSearch} className="hidden md:flex items-center relative">
            <span
              className="material-symbols-outlined text-[18px] text-[#64748B] absolute left-3 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Tìm địa điểm Việt Nam..."
              aria-label="Tìm kiếm địa điểm"
              className="w-56 xl:w-72 pl-9 pr-3.5 py-2 rounded-full border border-[#E2E8F0] bg-[#F8F7F3] text-xs font-medium text-[#102F43] placeholder:text-[#64748B] focus:bg-white focus:border-[#007F7B] focus:ring-2 focus:ring-[#007F7B]/15 focus:outline-none transition-all"
            />
          </form>

          {/* Admin Portal Shortcut (only for ADMIN role) */}
          {String(user?.role || '').toUpperCase().includes('ADMIN') && (
            <Link
              href="/admin"
              title="Mở trang Quản trị hệ thống (Admin)"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#0B253B] text-white text-xs font-label font-semibold hover:bg-[#007F7B] shadow-xs transition-colors"
            >
              <span className="material-symbols-outlined text-[16px] text-[#A7F3E8]" aria-hidden="true">
                admin_panel_settings
              </span>
              <span>Trang Admin</span>
            </Link>
          )}

          {/* Public Home Link */}
          <Link
            href="/"
            title="Trang chủ công khai"
            className="hidden xl:inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#E2E8F0] bg-white text-xs font-label font-medium text-[#64748B] hover:text-[#0B253B] hover:border-[#007F7B] transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              public
            </span>
            <span>Trang chủ</span>
          </Link>

          {/* Mobile Dedicated AI Assistant Trigger (avoids floating FAB overlapping forms on small screens) */}
          {chatAvailable && !isHiddenRoute && (
            <button
              type="button"
              onClick={openGeneralChat}
              aria-label="Mở trợ lý Hỏi TripMate"
              title="Hỏi TripMate"
              className="lg:hidden inline-flex items-center gap-1.5 h-9 px-2.5 rounded-full bg-[#0B253B] hover:bg-[#007F7B] text-white text-xs font-label font-semibold shadow-xs transition-colors shrink-0"
            >
              <span className="material-symbols-outlined text-[17px] text-[#A7F3E8]" aria-hidden="true">
                auto_awesome
              </span>
              <span className="hidden xs:inline sm:inline">Hỏi AI</span>
            </button>
          )}

          {/* Live Notification Bell + Portal Popover (TASK 12) */}
          <NotificationBell variant="user" />

          {/* Account Avatar Dropdown */}
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setAccountOpen(v => !v)}
              aria-label="Menu tài khoản"
              aria-expanded={accountOpen}
              className="inline-flex items-center gap-2 p-0.5 pr-2 rounded-full border border-[#E2E8F0] bg-white hover:border-[#007F7B] transition-all"
            >
              <UserAvatar user={user} sizeClass="w-8 h-8" textClass="text-xs" />
              <span className="hidden sm:inline max-w-[110px] truncate font-label text-xs font-semibold text-[#102F43]">
                {user ? user.fullName || user.name : 'Tài khoản'}
              </span>
            </button>

            {accountOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2.5 w-60 rounded-2xl border border-[#E2E8F0] bg-white py-2 shadow-xl z-40 tm-fade-in"
              >
                {user ? (
                  <>
                    <div className="px-4 py-2 border-b border-[#E2E8F0] mb-1">
                      <p className="font-label text-xs font-bold text-[#102F43] truncate">
                        {user.fullName || user.name}
                      </p>
                      <p className="text-[11px] text-[#64748B] truncate mt-0.5">{user.email}</p>
                    </div>
                    {[
                      ['/app/profile', 'person', 'Hồ sơ của tôi'],
                      ['/app/settings', 'settings', 'Cài đặt'],
                      ['/app/billing/credits', 'toll', 'Quản lý AI Credits'],
                      ['/', 'public', 'Trang chủ'],
                    ].map(([href, icon, label]) => (
                      <Link
                        key={href}
                        href={href}
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#102F43] hover:bg-[#E6F7F7]/45 transition-colors"
                      >
                        <span className="material-symbols-outlined text-[17px] text-[#007F7B]">{icon}</span>
                        <span>{label}</span>
                      </Link>
                    ))}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-error hover:bg-error-container/50 border-t border-[#E2E8F0] mt-1 pt-2 text-left transition-colors"
                    >
                      <span className="material-symbols-outlined text-[17px]">logout</span>
                      <span>Đăng xuất</span>
                    </button>
                  </>
                ) : (
                  <div className="p-2.5 flex flex-col gap-1.5">
                    <Link
                      href="/login"
                      onClick={() => setAccountOpen(false)}
                      className="px-3 py-2 rounded-xl bg-[#0B253B] text-white text-center font-label text-xs font-semibold"
                    >
                      Đăng nhập
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>
      <MobileNavigation open={drawerOpen} onClose={() => setDrawerOpen(false)} variant="workspace" />
    </>
  );
}
