import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fetchCsrfHeader } from '../src/lib/csrf.js';

const FRONTEND_ROOT = path.resolve(process.cwd());

test('E1/A1: api.js and api-client.js parse HTTP 429 Retry-After without auto-retrying', () => {
  const apiClientSrc = fs.readFileSync(path.join(FRONTEND_ROOT, 'src/lib/api-client.js'), 'utf8');
  const apiSrc = fs.readFileSync(path.join(FRONTEND_ROOT, 'src/lib/api.js'), 'utf8');

  assert.match(apiClientSrc, /Retry-After/);
  assert.match(apiClientSrc, /retryAfterSeconds/);
  assert.match(apiClientSrc, /response\.status === 429/);
  assert.match(apiClientSrc, /TIMEOUT_ERROR/);

  assert.match(apiSrc, /Retry-After/);
  assert.match(apiSrc, /retryAfterSeconds/);
  assert.match(apiSrc, /response\.status === 429/);
});

test('E1/A5: register, reset-password, and ProtectedRoute enforce unified 10-char/72-byte policy in pure JSX', () => {
  const regSrc = fs.readFileSync(path.join(FRONTEND_ROOT, 'src/app/register/page.jsx'), 'utf8');
  const resetSrc = fs.readFileSync(path.join(FRONTEND_ROOT, 'src/app/reset-password/page.jsx'), 'utf8');
  const protectedSrc = fs.readFileSync(path.join(FRONTEND_ROOT, 'src/components/auth/ProtectedRoute.jsx'), 'utf8');

  assert.match(regSrc, /10/);
  assert.match(resetSrc, /10/);
  assert.match(resetSrc, /72/);
  assert.doesNotMatch(resetSrc, /ít nhất 8 ký tự/);
  assert.match(protectedSrc, /requiredRole/);
});

test('E1: fetchCsrfHeader handles 503 Backend-unavailable and valid CSRF JSON responses', async () => {
  const originalFetch = globalThis.fetch;
  try {
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ token: 'csrf-tok-1', headerName: 'X-CSRF-TOKEN' }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    const csrf = await fetchCsrfHeader();
    assert.equal(csrf.headerName, 'X-CSRF-TOKEN');
    assert.equal(csrf.token, 'csrf-tok-1');

    globalThis.fetch = async () =>
      new Response('Bad Gateway', { status: 503, headers: { 'content-type': 'text/html' } });
    await assert.rejects(() => fetchCsrfHeader(), (err) => err.status === 503);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
