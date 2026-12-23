import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ADMIN_SECTION_META,
  FLAT_ADMIN_ITEMS,
  formatAdminDateTimeVn,
  getRequiredAdminApisForTab,
  isAdminNavItemActive,
  resolveAdminTabFromUrl,
  translateAuditAction,
  translateAuditResource,
} from '../src/lib/admin-navigation.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC_DIR = path.resolve(__dirname, '../src');

test('Phase 17.1B regression: credits and audit URL tabs resolve to independent modules (no collapsing)', () => {
  assert.equal(resolveAdminTabFromUrl('users'), 'users');
  assert.equal(resolveAdminTabFromUrl('credits'), 'credits');
  assert.notEqual(resolveAdminTabFromUrl('credits'), 'users');

  assert.equal(resolveAdminTabFromUrl('system'), 'system');
  assert.equal(resolveAdminTabFromUrl('audit'), 'audit');
  assert.notEqual(resolveAdminTabFromUrl('audit'), 'system');

  assert.equal(resolveAdminTabFromUrl(''), 'dashboard');
  assert.equal(resolveAdminTabFromUrl(null), 'dashboard');
  assert.equal(resolveAdminTabFromUrl('unknown-tab'), 'dashboard');
});

test('Phase 17.1B regression: all 8 admin tabs have distinct titles and descriptions', () => {
  const tabs = ['dashboard', 'users', 'destinations', 'moderation', 'ai', 'credits', 'system', 'audit'];
  const titles = new Set();
  const descs = new Set();
  for (const t of tabs) {
    assert.ok(ADMIN_SECTION_META[t], `Missing metadata for tab: ${t}`);
    titles.add(ADMIN_SECTION_META[t].title);
    descs.add(ADMIN_SECTION_META[t].desc);
  }
  assert.equal(titles.size, tabs.length);
  assert.equal(descs.size, tabs.length);
});

test('Phase 17.1B regression: AdminSidebar active state highlights exact single item among all 10 menus', () => {
  assert.equal(FLAT_ADMIN_ITEMS.length, 10);

  const activeForCredits = FLAT_ADMIN_ITEMS.filter((it) => isAdminNavItemActive('/admin', 'credits', it));
  assert.equal(activeForCredits.length, 1);
  assert.equal(activeForCredits[0].label, 'Credit Management');

  const activeForUsers = FLAT_ADMIN_ITEMS.filter((it) => isAdminNavItemActive('/admin', 'users', it));
  assert.equal(activeForUsers.length, 1);
  assert.equal(activeForUsers[0].label, 'Danh sách người dùng');

  const activeForSystem = FLAT_ADMIN_ITEMS.filter((it) => isAdminNavItemActive('/admin', 'system', it));
  assert.equal(activeForSystem.length, 1);
  assert.equal(activeForSystem[0].label, 'System Health');

  const activeForAudit = FLAT_ADMIN_ITEMS.filter((it) => isAdminNavItemActive('/admin', 'audit', it));
  assert.equal(activeForAudit.length, 1);
  assert.equal(activeForAudit[0].label, 'Audit Log');

  const activeForImages = FLAT_ADMIN_ITEMS.filter((it) => isAdminNavItemActive('/admin/images', null, it));
  assert.equal(activeForImages.length, 1);
  assert.equal(activeForImages[0].label, 'Quản lý hình ảnh');

  const activeForAnalytics = FLAT_ADMIN_ITEMS.filter((it) => isAdminNavItemActive('/admin/analytics', null, it));
  assert.equal(activeForAnalytics.length, 1);
  assert.equal(activeForAnalytics[0].label, 'Analytics');
});

test('Phase 17.1B regression: per-tab API scoping prevents calling unrelated endpoints on tab switch', () => {
  const sysApis = getRequiredAdminApisForTab('system');
  const auditApis = getRequiredAdminApisForTab('audit');
  const userApis = getRequiredAdminApisForTab('users');
  const creditApis = getRequiredAdminApisForTab('credits');

  assert.deepEqual(sysApis, ['systemHealth']);
  assert.deepEqual(auditApis, ['auditLogsPage']);
  assert.deepEqual(userApis, ['usersPage']);
  assert.deepEqual(creditApis, ['creditOverview', 'creditUsers', 'creditTransactions']);
});

test('Phase 17.1B regression: Vietnam timestamp formatting and Vietnamese audit code localization', () => {
  // 2026-12-22T10:05:09Z -> 17:05:09 Asia/Ho_Chi_Minh (dd/MM/yyyy HH:mm:ss)
  assert.equal(formatAdminDateTimeVn('2026-12-22T10:05:09Z'), '22/12/2026 17:05:09');
  assert.equal(translateAuditAction('CREDIT_ADJUSTMENT'), 'Điều chỉnh số dư AI Credit');
  assert.equal(translateAuditAction('ACCOUNT_SUSPENDED'), 'Tạm khóa tài khoản người dùng');
  assert.equal(translateAuditResource('AI_CREDIT'), 'Ví AI Credit');
});

test('Phase 17.1B static module boundary guard across separated JSX components', () => {
  const adminPage = fs.readFileSync(path.join(SRC_DIR, 'app/admin/page.jsx'), 'utf8');
  const sysHealth = fs.readFileSync(path.join(SRC_DIR, 'components/admin/AdminSystemHealth.jsx'), 'utf8');
  const auditLog = fs.readFileSync(path.join(SRC_DIR, 'components/admin/AdminAuditLog.jsx'), 'utf8');
  const userMgmt = fs.readFileSync(path.join(SRC_DIR, 'components/admin/AdminUserManagement.jsx'), 'utf8');
  const creditMgmt = fs.readFileSync(path.join(SRC_DIR, 'components/admin/AdminCreditManagement.jsx'), 'utf8');

  assert.equal(adminPage.includes("if (urlTab === 'credits') return 'users'"), false);
  assert.equal(adminPage.includes("if (urlTab === 'audit') return 'system'"), false);

  // System Health MUST NOT render Audit Log API
  assert.equal(sysHealth.includes('listAuditLogs'), false);
  assert.equal(sysHealth.includes('getSystemHealth'), true);

  // Audit Log MUST NOT render System Health / JVM metrics
  assert.equal(auditLog.includes('getSystemHealth'), false);
  assert.equal(auditLog.includes('jvmUsedMemoryMb'), false);
  assert.equal(auditLog.includes('listAuditLogsPage'), true);

  // User Management MUST NOT contain adjustCredits form, and MUST deep-link to /admin?tab=credits&userId=
  assert.equal(userMgmt.includes('adjustCredits('), false);
  assert.equal(userMgmt.includes('/admin?tab=credits&userId='), true);

  // Credit Management owns overview, ledger transactions and credit adjustments
  assert.equal(creditMgmt.includes('getCreditOverview'), true);
  assert.equal(creditMgmt.includes('listCreditTransactions'), true);
  assert.equal(creditMgmt.includes('adjustCredits'), true);
});
