'use client';
import { Suspense, useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { ADMIN_GROUPS, isAdminNavItemActive } from '@/lib/admin-navigation';
import styles from './AdminSidebar.module.css';

function AdminSidebarInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentTab = searchParams.get('tab') || 'dashboard';
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      aria-label="Thanh điều hướng quản trị"
      className={`no-print ${styles.sidebar} ${collapsed ? styles.sidebarCollapsed : ''}`}
    >
      <div className={`${styles.brandRow} ${collapsed ? styles.brandRowCollapsed : ''}`}>
        {collapsed ? (
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            aria-label="Mở thanh bên quản trị"
            className={styles.logoExpandBtn}
          >
            <span className={`material-symbols-outlined text-[19px] ${styles.logoIconDefault}`} aria-hidden="true">
              admin_panel_settings
            </span>
            <span className={`material-symbols-outlined text-[20px] ${styles.logoIconHover}`} aria-hidden="true">
              left_panel_open
            </span>
            <span className={styles.expandTooltip} aria-hidden="true">
              Mở thanh bên
            </span>
          </button>
        ) : (
          <>
            <Link href="/admin" className={styles.brandLink}>
              <span className={styles.logoBadge}>
                <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                  admin_panel_settings
                </span>
              </span>
              <div className={styles.brandText}>
                <span className={styles.brandTitle}>TripMate Admin</span>
                <span className={styles.brandSubtitle}>Control Center</span>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label="Thu gọn thanh bên quản trị"
              title="Thu gọn thanh bên"
              className={styles.collapseBtn}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                left_panel_close
              </span>
            </button>
          </>
        )}
      </div>

      <nav aria-label="Menu quản trị" className={styles.nav}>
        {ADMIN_GROUPS.map((group) => (
          <div key={group.heading} className={styles.group}>
            {!collapsed && <span className={styles.groupHeading}>{group.heading}</span>}
            {group.items.map((item) => {
              const active = isAdminNavItemActive(pathname, currentTab, item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={collapsed ? item.label : undefined}
                  aria-current={active ? 'page' : undefined}
                  className={`${styles.navItem} ${collapsed ? styles.navItemCollapsed : ''} ${
                    active ? styles.navItemActive : ''
                  }`}
                >
                  <span className={`material-symbols-outlined ${styles.navIcon}`} aria-hidden="true">
                    {item.icon}
                  </span>
                  {!collapsed && <span className={styles.navLabel}>{item.label}</span>}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className={styles.footer}>
        {!collapsed ? (
          <div className={styles.rbacCard}>
            <p className={styles.rbacTitle}>
              <span className={styles.rbacDot} />
              <span>ADMIN RBAC Active</span>
            </p>
            <p className={styles.rbacSub}>Mọi thao tác đều ghi Audit Log</p>
          </div>
        ) : (
          <div className={styles.rbacIconOnly} title="ADMIN RBAC Active">
            <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
              verified_user
            </span>
          </div>
        )}
      </div>
    </aside>
  );
}

export default function AdminSidebar() {
  return (
    <Suspense fallback={<aside aria-hidden="true" className={`no-print ${styles.fallback}`} />}>
      <AdminSidebarInner />
    </Suspense>
  );
}
