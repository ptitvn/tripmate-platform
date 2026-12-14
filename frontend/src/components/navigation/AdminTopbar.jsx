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
      <header className="no-print sticky top-0 z-20 h-16 bg-surface border-b border-border px-gutter-md lg:px-gutter-lg flex items-center justify-between gap-gutter-md shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Mở menu quản trị"
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-border text-on-surface hover:bg-secondary shrink-0"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              menu
            </span>
          </button>
          <Breadcrumb items={breadcrumbs} />
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm">
            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
              visibility
            </span>
            <span>Admin Preview</span>
          </span>
          <Link
            href="/dashboard"
            className="px-3 py-1.5 rounded-md border border-border bg-surface text-on-surface hover:border-primary font-label text-label-md transition-colors duration-state-change"
          >
            Workspace
          </Link>
          <Link
            href="/"
            className="hidden sm:inline-flex px-3 py-1.5 rounded-md bg-secondary text-on-secondary hover:bg-primary-container font-label text-label-md transition-colors duration-state-change"
          >
            Trang chủ
          </Link>
        </div>
      </header>
      <MobileNavigation open={drawerOpen} onClose={() => setDrawerOpen(false)} variant="admin" />
    </>
  );
}
