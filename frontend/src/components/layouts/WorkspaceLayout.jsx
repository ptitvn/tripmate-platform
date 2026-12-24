'use client';
import { createContext, useCallback, useContext, useState } from 'react';
import glass from './WorkspaceGlass.module.css';
import style from './Dock.module.css';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import UserSidebar from '@/components/navigation/UserSidebar';
import WorkspaceTopbar from '@/components/navigation/WorkspaceTopbar';
import { TripIntro, TripSection } from '@/components/motion/Motion';

const InsideWorkspaceContext = createContext(false);
const WorkspaceShellContext = createContext({
  collapsed: false,
  toggleCollapsed: () => {},
});

export function useWorkspaceShell() {
  return useContext(WorkspaceShellContext);
}

const MOBILE_BOTTOM_TABS = [
  { href: '/app/dashboard', label: 'Tổng quan', icon: 'dashboard', match: ['/app', '/app/dashboard', '/dashboard'] },
  { href: '/app/trips', label: 'Chuyến đi', icon: 'luggage', prefix: '/app/trips' },
  { href: '/app/ai-planner', label: 'Lập lịch AI', icon: 'auto_awesome', prefix: '/app/ai-planner' },
  { href: '/app/explore', label: 'Khám phá', icon: 'travel_explore', prefix: '/app/explore' },
  { href: '/app/profile', label: 'Tài khoản', icon: 'person', match: ['/app/profile', '/app/settings', '/app/billing/credits', '/app/notifications'] },
];

export default function WorkspaceLayout({ title, children }) {
  const pathname = usePathname();
  const alreadyInside = useContext(InsideWorkspaceContext);
  const [collapsed, setCollapsed] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.localStorage.getItem('tripmate_sidebar_collapsed') === 'true';
    }
    return false;
  });

  const toggleCollapsed = useCallback(() => {
    setCollapsed(prev => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('tripmate_sidebar_collapsed', String(next));
      }
      return next;
    });
  }, []);

  if (alreadyInside) {
    return <>{children}</>;
  }

  return (
    <InsideWorkspaceContext.Provider value={true}>
      <WorkspaceShellContext.Provider value={{ collapsed, toggleCollapsed }}>
        <TripIntro
          icon={
            <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
              explore
            </span>
          }
        >
          <div className={`bg-[var(--tm-bg)] text-[var(--tm-text)] font-body antialiased min-h-screen flex ${['/app/dashboard','/dashboard'].includes(pathname) ? glass.scene : glass.workspaceScene}`}>
            <UserSidebar />
            <div className={`flex-1 min-w-0 flex flex-col ${style.content}`}>
              <WorkspaceTopbar title={title} />
              <TripSection routeKey={pathname}>{children}</TripSection>
            </div>

          {/* Mobile Bottom Navigation Bar (safe-area aware, >=44px tap targets) */}
          <nav
            aria-label="Điều hướng nhanh di động"
            className={`no-print hidden ${style.dock}`}
          >
            {MOBILE_BOTTOM_TABS.map(tab => {
              const active = tab.match
                ? tab.match.includes(pathname)
                : pathname?.startsWith(tab.prefix);
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  aria-current={active ? 'page' : undefined}
                  className={`flex flex-col items-center justify-center gap-0.5 min-h-[48px] min-w-[44px] py-1 px-0.5 rounded-xl transition-colors ${
                    active
                      ? 'text-[var(--tm-primary)] font-semibold bg-[var(--tm-primary)]/8'
                      : 'text-[var(--tm-text-secondary)] hover:text-[var(--tm-text)]'
                  }`}
                >
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                    {tab.icon}
                  </span>
                  <span className="text-[11px] font-label leading-tight truncate max-w-full">{tab.label}</span>
                </Link>
              );
            })}
          </nav>
          </div>
        </TripIntro>
      </WorkspaceShellContext.Provider>
    </InsideWorkspaceContext.Provider>
  );
}
