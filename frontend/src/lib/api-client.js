/**
 * TripMate AI — Centralized HTTP API Client (JavaScript / ES Module)
 * Quản lý tập trung Base URL, Timeout, chuẩn hóa ApiResponse, lỗi HTTP/Mạng
 * và sẵn sàng mở rộng Authentication (Session/CSRF hoặc Bearer Token) cho các tuần tiếp theo.
 */

import { fetchCsrfHeader, isMutatingMethod, isSameOriginApiRequest } from '@/lib/csrf';

const DEFAULT_TIMEOUT_MS = 15000;

export function getApiBaseUrl() {
  // Ưu tiên relative URL (same-origin) để đi qua Next.js Rewrite Proxy (/api/* -> BACKEND_URL),
  // hỗ trợ đồng thời localhost và thiết bị khác trong mạng LAN cùng Session Cookie.
  return '';
}

export class ApiClientError extends Error {
  constructor({ message, status = 0, code = 'API_ERROR', errors = null, retryAfterSeconds = null, cause = null }) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
    this.errors = errors;
    this.retryAfterSeconds = retryAfterSeconds;
    if (cause) this.cause = cause;
  }
}

let authTokenProvider = null;

/**
 * Hook mở rộng cho Tuần 2+ (Authentication / JWT hoặc Session)
 */
export function setAuthTokenProvider(providerFn) {
  authTokenProvider = typeof providerFn === 'function' ? providerFn : null;
}

function buildUrl(endpoint, params) {
  const base = getApiBaseUrl();
  const normalizedPath = endpoint.startsWith('http')
    ? endpoint
    : `${base}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  if (!params || typeof params !== 'object') return normalizedPath;

  const url = new URL(normalizedPath, typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000');
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value));
    }
  });
  return url.toString();
}

export async function request(endpoint, options = {}) {
  const {
    method = 'GET',
    headers: customHeaders = {},
    body,
    params,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    credentials = 'include',
    ...rest
  } = options;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const headers = new Headers({
    Accept: 'application/json',
    ...customHeaders,
  });

  if (authTokenProvider) {
    const token = await authTokenProvider();
    if (token && !headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  let serializedBody = body;
  if (
    body !== undefined &&
    body !== null &&
    typeof body === 'object' &&
    !(body instanceof FormData) &&
    !(body instanceof URLSearchParams)
  ) {
    if (!headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    serializedBody = JSON.stringify(body);
  }

  const targetUrl = buildUrl(endpoint, params);
  const upperMethod = method.toUpperCase();

  try {
    // Attach Spring Security CSRF token ONLY for mutating same-origin TripMate `/api/*` requests.
    // Never auto-retry mutating requests that could duplicate writes/credits.
    if (isMutatingMethod(upperMethod) && isSameOriginApiRequest(targetUrl) && !headers.has('X-XSRF-TOKEN') && !headers.has('X-CSRF-TOKEN')) {
      const csrf = await fetchCsrfHeader();
      headers.set(csrf.headerName, csrf.token);
    }

    const response = await fetch(targetUrl, {
      method: upperMethod,
      headers,
      body: serializedBody,
      credentials: isSameOriginApiRequest(targetUrl) ? 'same-origin' : credentials,
      cache: 'no-store',
      signal: controller.signal,
      ...rest,
    });

    if (response.status === 204) {
      return { success: true, message: 'No Content', data: null };
    }

    const contentType = response.headers.get('content-type') || '';
    const payload = contentType.includes('application/json')
      ? await response.json().catch(() => null)
      : await response.text().catch(() => null);

    if (!response.ok) {
      const retryRaw = response.headers.get('Retry-After');
      const parsedRetry = retryRaw ? Number.parseInt(retryRaw, 10) : NaN;
      const retryAfterSeconds = Number.isFinite(parsedRetry) && parsedRetry > 0 ? parsedRetry : null;
      const isHtmlFallback =
        !contentType.includes('application/json') && [404, 500, 502, 503, 504].includes(response.status);
      const message =
        (payload && typeof payload === 'object' && (payload.message || payload.detail || payload.error)) ||
        (isHtmlFallback
          ? 'Máy chủ Backend chưa khả dụng (trên bản xem trước Vercel, vui lòng chạy hệ thống đầy đủ tại localhost).'
          : response.status === 429
          ? `Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau ${retryAfterSeconds || 60} giây.`
          : response.status === 401
          ? 'Chưa xác thực hoặc phiên làm việc đã hết hạn.'
          : response.status === 403
          ? 'Bạn không có quyền thực hiện thao tác này.'
          : response.status === 404
          ? 'Không tìm thấy tài nguyên yêu cầu.'
          : `Yêu cầu thất bại với mã HTTP ${response.status}.`);

      throw new ApiClientError({
        message,
        status: response.status,
        code: (payload && payload.code) || `HTTP_${response.status}`,
        errors: (payload && payload.errors) || null,
        retryAfterSeconds,
      });
    }

    return payload;
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw error;
    }
    if (error?.name === 'AbortError') {
      throw new ApiClientError({
        message: `Yêu cầu tới máy chủ quá thời gian chờ (${Math.round(timeoutMs / 1000)}s).`,
        status: 408,
        code: 'TIMEOUT_ERROR',
        cause: error,
      });
    }
    throw new ApiClientError({
      message: 'Không thể kết nối tới máy chủ TripMate API. Vui lòng kiểm tra kết nối mạng hoặc Backend.',
      status: 0,
      code: 'NETWORK_ERROR',
      cause: error,
    });
  } finally {
    clearTimeout(timeoutId);
  }
}

export const apiClient = {
  get: (endpoint, options = {}) => request(endpoint, { ...options, method: 'GET' }),
  post: (endpoint, body, options = {}) => request(endpoint, { ...options, method: 'POST', body }),
  put: (endpoint, body, options = {}) => request(endpoint, { ...options, method: 'PUT', body }),
  patch: (endpoint, body, options = {}) => request(endpoint, { ...options, method: 'PATCH', body }),
  delete: (endpoint, options = {}) => request(endpoint, { ...options, method: 'DELETE' }),
};

export default apiClient;
