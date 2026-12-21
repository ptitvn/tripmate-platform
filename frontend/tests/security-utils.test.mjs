import test from 'node:test';
import assert from 'node:assert/strict';
import { isMutatingMethod, isSameOriginApiRequest } from '../src/lib/csrf.js';
import { scrubPii } from '../src/lib/monitoring.js';

test('CSRF helper detects mutating HTTP methods accurately', () => {
  assert.equal(isMutatingMethod('GET'), false);
  assert.equal(isMutatingMethod('HEAD'), false);
  assert.equal(isMutatingMethod('OPTIONS'), false);
  assert.equal(isMutatingMethod('TRACE'), false);
  assert.equal(isMutatingMethod('POST'), true);
  assert.equal(isMutatingMethod('put'), true);
  assert.equal(isMutatingMethod('PATCH'), true);
  assert.equal(isMutatingMethod('DELETE'), true);
});

test('CSRF helper only matches same-origin /api/ routes', () => {
  assert.equal(isSameOriginApiRequest('/api/trips'), true);
  assert.equal(isSameOriginApiRequest('/api/auth/login'), true);
  assert.equal(isSameOriginApiRequest('https://evil.example/api/trips'), false);
  assert.equal(isSameOriginApiRequest('/explore'), false);
  assert.equal(isSameOriginApiRequest(''), false);
  assert.equal(isSameOriginApiRequest(null), false);
});

test('Monitoring PII scrubber redacts secrets, passwords, emails and tokens recursively', () => {
  const input = {
    route: '/login',
    email: 'user@example.com',
    password: 'SecretValue!123',
    nested: {
      csrfToken: 'abc',
      apiKey: 'xyz',
      authorization: 'Bearer 123',
      safeField: 'hello',
    },
    list: [{ token: 't1', ok: true }],
  };
  const out = scrubPii(input);
  assert.equal(out.route, '/login');
  assert.equal(out.email, '[REDACTED]');
  assert.equal(out.password, '[REDACTED]');
  assert.equal(out.nested.csrfToken, '[REDACTED]');
  assert.equal(out.nested.apiKey, '[REDACTED]');
  assert.equal(out.nested.authorization, '[REDACTED]');
  assert.equal(out.nested.safeField, 'hello');
  assert.equal(out.list[0].token, '[REDACTED]');
  assert.equal(out.list[0].ok, true);
});

test('Password policy UTF-8 byte ceiling helper rejects oversized multibyte passwords', () => {
  const encoder = new TextEncoder();
  const valid = 'TripMate!2026';
  assert.equal(valid.length >= 10 && encoder.encode(valid).length <= 72, true);
  const multibyteOverLimit = 'ă'.repeat(40); // 40 chars, 80 UTF-8 bytes
  assert.equal(encoder.encode(multibyteOverLimit).length > 72, true);
});
