export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export async function api(path, init = {}) {
  const headers = new Headers(init.headers);
  const method = (init.method || 'GET').toUpperCase();
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const response = await fetch('/api/auth/csrf', { credentials: 'same-origin', cache: 'no-store' });
    const contentType = response.headers.get('content-type') || '';
    if (!response.ok || !contentType.includes('application/json')) {
      throw new ApiError(
        response.status || 503,
        'Máy chủ Backend chưa khả dụng (trên bản xem trước Vercel, vui lòng chạy hệ thống đầy đủ tại localhost).'
      );
    }
    const csrf = await response.json();
    headers.set(csrf.headerName, csrf.token);
  }
  if (typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const response = await fetch(`/api${path}`, { ...init, headers, credentials: 'same-origin', cache: 'no-store' });
  const responseType = response.headers.get('content-type') || '';
  if (!response.ok) {
    const body = responseType.includes('application/json') ? await response.json().catch(() => ({})) : {};
    const isHtmlFallback = !responseType.includes('application/json') && [404, 500, 502, 503, 504].includes(response.status);
    throw new ApiError(
      response.status,
      body.message ||
        body.detail ||
        (isHtmlFallback
          ? 'Máy chủ Backend chưa khả dụng (trên bản xem trước Vercel, vui lòng chạy hệ thống đầy đủ tại localhost).'
          : response.status === 401
          ? 'Vui lòng đăng nhập.'
          : `Yêu cầu thất bại (${response.status}).`)
    );
  }
  if (response.status === 204) return null;
  if (!responseType.includes('application/json')) {
    throw new ApiError(503, 'Phản hồi từ máy chủ không đúng định dạng JSON. Vui lòng kiểm tra kết nối Backend.');
  }
  return response.json();
}

export function login(email, password, rememberMe = false) {
  const params = new URLSearchParams({
    username: email.trim().toLowerCase(),
    password,
  });
  if (rememberMe) params.set('rememberMe', 'true');
  return api('/auth/login', {
    method: 'POST',
    body: params,
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });
}

export function register(name, email, password) {
  return api('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name: name.trim(), email: email.trim().toLowerCase(), password }),
  });
}

export function logout() {
  return api('/auth/logout', { method: 'POST' });
}

export function getAuthProviders() {
  return api('/auth/providers');
}

export function linkGoogleAccount(token, password) {
  return api('/auth/oauth/link', {
    method: 'POST',
    body: JSON.stringify({ token, password }),
  });
}

export function requestPasswordReset(email) {
  return api('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email: email.trim().toLowerCase() }),
  });
}

export function confirmPasswordReset(token, newPassword) {
  return api('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ token, newPassword }),
  });
}

export const money = n =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n ?? 0);

export const errorText = e =>
  e instanceof Error ? e.message : 'Có lỗi xảy ra. Vui lòng thử lại.';

export function viDate(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  return iso.split('-').reverse().join('/');
}

export function addDaysIso(iso, days) {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function tripDays(startDate, endDate) {
  const out = [];
  for (let d = startDate; d <= endDate && out.length < 31; d = addDaysIso(d, 1)) {
    out.push(d);
  }
  return out;
}

export function mapSearchUrl(place) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;
}
