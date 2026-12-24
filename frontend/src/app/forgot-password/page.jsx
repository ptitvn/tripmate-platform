'use client';
import { useState } from 'react';
import Link from 'next/link';
import AuthSplitShell from '@/components/auth/AuthSplitShell';
import { errorText, requestPasswordReset } from '@/lib/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    if (busy) return;
    setError('');
    setResult(null);

    if (!email.trim() || !email.includes('@')) {
      setError('Vui lòng nhập địa chỉ email hợp lệ.');
      return;
    }

    setBusy(true);
    try {
      const res = await requestPasswordReset(email);
      setResult(res?.data || res);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthSplitShell
      immersive
      imageSrc="/images/destinations/ha-giang/song-nho-que-hem-tu-san.webp"
      imageAlt="Chùa Cầu tại Phố cổ Hội An, Quảng Nam, Việt Nam"
      locationLabel="Chùa Cầu, Phố cổ Hội An"
      imageCredit="Wikimedia Commons (CC BY-SA 4.0 · Steffen Schmitz)"
      headline="Khôi phục quyền truy cập an toàn"
      subheadline="Liên kết đặt lại mật khẩu có thời hạn 15 phút và chỉ sử dụng một lần để bảo vệ toàn bộ lịch trình và dữ liệu chi tiêu của bạn."
    >
      <div className="flex flex-col gap-5 tm-slide-up">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-headline text-headline-md text-on-surface">Quên mật khẩu?</h1>
          <p className="font-body text-body-md text-on-surface-muted">
            Nhập địa chỉ email đã đăng ký tài khoản TripMate AI để nhận hướng dẫn đặt lại mật khẩu mới.
          </p>
        </div>

        {error && (
          <div role="alert" className="p-3.5 rounded-lg bg-error-container border border-error text-on-error-container flex items-start gap-2.5 text-sm">
            <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">error</span>
            <span>{error}</span>
          </div>
        )}

        {result && result.mailConfigured === false && (
          <div role="alert" className="p-4 rounded-lg bg-warning/10 border border-warning/40 text-on-surface flex items-start gap-2.5 text-sm leading-relaxed">
            <span className="material-symbols-outlined text-[18px] text-warning shrink-0 mt-0.5" aria-hidden="true">info</span>
            <div>
              <p className="font-label font-semibold mb-1">Chức năng gửi email tạm thời chưa được kích hoạt</p>
              <p className="text-xs text-on-surface-muted">
                Hệ thống hiện chưa kết nối dịch vụ gửi email nên chưa thể gửi liên kết đặt lại mật khẩu tự động lúc này. Vui lòng thử lại sau hoặc đăng nhập bằng phương thức khác.
              </p>
            </div>
          </div>
        )}

        {result && result.emailSent === true && (
          <div role="status" className="p-4 rounded-lg bg-secondary border border-primary/40 text-on-surface flex items-start gap-2.5 text-sm leading-relaxed">
            <span className="material-symbols-outlined text-[18px] text-primary shrink-0 mt-0.5" aria-hidden="true">mark_email_read</span>
            <span>{result.message}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="forgot-email" className="font-label text-label-md text-on-surface">
              Địa chỉ email
            </label>
            <input
              id="forgot-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="ban@domain.com"
              className="w-full px-3.5 py-2.5 rounded-lg bg-background border border-border text-on-surface placeholder:text-on-surface-muted font-body text-body-md transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full py-3 rounded-lg bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-60 font-label text-label-lg transition-all duration-150 flex items-center justify-center gap-2"
          >
            {busy && <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" aria-hidden="true" />}
            <span>{busy ? 'Đang gửi yêu cầu…' : 'Gửi liên kết đặt lại mật khẩu'}</span>
          </button>
        </form>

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
