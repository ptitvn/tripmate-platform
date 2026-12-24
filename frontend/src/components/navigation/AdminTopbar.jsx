'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getAdminBreadcrumb } from '@/config/navigation';
import NotificationBell from '@/components/notifications/NotificationBell';
import Breadcrumb from './Breadcrumb';
import MobileNavigation from './MobileNavigation';

export default function AdminTopbar({ title }) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const breadcrumbs = getAdminBreadcrumb(pathname, title);

  return (
    <>
      <header className="no-print sticky top-3 z-20 mx-3.5 mt-3.5 h-16 rounded-[20px] bg-white/88 backdrop-blur-md border border-white/75 shadow-[0_8px_24px_rgba(11,37,59,0.06)] px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Mở menu quản trị"
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[#E2E8F0] text-[#102F43] hover:bg-[#E6F7F7]/50 shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              menu
            </span>
          </button>
          <Breadcrumb items={breadcrumbs} />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <NotificationBell variant="admin" />
          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F7F7] text-[#0B253B] font-label text-xs font-semibold">
            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
              verified_user
            </span>
            <span>Quản trị hệ thống</span>
          </span>
          <Link
            href="/app/dashboard"
            className="px-3.5 py-1.5 rounded-full border border-[#E2E8F0] bg-white text-[#102F43] hover:border-[#007F7B] font-label text-xs font-semibold transition-colors"
          >
            Workspace
          </Link>
          <Link
            href="/"
            className="hidden sm:inline-flex px-3.5 py-1.5 rounded-full bg-[#F8F7F3] text-[#102F43] hover:bg-[#E6F7F7] font-label text-xs font-semibold transition-colors"
          >
            Trang chủ
          </Link>
        </div>
      </header>
      <MobileNavigation open={drawerOpen} onClose={() => setDrawerOpen(false)} variant="admin" />
    </>
  );
}
