'use client';
import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import AuthSplitShell from '@/components/auth/AuthSplitShell';
import GoogleSignInButton from '@/components/auth/GoogleSignInButton';
import { markPlayLoginIntro } from '@/components/motion/Motion';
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
      markPlayLoginIntro();
      trackEvent('login', { method: 'password' });
      const target = resolveSafeNext(nextParam, loggedIn);
      setSuccess(
        target === '/admin'
          ? 'Đăng nhập quản trị thành công. Đang mở Admin Dashboard…'
          : 'Đăng nhập thành công. Đang chuyển tới không gian làm việc…'
      );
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
      markPlayLoginIntro();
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
      immersive
      imageSrc="/images/auth/login-hagiang.webp"
      imageAlt="Hẻm Tu Sản và sông Nho Quế tại Hà Giang, Việt Nam"
      locationLabel="Hẻm Tu Sản, Hà Giang"
      imageCredit="Wikimedia Commons (CC BY-SA 4.0 · NKSTTSSHNVN)"
      headline="Lên kế hoạch thông minh – Tận hưởng mọi hành trình."
      subheadline="Lưu lịch trình cá nhân hóa bằng AI, cộng tác cùng bạn bè và kiểm soát ngân sách chuyến đi minh bạch trên mọi thiết bị."
    >
      {oauthLinkToken ? (
        <div className="flex flex-col gap-4 tm-slide-up">
          <div className="flex flex-col gap-1.5">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-label font-semibold text-primary">
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">link</span>
              Xác nhận liên kết Google an toàn
            </span>
            <h1 className="font-headline text-2xl font-extrabold tracking-tight text-on-surface">
              Liên kết tài khoản hiện có
            </h1>
            <p className="text-sm text-on-surface-muted leading-relaxed">
              Email <strong className="text-on-surface">{oauthLinkEmail || 'của bạn'}</strong> đã đăng ký TripMate trước đó.
              Nhập mật khẩu hiện tại để hoàn tất liên kết Google.
            </p>
          </div>

          {error && (
            <div role="alert" className="p-3 rounded-md bg-error-container border border-error text-on-error-container flex items-start gap-2.5 text-sm">
              <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">error</span>
              <span>{error}</span>
            </div>
          )}
          {success && (
            <div role="status" className="p-3 rounded-md bg-secondary border border-primary/40 text-on-surface flex items-start gap-2.5 text-sm">
              <span className="material-symbols-outlined text-[18px] text-primary shrink-0 mt-0.5" aria-hidden="true">check_circle</span>
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleLinkSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="link-password" className="font-label text-xs font-semibold text-on-surface">
                Mật khẩu TripMate hiện tại
              </label>
              <div className="group relative flex items-center">
                <span className="material-symbols-outlined text-[18px] text-on-surface-muted group-focus-within:text-primary absolute left-3.5 pointer-events-none transition-colors" aria-hidden="true">
                  lock
                </span>
                <input
                  id="link-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu tài khoản hiện tại"
                  className="tm-auth-input h-11 pl-10 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  className="absolute right-2 w-8 h-8 rounded-sm flex items-center justify-center text-on-surface-muted hover:text-on-surface transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            <button type="submit" disabled={busy} className="tm-auth-submit-btn font-label">
              {busy && <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" aria-hidden="true" />}
              <span>{busy ? 'Đang xác minh và liên kết…' : 'Xác nhận liên kết & Đăng nhập'}</span>
            </button>

            <Link href="/login" className="text-center font-label text-xs font-semibold text-on-surface-muted hover:text-on-surface">
              Hủy liên kết, quay lại đăng nhập thường
            </Link>
          </form>
        </div>
      ) : (
        <div className="flex flex-col gap-4 tm-slide-up">
          <div className="flex flex-col gap-1">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-label font-semibold text-primary">
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">waving_hand</span>
              Chào mừng trở lại
            </span>
            <h1 className="font-headline text-2xl font-extrabold tracking-tight text-on-surface">
              Chào mừng bạn trở lại
            </h1>
            <p className="text-sm text-on-surface-muted">
              Đăng nhập để tiếp tục hành trình của bạn.
            </p>
          </div>

          <GoogleSignInButton mode="login" />

          <div className="relative flex items-center justify-center my-0.5">
            <span className="border-t border-border w-full" />
            <span className="bg-surface px-3 font-label text-[11px] font-semibold uppercase tracking-wider text-on-surface-muted shrink-0">
              hoặc dùng email
            </span>
            <span className="border-t border-border w-full" />
          </div>

          {error && (
            <div role="alert" className="p-3 rounded-md bg-error-container border border-error text-on-error-container flex items-start gap-2.5 text-sm">
              <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">error</span>
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div role="status" className="p-3 rounded-md bg-secondary border border-primary/40 text-on-surface flex items-start gap-2.5 text-sm">
              <span className="material-symbols-outlined text-[18px] text-primary shrink-0 mt-0.5" aria-hidden="true">check_circle</span>
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="flex flex-col gap-3.5" noValidate>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="login-email" className="font-label text-xs font-semibold text-on-surface">
                Địa chỉ email
              </label>
              <div className="group relative flex items-center">
                <span className="material-symbols-outlined text-[18px] text-on-surface-muted group-focus-within:text-primary absolute left-3.5 pointer-events-none transition-colors" aria-hidden="true">
                  mail
                </span>
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="ban@domain.com"
                  className="tm-auth-input h-11 pl-10 pr-4"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="font-label text-xs font-semibold text-on-surface">
                  Mật khẩu
                </label>
                <Link href="/forgot-password" className="font-label text-xs font-semibold text-primary hover:underline">
                  Quên mật khẩu?
                </Link>
              </div>
              <div className="group relative flex items-center">
                <span className="material-symbols-outlined text-[18px] text-on-surface-muted group-focus-within:text-primary absolute left-3.5 pointer-events-none transition-colors" aria-hidden="true">
                  lock
                </span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu của bạn"
                  className="tm-auth-input h-11 pl-10 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  className="absolute right-2 w-8 h-8 rounded-sm flex items-center justify-center text-on-surface-muted hover:text-on-surface transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2.5 cursor-pointer select-none pt-0.5">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={e => setRememberMe(e.target.checked)}
                className="tm-auth-checkbox"
              />
              <span className="text-xs sm:text-[13px] text-on-surface-muted">
                Ghi nhớ đăng nhập trên thiết bị này (14 ngày)
              </span>
            </label>

            <button type="submit" disabled={busy} className="group tm-auth-submit-btn font-label mt-1">
              {busy && <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" aria-hidden="true" />}
              <span>{busy ? 'Đang đăng nhập…' : 'Đăng nhập'}</span>
              {!busy && (
                <span className="material-symbols-outlined text-[17px] transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true">
                  arrow_forward
                </span>
              )}
            </button>
          </form>

          <p className="text-sm text-on-surface-muted text-center pt-1">
            Chưa có tài khoản?{' '}
            <Link href="/register" className="font-label font-semibold text-primary hover:underline">
              Đăng ký miễn phí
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
