'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { isNavItemActive, USER_SIDEBAR_GROUPS } from '@/config/navigation';
import { useAuth } from '@/context/AuthContext';
import { useWorkspaceShell } from '@/components/layouts/WorkspaceLayout';
import UserAvatar from '@/components/auth/UserAvatar';

export default function UserSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logoutUser } = useAuth();
  const { collapsed, toggleCollapsed } = useWorkspaceShell();

  const [openGroups, setOpenGroups] = useState(() => {
    const initial = {};
    USER_SIDEBAR_GROUPS.forEach(g => {
      initial[g.id] = g.defaultOpen !== false;
    });
    return initial;
  });
  const [accountOpen, setAccountOpen] = useState(false);
  const menuRef = useRef(null);

  function toggleGroup(id) {
    setOpenGroups(prev => ({ ...prev, [id]: !prev[id] }));
  }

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
      className={`no-print hidden lg:flex flex-col shrink-0 bg-white border-r border-[#E2E8F0]/90 sticky top-0 h-screen transition-[width] duration-200 ease-out ${
        collapsed ? 'w-[72px]' : 'w-[252px]'
      }`}
    >
      {/* Brand Header */}
      <div
        className={`h-16 border-b border-[#E2E8F0]/80 flex items-center shrink-0 ${
          collapsed ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        <Link href="/app/dashboard" className="flex items-center gap-2.5 min-w-0 group">
          <span className="w-9 h-9 rounded-xl bg-[#103D35] text-white flex items-center justify-center shrink-0 shadow-xs group-hover:bg-[#087F73] transition-colors">
            <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
              explore
            </span>
          </span>
          {!collapsed && (
            <div className="min-w-0 leading-none">
              <span className="font-headline text-[16px] font-bold text-[#142D29] block truncate">
                TripMate <span className="text-[#087F73]">AI</span>
              </span>
              <span className="text-[10px] font-label uppercase tracking-[0.14em] text-[#64748B] block mt-0.5">
                Workspace
              </span>
            </div>
          )}
        </Link>

        {!collapsed && (
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label="Thu gọn thanh bên"
            title="Thu gọn thanh bên"
            className="w-8 h-8 rounded-lg text-[#64748B] hover:bg-[#F8F7F3] hover:text-[#142D29] inline-flex items-center justify-center shrink-0 transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              left_panel_close
            </span>
          </button>
        )}
      </div>

      {/* Prominent Create Trip CTA */}
      <div className={`pt-3.5 pb-2 shrink-0 ${collapsed ? 'px-2.5 flex justify-center' : 'px-3.5'}`}>
        <Link
          href="/app/ai-planner"
          title={collapsed ? 'Lên kế hoạch cùng AI' : undefined}
          className={`inline-flex items-center justify-center rounded-xl bg-[#103D35] hover:bg-[#087F73] text-white font-label text-xs font-semibold transition-all duration-200 shadow-xs ${
            collapsed ? 'w-11 h-10' : 'w-full py-2.5 px-3.5 gap-2'
          }`}
        >
          <span className="material-symbols-outlined text-[18px] text-[#E5C992]" aria-hidden="true">
            add_circle
          </span>
          {!collapsed && <span>Tạo chuyến đi mới</span>}
        </Link>
      </div>

      {/* Collapsible Navigation Groups */}
      <nav
        aria-label="Menu không gian làm việc"
        className="flex-1 overflow-y-auto tm-scroll-thin px-3 py-2 flex flex-col gap-3.5"
      >
        {USER_SIDEBAR_GROUPS.map(group => {
          const isGroupOpen = collapsed || openGroups[group.id] !== false;
          return (
            <div key={group.id} className="flex flex-col gap-0.5">
              {!collapsed && (
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  className="px-2.5 py-1 flex items-center justify-between text-[10px] font-label font-semibold uppercase tracking-[0.14em] text-[#64748B] hover:text-[#142D29] transition-colors"
                >
                  <span>{group.label}</span>
                  <span
                    className={`material-symbols-outlined text-[14px] transition-transform duration-150 ${
                      isGroupOpen ? '' : '-rotate-90'
                    }`}
                    aria-hidden="true"
                  >
                    expand_more
                  </span>
                </button>
              )}

              {isGroupOpen &&
                group.items.map(item => {
                  const active = isNavItemActive(pathname, item);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      title={collapsed ? item.label : undefined}
                      aria-current={active ? 'page' : undefined}
                      className={`relative flex items-center h-9 rounded-xl font-label text-[13px] transition-all duration-150 ${
                        collapsed ? 'justify-center px-0' : 'gap-2.5 px-2.5'
                      } ${
                        active
                          ? 'bg-[#DCEDE5]/85 text-[#103D35] font-semibold'
                          : 'text-[#64748B] hover:bg-[#F8F7F3] hover:text-[#142D29]'
                      }`}
                    >
                      {active && !collapsed && (
                        <span
                          aria-hidden="true"
                          className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[#087F73]"
                        />
                      )}
                      <span
                        className={`material-symbols-outlined text-[19px] shrink-0 ${
                          active ? 'text-[#087F73]' : ''
                        }`}
                        aria-hidden="true"
                      >
                        {item.icon}
                      </span>
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </Link>
                  );
                })}
            </div>
          );
        })}
      </nav>

      {/* Fixed Account Footer */}
      <div ref={menuRef} className="relative p-3 border-t border-[#E2E8F0]/80 shrink-0">
        {accountOpen && (
          <div
            role="menu"
            className={`absolute bottom-full mb-2 w-56 rounded-2xl border border-[#E2E8F0] bg-white py-1.5 shadow-xl z-40 tm-fade-in ${
              collapsed ? 'left-2' : 'left-3 right-3 w-auto'
            }`}
          >
            {user ? (
              <>
                <div className="px-3.5 py-2 border-b border-[#E2E8F0] mb-1">
                  <p className="font-label text-xs font-bold text-[#142D29] truncate">
                    {user.fullName || user.name}
                  </p>
                  <p className="text-[11px] text-[#64748B] truncate">{user.email}</p>
                </div>
                <Link
                  href="/app/profile"
                  onClick={() => setAccountOpen(false)}
                  className="flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#142D29] hover:bg-[#F8F7F3]"
                >
                  <span className="material-symbols-outlined text-[17px] text-[#087F73]">person</span>
                  <span>Hồ sơ của tôi</span>
                </Link>
                <Link
                  href="/app/billing/credits"
                  onClick={() => setAccountOpen(false)}
                  className="flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#142D29] hover:bg-[#F8F7F3]"
                >
                  <span className="material-symbols-outlined text-[17px] text-[#087F73]">toll</span>
                  <span>Quản lý AI Credits</span>
                </Link>
                <Link
                  href="/app/settings"
                  onClick={() => setAccountOpen(false)}
                  className="flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#142D29] hover:bg-[#F8F7F3]"
                >
                  <span className="material-symbols-outlined text-[17px] text-[#087F73]">settings</span>
                  <span>Cài đặt</span>
                </Link>
                <Link
                  href="/"
                  onClick={() => setAccountOpen(false)}
                  className="flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#142D29] hover:bg-[#F8F7F3]"
                >
                  <span className="material-symbols-outlined text-[17px] text-[#087F73]">public</span>
                  <span>Trang chủ công khai</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-error hover:bg-error-container/50 border-t border-[#E2E8F0] mt-1 text-left"
                >
                  <span className="material-symbols-outlined text-[17px]">logout</span>
                  <span>Đăng xuất</span>
                </button>
              </>
            ) : (
              <div className="p-2 flex flex-col gap-1.5">
                <Link
                  href="/login"
                  onClick={() => setAccountOpen(false)}
                  className="px-3 py-2 rounded-lg bg-[#103D35] text-white text-center font-label text-xs font-semibold"
                >
                  Đăng nhập
                </Link>
              </div>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={() => setAccountOpen(v => !v)}
          aria-expanded={accountOpen}
          className={`w-full flex items-center rounded-xl p-1.5 hover:bg-[#F8F7F3] transition-colors ${
            collapsed ? 'justify-center' : 'gap-2.5 text-left'
          }`}
        >
          <UserAvatar user={user} sizeClass="w-9 h-9" textClass="text-xs" />
          {!collapsed && (
            <>
              <div className="min-w-0 flex-1">
                <p className="font-label text-xs font-bold text-[#142D29] truncate">
                  {loading ? 'Đang tải…' : user ? user.fullName || user.name : 'Chưa đăng nhập'}
                </p>
                <p className="text-[11px] text-[#64748B] truncate">
                  {user ? user.email : 'Nhấn để đăng nhập'}
                </p>
              </div>
              <span className="material-symbols-outlined text-[17px] text-[#64748B] shrink-0" aria-hidden="true">
                unfold_more
              </span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
