import apiClient from '@/lib/api-client';

/**
 * Kiểm tra trạng thái hoạt động Backend & Database qua Next.js Same-Origin Rewrite Proxy:
 * Browser -> GET /api/health -> Next.js Rewrite -> BACKEND_URL/api/health -> DB Probe
 */
export async function checkSystemHealth(options = {}) {
  return apiClient.get('/api/health', {
    timeoutMs: 6000,
    ...options,
  });
}
