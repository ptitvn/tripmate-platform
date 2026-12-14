'use client';
import { useEffect, useState } from 'react';
import { getAuthProviders } from '@/lib/api';

function GoogleLogo() {
  return (
    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.29v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4 3.1C6.23 6.87 8.88 4.76 12 4.76Z"
      />
    </svg>
  );
}

export default function GoogleSignInButton({ mode = 'login' }) {
  const [status, setStatus] = useState({
    loading: true,
    configured: false,
    backendReachable: true,
    authorizationUrl: '/oauth2/authorization/google',
  });
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    let active = true;
    getAuthProviders()
      .then(res => {
        if (!active) return;
        setStatus({
          loading: false,
          configured: Boolean(res?.googleConfigured),
          backendReachable: true,
          authorizationUrl: res?.authorizationUrl || '/oauth2/authorization/google',
        });
      })
      .catch(() => {
        if (!active) return;
        setStatus({
          loading: false,
          configured: false,
          backendReachable: false,
          authorizationUrl: '/oauth2/authorization/google',
        });
      });
    return () => {
      active = false;
    };
  }, []);

  const label = mode === 'register' ? 'Tiếp tục với Google' : 'Đăng nhập bằng Google';

  function handleClick() {
    if (!status.configured || redirecting) return;
    setRedirecting(true);
    window.location.assign(status.authorizationUrl);
  }

  return (
    <div className="flex flex-col gap-1.5">
      <button
        type="button"
        onClick={handleClick}
        disabled={status.loading || !status.configured || redirecting}
        className={`w-full py-2.5 px-4 rounded-lg border font-label text-label-md flex items-center justify-center gap-2.5 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
          status.configured
            ? 'bg-white border-border text-on-surface hover:bg-background hover:border-primary/60 hover:shadow-sm cursor-pointer'
            : 'bg-background/70 border-border text-on-surface-muted cursor-not-allowed opacity-80'
        }`}
      >
        {redirecting ? (
          <span className="w-4 h-4 rounded-full border-2 border-primary border-t-transparent animate-spin" aria-hidden="true" />
        ) : (
          <GoogleLogo />
        )}
        <span>{redirecting ? 'Đang chuyển đến Google…' : label}</span>
      </button>

      {!status.loading && !status.configured && (
        <p className="text-[11px] text-on-surface-muted text-center leading-relaxed">
          {!status.backendReachable
            ? 'Đăng nhập bằng Google chưa khả dụng trên bản xem trước không có máy chủ Backend.'
            : 'Đăng nhập bằng Google chưa được kích hoạt (chưa cấu hình GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET trên máy chủ).'}
        </p>
      )}
    </div>
  );
}
