import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

test('Phase 17.1F: tmTabEnter does not apply persistent transform that traps position:fixed descendants', () => {
  const css = fs.readFileSync(path.join(ROOT, 'src/app/globals.css'), 'utf8');
  const match = css.match(/@keyframes\s+tmTabEnter\s*\{[\s\S]*?\}\s*\}/);
  assert.ok(match, 'tmTabEnter keyframe must exist in globals.css');
  assert.ok(!match[0].includes('transform:'), 'tmTabEnter must not use transform (breaks position:fixed containing block)');
});

test('Phase 17.1F: shared Drawer and Modal use createPortal, useScrollLock, 100dvh, overscroll-contain, and focus trap', () => {
  const drawer = fs.readFileSync(path.join(ROOT, 'src/components/ui/Drawer.jsx'), 'utf8');
  const modal = fs.readFileSync(path.join(ROOT, 'src/components/ui/Modal.jsx'), 'utf8');
  const lock = fs.readFileSync(path.join(ROOT, 'src/hooks/useScrollLock.js'), 'utf8');

  assert.ok(drawer.includes('createPortal('), 'Drawer must render via createPortal');
  assert.ok(drawer.includes('useScrollLock('), 'Drawer must lock background scroll');
  assert.ok(drawer.includes('100dvh'), 'Drawer must use 100dvh');
  assert.ok(drawer.includes('overscroll-contain'), 'Drawer body must isolate scroll with overscroll-contain');
  assert.ok(drawer.includes('bodyRef.current.scrollTop = 0'), 'Drawer must reset body scrollTop on open/item change');

  assert.ok(modal.includes('createPortal('), 'Modal must render via createPortal');
  assert.ok(modal.includes('useScrollLock('), 'Modal must lock background scroll');

  assert.ok(lock.includes('activeLocks'), 'useScrollLock must reference-count nested locks');
  assert.ok(lock.includes('scrollbarWidth'), 'useScrollLock must compensate scrollbar width to prevent layout shift');
  assert.ok(!lock.includes('body.style.position'), 'useScrollLock must not set body.style.position (breaks sticky sidebar)');
  assert.ok(!lock.includes('body.style.overflow'), 'useScrollLock must not set body.style.overflow (breaks sticky sidebar)');
});

test('Phase 17.1F: Admin drawers & modals use shared Portal Drawer/Modal', () => {
  const userMgmt = fs.readFileSync(path.join(ROOT, 'src/components/admin/AdminUserManagement.jsx'), 'utf8');
  const auditLog = fs.readFileSync(path.join(ROOT, 'src/components/admin/AdminAuditLog.jsx'), 'utf8');
  const creditMgmt = fs.readFileSync(path.join(ROOT, 'src/components/admin/AdminCreditManagement.jsx'), 'utf8');
  const moderation = fs.readFileSync(path.join(ROOT, 'src/components/admin/AdminCommunityModeration.jsx'), 'utf8');

  assert.ok(userMgmt.includes("from '@/components/ui/Drawer'") && userMgmt.includes('<Drawer'));
  assert.ok(userMgmt.includes("from '@/components/ui/Modal'") && userMgmt.includes('<Modal'));
  assert.ok(auditLog.includes("from '@/components/ui/Drawer'") && auditLog.includes('<Drawer'));
  assert.ok(creditMgmt.includes("from '@/components/ui/Modal'") && creditMgmt.includes('<Modal'));
  assert.ok(moderation.includes("from '@/components/ui/Drawer'") && moderation.includes('<Drawer'));
});
