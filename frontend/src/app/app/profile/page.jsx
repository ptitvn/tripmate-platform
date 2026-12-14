'use client';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

export default function WorkspaceProfilePage() {
  const { user } = useAuth();
  const displayName = user?.fullName || user?.name || 'Người dùng TripMate';

  return (
    <main className="flex-1 w-full max-w-[960px] mx-auto px-gutter-md lg:px-gutter-lg py-gutter-lg flex flex-col gap-6 tm-fade-in">
      <section className="rounded-xl border border-border bg-surface p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="w-14 h-14 rounded-full bg-primary-container text-primary font-headline text-xl font-bold flex items-center justify-center shrink-0">
            {displayName.slice(0, 2).toUpperCase()}
          </span>
          <div>
            <h1 className="font-headline text-headline-sm text-on-surface">{displayName}</h1>
            <p className="text-xs text-on-surface-muted">{user?.email || 'Đang tải email…'}</p>
            <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-secondary text-primary text-[11px] font-label font-semibold">
              Vai trò: {user?.role || 'USER'}
            </span>
          </div>
        </div>
        <Link
          href="/app/settings"
          className="px-4 py-2 rounded-lg border border-border bg-background text-xs font-label hover:border-primary w-fit"
        >
          Cài đặt tài khoản
        </Link>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link href="/preferences" className="rounded-xl border border-border bg-surface p-5 shadow-sm tm-card-hover flex flex-col gap-1.5">
          <span className="material-symbols-outlined text-primary">tune</span>
          <strong className="font-headline text-sm text-on-surface">Sở thích du lịch AI</strong>
          <p className="text-xs text-on-surface-muted">Quản lý phong cách, nhịp độ và ngân sách mặc định để cá nhân hóa AI.</p>
        </Link>
        <Link href="/app/billing/credits" className="rounded-xl border border-border bg-surface p-5 shadow-sm tm-card-hover flex flex-col gap-1.5">
          <span className="material-symbols-outlined text-primary">toll</span>
          <strong className="font-headline text-sm text-on-surface">Ví AI Credits & Thanh toán</strong>
          <p className="text-xs text-on-surface-muted">Xem số dư Credit, mua thêm gói Sandbox và kiểm tra Credit Ledger.</p>
        </Link>
        <Link href="/app/trips" className="rounded-xl border border-border bg-surface p-5 shadow-sm tm-card-hover flex flex-col gap-1.5">
          <span className="material-symbols-outlined text-primary">luggage</span>
          <strong className="font-headline text-sm text-on-surface">Chuyến đi của tôi</strong>
          <p className="text-xs text-on-surface-muted">Quản lý lịch trình, thành viên, ngân sách và chia tiền nhóm.</p>
        </Link>
      </section>
    </main>
  );
}
