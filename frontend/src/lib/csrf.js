/**
 * TripMate AI — Shared Same-Origin CSRF Token Helper
 * Reused by both `api.js` and `api-client.js`.
 * Only fetches/attaches CSRF headers for same-origin TripMate `/api/*` requests.
 */

export function isMutatingMethod(method) {
  const m = String(method || 'GET').toUpperCase();
  return !['GET', 'HEAD', 'OPTIONS', 'TRACE'].includes(m);
}

export function isSameOriginApiRequest(targetUrl) {
  if (!targetUrl || typeof targetUrl !== 'string') return false;
  if (targetUrl.startsWith('/api/')) return true;
  if (typeof window === 'undefined') return false;
  try {
    const resolved = new URL(targetUrl, window.location.origin);
    return resolved.origin === window.location.origin && resolved.pathname.startsWith('/api/');
  } catch {
    return false;
  }
}

export async function fetchCsrfHeader() {
  const response = await fetch('/api/auth/csrf', {
    credentials: 'same-origin',
    cache: 'no-store',
  });
  const contentType = response.headers.get('content-type') || '';
  if (!response.ok || !contentType.includes('application/json')) {
    const err = new Error(
      [502, 503, 504].includes(response.status)
        ? 'Máy chủ Backend đang khởi động hoặc tạm thời chưa khả dụng. Vui lòng thử lại sau 15–30 giây.'
        : 'Máy chủ Backend chưa khả dụng (trên bản xem trước Vercel, vui lòng kiểm tra trạng thái Backend hoặc chạy đầy đủ tại localhost).'
    );
    err.status = response.status || 503;
    throw err;
  }
  const csrf = await response.json();
  if (!csrf?.headerName || !csrf?.token) {
    const err = new Error('Không nhận được mã xác thực CSRF hợp lệ từ máy chủ.');
    err.status = 503;
    throw err;
  }
  return { headerName: csrf.headerName, token: csrf.token };
}
