import { apiClient } from '@/lib/api-client';

export const adminService = {
  // Dashboard
  getDashboardSummary: (days = 30) => apiClient.get(`/api/admin/dashboard/summary?days=${days}`),
  getUserGrowth: (days = 30) => apiClient.get(`/api/admin/dashboard/user-growth?days=${days}`),
  getAiUsageTrend: (days = 30) => apiClient.get(`/api/admin/dashboard/ai-usage?days=${days}`),

  // Users
  listUsers: (params = {}) => {
    const sp = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') sp.set(k, String(v));
    });
    const qs = sp.toString();
    return apiClient.get(`/api/admin/users${qs ? `?${qs}` : ''}`);
  },
  updateUserStatus: (userId, status, reason) =>
    apiClient.patch(`/api/admin/users/${userId}/status`, { status, reason }),

  // Destinations & Categories
  listDestinations: (params = {}) => {
    const sp = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') sp.set(k, String(v));
    });
    const qs = sp.toString();
    return apiClient.get(`/api/admin/destinations${qs ? `?${qs}` : ''}`);
  },
  createDestination: (body) => apiClient.post('/api/admin/destinations', body),
  updateDestinationStatus: (id, status, reason) =>
    apiClient.patch(`/api/admin/destinations/${id}/status`, { status, reason }),
  updateDestinationVerification: (id, verificationStatus, sourceUrl, reason) =>
    apiClient.patch(`/api/admin/destinations/${id}/verification`, { verificationStatus, sourceUrl, reason }),
  listCategories: () => apiClient.get('/api/admin/categories'),

  // Community Moderation
  listModerationReports: (status = '') =>
    apiClient.get(`/api/admin/community/reports${status ? `?status=${status}` : ''}`),
  decideModerationReport: (reportId, body) =>
    apiClient.patch(`/api/admin/community/reports/${reportId}`, body),

  // AI Config, Usage & Credits
  getAiConfig: () => apiClient.get('/api/admin/ai/configuration'),
  patchAiConfig: (body) => apiClient.patch('/api/admin/ai/configuration', body),
  getAiUsageSummary: (days = 30) => apiClient.get(`/api/admin/ai/usage/summary?days=${days}`),
  adjustCredits: (body) => apiClient.post('/api/admin/ai/credits/adjustments', body),

  // Health & Audit Log
  getSystemHealth: () => apiClient.get('/api/admin/system/health'),
  listAuditLogs: (actionType = '') =>
    apiClient.get(`/api/admin/audit-logs${actionType ? `?actionType=${actionType}` : ''}`),
};
