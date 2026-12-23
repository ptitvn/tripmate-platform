import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const FRONTEND_ROOT = path.resolve(process.cwd());

test('Admin Dashboard & AI Monitoring use requestSeqRef and Promise.allSettled for partial-failure resilience', () => {
  const src = fs.readFileSync(path.join(FRONTEND_ROOT, 'src/app/admin/page.jsx'), 'utf8');
  assert.match(src, /requestSeqRef/);
  assert.match(src, /Promise\.allSettled/);
  assert.match(src, /Chưa có dữ liệu/);
  assert.match(src, /freeTierQuota/);
  assert.match(src, /window\.prompt/);
});

test('Admin Analytics uses requestSeqRef, Promise.allSettled, heartbeat window explanation, and GA4 independence note', () => {
  const src = fs.readFileSync(path.join(FRONTEND_ROOT, 'src/app/admin/analytics/page.jsx'), 'utf8');
  assert.match(src, /requestSeqRef/);
  assert.match(src, /Promise\.allSettled/);
  assert.match(src, /Cửa sổ heartbeat 5 phút/);
  assert.match(src, /Thống kê người dùng duy nhất theo bước độc lập/);
  assert.match(src, /Chưa cấu hình \(NEXT_PUBLIC_GA_ENABLED=false\)/);
});
