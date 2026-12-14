'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function WorkspaceSettingsPage() {
  const { user, logoutUser } = useAuth();
  const router = useRouter();

  async function handleLogout() {
    await logoutUser();
    router.push('/login');
  }

  return (
    <main className="flex-1 w-full max-w-[960px] mx-auto px-gutter-md lg:px-gutter-lg py-gutter-lg flex flex-col gap-6 tm-fade-in">
      <section className="rounded-xl border border-border bg-surface p-6 shadow-sm">
        <h1 className="font-headline text-headline-sm text-on-surface">Cài đặt tài khoản & Không gian làm việc</h1>
        <p className="text-xs text-on-surface-muted mt-1">
          Quản lý phiên đăng nhập, sở thích cá nhân hóa AI và tùy chọn thông báo cho tài khoản {user?.email}.
        </p>
      </section>

      <section className="rounded-xl border border-border bg-surface p-6 shadow-sm flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-border">
          <div>
            <strong className="text-sm text-on-surface">Hồ sơ sở thích AI cá nhân hóa</strong>
            <p className="text-xs text-on-surface-muted">Cập nhật sở thích lưu trong PostgreSQL để AI gợi ý sát nhu cầu hơn.</p>
          </div>
          <Link href="/preferences" className="px-3.5 py-2 rounded-lg border border-primary text-primary text-xs font-label font-semibold w-fit">
            Mở Sở thích AI
          </Link>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-border">
          <div>
            <strong className="text-sm text-on-surface">Lịch sử AI & Hạn mức Credits</strong>
            <p className="text-xs text-on-surface-muted">Theo dõi token đã dùng, số lượt AI hôm nay và sổ giao dịch Credit Ledger.</p>
          </div>
          <Link href="/app/billing/credits" className="px-3.5 py-2 rounded-lg border border-border text-xs font-label w-fit hover:border-primary">
            Xem AI Credits
          </Link>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <strong className="text-sm text-error">Đăng xuất phiên hiện tại</strong>
            <p className="text-xs text-on-surface-muted">Hủy phiên đăng nhập (`JSESSIONID`) trên trình duyệt này.</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="px-4 py-2 rounded-lg border border-error text-error text-xs font-label font-semibold hover:bg-error-container/40 w-fit"
          >
            Đăng xuất
          </button>
        </div>
      </section>
    </main>
  );
}
