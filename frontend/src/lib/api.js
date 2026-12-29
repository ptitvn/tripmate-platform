import { fetchCsrfHeader, isMutatingMethod, isSameOriginApiRequest } from '@/lib/csrf';

export class ApiError extends Error {
  constructor(status, message, retryAfterSeconds = null, code = null) {
    super(message);
    this.status = status;
    this.retryAfterSeconds = retryAfterSeconds;
    this.code = code;
  }
}

export async function api(path, init = {}) {
  const headers = new Headers(init.headers);
  const method = (init.method || 'GET').toUpperCase();
  if (isMutatingMethod(method) && isSameOriginApiRequest(`/api${path}`)) {
    try {
      const csrf = await fetchCsrfHeader();
      headers.set(csrf.headerName, csrf.token);
    } catch (err) {
      throw new ApiError(err?.status || 503, err?.message || 'Không thể lấy mã CSRF.');
    }
  }
  if (typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const response = await fetch(`/api${path}`, { ...init, headers, credentials: 'same-origin', cache: 'no-store' });
  const responseType = response.headers.get('content-type') || '';
  if (!response.ok) {
    const retryRaw = response.headers.get('Retry-After');
    const parsedRetry = retryRaw ? Number.parseInt(retryRaw, 10) : NaN;
    const retryAfterSeconds = Number.isFinite(parsedRetry) && parsedRetry > 0 ? parsedRetry : null;
    const body = responseType.includes('application/json') ? await response.json().catch(() => ({})) : {};
    const rawText = !responseType.includes('application/json') ? await response.text().catch(() => '') : '';
    const isCorsRejection = response.status === 403 && rawText.includes('Invalid CORS request');
    const isGatewayDown = !responseType.includes('application/json') && [502, 503, 504].includes(response.status);
    const isHtmlFallback = !responseType.includes('application/json') && [404, 500].includes(response.status);
    throw new ApiError(
      response.status,
      body.message ||
        body.detail ||
        (isCorsRejection
          ? 'Máy chủ Backend chưa cấp phép origin của trang web này (CORS 403). Vui lòng đợi Backend cập nhật cấu hình.'
          : isGatewayDown
          ? 'Máy chủ Backend đang khởi động hoặc tạm thời chưa khả dụng. Vui lòng thử lại sau 15–30 giây.'
          : isHtmlFallback
          ? 'Máy chủ Backend chưa khả dụng (trên bản xem trước Vercel, vui lòng kiểm tra trạng thái Backend hoặc chạy đầy đủ tại localhost).'
          : response.status === 429
          ? `Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau ${retryAfterSeconds || 60} giây.`
          : response.status === 401
          ? 'Vui lòng đăng nhập.'
          : response.status === 403
          ? 'Phiên xác thực CSRF đã hết hạn hoặc bạn không có quyền thực hiện thao tác này. Vui lòng tải lại trang và thử lại.'
          : `Yêu cầu thất bại (${response.status}).`),
      retryAfterSeconds,
      body.code || null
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

export function register(name, email, password, termsAccepted = true, termsVersion = '2026-12') {
  return api('/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      termsAccepted: Boolean(termsAccepted),
      termsVersion,
    }),
  });
}

export function verifyEmail(token) {
  return api('/auth/verify-email', {
    method: 'POST',
    body: JSON.stringify({ token }),
  });
}

export function resendVerificationEmail(email) {
  return api('/auth/resend-verification', {
    method: 'POST',
    body: JSON.stringify({ email: email.trim().toLowerCase() }),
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
