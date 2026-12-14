'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ADMIN_SIDEBAR_ITEMS, isNavItemActive } from '@/config/navigation';

export default function AdminSidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      aria-label="Thanh điều hướng quản trị"
      className={`no-print hidden lg:flex flex-col shrink-0 bg-on-surface text-on-primary sticky top-0 h-screen transition-[width] duration-state-change ${
        collapsed ? 'w-[72px]' : 'w-64'
      }`}
    >
      <div
        className={`h-16 border-b border-on-primary/15 flex items-center shrink-0 ${
          collapsed ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        <Link href="/admin" className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-md bg-primary text-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              admin_panel_settings
            </span>
          </span>
          {!collapsed && (
            <span className="font-headline text-title-md text-on-primary truncate">TripMate Admin</span>
          )}
        </Link>
        {!collapsed && (
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            aria-label="Thu gọn thanh bên quản trị"
            className="w-8 h-8 rounded-md text-on-primary/70 hover:bg-on-primary/10 hover:text-on-primary inline-flex items-center justify-center shrink-0"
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
            className="w-10 h-9 rounded-md text-on-primary/70 hover:bg-on-primary/10 hover:text-on-primary inline-flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              left_panel_open
            </span>
          </button>
        </div>
      )}

      <nav aria-label="Menu quản trị" className="flex-1 overflow-y-auto p-3 flex flex-col gap-1">
        {ADMIN_SIDEBAR_ITEMS.map(item => {
          const active = isNavItemActive(pathname, item);
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              aria-current={active ? 'page' : undefined}
              className={`flex items-center h-10 rounded-md font-label text-label-md transition-colors duration-state-change ${
                collapsed ? 'justify-center px-0' : 'gap-3 px-3'
              } ${
                active
                  ? 'bg-primary text-on-primary font-semibold'
                  : 'text-on-primary/80 hover:bg-on-primary/10 hover:text-on-primary'
              }`}
            >
              <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
                {item.icon}
              </span>
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-on-primary/15 shrink-0">
        {!collapsed ? (
          <div className="rounded-md bg-on-primary/10 px-3 py-2 text-[11px] text-on-primary/80">
            <p className="font-label text-on-primary">Admin UI Preview</p>
            <p className="mt-0.5">Phân quyền ADMIN nối ở Tuần 14</p>
          </div>
        ) : (
          <div className="flex justify-center" title="Admin UI Preview">
            <span className="material-symbols-outlined text-[18px] text-on-primary/70" aria-hidden="true">
              shield
            </span>
          </div>
        )}
      </div>
    </aside>
  );
}
