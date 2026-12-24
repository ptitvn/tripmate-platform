import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

test('Phase 17.1H: NotificationContext uses EventSource SSE, BroadcastChannel multi-tab sync, and resets on logout', () => {
  const ctx = fs.readFileSync(path.join(ROOT, 'src/context/NotificationContext.jsx'), 'utf8');
  assert.ok(ctx.includes('/api/notifications/stream'), 'Must connect to cookie-auth SSE stream');
  assert.ok(!ctx.includes('?token='), 'Must never pass token in SSE query string');
  assert.ok(ctx.includes('BroadcastChannel'), 'Must sync across open tabs');
  assert.ok(ctx.includes('setUnreadCount(0)'), 'Must reset unreadCount on logout');
});

test('Phase 17.1H: NotificationBell uses Portal, 99+ cap, ESC/outside close, and is mounted in both Topbars', () => {
  const bell = fs.readFileSync(path.join(ROOT, 'src/components/notifications/NotificationBell.jsx'), 'utf8');
  const wsTop = fs.readFileSync(path.join(ROOT, 'src/components/navigation/WorkspaceTopbar.jsx'), 'utf8');
  const admTop = fs.readFileSync(path.join(ROOT, 'src/components/navigation/AdminTopbar.jsx'), 'utf8');

  assert.ok(bell.includes('createPortal('));
  assert.ok(bell.includes("'99+'"));
  assert.ok(bell.includes('Escape'));
  assert.ok(wsTop.includes('<NotificationBell'));
  assert.ok(admTop.includes('<NotificationBell'));
});

test('Phase 17.1H: ToastProvider enforces max 3 toasts and avoids Global AI Assistant overlap', () => {
  const toast = fs.readFileSync(path.join(ROOT, 'src/context/ToastContext.jsx'), 'utf8');
  assert.ok(toast.includes('.slice(0, 3)'), 'Must cap concurrent toasts at 3');
  assert.ok(toast.includes('top-20 right-4'), 'Toast positioned top-right below header, away from bottom-right AI Assistant');
});
