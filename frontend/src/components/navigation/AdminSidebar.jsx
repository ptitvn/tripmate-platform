'use client';
import { Suspense, useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';

const ADMIN_GROUPS = [
  {
    heading: 'TỔNG QUAN',
    items: [
      { href: '/admin', tab: 'dashboard', label: 'Dashboard', icon: 'space_dashboard' },
      { href: '/admin/analytics', label: 'Analytics', icon: 'monitoring' },
    ],
  },
  {
    heading: 'QUẢN LÝ NGƯỜI DÙNG',
    items: [
      { href: '/admin?tab=users', tab: 'users', label: 'Danh sách người dùng', icon: 'group' },
    ],
  },
  {
    heading: 'DỮ LIỆU DU LỊCH',
    items: [
      { href: '/admin?tab=destinations', tab: 'destinations', label: 'Địa điểm & Danh mục', icon: 'travel_explore' },
      { href: '/admin/images', label: 'Quản lý hình ảnh', icon: 'photo_library' },
    ],
  },
  {
    heading: 'CỘNG ĐỒNG',
    items: [
      { href: '/admin?tab=moderation', tab: 'moderation', label: 'Kiểm duyệt & Báo cáo', icon: 'gavel' },
    ],
  },
  {
    heading: 'QUẢN LÝ AI',
    items: [
      { href: '/admin?tab=ai', tab: 'ai', label: 'AI Monitoring & Usage', icon: 'psychology' },
      { href: '/admin?tab=credits', tab: 'credits', label: 'Credit Management', icon: 'toll' },
    ],
  },
  {
    heading: 'HỆ THỐNG',
    items: [
      { href: '/admin?tab=system', tab: 'system', label: 'System Health', icon: 'health_and_safety' },
      { href: '/admin?tab=audit', tab: 'audit', label: 'Audit Log', icon: 'fact_check' },
    ],
  },
];

function AdminSidebarInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentTab = searchParams.get('tab') || 'dashboard';
  const [collapsed, setCollapsed] = useState(false);

  function isItemActive(item) {
    if (item.href === '/admin/analytics') return pathname === '/admin/analytics';
    if (item.href === '/admin/images') return pathname === '/admin/images';
    if (pathname === '/admin' && item.tab) return currentTab === item.tab;
    return false;
  }

  return (
    <aside
      aria-label="Thanh điều hướng quản trị"
      className={`no-print hidden lg:flex flex-col shrink-0 bg-[#103D35] text-white sticky top-0 h-screen transition-[width] duration-200 ${
        collapsed ? 'w-[72px]' : 'w-64'
      }`}
    >
      <div
        className={`h-16 border-b border-white/15 flex items-center shrink-0 ${
          collapsed ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        <Link href="/admin" className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-xl bg-[#087F73] text-white flex items-center justify-center shrink-0 shadow-xs">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              admin_panel_settings
            </span>
          </span>
          {!collapsed && (
            <div className="min-w-0">
              <span className="font-headline text-sm font-extrabold text-white block truncate">TripMate Admin</span>
              <span className="text-[10px] font-label uppercase tracking-wider text-[#E5C992] block">Control Center</span>
            </div>
          )}
        </Link>
        {!collapsed && (
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            aria-label="Thu gọn thanh bên quản trị"
            className="w-8 h-8 rounded-lg text-white/70 hover:bg-white/10 hover:text-white inline-flex items-center justify-center shrink-0"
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
            onClick={() => setCollapsed(false)}
            aria-label="Mở rộng thanh bên quản trị"
            className="w-10 h-9 rounded-lg text-white/70 hover:bg-white/10 hover:text-white inline-flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              left_panel_open
            </span>
          </button>
        </div>
      )}

      <nav aria-label="Menu quản trị" className="flex-1 overflow-y-auto p-3 flex flex-col gap-4 tm-scroll-thin">
        {ADMIN_GROUPS.map(group => (
          <div key={group.heading} className="flex flex-col gap-1">
            {!collapsed && (
              <span className="px-3 text-[10px] font-label font-semibold uppercase tracking-[0.14em] text-[#E5C992]/80 mb-0.5">
                {group.heading}
              </span>
            )}
            {group.items.map(item => {
              const active = isItemActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={collapsed ? item.label : undefined}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center h-9 rounded-xl font-label text-xs transition-all ${
                    collapsed ? 'justify-center px-0' : 'gap-2.5 px-3'
                  } ${
                    active
                      ? 'bg-[#087F73] text-white font-semibold shadow-xs'
                      : 'text-white/80 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="material-symbols-outlined text-[17px] shrink-0" aria-hidden="true">
                    {item.icon}
                  </span>
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-white/15 shrink-0">
        {!collapsed ? (
          <div className="rounded-xl bg-white/10 border border-white/15 px-3 py-2.5 text-[11px] text-white/80">
            <p className="font-label font-semibold text-white flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#DCEDE5]" />
              <span>ADMIN RBAC Active</span>
            </p>
            <p className="mt-0.5 text-[10px] text-white/70">Mọi thao tác đều ghi Audit Log</p>
          </div>
        ) : (
          <div className="flex justify-center" title="ADMIN RBAC Active">
            <span className="material-symbols-outlined text-[18px] text-[#E5C992]" aria-hidden="true">
              verified_user
            </span>
          </div>
        )}
      </div>
    </aside>
  );
}

export default function AdminSidebar() {
  return (
    <Suspense fallback={<aside className="hidden lg:block w-64 bg-[#103D35] shrink-0" />}>
      <AdminSidebarInner />
    </Suspense>
  );
}
