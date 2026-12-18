'use client';
import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import AuthSplitShell from '@/components/auth/AuthSplitShell';
import GoogleSignInButton from '@/components/auth/GoogleSignInButton';
import { useAuth } from '@/context/AuthContext';
import { errorText, linkGoogleAccount } from '@/lib/api';
import { trackEvent } from '@/lib/analytics';

const OAUTH_ERROR_MESSAGES = {
  cancelled: 'Bạn đã hủy đăng nhập bằng Google. Bạn có thể thử lại hoặc đăng nhập bằng email.',
  account_suspended: 'Tài khoản của bạn đang bị tạm khóa. Vui lòng liên hệ quản trị viên để được hỗ trợ.',
  email_unverified: 'Tài khoản Google chưa xác minh địa chỉ email nên không thể đăng nhập.',
  invalid_claims: 'Không thể xác minh thông tin định danh từ Google. Vui lòng thử lại.',
  oauth_failed: 'Đăng nhập bằng Google thất bại. Vui lòng thử lại sau.',
};

function isAdminUser(user) {
  return String(user?.role || '').toUpperCase().includes('ADMIN');
}

function resolveSafeNext(rawNext, user) {
  const admin = isAdminUser(user);
  const defaultRoute = admin ? '/admin' : '/app/dashboard';
  if (!rawNext || typeof rawNext !== 'string') return defaultRoute;
  if (!rawNext.startsWith('/') || rawNext.startsWith('//')) return defaultRoute;
  if (rawNext.startsWith('/login') || rawNext.startsWith('/register')) return defaultRoute;
  if (admin && (rawNext === '/app/dashboard' || rawNext === '/dashboard')) return '/admin';
  return rawNext;
}

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loginUser, refreshUser } = useAuth();

  const oauthError = searchParams.get('oauth_error');
  const oauthLinkToken = searchParams.get('oauth_link');
  const oauthLinkEmail = searchParams.get('email') || '';
  const nextParam = searchParams.get('next');

  const [email, setEmail] = useState(oauthLinkEmail);
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(oauthError ? OAUTH_ERROR_MESSAGES[oauthError] || OAUTH_ERROR_MESSAGES.oauth_failed : '');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user && !oauthLinkToken) {
      router.replace(resolveSafeNext(nextParam, user));
    }
  }, [user, oauthLinkToken, nextParam, router]);

  async function handleLoginSubmit(e) {
    e.preventDefault();
    if (busy) return;
    setError('');
    setSuccess('');

    if (!email.trim() || !password) {
      setError('Vui lòng nhập đầy đủ địa chỉ email và mật khẩu.');
      return;
    }

    setBusy(true);
    try {
      const loggedIn = await loginUser(email, password, rememberMe);
      trackEvent('login', { method: 'password' });
      const target = resolveSafeNext(nextParam, loggedIn);
      setSuccess(target === '/admin' ? 'Đăng nhập quản trị thành công. Đang mở Admin Dashboard…' : 'Đăng nhập thành công. Đang chuyển tới không gian làm việc…');
      router.push(target);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleLinkSubmit(e) {
    e.preventDefault();
    if (busy) return;
    setError('');
    setSuccess('');
    if (!password) {
      setError('Vui lòng nhập mật khẩu tài khoản TripMate hiện tại để xác nhận liên kết.');
      return;
    }

    setBusy(true);
    try {
      await linkGoogleAccount(oauthLinkToken, password);
      const refreshed = await refreshUser();
      trackEvent('login', { method: 'google_linked' });
      setSuccess('Liên kết tài khoản Google thành công. Đang chuyển hướng…');
      router.push(resolveSafeNext(nextParam, refreshed));
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthSplitShell
      imageSrc="/images/auth/login-hagiang.webp"
      imageAlt="Hẻm Tu Sản và sông Nho Quế tại Hà Giang, Việt Nam"
      locationLabel="Hẻm Tu Sản, Hà Giang"
      imageCredit="Wikimedia Commons (CC BY-SA 4.0 · NKSTTSSHNVN)"
      headline="Lên kế hoạch thông minh – Tận hưởng mọi hành trình."
      subheadline="Lưu lịch trình cá nhân hóa bằng AI, cộng tác cùng bạn bè và kiểm soát ngân sách chuyến đi minh bạch trên mọi thiết bị."
    >
      {oauthLinkToken ? (
        <div className="flex flex-col gap-5 tm-slide-up">
          <div className="flex flex-col gap-1.5">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-label font-semibold text-primary">
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                link
              </span>
              Xác nhận liên kết Google an toàn
            </span>
            <h1 className="font-headline text-headline-md text-on-surface">
              Liên kết tài khoản TripMate hiện có
            </h1>
            <p className="font-body text-body-md text-on-surface-muted leading-relaxed">
              Email <strong className="text-on-surface">{oauthLinkEmail || 'của bạn'}</strong> đã được đăng ký tài khoản TripMate trước đó.
              Để bảo mật dữ liệu chuyến đi và không tự động gộp tài khoản, vui lòng nhập mật khẩu TripMate hiện tại để hoàn tất liên kết Google.
            </p>
          </div>

          {error && (
            <div role="alert" className="p-3.5 rounded-lg bg-error-container border border-error text-on-error-container flex items-start gap-2.5 text-sm">
              <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">error</span>
              <span>{error}</span>
            </div>
          )}
          {success && (
            <div role="status" className="p-3.5 rounded-lg bg-secondary border border-primary/40 text-on-surface flex items-start gap-2.5 text-sm">
              <span className="material-symbols-outlined text-[18px] text-primary shrink-0 mt-0.5" aria-hidden="true">check_circle</span>
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleLinkSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="link-password" className="font-label text-label-md text-on-surface">
                Mật khẩu TripMate hiện tại
              </label>
              <div className="relative flex items-center">
                <input
                  id="link-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu tài khoản hiện tại"
                  className="w-full pl-3.5 pr-11 py-2.5 rounded-lg bg-background border border-border text-on-surface placeholder:text-on-surface-muted font-body text-body-md transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  className="absolute right-2.5 w-8 h-8 rounded-md flex items-center justify-center text-on-surface-muted hover:text-on-surface"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full py-3 rounded-lg bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-60 font-label text-label-lg transition-all duration-150 flex items-center justify-center gap-2"
            >
              {busy && <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" aria-hidden="true" />}
              <span>{busy ? 'Đang xác minh và liên kết…' : 'Xác nhận liên kết & Đăng nhập'}</span>
            </button>

            <Link
              href="/login"
              className="text-center font-label text-label-md text-on-surface-muted hover:text-on-surface"
            >
              Hủy liên kết, quay lại đăng nhập thường
            </Link>
          </form>
        </div>
      ) : (
        <div className="flex flex-col gap-6 tm-slide-up">
          <div className="flex flex-col gap-1.5">
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-on-surface">
              Chào mừng bạn quay lại
            </h1>
            <p className="font-body text-body-md text-on-surface-muted">
              Đăng nhập để tiếp tục lên kế hoạch và quản lý các chuyến đi của bạn.
            </p>
          </div>

          {error && (
            <div role="alert" className="p-3.5 rounded-lg bg-error-container border border-error text-on-error-container flex items-start gap-2.5 text-sm">
              <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">error</span>
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div role="status" className="p-3.5 rounded-lg bg-secondary border border-primary/40 text-on-surface flex items-start gap-2.5 text-sm">
              <span className="material-symbols-outlined text-[18px] text-primary shrink-0 mt-0.5" aria-hidden="true">check_circle</span>
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="flex flex-col gap-4" noValidate>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="login-email" className="font-label text-label-md text-on-surface">
                Địa chỉ email
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="ban@domain.com"
                className="w-full px-3.5 py-2.5 rounded-lg bg-background border border-border text-on-surface placeholder:text-on-surface-muted font-body text-body-md transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="font-label text-label-md text-on-surface">
                  Mật khẩu
                </label>
                <Link href="/forgot-password" className="font-label text-label-md text-primary hover:underline">
                  Quên mật khẩu?
                </Link>
              </div>
              <div className="relative flex items-center">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu của bạn"
                  className="w-full pl-3.5 pr-11 py-2.5 rounded-lg bg-background border border-border text-on-surface placeholder:text-on-surface-muted font-body text-body-md transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  className="absolute right-2.5 w-8 h-8 rounded-md flex items-center justify-center text-on-surface-muted hover:text-on-surface transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={e => setRememberMe(e.target.checked)}
                className="rounded border-border text-primary focus:ring-primary"
              />
              <span className="font-body text-body-md text-on-surface">
                Ghi nhớ đăng nhập trên thiết bị này (14 ngày)
              </span>
            </label>

            <button
              type="submit"
              disabled={busy}
              className="w-full py-3 rounded-lg bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-60 font-label text-label-lg transition-all duration-150 shadow-sm hover:shadow flex items-center justify-center gap-2"
            >
              {busy && <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" aria-hidden="true" />}
              <span>{busy ? 'Đang đăng nhập…' : 'Đăng nhập'}</span>
            </button>
          </form>

          <div className="relative flex items-center justify-center">
            <span className="border-t border-border w-full" />
            <span className="bg-surface px-3 font-label text-xs text-on-surface-muted shrink-0">Hoặc</span>
            <span className="border-t border-border w-full" />
          </div>

          <GoogleSignInButton mode="login" />

          <p className="font-body text-body-md text-on-surface-muted text-center pt-1">
            Chưa có tài khoản?{' '}
            <Link href="/register" className="font-label text-label-lg text-primary hover:underline">
              Đăng ký ngay
            </Link>
          </p>
        </div>
      )}
    </AuthSplitShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <LoginFormContent />
    </Suspense>
  );
}
