'use client';
import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import PublicLayout from '@/components/layouts/PublicLayout';
import { errorText, resendVerificationEmail, verifyEmail } from '@/lib/api';

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';
  const [status, setStatus] = useState(token ? 'verifying' : 'idle'); // verifying | success | error | idle
  const [message, setMessage] = useState('');
  const [resendEmail, setResendEmail] = useState('');
  const [resendBusy, setResendBusy] = useState(false);
  const [resendNotice, setResendNotice] = useState('');

  useEffect(() => {
    if (!token) return;
    let active = true;
    verifyEmail(token)
      .then(res => {
        if (!active) return;
        setStatus('success');
        setMessage(res?.message || 'Đã xác minh địa chỉ email thành công! Bạn có thể sử dụng đầy đủ AI Credits.');
      })
      .catch(err => {
        if (!active) return;
        setStatus('error');
        setMessage(errorText(err));
      });
    return () => {
      active = false;
    };
  }, [token]);

  async function handleResend(e) {
    e.preventDefault();
    if (!resendEmail.trim() || resendBusy) return;
    setResendBusy(true);
    setResendNotice('');
    try {
      const res = await resendVerificationEmail(resendEmail);
      setResendNotice(res?.message || 'Nếu tài khoản tồn tại và chưa xác minh, liên kết mới đã được gửi.');
    } catch (err) {
      setResendNotice(errorText(err));
    } finally {
      setResendBusy(false);
    }
  }

  return (
    <main className="flex-1 flex items-center justify-center px-5 py-16">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 shadow-sm flex flex-col gap-5">
        <div className="flex flex-col gap-1.5 text-center">
          <h1 className="font-headline text-2xl font-extrabold text-on-surface">Xác minh email</h1>
          <p className="text-sm text-on-surface-muted">
            Xác minh địa chỉ email giúp bảo vệ tài khoản và mở khóa gói AI Credits miễn phí.
          </p>
        </div>

        {status === 'verifying' && (
          <div className="rounded-xl bg-background border border-border p-4 text-sm text-on-surface-muted text-center">
            Đang kiểm tra liên kết xác minh của bạn…
          </div>
        )}

        {status === 'success' && (
          <div role="status" className="rounded-xl bg-secondary border border-primary/40 p-4 text-sm text-on-surface flex flex-col gap-3">
            <p className="font-medium">{message}</p>
            <Link href="/app/dashboard" className="inline-flex justify-center px-4 py-2 rounded-lg bg-primary text-on-primary font-label font-semibold hover:bg-primary-hover">
              Vào không gian làm việc
            </Link>
          </div>
        )}

        {status === 'error' && (
          <div role="alert" className="rounded-xl bg-error-container border border-error p-4 text-sm text-on-error-container">
            {message || 'Liên kết xác minh không hợp lệ hoặc đã hết hạn.'}
          </div>
        )}

        <form onSubmit={handleResend} className="flex flex-col gap-3 pt-2 border-t border-border">
          <label htmlFor="resend-email" className="font-label text-xs font-semibold text-on-surface">
            Gửi lại liên kết xác minh
          </label>
          <input
            id="resend-email"
            type="email"
            required
            value={resendEmail}
            onChange={e => setResendEmail(e.target.value)}
            placeholder="ban@domain.com"
            className="w-full px-3.5 py-2.5 rounded-lg bg-background border border-border text-sm text-on-surface"
          />
          <button
            type="submit"
            disabled={resendBusy}
            className="w-full py-2.5 rounded-lg bg-primary text-on-primary font-label font-semibold text-sm hover:bg-primary-hover disabled:opacity-60"
          >
            {resendBusy ? 'Đang gửi…' : 'Gửi lại email xác minh'}
          </button>
          {resendNotice && (
            <p role="status" className="text-xs text-on-surface-muted leading-relaxed">{resendNotice}</p>
          )}
        </form>

        <div className="text-center text-xs text-on-surface-muted">
          <Link href="/login" className="text-primary hover:underline font-semibold">
            ← Quay lại trang đăng nhập
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <PublicLayout>
      <Suspense fallback={<div className="p-12 text-center text-sm text-on-surface-muted">Đang tải…</div>}>
        <VerifyEmailContent />
      </Suspense>
    </PublicLayout>
  );
}
