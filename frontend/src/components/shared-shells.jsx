/**
 * Compatibility adapter cho các màn hình Stitch cũ đang import Shared*.
 * Toàn bộ 20 shell trùng lặp trước đây đã được hợp nhất về 4 component chính thức:
 * UserSidebar, AdminSidebar, PublicHeader và PublicFooter.
 */
import Link from 'next/link';
import UserSidebar from '@/components/navigation/UserSidebar';
import AdminSidebar from '@/components/navigation/AdminSidebar';
import PublicHeader from '@/components/navigation/PublicHeader';
import PublicFooter from '@/components/navigation/PublicFooter';

function CompactAuthHeader({ showDashboardLink = false }) {
  return (
    <header className="no-print h-16 bg-surface border-b border-border px-gutter-md lg:px-gutter-lg flex items-center justify-between">
      <Link href="/" className="flex items-center gap-2.5">
        <span className="w-8 h-8 rounded-md bg-primary text-on-primary flex items-center justify-center">
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            explore
          </span>
        </span>
        <span className="font-headline text-title-md text-on-surface">TripMate AI</span>
      </Link>
      {showDashboardLink && (
        <Link href="/dashboard" className="font-label text-label-md text-primary hover:underline">
          Bảng điều khiển
        </Link>
      )}
    </header>
  );
}

// 9 User Sidebars -> 1 UserSidebar duy nhất
export const Shared0ad224673749 = UserSidebar;
export const Shared5928edef2bc8 = UserSidebar;
export const Shared6aaa6c7a96ef = UserSidebar;
export const Shared8c3a5694e5a3 = UserSidebar;
export const Shared98dd7698e8c3 = UserSidebar;
export const Sharedb086405d5517 = UserSidebar;
export const Sharede49a68a24bb5 = UserSidebar;
export const Sharedf0f7cfaa6172 = UserSidebar;
export const Sharedfbe781760acb = UserSidebar;

// 6 Admin Sidebars -> 1 AdminSidebar duy nhất
export const Shared4eda366cea20 = AdminSidebar;
export const Shared531e83b47157 = AdminSidebar;
export const Shared85ebea0029c5 = AdminSidebar;
export const Shareda5e1b9bcf663 = AdminSidebar;
export const Sharedad83ea57890b = AdminSidebar;
export const Sharedfcecc3aaa6e5 = AdminSidebar;

// 2 Public Headers -> 1 PublicHeader duy nhất
export const Shared8753c9caceab = PublicHeader;
export const Sharedbd5852b6724d = PublicHeader;

// 1 Public Footer -> 1 PublicFooter duy nhất
export const Shared1b61b7b428ad = PublicFooter;

// 2 Compact Headers (Auth / System Error)
export function Shared422a525f2d39() {
  return <CompactAuthHeader />;
}
export function Shared7b86b947312e() {
  return <CompactAuthHeader showDashboardLink />;
}
