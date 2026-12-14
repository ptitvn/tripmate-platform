'use client';
import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { checkSystemHealth } from '@/services/health.service';
import MobileNavigation from '@/components/navigation/MobileNavigation';
import { useAuth } from '@/context/AuthContext';

const authEnabled = process.env.NEXT_PUBLIC_ENABLE_BACKEND_AUTH !== 'false';
const showDevBadge = process.env.NEXT_PUBLIC_SHOW_DEV_BADGE === 'true';

const FALLBACK_IMAGE_SVG =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='640' height='420' viewBox='0 0 640 420'><rect width='640' height='420' fill='%23E5F5EF'/><circle cx='500' cy='110' r='36' fill='%23087F73' fill-opacity='0.22'/><path d='M0 330 L180 190 L320 295 L450 175 L640 330 L640 420 L0 420 Z' fill='%23087F73' fill-opacity='0.18'/><text x='320' y='385' text-anchor='middle' font-family='Arial,sans-serif' font-size='16' fill='%23142D29' opacity='0.65'>TripMate AI</text></svg>";

export default function ScreenShell({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { loginUser, registerUser } = useAuth();
  const [notice, setNotice] = useState('');

  function resolvePostLoginTarget() {
    if (typeof window === 'undefined') return '/app/dashboard';
    const next = new URLSearchParams(window.location.search).get('next');
    return next && next.startsWith('/') && !next.startsWith('//') ? next : '/app/dashboard';
  }
  const [busy, setBusy] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [apiHealth, setApiHealth] = useState({ state: 'checking', db: '' });

  useEffect(() => {
    if (!showDevBadge) return undefined;
    let active = true;
    checkSystemHealth()
      .then(res => {
        if (!active) return;
        const status = res?.status || res?.data?.status || 'DOWN';
        const dbStatus = res?.database || res?.data?.database || 'DOWN';
        const db = res?.databaseProduct || res?.data?.databaseProduct || '';
        const isHealthy = status === 'UP' && dbStatus === 'UP';
        setApiHealth({ state: isHealthy ? 'up' : 'degraded', db });
      })
      .catch(() => {
        if (active) setApiHealth({ state: 'offline', db: '' });
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!notice) return undefined;
    const id = setTimeout(() => setNotice(''), 4500);
    return () => clearTimeout(id);
  }, [notice]);

  useEffect(() => {
    const onKeyDown = e => {
      if (e.key === 'Escape') {
        document.querySelectorAll('[role="dialog"]:not(.hidden)').forEach(el => {
          if (el.id) el.classList.add('hidden');
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const isAdminScreen = pathname?.startsWith('/admin') || pathname?.startsWith('/screens/adm-');
  const isWorkspaceScreen =
    pathname?.startsWith('/dashboard') ||
    pathname?.startsWith('/trips') ||
    pathname?.startsWith('/itinerary') ||
    pathname?.startsWith('/budget') ||
    pathname?.startsWith('/split') ||
    pathname?.startsWith('/checklist') ||
    pathname?.startsWith('/ai-planner') ||
    pathname?.startsWith('/favorites') ||
    pathname?.startsWith('/notifications') ||
    pathname?.startsWith('/profile') ||
    pathname?.startsWith('/settings');

  const drawerVariant = isAdminScreen ? 'admin' : isWorkspaceScreen ? 'workspace' : 'public';

  async function click(event) {
    const el = event.target.closest('button, a');
    if (!el) return;
    const root = el.closest('[data-screen]');
    if (!root) return;

    const ariaLabel = el.getAttribute('aria-label') || '';
    if (ariaLabel.includes('Mở menu')) {
      event.preventDefault();
      setDrawerOpen(true);
      return;
    }

    const { uiAction, uiTarget, choice, demoAction, mobileAuth } = el.dataset;

    if (mobileAuth && authEnabled) {
      event.preventDefault();
      if (busy) return;
      const email = root.querySelector('input[type="email"]')?.value || '';
      const password =
        root.querySelector('input[data-auth-password]')?.value ||
        root.querySelector('input[type="password"]')?.value ||
        '';
      const name = root.querySelector('input[type="text"]')?.value || '';
      setBusy(true);
      try {
        if (mobileAuth === 'login') {
          await loginUser(email, password);
          router.push(resolvePostLoginTarget());
        } else {
          await registerUser(name, email, password);
          router.push(resolvePostLoginTarget());
        }
      } catch (error) {
        setNotice(error.message || 'Không thể kết nối backend.');
      } finally {
        setBusy(false);
      }
      return;
    }

    if (uiAction) {
      event.preventDefault();
      const target = document.getElementById(uiTarget);
      if (uiAction === 'password' && target) target.type = target.type === 'password' ? 'text' : 'password';
      else if (uiAction === 'openModal' || uiAction === 'remove') target?.classList.remove('hidden');
      else if (uiAction === 'closeModal') target?.classList.add('hidden');
      else if (uiAction === 'toggle') target?.classList.toggle('hidden');
      else if (uiAction === 'setExploreState') {
        const states = ['ready', 'empty', 'loading'];
        let found = false;
        for (const state of states) {
          const node = [...root.querySelectorAll('[id]')].find(n => n.id.endsWith(`-${state}`));
          if (node) {
            node.classList.toggle('hidden', state !== uiTarget);
            found = true;
          }
        }
        if (!found) setNotice(`Chế độ xem thử trạng thái: ${uiTarget}`);
      }
      return;
    }

    if (choice) {
      event.preventDefault();
      const selected = el.getAttribute('aria-pressed') === 'true';
      if (choice === 'single') {
        root.querySelectorAll('[data-choice="single"]').forEach(node => node.setAttribute('aria-pressed', 'false'));
      }
      el.setAttribute('aria-pressed', choice === 'single' || !selected ? 'true' : 'false');
      return;
    }

    if (demoAction === 'placeholder') {
      event.preventDefault();
      setNotice('Chức năng đang ở chế độ xem trước UI và sẽ kết nối Backend ở tuần phát triển tương ứng.');
    }
  }

  async function submit(event) {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || busy) return;
    // Allow topbar search form (outside [data-screen]) to handle its own onSubmit
    if (!form.closest('[data-screen]')) return;
    event.preventDefault();
    if (!form.reportValidity()) return;
    const { auth, nextRoute, showId } = form.dataset;

    if (auth && authEnabled) {
      setBusy(true);
      const errBox = document.getElementById('auth-01-login-error');
      errBox?.classList.add('hidden');
      try {
        const email = form.querySelector('input[type="email"]')?.value || '';
        const passwords = [...form.querySelectorAll('input[type="password"], input[data-auth-password]')];
        const password = passwords[0]?.value || '';
        if (auth === 'login') {
          await loginUser(email, password);
          router.push(resolvePostLoginTarget());
        } else {
          const name = form.querySelector('input[type="text"]')?.value || '';
          if (passwords.length > 1 && passwords[1].value !== password) {
            throw new Error('Mật khẩu xác nhận không khớp.');
          }
          await registerUser(name, email, password);
          router.push(resolvePostLoginTarget());
        }
      } catch (error) {
        const msg = error.message || 'Không thể kết nối backend.';
        if (errBox) {
          const p = errBox.querySelector('p');
          if (p) p.textContent = msg;
          errBox.classList.remove('hidden');
        }
        setNotice(msg);
      } finally {
        setBusy(false);
      }
      return;
    }

    if (showId) document.getElementById(showId)?.classList.remove('hidden');
    if (nextRoute) {
      router.push(nextRoute);
    } else {
      setNotice('Đã ghi nhận tương tác xem trước UI. Nghiệp vụ lưu dữ liệu sẽ nối Backend ở tuần tương ứng.');
    }
  }

  return (
    <div
      onClick={click}
      onSubmit={submit}
      onErrorCapture={event => {
        const target = event.target;
        if (target && target.tagName === 'IMG' && target.dataset.failed !== 'true') {
          target.dataset.failed = 'true';
          target.src = FALLBACK_IMAGE_SVG;
        }
      }}
    >
      {children}

      <MobileNavigation open={drawerOpen} onClose={() => setDrawerOpen(false)} variant={drawerVariant} />

      {showDevBadge && (
        <div className="no-print fixed bottom-3 left-3 z-[90] flex items-center gap-2 rounded-full border border-border bg-surface/95 px-3 py-1.5 text-xs text-on-surface-muted shadow-sm backdrop-blur-sm">
          <span
            className={`h-2 w-2 rounded-full ${
              apiHealth.state === 'up'
                ? 'bg-success'
                : apiHealth.state === 'checking'
                ? 'bg-warning animate-pulse'
                : 'bg-error'
            }`}
            aria-hidden="true"
          />
          <span>
            {apiHealth.state === 'up'
              ? `API: UP${apiHealth.db ? ` (${apiHealth.db})` : ''}`
              : apiHealth.state === 'checking'
              ? 'API: Đang kiểm tra…'
              : 'API: Chưa kết nối'}
          </span>
          <span>•</span>
          <Link className="font-semibold text-primary hover:underline" href="/design-index">
            Danh mục 216 màn hình
          </Link>
        </div>
      )}

      {(notice || busy) && (
        <div
          role="status"
          className="no-print fixed bottom-14 right-4 z-[110] max-w-[calc(100vw-32px)] rounded-lg bg-on-surface px-4 py-3 text-sm text-on-primary shadow-lg"
        >
          {busy ? 'Đang xử lý…' : notice}
          <button type="button" className="ml-3" onClick={() => setNotice('')} aria-label="Đóng thông báo">
            ×
          </button>
        </div>
      )}
    </div>
  );
}
