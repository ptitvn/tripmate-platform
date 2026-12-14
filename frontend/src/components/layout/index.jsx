'use client';
import Link from 'next/link';
import PublicLayout from '@/components/layouts/PublicLayout';
import AuthLayout from '@/components/layouts/AuthLayout';
import WorkspaceLayout from '@/components/layouts/WorkspaceLayout';
import AdminLayout from '@/components/layouts/AdminLayout';
import TripLayout from '@/components/layouts/TripLayout';
import PublicHeader from '@/components/navigation/PublicHeader';
import PublicFooter from '@/components/navigation/PublicFooter';
import MobileNavigation from '@/components/navigation/MobileNavigation';
import Breadcrumb from '@/components/navigation/Breadcrumb';
import {
  ADMIN_SIDEBAR_ITEMS,
  FLAT_USER_NAV_ITEMS,
  PUBLIC_NAV_ITEMS,
} from '@/config/navigation';

export {
  PublicLayout,
  AuthLayout,
  WorkspaceLayout,
  WorkspaceLayout as ApplicationLayout,
  AdminLayout,
  TripLayout,
  PublicHeader,
  PublicFooter,
  MobileNavigation,
  MobileNavigation as MobileNavigationDrawer,
  Breadcrumb,
  PUBLIC_NAV_ITEMS,
  FLAT_USER_NAV_ITEMS as USER_WORKSPACE_NAV_ITEMS,
  ADMIN_SIDEBAR_ITEMS as ADMIN_NAV_ITEMS,
};

export function BrandLogo({ dark = false }) {
  return (
    <Link
      href="/"
      className="flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md"
    >
      <span className="w-9 h-9 rounded-md bg-primary text-on-primary flex items-center justify-center">
        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
          explore
        </span>
      </span>
      <span className={`font-headline text-title-lg ${dark ? 'text-on-primary' : 'text-on-surface'}`}>
        TripMate AI
      </span>
    </Link>
  );
}

export function Container({ className = '', children }) {
  return (
    <div className={`max-w-[1280px] w-full mx-auto px-gutter-md lg:px-gutter-lg ${className}`}>
      {children}
    </div>
  );
}

export function PageHeader({ eyebrow, title, description, actions, breadcrumbs }) {
  return (
    <div className="flex flex-col gap-3 pb-gutter-lg border-b border-border">
      {breadcrumbs && <Breadcrumb items={breadcrumbs} />}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-1 max-w-2xl">
          {eyebrow && (
            <span className="font-label text-label-md text-primary uppercase tracking-wider">{eyebrow}</span>
          )}
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-on-surface">{title}</h1>
          {description && <p className="font-body text-body-md text-on-surface-muted">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
      </div>
    </div>
  );
}
