'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, createContext, useContext } from 'react';
import {
  LayoutDashboard, Compass, Luggage, Heart, Wallet, Users,
  Sparkles, Globe, Crown, Settings, LogOut, Menu, X, Shield, Map, BedDouble
} from 'lucide-react';
import { Brand } from './brand';
import { PublicNav, Footer } from './public-nav';
import { api, ApiError, errorText } from '@/lib/api';

const UserContext = createContext(null);
export const useUser = () => useContext(UserContext);

const links = [
  { href: '/dashboard', label: 'Tổng quan', icon: LayoutDashboard },
  { href: '/explore', label: 'Khám phá địa điểm', icon: Compass },
  { href: '/map', label: 'Bản đồ du lịch', icon: Map },
  { href: '/stays', label: 'Tìm chỗ ở', icon: BedDouble },
  { href: '/trips', label: 'Chuyến đi của tôi', icon: Luggage },
  { href: '/favorites', label: 'Địa điểm yêu thích', icon: Heart },
  { href: '/budget', label: 'Ngân sách', icon: Wallet },
  { href: '/split', label: 'Chia tiền nhóm', icon: Users },
  { href: '/ai-planner', label: 'AI Travel Planner', icon: Sparkles },
  { href: '/community', label: 'Cộng đồng', icon: Globe },
  { href: '/pricing', label: 'Gói dịch vụ', icon: Crown },
  { href: '/settings', label: 'Cài đặt', icon: Settings },
];

function WorkspaceFrame({ user, error, onLogout, children }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <UserContext.Provider value={user}>
      <div className="app-shell">
        {open && <button aria-label="Đóng menu" className="mobile-overlay" onClick={() => setOpen(false)} />}
        <aside className={`sidebar ${open ? 'is-open' : ''}`}>
          <div className="sidebar-top">
            <Brand />
            <button className="icon-button mobile-only" aria-label="Đóng menu" onClick={() => setOpen(false)}>
              <X />
            </button>
          </div>
          <p className="side-label">KHÔNG GIAN CỦA BẠN</p>
          <nav aria-label="Menu cá nhân">
            {links.map(l => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={`side-link ${path === l.href || path.startsWith(l.href + '/') ? 'active' : ''}`}
              >
                <l.icon size={19} />
                {l.label}
              </Link>
            ))}
            {user.role === 'ADMIN' && (
              <Link href="/admin" className="side-link">
                <Shield size={19} />
                Quản trị
              </Link>
            )}
          </nav>
          <div className="sidebar-bottom">
            <div className="user-summary">
              <span className="avatar">{user.name.charAt(0).toUpperCase()}</span>
              <div>
                <strong>{user.name}</strong>
                <small>Gói Free</small>
              </div>
            </div>
            <button onClick={onLogout} className="side-link logout">
              <LogOut size={19} />
              Đăng xuất
            </button>
          </div>
        </aside>
        <div className="workspace">
          <header className="topbar">
            <button className="icon-button mobile-only" aria-label="Mở menu" onClick={() => setOpen(true)}>
              <Menu />
            </button>
            <div>
              <span className="muted">TripMate / </span>
              <strong>
                {links.find(x => path === x.href || path.startsWith(x.href + '/'))?.label || 'Không gian cá nhân'}
              </strong>
            </div>
            <Link href="/settings" className="avatar" aria-label="Hồ sơ">
              {user.name.charAt(0).toUpperCase()}
            </Link>
          </header>
          <main className="workspace-content">
            {error && <p role="alert" className="error">{error}</p>}
            {children}
          </main>
        </div>
      </div>
    </UserContext.Provider>
  );
}

export function AppShell({ children }) {
  const router = useRouter();
  const path = usePathname();
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api('/auth/me')
      .then(v => {
        if (active) setUser(v);
      })
      .catch(e => {
        if (!active) return;
        if (e instanceof ApiError && e.status === 401) {
          router.replace(
            path === '/trips/new'
              ? `/login?next=${encodeURIComponent(path + window.location.search)}`
              : '/login'
          );
        } else {
          setError(errorText(e));
        }
      });
    return () => {
      active = false;
    };
  }, [router, path]);

  async function logout() {
    try {
      await api('/auth/logout', { method: 'POST' });
      setUser(null);
      router.replace('/');
      router.refresh();
    } catch (e) {
      setError(errorText(e));
    }
  }

  if (!user) {
    return (
      <main className="auth-loading">
        <Brand />
        <p>{error || 'Đang kiểm tra phiên đăng nhập…'}</p>
        {error && (
          <button className="button secondary" onClick={() => window.location.reload()}>
            Thử lại
          </button>
        )}
      </main>
    );
  }

  return (
    <WorkspaceFrame user={user} error={error} onLogout={logout}>
      {children}
    </WorkspaceFrame>
  );
}

export function AdaptiveShell({ children }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [checked, setChecked] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api('/auth/me')
      .then(v => {
        if (active) setUser(v);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setChecked(true);
      });
    return () => {
      active = false;
    };
  }, []);

  async function logout() {
    try {
      await api('/auth/logout', { method: 'POST' });
      setUser(null);
      router.replace('/');
      router.refresh();
    } catch (e) {
      setError(errorText(e));
    }
  }

  if (user) {
    return (
      <WorkspaceFrame user={user} error={error} onLogout={logout}>
        {children}
      </WorkspaceFrame>
    );
  }

  if (!checked) {
    return (
      <main className="auth-loading">
        <Brand />
        <p>Đang tải…</p>
      </main>
    );
  }

  return (
    <div className="public-page-shell">
      <PublicNav />
      <main className="container section">{children}</main>
      <Footer />
    </div>
  );
}
