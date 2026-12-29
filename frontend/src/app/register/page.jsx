'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AuthSplitShell from '@/components/auth/AuthSplitShell';
import GoogleSignInButton from '@/components/auth/GoogleSignInButton';
import { useAuth } from '@/context/AuthContext';
import { errorText, getAuthProviders } from '@/lib/api';
import { trackEvent } from '@/lib/analytics';

function evaluatePasswordStrength(pw) {
  if (!pw) {
    return {
      score: 0,
      label: '',
      color: 'bg-border',
      textColor: 'text-on-surface-muted',
      checks: { minLen: false, mixedCase: false, hasDigit: false },
    };
  }
  const minLen = pw.length >= 10;
  const mixedCase = /[a-z]/.test(pw) && /[A-Z]/.test(pw);
  const hasDigit = /\d/.test(pw);
  const hasSpecialOrLong = /[^A-Za-z0-9]/.test(pw) || pw.length >= 14;

  let score = 0;
  if (minLen) score += 1;
  if (mixedCase) score += 1;
  if (hasDigit) score += 1;
  if (hasSpecialOrLong) score += 1;

  const checks = { minLen, mixedCase, hasDigit };
  if (score <= 1) return { score: 1, label: 'Yếu', color: 'bg-error', textColor: 'text-error', checks };
  if (score === 2) return { score: 2, label: 'Trung bình', color: 'bg-warning', textColor: 'text-warning', checks };
  if (score === 3) return { score: 3, label: 'Khá mạnh', color: 'bg-primary', textColor: 'text-primary', checks };
  return { score: 4, label: 'Rất mạnh', color: 'bg-success', textColor: 'text-success', checks };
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
  const [emailVerifyUnavailable, setEmailVerifyUnavailable] = useState(false);

  useEffect(() => {
    let active = true;
    getAuthProviders()
      .then(p => {
        if (active && p?.emailVerificationRequired && p?.emailVerificationAvailable === false) {
          setEmailVerifyUnavailable(true);
        }
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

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
      immersive
      imageSrc="/images/auth/register-trangan.webp"
      imageAlt="Danh thắng Tam Cốc – Tràng An tại Ninh Bình, Việt Nam"
      locationLabel="Tam Cốc – Tràng An, Ninh Bình"
      imageCredit="Wikimedia Commons (CC BY-SA 3.0 · GilVon)"
      headline="Bắt đầu hành trình mới cùng TripMate AI"
      subheadline="Tạo tài khoản miễn phí để lên lịch trình bằng AI, lưu địa điểm yêu thích và quản lý chi phí nhóm minh bạch."
    >
      <div className="flex flex-col gap-3.5 tm-slide-up">
        <div className="flex flex-col gap-1">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-label font-semibold text-primary">
            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">auto_awesome</span>
            Miễn phí bắt đầu
          </span>
          <h1 className="font-headline text-2xl font-extrabold tracking-tight text-on-surface">
            Tạo tài khoản mới
          </h1>
          <p className="text-xs sm:text-sm text-on-surface-muted">
            Bắt đầu hành trình đầu tiên cùng TripMate AI.
          </p>
        </div>

        <GoogleSignInButton mode="register" />

        {emailVerifyUnavailable && (
          <div role="note" className="p-3 rounded-md bg-warning/10 border border-warning/40 text-on-surface flex items-start gap-2.5 text-xs leading-relaxed">
            <span className="material-symbols-outlined text-[18px] text-warning shrink-0 mt-0.5" aria-hidden="true">info</span>
            <span>
              Hệ thống hiện chưa gửi được email xác minh. Bạn vẫn đăng ký xem lịch trình bình thường, nhưng để dùng AI Credits hãy dùng đăng nhập Google hoặc liên hệ quản trị viên.
            </span>
          </div>
        )}

        <div className="relative flex items-center justify-center">
          <span className="border-t border-border w-full" />
          <span className="bg-surface px-3 font-label text-[11px] font-semibold uppercase tracking-wider text-on-surface-muted shrink-0">
            hoặc đăng ký bằng email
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

        <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate>
          <div className="flex flex-col gap-1">
            <label htmlFor="reg-name" className="font-label text-xs font-semibold text-on-surface">
              Họ và tên
            </label>
            <div className="group relative flex items-center">
              <span className="material-symbols-outlined text-[18px] text-on-surface-muted group-focus-within:text-primary absolute left-3.5 pointer-events-none transition-colors" aria-hidden="true">
                person
              </span>
              <input
                id="reg-name"
                type="text"
                required
                autoComplete="name"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Nguyễn Minh Anh"
                className="tm-auth-input h-10 pl-10 pr-4"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="reg-email" className="font-label text-xs font-semibold text-on-surface">
              Địa chỉ email
            </label>
            <div className="group relative flex items-center">
              <span className="material-symbols-outlined text-[18px] text-on-surface-muted group-focus-within:text-primary absolute left-3.5 pointer-events-none transition-colors" aria-hidden="true">
                mail
              </span>
              <input
                id="reg-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="ban@domain.com"
                className="tm-auth-input h-10 pl-10 pr-4"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="reg-password" className="font-label text-xs font-semibold text-on-surface">
              Mật khẩu
            </label>
            <div className="group relative flex items-center">
              <span className="material-symbols-outlined text-[18px] text-on-surface-muted group-focus-within:text-primary absolute left-3.5 pointer-events-none transition-colors" aria-hidden="true">
                lock
              </span>
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Tối thiểu 10 ký tự"
                className="tm-auth-input h-10 pl-10 pr-11"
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

            {password.length > 0 && (
              <div className="flex flex-col gap-1.5 pt-1" aria-live="polite">
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4].map(level => (
                    <span
                      key={level}
                      className={`h-1.5 flex-1 rounded-full transition-colors duration-200 ${
                        strength.score >= level ? strength.color : 'bg-border'
                      }`}
                    />
                  ))}
                  <span className={`font-label text-[11px] font-semibold pl-1.5 ${strength.textColor}`}>
                    {strength.label}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    ['≥ 10 ký tự', strength.checks.minLen],
                    ['Hoa & thường', strength.checks.mixedCase],
                    ['Chữ số', strength.checks.hasDigit],
                  ].map(([txt, ok]) => (
                    <span
                      key={txt}
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium transition-colors ${
                        ok ? 'bg-secondary text-primary' : 'bg-background text-on-surface-muted'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                        {ok ? 'check_circle' : 'radio_button_unchecked'}
                      </span>
                      <span>{txt}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="reg-confirm" className="font-label text-xs font-semibold text-on-surface">
              Xác nhận mật khẩu
            </label>
            <div className="group relative flex items-center">
              <span className="material-symbols-outlined text-[18px] text-on-surface-muted group-focus-within:text-primary absolute left-3.5 pointer-events-none transition-colors" aria-hidden="true">
                verified_user
              </span>
              <input
                id="reg-confirm"
                type={showConfirm ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="Nhập lại mật khẩu"
                className="tm-auth-input h-10 pl-10 pr-11"
              />
              <button
                type="button"
                onClick={() => setShowConfirm(v => !v)}
                aria-label={showConfirm ? 'Ẩn mật khẩu xác nhận' : 'Hiện mật khẩu xác nhận'}
                className="absolute right-2 w-8 h-8 rounded-sm flex items-center justify-center text-on-surface-muted hover:text-on-surface transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {showConfirm ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          <label className="flex items-start gap-2.5 cursor-pointer select-none pt-0.5">
            <input
              type="checkbox"
              checked={agreed}
              onChange={e => setAgreed(e.target.checked)}
              className="tm-auth-checkbox mt-0.5 shrink-0"
            />
            <span className="text-xs text-on-surface-muted leading-relaxed">
              Tôi đồng ý với{' '}
              <Link href="/terms" className="text-primary font-semibold hover:underline">
                Điều khoản sử dụng
              </Link>{' '}
              và{' '}
              <Link href="/privacy" className="text-primary font-semibold hover:underline">
                Chính sách bảo mật
              </Link>{' '}
              của TripMate AI.
            </span>
          </label>

          <button type="submit" disabled={busy} className="group tm-auth-submit-btn font-label mt-0.5">
            {busy && <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" aria-hidden="true" />}
            <span>{busy ? 'Đang tạo tài khoản…' : 'Đăng ký tài khoản'}</span>
            {!busy && (
              <span className="material-symbols-outlined text-[17px] transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true">
                arrow_forward
              </span>
            )}
          </button>
        </form>

        <p className="text-sm text-on-surface-muted text-center">
          Đã có tài khoản?{' '}
          <Link href="/login" className="font-label font-semibold text-primary hover:underline">
            Đăng nhập ngay
          </Link>
        </p>
      </div>
    </AuthSplitShell>
  );
}
