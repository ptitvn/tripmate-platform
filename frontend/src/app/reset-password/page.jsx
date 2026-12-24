'use client';
import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import AuthSplitShell from '@/components/auth/AuthSplitShell';
import { confirmPasswordReset, errorText } from '@/lib/api';

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (busy) return;
    setError('');

    if (!token) {
      setError('Thiếu mã xác thực đặt lại mật khẩu trong đường dẫn.');
      return;
    }
    if ([...newPassword].length < 10) {
      setError('Mật khẩu mới phải có ít nhất 10 ký tự.');
      return;
    }
    if (new TextEncoder().encode(newPassword).length > 72) {
      setError('Mật khẩu mới không được vượt quá 72 byte UTF-8.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }

    setBusy(true);
    try {
      await confirmPasswordReset(token, newPassword);
      setDone(true);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthSplitShell
      immersive
      imageSrc="/images/destinations/sa-pa/dinh-fansipan.webp"
      imageAlt="Chùa Cầu tại Phố cổ Hội An, Quảng Nam, Việt Nam"
      locationLabel="Chùa Cầu, Phố cổ Hội An"
      imageCredit="Wikimedia Commons (CC BY-SA 4.0 · Steffen Schmitz)"
      headline="Thiết lập mật khẩu mới an toàn"
      subheadline="Chọn mật khẩu mạnh tối thiểu 10 ký tự (tối đa 72 byte UTF-8), không trùng tên, email hoặc mật khẩu phổ biến."
    >
      <div className="flex flex-col gap-5 tm-slide-up">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-headline text-headline-md text-on-surface">Tạo mật khẩu mới</h1>
          <p className="font-body text-body-md text-on-surface-muted">
            Nhập mật khẩu mới cho tài khoản TripMate AI của bạn.
          </p>
        </div>

        {error && (
          <div role="alert" className="p-3.5 rounded-lg bg-error-container border border-error text-on-error-container flex items-start gap-2.5 text-sm">
            <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">error</span>
            <span>{error}</span>
          </div>
        )}

        {done ? (
          <div className="flex flex-col gap-4">
            <div role="status" className="p-4 rounded-lg bg-secondary border border-primary/40 text-on-surface flex items-start gap-2.5 text-sm">
              <span className="material-symbols-outlined text-[18px] text-primary shrink-0 mt-0.5" aria-hidden="true">check_circle</span>
              <span>Đã cập nhật mật khẩu mới thành công. Bạn có thể đăng nhập ngay bây giờ.</span>
            </div>
            <Link
              href="/login"
              className="w-full py-3 rounded-lg bg-primary text-on-primary hover:bg-primary-hover text-center font-label text-label-lg"
            >
              Đi đến trang đăng nhập
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="reset-new-pw" className="font-label text-label-md text-on-surface">
                Mật khẩu mới
              </label>
              <div className="relative flex items-center">
                <input
                  id="reset-new-pw"
                  type={showPw ? 'text' : 'password'}
                  required
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  placeholder="Tối thiểu 8 ký tự"
                  className="w-full pl-3.5 pr-11 py-2.5 rounded-lg bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(v => !v)}
                  aria-label={showPw ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  className="absolute right-2.5 w-8 h-8 rounded-md flex items-center justify-center text-on-surface-muted hover:text-on-surface"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    {showPw ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="reset-confirm-pw" className="font-label text-label-md text-on-surface">
                Xác nhận mật khẩu mới
              </label>
              <input
                id="reset-confirm-pw"
                type={showPw ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="Nhập lại mật khẩu mới"
                className="w-full px-3.5 py-2.5 rounded-lg bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full py-3 rounded-lg bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-60 font-label text-label-lg flex items-center justify-center gap-2"
            >
              {busy && <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" aria-hidden="true" />}
              <span>{busy ? 'Đang lưu mật khẩu…' : 'Lưu mật khẩu mới'}</span>
            </button>
          </form>
        )}

        <Link
          href="/login"
          className="inline-flex items-center justify-center gap-1.5 font-label text-label-md text-on-surface-muted hover:text-on-surface"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
          <span>Quay lại đăng nhập</span>
        </Link>
      </div>
    </AuthSplitShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <ResetPasswordContent />
    </Suspense>
  );
}
