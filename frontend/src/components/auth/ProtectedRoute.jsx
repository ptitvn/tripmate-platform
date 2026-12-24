'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

function normalizeRole(raw) {
  return String(raw || '').trim().toUpperCase().replace(/^ROLE_/, '');
}

function hasRequiredRole(user, requiredRole) {
  if (!requiredRole) return true;
  const userRole = normalizeRole(user?.role);
  if (Array.isArray(requiredRole)) {
    return requiredRole.some(r => normalizeRole(r) === userRole);
  }
  return userRole === normalizeRole(requiredRole);
}

export default function ProtectedRoute({ children, requiredRole = null }) {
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

  if (!hasRequiredRole(user, requiredRole)) {
    return (
      <div className="min-h-screen bg-[#F8F7F3] flex items-center justify-center px-4 py-12">
        <div
          role="alert"
          className="max-w-md w-full rounded-[24px] border border-red-200 bg-white p-8 text-center shadow-sm space-y-4"
        >
          <span className="mx-auto w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center">
            <span className="material-symbols-outlined text-[26px]" aria-hidden="true">
              shield
            </span>
          </span>
          <h1 className="font-headline text-xl font-extrabold text-[#102F43]">
            403 — Không có quyền truy cập
          </h1>
          <p className="text-sm text-[#64748B] leading-relaxed">
            Trang này chỉ dành cho tài khoản quản trị viên ({Array.isArray(requiredRole) ? requiredRole.join(', ') : requiredRole}).
            Tài khoản hiện tại của bạn không có quyền mở khu vực này.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <Link
              href="/app/dashboard"
              className="rounded-full bg-[#0B253B] hover:bg-[#007F7B] px-5 py-2.5 text-xs font-label font-semibold text-white transition-colors"
            >
              Về không gian làm việc
            </Link>
            <Link
              href="/"
              className="rounded-full border border-[#E2E8F0] px-5 py-2.5 text-xs font-label font-semibold text-[#102F43] hover:border-[#007F7B] transition-colors"
            >
              Trang chủ
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
