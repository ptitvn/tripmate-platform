'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { isNavItemActive, USER_SIDEBAR_GROUPS } from '@/config/navigation';
import { useAuth } from '@/context/AuthContext';

function initialsOf(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  return parts.length >= 2
    ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
    : name.slice(0, 2).toUpperCase();
}

export default function UserSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logoutUser } = useAuth();
  const [collapsed, setCollapsed] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.localStorage.getItem('tripmate_sidebar_collapsed') === 'true';
    }
    return false;
  });

  function toggleCollapsed(next) {
    setCollapsed(next);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('tripmate_sidebar_collapsed', String(next));
    }
  }
  const [accountOpen, setAccountOpen] = useState(false);
  const menuRef = useRef(null);

  async function handleLogout() {
    setAccountOpen(false);
    await logoutUser();
    router.push('/login');
  }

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

  return (
    <aside
      aria-label="Thanh điều hướng không gian làm việc"
      className={`no-print hidden lg:flex flex-col shrink-0 bg-surface border-r border-border sticky top-0 h-screen transition-[width] duration-state-change ${
        collapsed ? 'w-[72px]' : 'w-64'
      }`}
    >
      <div className={`h-16 border-b border-border flex items-center shrink-0 ${collapsed ? 'justify-center px-2' : 'justify-between px-4'}`}>
        <Link href="/app/dashboard" className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-md bg-primary text-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              explore
            </span>
          </span>
          {!collapsed && (
            <span className="font-headline text-title-md text-on-surface truncate">TripMate AI</span>
          )}
        </Link>
        {!collapsed && (
          <button
            type="button"
            onClick={() => toggleCollapsed(true)}
            aria-label="Thu gọn thanh bên"
            title="Thu gọn thanh bên"
            className="w-8 h-8 rounded-md text-on-surface-muted hover:bg-background hover:text-on-surface inline-flex items-center justify-center shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              left_panel_close
            </span>
          </button>
        )}
      </div>

      {collapsed && (
        <div className="px-2 pt-2 flex justify-center">
          <button
            type="button"
            onClick={() => toggleCollapsed(false)}
            aria-label="Mở rộng thanh bên"
            title="Mở rộng thanh bên"
            className="w-10 h-9 rounded-md text-on-surface-muted hover:bg-background hover:text-on-surface inline-flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              left_panel_open
            </span>
          </button>
        </div>
      )}

      <nav aria-label="Menu không gian làm việc" className="flex-1 overflow-y-auto px-3 py-3 flex flex-col gap-4">
        {USER_SIDEBAR_GROUPS.map(group => (
          <div key={group.id} className="flex flex-col gap-1">
            {!collapsed && (
              <span className="px-3 pb-0.5 text-[11px] font-label uppercase tracking-wider text-on-surface-muted">
                {group.label}
              </span>
            )}
            {group.items.map(item => {
              const active = isNavItemActive(pathname, item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={collapsed ? item.label : undefined}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center h-10 rounded-md font-label text-label-lg transition-colors duration-state-change ${
                    collapsed ? 'justify-center px-0' : 'gap-3 px-3'
                  } ${
                    active
                      ? 'bg-secondary text-primary font-semibold'
                      : 'text-on-surface-muted hover:bg-background hover:text-on-surface'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[20px] shrink-0 ${active ? 'text-primary' : ''}`}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div ref={menuRef} className="relative p-3 border-t border-border shrink-0">
        {accountOpen && (
          <div
            role="menu"
            className={`absolute bottom-full mb-2 w-56 rounded-lg border border-border bg-surface py-1.5 shadow-md z-40 ${
              collapsed ? 'left-2' : 'left-3 right-3 w-auto'
            }`}
          >
            {user ? (
              <>
                <div className="px-3 py-1.5 border-b border-border mb-1">
                  <p className="font-label text-label-md text-on-surface truncate">{user.fullName || user.name}</p>
                  <p className="font-body text-[11px] text-on-surface-muted truncate">{user.email}</p>
                </div>
                <Link
                  href="/app/profile"
                  onClick={() => setAccountOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 text-body-md text-on-surface hover:bg-background"
                >
                  <span className="material-symbols-outlined text-[18px]">person</span>
                  <span>Hồ sơ cá nhân</span>
                </Link>
                <Link
                  href="/app/settings"
                  onClick={() => setAccountOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 text-body-md text-on-surface hover:bg-background"
                >
                  <span className="material-symbols-outlined text-[18px]">settings</span>
                  <span>Cài đặt tài khoản</span>
                </Link>
                <Link
                  href="/"
                  onClick={() => setAccountOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 text-body-md text-on-surface hover:bg-background"
                >
                  <span className="material-symbols-outlined text-[18px]">public</span>
                  <span>Xem trang chủ công khai</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3 py-2 text-body-md text-error hover:bg-error-container/50 border-t border-border mt-1 text-left"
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
                  Đăng ký tài khoản
                </Link>
              </div>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={() => setAccountOpen(v => !v)}
          aria-expanded={accountOpen}
          className={`w-full flex items-center rounded-md p-1.5 hover:bg-background transition-colors duration-state-change ${
            collapsed ? 'justify-center' : 'gap-2.5 text-left'
          }`}
        >
          <span className="w-9 h-9 rounded-full bg-primary-container text-primary font-headline text-label-lg flex items-center justify-center shrink-0">
            {user ? initialsOf(user.fullName || user.name) : '?'}
          </span>
          {!collapsed && (
            <>
              <div className="min-w-0 flex-1">
                <p className="font-label text-label-lg text-on-surface truncate">
                  {loading ? 'Đang tải…' : user ? user.fullName || user.name : 'Chưa đăng nhập'}
                </p>
                <p className="font-body text-[11px] text-on-surface-muted truncate">
                  {user ? user.email : 'Nhấn để đăng nhập'}
                </p>
              </div>
              <span className="material-symbols-outlined text-[18px] text-on-surface-muted shrink-0" aria-hidden="true">
                unfold_more
              </span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
