'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { getWorkspaceBreadcrumb } from '@/config/navigation';
import { useAuth } from '@/context/AuthContext';
import { utilitiesService } from '@/services/utilities.service';
import Breadcrumb from './Breadcrumb';
import MobileNavigation from './MobileNavigation';

function initialsOf(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  return parts.length >= 2
    ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
    : name.slice(0, 2).toUpperCase();
}

export default function WorkspaceTopbar({ title }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logoutUser } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [query, setQuery] = useState('');
  const menuRef = useRef(null);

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
    if (!accountOpen) return undefined;
    const onOutside = e => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setAccountOpen(false);
    };
    const onKey = e => {
      if (e.key === 'Escape') setAccountOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [accountOpen]);

  function handleSearch(e) {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/app/explore?q=${encodeURIComponent(q)}` : '/app/explore');
  }

  return (
    <>
      <header className="no-print sticky top-0 z-20 h-16 bg-surface border-b border-border px-gutter-md lg:px-gutter-lg flex items-center justify-between gap-gutter-md shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Mở menu không gian làm việc"
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-border text-on-surface hover:bg-secondary shrink-0"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              menu
            </span>
          </button>
          <Breadcrumb items={breadcrumbs} />
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <form onSubmit={handleSearch} className="hidden md:flex items-center relative">
            <span
              className="material-symbols-outlined text-[18px] text-on-surface-muted absolute left-3 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Tìm chuyến đi, địa điểm..."
              aria-label="Tìm kiếm toàn cục"
              className="w-56 xl:w-72 pl-9 pr-3 py-1.5 rounded-md border border-border bg-background text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
          </form>

          <Link
            href="/"
            title="Xem trang chủ công khai"
            className="hidden xl:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-border bg-surface text-xs font-label text-on-surface-muted hover:text-primary hover:border-primary transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              public
            </span>
            <span>Trang chủ</span>
          </Link>

          <Link
            href="/app/notifications"
            aria-label={`Trung tâm thông báo${unreadCount > 0 ? ` (${unreadCount} chưa đọc)` : ''}`}
            className="relative w-9 h-9 rounded-md border border-border bg-surface text-on-surface-muted hover:text-primary hover:border-primary inline-flex items-center justify-center transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              notifications
            </span>
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-error text-white text-[10px] font-mono font-bold flex items-center justify-center">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </Link>

          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setAccountOpen(v => !v)}
              aria-label="Menu tài khoản"
              aria-expanded={accountOpen}
              className="w-9 h-9 rounded-full bg-primary-container text-primary font-headline text-label-lg inline-flex items-center justify-center hover:ring-2 hover:ring-primary/30 transition-all"
            >
              {user ? initialsOf(user.fullName || user.name) : '?'}
            </button>
            {accountOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-60 rounded-lg border border-border bg-surface py-1.5 shadow-md z-40"
              >
                {user ? (
                  <>
                    <div className="px-3.5 py-2 border-b border-border mb-1">
                      <p className="font-label text-label-md text-on-surface truncate">{user.fullName || user.name}</p>
                      <p className="font-body text-[11px] text-on-surface-muted truncate">{user.email}</p>
                    </div>
                    <Link
                      href="/app/dashboard"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2 px-3.5 py-2 text-body-md text-on-surface hover:bg-background"
                    >
                      <span className="material-symbols-outlined text-[18px]">dashboard</span>
                      <span>Về Dashboard</span>
                    </Link>
                    <Link
                      href="/app/profile"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2 px-3.5 py-2 text-body-md text-on-surface hover:bg-background"
                    >
                      <span className="material-symbols-outlined text-[18px]">person</span>
                      <span>Hồ sơ cá nhân</span>
                    </Link>
                    <Link
                      href="/app/settings"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2 px-3.5 py-2 text-body-md text-on-surface hover:bg-background"
                    >
                      <span className="material-symbols-outlined text-[18px]">settings</span>
                      <span>Cài đặt</span>
                    </Link>
                    <Link
                      href="/app/ai-planner"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2 px-3.5 py-2 text-body-md text-on-surface hover:bg-background"
                    >
                      <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
                      <span>AI Travel Planner</span>
                    </Link>
                    <Link
                      href="/"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2 px-3.5 py-2 text-body-md text-on-surface hover:bg-background"
                    >
                      <span className="material-symbols-outlined text-[18px]">public</span>
                      <span>Xem trang chủ công khai</span>
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3.5 py-2 text-body-md text-error hover:bg-error-container/50 border-t border-border mt-1 text-left"
                    >
                      <span className="material-symbols-outlined text-[18px]">logout</span>
                      <span>Đăng xuất</span>
                    </button>
                  </>
                ) : (
                  <div className="p-2 flex flex-col gap-1.5">
                    <Link
                      href="/login"
                      onClick={() => setAccountOpen(false)}
                      className="px-3 py-2 rounded-md bg-primary text-on-primary text-center font-label text-label-md"
                    >
                      Đăng nhập
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setAccountOpen(false)}
                      className="px-3 py-2 rounded-md border border-border text-on-surface text-center font-label text-label-md"
                    >
                      Đăng ký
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
