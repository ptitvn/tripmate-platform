'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getAdminBreadcrumb } from '@/config/navigation';
import Breadcrumb from './Breadcrumb';
import MobileNavigation from './MobileNavigation';

export default function AdminTopbar({ title }) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const breadcrumbs = getAdminBreadcrumb(pathname, title);

  return (
    <>
      <header className="no-print sticky top-0 z-20 h-16 bg-white/90 backdrop-blur-md border-b border-[#E2E8F0] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Mở menu quản trị"
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[#E2E8F0] text-[#142D29] hover:bg-[#DCEDE5]/50 shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              menu
            </span>
          </button>
          <Breadcrumb items={breadcrumbs} />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCEDE5] text-[#103D35] font-label text-xs font-semibold">
            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
              verified_user
            </span>
            <span>Quản trị hệ thống</span>
          </span>
          <Link
            href="/app/dashboard"
            className="px-3.5 py-1.5 rounded-full border border-[#E2E8F0] bg-white text-[#142D29] hover:border-[#087F73] font-label text-xs font-semibold transition-colors"
          >
            Workspace
          </Link>
          <Link
            href="/"
            className="hidden sm:inline-flex px-3.5 py-1.5 rounded-full bg-[#F8F7F3] text-[#142D29] hover:bg-[#DCEDE5] font-label text-xs font-semibold transition-colors"
          >
            Trang chủ
          </Link>
        </div>
      </header>
      <MobileNavigation open={drawerOpen} onClose={() => setDrawerOpen(false)} variant="admin" />
    </>
  );
}
