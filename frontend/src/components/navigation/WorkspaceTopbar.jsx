'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { getWorkspaceBreadcrumb } from '@/config/navigation';
import { useAuth } from '@/context/AuthContext';
import { useGlobalAiAssistant } from '@/context/GlobalAiAssistantContext';
import { useWorkspaceShell } from '@/components/layouts/WorkspaceLayout';
import UserAvatar from '@/components/auth/UserAvatar';
import { utilitiesService } from '@/services/utilities.service';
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
  const [notifOpen, setNotifOpen] = useState(false);
  const [recentNotifs, setRecentNotifs] = useState([]);
  const [loadingNotifs, setLoadingNotifs] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [query, setQuery] = useState('');
  const menuRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    const fetchUnread = () => {
      utilitiesService
        .getUnreadCount()
        .then(res => {
          if (active) setUnreadCount(Number(res?.data?.unreadCount || 0));
        })
        .catch(() => {});
    };
    fetchUnread();
    window.addEventListener('tripmate:notifications-changed', fetchUnread);
    return () => {
      active = false;
      window.removeEventListener('tripmate:notifications-changed', fetchUnread);
    };
  }, [user, pathname]);

  async function handleLogout() {
    setAccountOpen(false);
    await logoutUser();
    router.push('/login');
  }

  const breadcrumbs = getWorkspaceBreadcrumb(pathname, title);

  useEffect(() => {
    if (!accountOpen && !notifOpen) return undefined;
    const onOutside = e => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setAccountOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    const onKey = e => {
      if (e.key === 'Escape') {
        setAccountOpen(false);
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [accountOpen, notifOpen]);

  async function toggleNotifDropdown() {
    const next = !notifOpen;
    setNotifOpen(next);
    setAccountOpen(false);
    if (next && user) {
      setLoadingNotifs(true);
      try {
        const res = await utilitiesService.listNotifications();
        setRecentNotifs((res?.data || []).slice(0, 5));
      } catch {
        setRecentNotifs([]);
      } finally {
        setLoadingNotifs(false);
      }
    }
  }

  async function handleQuickMarkRead(id) {
    try {
      await utilitiesService.markNotificationRead(id);
      setRecentNotifs(prev => prev.map(n => (n.id === id ? { ...n, read: true } : n)));
      setUnreadCount(c => Math.max(0, c - 1));
      window.dispatchEvent(new Event('tripmate:notifications-changed'));
    } catch {
      // ignore
    }
  }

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
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[#E2E8F0] text-[#142D29] hover:bg-[#DCEDE5]/50 shrink-0 transition-colors"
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
            className="hidden lg:inline-flex items-center justify-center w-9 h-9 rounded-xl text-[#64748B] hover:bg-[#F8F7F3] hover:text-[#142D29] shrink-0 transition-colors"
          >
            <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
              {collapsed ? 'left_panel_open' : 'left_panel_close'}
            </span>
          </button>

          <div className="hidden sm:block min-w-0">
            <Breadcrumb items={breadcrumbs} />
          </div>
          <span className="sm:hidden font-headline text-sm font-bold text-[#142D29] truncate">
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
              className="w-56 xl:w-72 pl-9 pr-3.5 py-2 rounded-full border border-[#E2E8F0] bg-[#F8F7F3] text-xs font-medium text-[#142D29] placeholder:text-[#64748B] focus:bg-white focus:border-[#087F73] focus:ring-2 focus:ring-[#087F73]/15 focus:outline-none transition-all"
            />
          </form>

          {/* Admin Portal Shortcut (only for ADMIN role) */}
          {String(user?.role || '').toUpperCase().includes('ADMIN') && (
            <Link
              href="/admin"
              title="Mở trang Quản trị hệ thống (Admin)"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#103D35] text-white text-xs font-label font-semibold hover:bg-[#087F73] shadow-xs transition-colors"
            >
              <span className="material-symbols-outlined text-[16px] text-[#E5C992]" aria-hidden="true">
                admin_panel_settings
              </span>
              <span>Trang Admin</span>
            </Link>
          )}

          {/* Public Home Link */}
          <Link
            href="/"
            title="Trang chủ công khai"
            className="hidden xl:inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#E2E8F0] bg-white text-xs font-label font-medium text-[#64748B] hover:text-[#103D35] hover:border-[#087F73] transition-colors"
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
              className="lg:hidden inline-flex items-center gap-1.5 h-9 px-2.5 rounded-full bg-[#103D35] hover:bg-[#087F73] text-white text-xs font-label font-semibold shadow-xs transition-colors shrink-0"
            >
              <span className="material-symbols-outlined text-[17px] text-[#E5C992]" aria-hidden="true">
                auto_awesome
              </span>
              <span className="hidden xs:inline sm:inline">Hỏi AI</span>
            </button>
          )}

          {/* Live Notification Dropdown (UI-806) */}
          <div ref={notifRef} className="relative">
            <button
              type="button"
              onClick={toggleNotifDropdown}
              aria-label={`Thông báo${unreadCount > 0 ? ` (${unreadCount} chưa đọc)` : ''}`}
              aria-expanded={notifOpen}
              className="relative w-9 h-9 rounded-full border border-[#E2E8F0] bg-white text-[#64748B] hover:text-[#087F73] hover:border-[#087F73] inline-flex items-center justify-center transition-colors"
            >
              <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                notifications
              </span>
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-error text-white text-[10px] font-bold tm-num flex items-center justify-center shadow-xs">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2.5 w-80 sm:w-96 rounded-2xl border border-[#E2E8F0] bg-white shadow-xl z-40 overflow-hidden tm-fade-in"
              >
                <div className="px-4 py-3 border-b border-[#E2E8F0] bg-[#F8F7F3] flex items-center justify-between">
                  <strong className="font-headline text-xs font-bold text-[#142D29] tm-num">
                    Thông báo ({unreadCount} chưa đọc)
                  </strong>
                  <Link
                    href="/app/notifications"
                    onClick={() => setNotifOpen(false)}
                    className="text-[11px] font-label font-semibold text-[#087F73] hover:underline"
                  >
                    Xem tất cả →
                  </Link>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-[#E2E8F0] tm-scroll-thin">
                  {loadingNotifs ? (
                    <p className="p-4 text-xs text-[#64748B] text-center">Đang tải…</p>
                  ) : recentNotifs.length === 0 ? (
                    <p className="p-5 text-xs text-[#64748B] text-center">Chưa có thông báo mới.</p>
                  ) : (
                    recentNotifs.map(n => (
                      <div key={n.id} className={`px-4 py-3 text-xs flex items-start justify-between gap-2 ${n.read ? '' : 'bg-[#DCEDE5]/35'}`}>
                        <div className="min-w-0">
                          <p className="font-semibold text-[#142D29] truncate">{n.title}</p>
                          <p className="text-[11px] text-[#64748B] line-clamp-2 mt-0.5">{n.message}</p>
                        </div>
                        {!n.read && (
                          <button
                            type="button"
                            onClick={() => handleQuickMarkRead(n.id)}
                            className="text-[10px] font-label font-semibold text-[#087F73] hover:underline shrink-0"
                          >
                            Đã đọc
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Account Avatar Dropdown */}
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setAccountOpen(v => !v)}
              aria-label="Menu tài khoản"
              aria-expanded={accountOpen}
              className="inline-flex items-center gap-2 p-0.5 pr-2 rounded-full border border-[#E2E8F0] bg-white hover:border-[#087F73] transition-all"
            >
              <UserAvatar user={user} sizeClass="w-8 h-8" textClass="text-xs" />
              <span className="hidden sm:inline max-w-[110px] truncate font-label text-xs font-semibold text-[#142D29]">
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
                      <p className="font-label text-xs font-bold text-[#142D29] truncate">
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
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#142D29] hover:bg-[#DCEDE5]/45 transition-colors"
                      >
                        <span className="material-symbols-outlined text-[17px] text-[#087F73]">{icon}</span>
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
                      className="px-3 py-2 rounded-xl bg-[#103D35] text-white text-center font-label text-xs font-semibold"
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
