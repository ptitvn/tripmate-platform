import test from 'node:test';
import assert from 'node:assert/strict';
import { scrubPii, reportClientError } from '../src/lib/monitoring.js';

test('scrubPii redacts password, token, secret, cookie, authorization, apiKey, csrf, email recursively', () => {
  const input = {
    message: 'Request failed',
    email: 'user@example.com',
    password: 'secret-password',
    nested: {
      token: 'abc-123',
      authorization: 'Bearer xyz',
      csrfToken: 'csrf-val',
      safeField: 'Đà Lạt',
    },
    items: [
      { apiKey: 'AIza...', name: 'item1' },
    ],
  };

  const out = scrubPii(input);
  assert.equal(out.message, 'Request failed');
  assert.equal(out.email, '[REDACTED]');
  assert.equal(out.password, '[REDACTED]');
  assert.equal(out.nested.token, '[REDACTED]');
  assert.equal(out.nested.authorization, '[REDACTED]');
  assert.equal(out.nested.csrfToken, '[REDACTED]');
  assert.equal(out.nested.safeField, 'Đà Lạt');
  assert.equal(out.items[0].apiKey, '[REDACTED]');
  assert.equal(out.items[0].name, 'item1');
});

test('reportClientError safely no-ops when window is undefined or Sentry DSN is empty', () => {
  assert.doesNotThrow(() => reportClientError(new Error('test'), { email: 'a@b.com' }));
});
