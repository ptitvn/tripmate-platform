'use client';
import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      const search = typeof window !== 'undefined' ? window.location.search : '';
      const next = encodeURIComponent(`${pathname || '/ai-planner'}${search}`);
      router.replace(`/login?next=${next}`);
    }
  }, [loading, user, router, pathname]);

  if (loading || !user) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-gutter-xl gap-3 text-center">
        <span className="material-symbols-outlined text-[32px] text-primary animate-spin" aria-hidden="true">
          progress_activity
        </span>
        <p className="font-body text-body-md text-on-surface-muted">
          {loading ? 'Đang kiểm tra phiên đăng nhập…' : 'Đang chuyển hướng tới trang đăng nhập…'}
        </p>
      </div>
    );
  }

  return children;
}
