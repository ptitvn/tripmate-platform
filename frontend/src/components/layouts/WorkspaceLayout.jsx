'use client';
import { createContext, useCallback, useContext, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import UserSidebar from '@/components/navigation/UserSidebar';
import WorkspaceTopbar from '@/components/navigation/WorkspaceTopbar';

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
  { href: '/app/ai-planner', label: 'AI Planner', icon: 'auto_awesome', prefix: '/app/ai-planner' },
  { href: '/app/explore', label: 'Khám phá', icon: 'travel_explore', prefix: '/app/explore' },
  { href: '/app/profile', label: 'Tài khoản', icon: 'person', match: ['/app/profile', '/app/settings', '/app/billing/credits'] },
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
        <div className="bg-[#F8F7F3] text-[#142D29] font-body antialiased min-h-screen flex">
          <UserSidebar />
          <div className="flex-1 min-w-0 flex flex-col pb-16 lg:pb-0">
            <WorkspaceTopbar title={title} />
            <div className="flex-1 min-w-0 flex flex-col">{children}</div>
          </div>

          {/* Mobile Bottom Navigation Bar */}
          <nav
            aria-label="Điều hướng nhanh di động"
            className="no-print lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-white/95 backdrop-blur-md border-t border-[#E2E8F0] px-2 grid grid-cols-5 items-center"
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
                  className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-lg transition-colors ${
                    active ? 'text-[#087F73] font-semibold' : 'text-[#64748B] hover:text-[#142D29]'
                  }`}
                >
                  <span className="material-symbols-outlined text-[21px]" aria-hidden="true">
                    {tab.icon}
                  </span>
                  <span className="text-[10px] font-label truncate max-w-full">{tab.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </WorkspaceShellContext.Provider>
    </InsideWorkspaceContext.Provider>
  );
}
