'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import { api, errorText } from '@/lib/api';

export function AuthForm({ register = false }) {
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const data = new FormData(e.currentTarget);
    const email = String(data.get('email')).trim().toLowerCase();
    const password = String(data.get('password'));
    try {
      if (register) {
        if (password !== data.get('confirm')) throw new Error('Mật khẩu xác nhận không khớp.');
        await api('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ name: String(data.get('name')).trim(), email, password }),
        });
      }
      await api('/auth/login', {
        method: 'POST',
        body: new URLSearchParams({ username: email, password }),
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });
      const next = new URLSearchParams(window.location.search).get('next');
      const target = next && (next === '/trips/new' || next.startsWith('/trips/new?')) ? next : '/dashboard';
      router.replace(target);
      router.refresh();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="form-stack">
      {register && (
        <label>
          Họ và tên
          <input name="name" required minLength={2} maxLength={80} autoComplete="name" placeholder="Nguyễn Văn A" />
        </label>
      )}
      <label>
        Email
        <input name="email" type="email" maxLength={160} required autoComplete="email" placeholder="ban@example.com" />
      </label>
      <label>
        Mật khẩu
        <div className="password-wrap">
          <input
            name="password"
            type={show ? 'text' : 'password'}
            required
            minLength={register ? 8 : 1}
            maxLength={72}
            autoComplete={register ? 'new-password' : 'current-password'}
            placeholder={register ? 'Ít nhất 8 ký tự' : 'Nhập mật khẩu'}
          />
          <button
            className="icon-button"
            type="button"
            aria-label={show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            onClick={() => setShow(!show)}
          >
            {show ? <EyeOff size={19} /> : <Eye size={19} />}
          </button>
        </div>
      </label>
      {register && (
        <label>
          Nhập lại mật khẩu
          <input name="confirm" type={show ? 'text' : 'password'} required minLength={8} maxLength={72} autoComplete="new-password" />
        </label>
      )}
      {!register && <Link className="text-link" href="/forgot-password">Quên mật khẩu?</Link>}
      {error && <p className="error" role="alert">{error}</p>}
      <button className="button primary full" disabled={busy}>
        {busy ? 'Đang xử lý…' : register ? 'Tạo tài khoản' : 'Đăng nhập'} <ArrowRight size={18} />
      </button>
      <p className="muted center">
        {register ? 'Đã có tài khoản?' : 'Chưa có tài khoản?'}{' '}
        <Link
          className="text-link"
          href={register ? '/login' : '/register'}
          onClick={e => {
            const next = new URLSearchParams(window.location.search).get('next');
            if (next) {
              e.preventDefault();
              router.push(`${register ? '/login' : '/register'}?next=${encodeURIComponent(next)}`);
            }
          }}
        >
          {register ? 'Đăng nhập' : 'Đăng ký miễn phí'}
        </Link>
      </p>
    </form>
  );
}
