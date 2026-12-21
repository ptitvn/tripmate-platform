import { api } from '@/lib/api';

const SESSION_KEY_STORAGE = 'tripmate_analytics_sid_v1';
export const ANALYTICS_CONSENT_KEY = 'tripmate_analytics_consent_v1';

export function isLocalOrAutomatedEnv() {
  if (typeof window === 'undefined') return true;
  const host = window.location.hostname || '';
  if (host === 'localhost' || host === '127.0.0.1' || host.endsWith('.local')) return true;
  if (typeof navigator !== 'undefined' && navigator.webdriver) return true;
  return false;
}

export function getStoredAnalyticsConsent() {
  if (typeof window === 'undefined') return 'UNSET';
  try {
    const val = window.localStorage.getItem(ANALYTICS_CONSENT_KEY);
    return val === 'GRANTED' || val === 'DENIED' ? val : 'UNSET';
  } catch {
    return 'UNSET';
  }
}

export function setStoredAnalyticsConsent(consent) {
  if (typeof window === 'undefined') return;
  try {
    const normalized = consent === 'GRANTED' ? 'GRANTED' : consent === 'DENIED' ? 'DENIED' : 'UNSET';
    window.localStorage.setItem(ANALYTICS_CONSENT_KEY, normalized);
    window.dispatchEvent(new CustomEvent('tripmate:consent-changed', { detail: normalized }));
  } catch {
    // ignore storage errors
  }
}

export function hasAnalyticsConsent(user = null) {
  if (user?.analyticsConsent === 'GRANTED') return true;
  if (user?.analyticsConsent === 'DENIED') return false;
  return getStoredAnalyticsConsent() === 'GRANTED';
}

export function getAnalyticsSessionKey() {
  if (typeof window === 'undefined') return 'ssr';
  try {
    let sid = window.sessionStorage.getItem(SESSION_KEY_STORAGE);
    if (!sid) {
      sid = `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
      window.sessionStorage.setItem(SESSION_KEY_STORAGE, sid);
    }
    return sid;
  } catch {
    return 'anon';
  }
}

/**
 * Ghi nhận sự kiện nghiệp vụ không chứa PII (không gửi email, tên, SĐT, nội dung tìm kiếm hay lịch trình cá nhân).
 * Mặc định CHỈ gửi sang GA4 khi người dùng đã đồng ý rõ ràng (consent = GRANTED).
 */
export function trackEvent(eventName, { targetKey = null, routePath = null, user = null } = {}) {
  if (typeof window === 'undefined' || !eventName) return;

  const cleanRoute = (routePath || window.location.pathname || '/').split(/[?#]/)[0];
  const env = isLocalOrAutomatedEnv() ? 'local' : 'production';

  // 1. Chỉ gửi Analytics nội bộ khi có consent hoặc chỉ ghi sự kiện functional tối thiểu
  if (hasAnalyticsConsent(user)) {
    api('/analytics/events', {
      method: 'POST',
      body: JSON.stringify({
        eventName,
        sessionKey: getAnalyticsSessionKey(),
        routePath: cleanRoute,
        targetKey: targetKey ? String(targetKey).slice(0, 100) : null,
        environment: env,
      }),
    }).catch(() => {});
  }

  // 2. Gửi sang GA4 CHỈ khi có consent, đã bật hợp lệ và không phải localhost/automated test
  if (hasAnalyticsConsent(user) && !isLocalOrAutomatedEnv() && typeof window.gtag === 'function') {
    window.gtag('event', eventName, {
      page_path: cleanRoute,
      ...(targetKey ? { item_id: String(targetKey).slice(0, 80) } : {}),
    });
  }
}

export function sendActiveHeartbeat() {
  if (typeof window === 'undefined') return;
  if (document.visibilityState !== 'visible') return;
  api('/analytics/heartbeat', { method: 'POST' }).catch(() => {});
}
