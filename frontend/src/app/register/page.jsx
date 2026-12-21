'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AuthSplitShell from '@/components/auth/AuthSplitShell';
import GoogleSignInButton from '@/components/auth/GoogleSignInButton';
import { useAuth } from '@/context/AuthContext';
import { errorText } from '@/lib/api';
import { trackEvent } from '@/lib/analytics';

function evaluatePasswordStrength(pw) {
  if (!pw) return { score: 0, label: '', color: 'bg-border', textColor: 'text-on-surface-muted' };
  let score = 0;
  if (pw.length >= 10) score += 1;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) score += 1;

  if (score <= 1) return { score: 1, label: 'Yếu', color: 'bg-error', textColor: 'text-error' };
  if (score === 2) return { score: 2, label: 'Trung bình', color: 'bg-warning', textColor: 'text-warning' };
  if (score === 3) return { score: 3, label: 'Khá mạnh', color: 'bg-primary', textColor: 'text-primary' };
  return { score: 4, label: 'Rất mạnh', color: 'bg-success', textColor: 'text-success' };
}

export default function RegisterPage() {
  const router = useRouter();
  const { user, registerUser } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user) {
      router.replace('/app/dashboard');
    }
  }, [user, router]);

  const strength = useMemo(() => evaluatePasswordStrength(password), [password]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (busy) return;
    setError('');
    setSuccess('');

    if (name.trim().length < 2) {
      setError('Họ và tên phải có ít nhất 2 ký tự.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Vui lòng nhập địa chỉ email hợp lệ.');
      return;
    }
    if (password.length < 10) {
      setError('Mật khẩu phải có ít nhất 10 ký tự.');
      return;
    }
    if (new TextEncoder().encode(password).length > 72) {
      setError('Mật khẩu không được vượt quá 72 byte.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }
    if (!agreed) {
      setError('Vui lòng đồng ý với Điều khoản sử dụng và Chính sách bảo mật.');
      return;
    }

    setBusy(true);
    try {
      await registerUser(name, email, password, agreed, '2026-12');
      trackEvent('sign_up', { method: 'password' });
      setSuccess('Tạo tài khoản thành công! Đang chuyển vào không gian làm việc…');
      router.push('/app/dashboard');
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthSplitShell
      imageSrc="/images/auth/register-trangan.webp"
      imageAlt="Danh thắng Tam Cốc – Tràng An tại Ninh Bình, Việt Nam"
      locationLabel="Tam Cốc – Tràng An, Ninh Bình"
      imageCredit="Wikimedia Commons (CC BY-SA 3.0 · GilVon)"
      headline="Bắt đầu hành trình mới cùng TripMate AI"
      subheadline="Tạo tài khoản miễn phí để nhận AI Credits dùng thử, lưu địa điểm yêu thích và quản lý chi phí nhóm minh bạch."
    >
      <div className="flex flex-col gap-5 tm-slide-up">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-on-surface">
            Tạo tài khoản mới
          </h1>
          <p className="font-body text-body-md text-on-surface-muted">
            Chỉ mất 30 giây để bắt đầu lên kế hoạch chuyến đi đầu tiên của bạn.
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

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="reg-name" className="font-label text-label-md text-on-surface">
              Họ và tên
            </label>
            <input
              id="reg-name"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Nhập họ và tên của bạn"
              className="w-full px-3.5 py-2.5 rounded-lg bg-background border border-border text-on-surface placeholder:text-on-surface-muted font-body text-body-md transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="reg-email" className="font-label text-label-md text-on-surface">
              Địa chỉ email
            </label>
            <input
              id="reg-email"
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
            <label htmlFor="reg-password" className="font-label text-label-md text-on-surface">
              Mật khẩu
            </label>
            <div className="relative flex items-center">
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Tối thiểu 10 ký tự"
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

            {password.length > 0 && (
              <div className="flex items-center gap-1.5 pt-1" aria-live="polite">
                {[1, 2, 3, 4].map(level => (
                  <span
                    key={level}
                    className={`h-1.5 flex-1 rounded-full transition-colors duration-200 ${
                      strength.score >= level ? strength.color : 'bg-border'
                    }`}
                  />
                ))}
                <span className={`font-label text-xs pl-1.5 ${strength.textColor}`}>
                  {strength.label}
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="reg-confirm" className="font-label text-label-md text-on-surface">
              Xác nhận mật khẩu
            </label>
            <div className="relative flex items-center">
              <input
                id="reg-confirm"
                type={showConfirm ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="Nhập lại mật khẩu"
                className="w-full pl-3.5 pr-11 py-2.5 rounded-lg bg-background border border-border text-on-surface placeholder:text-on-surface-muted font-body text-body-md transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowConfirm(v => !v)}
                aria-label={showConfirm ? 'Ẩn mật khẩu xác nhận' : 'Hiện mật khẩu xác nhận'}
                className="absolute right-2.5 w-8 h-8 rounded-md flex items-center justify-center text-on-surface-muted hover:text-on-surface"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {showConfirm ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          <label className="flex items-start gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={agreed}
              onChange={e => setAgreed(e.target.checked)}
              className="mt-0.5 rounded border-border text-primary focus:ring-primary"
            />
            <span className="font-body text-xs text-on-surface-muted leading-relaxed">
              Tôi đồng ý với{' '}
              <Link href="/terms" className="text-primary hover:underline">
                Điều khoản sử dụng
              </Link>{' '}
              và{' '}
              <Link href="/privacy" className="text-primary hover:underline">
                Chính sách bảo mật
              </Link>{' '}
              của TripMate AI.
            </span>
          </label>

          <button
            type="submit"
            disabled={busy}
            className="w-full py-3 rounded-lg bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-60 font-label text-label-lg transition-all duration-150 shadow-sm hover:shadow flex items-center justify-center gap-2"
          >
            {busy && <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" aria-hidden="true" />}
            <span>{busy ? 'Đang tạo tài khoản…' : 'Đăng ký tài khoản'}</span>
          </button>
        </form>

        <div className="relative flex items-center justify-center">
          <span className="border-t border-border w-full" />
          <span className="bg-surface px-3 font-label text-xs text-on-surface-muted shrink-0">Hoặc</span>
          <span className="border-t border-border w-full" />
        </div>

        <GoogleSignInButton mode="register" />

        <p className="font-body text-body-md text-on-surface-muted text-center">
          Đã có tài khoản?{' '}
          <Link href="/login" className="font-label text-label-lg text-primary hover:underline">
            Đăng nhập
          </Link>
        </p>
      </div>
    </AuthSplitShell>
  );
}
