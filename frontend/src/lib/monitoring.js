/**
 * TripMate AI — Lightweight Error Monitoring & Request Correlation Hook (D1)
 * - Scrubs sensitive fields (password, token, email, cookie, authorization) before reporting.
 * - Only dispatches external events when NEXT_PUBLIC_SENTRY_DSN is configured and a Sentry SDK
 *   client is initialized on `window.Sentry`.
 */

const SENSITIVE_KEY_RE = /pass(word)?|token|secret|cookie|authorization|api[-_]?key|csrf|email|prompt|chat|message|content|body/i;

export function scrubPii(input) {
  if (!input || typeof input !== 'object') return input;
  if (Array.isArray(input)) return input.map(scrubPii);
  const out = {};
  for (const [k, v] of Object.entries(input)) {
    if (SENSITIVE_KEY_RE.test(k)) {
      out[k] = '[REDACTED]';
    } else if (v && typeof v === 'object') {
      out[k] = scrubPii(v);
    } else {
      out[k] = v;
    }
  }
  return out;
}

export function reportClientError(error, context = {}) {
  if (typeof window === 'undefined') return;
  const dsn = (process.env.NEXT_PUBLIC_SENTRY_DSN || '').trim();
  const safeContext = scrubPii(context);

  if (dsn && window.Sentry && typeof window.Sentry.captureException === 'function') {
    window.Sentry.captureException(error, { extra: safeContext });
    return;
  }

  if (process.env.NODE_ENV !== 'production') {
    console.error('[TripMate ClientError]', error, safeContext);
  }
}
