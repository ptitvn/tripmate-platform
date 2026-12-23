import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { sanitizeAdminReturnTo } from '../src/lib/admin-navigation.js';

const FRONTEND_ROOT = path.resolve(process.cwd());

test('admin.service.js exposes full destination & category management methods', () => {
  const src = fs.readFileSync(path.join(FRONTEND_ROOT, 'src/services/admin.service.js'), 'utf8');
  for (const method of [
    'listDestinationsPage',
    'createDestination',
    'updateDestination',
    'deleteDestination',
    'updateDestinationStatus',
    'updateDestinationVerification',
    'listCategories',
    'createCategory',
    'updateCategory',
  ]) {
    assert.match(src, new RegExp(`\\b${method}\\b`), `adminService should expose ${method}`);
  }
});

test('AdminDestinationsManager.jsx uses shared modal, URL persistence, and links to /admin/images with returnTo', () => {
  const src = fs.readFileSync(
    path.join(FRONTEND_ROOT, 'src/components/admin/AdminDestinationsManager.jsx'),
    'utf8'
  );
  assert.match(src, /\/admin\/images\?destinationId=\$\{d\.id\}&returnTo=/);
  assert.match(src, /Địa điểm \(/);
  assert.match(src, /Danh mục \(/);
  assert.match(src, /Slug .* được giữ nguyên/);
  assert.match(src, /updateDestination/);
  assert.match(src, /updateCategory/);
  assert.doesNotMatch(src, /type="file"/, 'Must reuse /admin/images instead of creating a duplicate upload tool');
});

test('admin/images/page.jsx supports destinationId filter and safe returnTo link', () => {
  const src = fs.readFileSync(path.join(FRONTEND_ROOT, 'src/app/admin/images/page.jsx'), 'utf8');
  assert.match(src, /searchParams\.get\('destinationId'\)/);
  assert.match(src, /searchParams\.get\('returnTo'\)/);
  assert.match(src, /sanitizeAdminReturnTo/);
  assert.match(src, /Quay lại Quản lý địa điểm/);
});

test('sanitizeAdminReturnTo strictly permits only internal admin routes and blocks open redirects', () => {
  assert.equal(
    sanitizeAdminReturnTo('/admin?tab=destinations&q=da+lat&page=1'),
    '/admin?tab=destinations&q=da+lat&page=1'
  );
  assert.equal(sanitizeAdminReturnTo('/admin/analytics'), '/admin/analytics');
  assert.equal(sanitizeAdminReturnTo('https://evil.com/admin'), '');
  assert.equal(sanitizeAdminReturnTo('//evil.com/admin'), '');
  assert.equal(sanitizeAdminReturnTo('/admin\\@evil.com'), '');
  assert.equal(sanitizeAdminReturnTo('/admin-fake'), '');
  assert.equal(sanitizeAdminReturnTo('/explore'), '');
  assert.equal(sanitizeAdminReturnTo('javascript:alert(1)'), '');
});
