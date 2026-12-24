import { apiClient } from '@/lib/api-client';

function toQueryString(params = {}) {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '' && v !== 'ALL') {
      sp.set(k, String(v));
    }
  });
  const qs = sp.toString();
  return qs ? `?${qs}` : '';
}

export const adminService = {
  // Dashboard
  getDashboardSummary: (days = 30) => apiClient.get(`/api/admin/dashboard/summary?days=${days}`),
  getUserGrowth: (days = 30) => apiClient.get(`/api/admin/dashboard/user-growth?days=${days}`),
  getAiUsageTrend: (days = 30) => apiClient.get(`/api/admin/dashboard/ai-usage?days=${days}`),

  // Users
  listUsers: (params = {}) => apiClient.get(`/api/admin/users${toQueryString(params)}`),
  getUser: (userId) => apiClient.get(`/api/admin/users/${userId}`),
  updateUserStatus: (userId, status, reason) =>
    apiClient.patch(`/api/admin/users/${userId}/status`, { status, reason }),
  getUserCreditTransactions: (userId) =>
    apiClient.get(`/api/admin/users/${userId}/credit-transactions`),

  // Destinations & Categories
  listDestinations: (params = {}) => apiClient.get(`/api/admin/destinations${toQueryString(params)}`),
  listDestinationsPage: (params = {}) => apiClient.get(`/api/admin/destinations/page${toQueryString(params)}`),
  createDestination: (body) => apiClient.post('/api/admin/destinations', body),
  updateDestination: (id, body) => apiClient.patch(`/api/admin/destinations/${id}`, body),
  deleteDestination: (id) => apiClient.delete(`/api/admin/destinations/${id}`),
  updateDestinationStatus: (id, status, reason) =>
    apiClient.patch(`/api/admin/destinations/${id}/status`, { status, reason }),
  updateDestinationVerification: (id, verificationStatus, sourceUrl, reason) =>
    apiClient.patch(`/api/admin/destinations/${id}/verification`, { verificationStatus, sourceUrl, reason }),
  listCategories: () => apiClient.get('/api/admin/categories'),
  createCategory: (body) => apiClient.post('/api/admin/categories', body),
  updateCategory: (id, body) => apiClient.patch(`/api/admin/categories/${id}`, body),

  // Community Moderation (Legacy + Phase 17.1C Full Queue & Workflow)
  listModerationReports: (status = '') =>
    apiClient.get(`/api/admin/community/reports${status ? `?status=${status}` : ''}`),
  decideModerationReport: (reportId, body) =>
    apiClient.patch(`/api/admin/community/reports/${reportId}`, body),
  getModerationStats: () => apiClient.get('/api/admin/community/moderation/stats'),
  getModerationQueue: (params = {}) =>
    apiClient.get(`/api/admin/community/moderation/queue${toQueryString(params)}`),
  getModerationPostDetail: (postId) =>
    apiClient.get(`/api/admin/community/moderation/posts/${postId}`),
  executeModerationAction: (postId, body) =>
    apiClient.post(`/api/admin/community/moderation/posts/${postId}/actions`, body),

  // AI Config & Usage
  getAiConfig: () => apiClient.get('/api/admin/ai/configuration'),
  patchAiConfig: (body) => apiClient.patch('/api/admin/ai/configuration', body),
  getAiUsageSummary: (days = 30) => apiClient.get(`/api/admin/ai/usage/summary?days=${days}`),

  // Credit Management
  getCreditOverview: () => apiClient.get('/api/admin/ai/credits/overview'),
  listCreditTransactions: (params = {}) =>
    apiClient.get(`/api/admin/ai/credits/transactions${toQueryString(params)}`),
  adjustCredits: (body) => apiClient.post('/api/admin/ai/credits/adjustments', body),

  // System Health & Audit Log
  getSystemHealth: () => apiClient.get('/api/admin/system/health'),
  listAuditLogs: (actionType = '') =>
    apiClient.get(`/api/admin/audit-logs${actionType ? `?actionType=${actionType}` : ''}`),
  listAuditLogsPage: (params = {}) =>
    apiClient.get(`/api/admin/audit-logs/page${toQueryString(params)}`),
  // Phase 17.1H: Admin Notification Campaigns
  listNotificationCampaigns: () => apiClient.get('/api/admin/notifications/campaigns'),
  createNotificationCampaign: (body) => apiClient.post('/api/admin/notifications/campaigns', body),
  sendNotificationCampaign: (id) => apiClient.post(`/api/admin/notifications/campaigns/${id}/send`, {}),
  cancelNotificationCampaign: (id) => apiClient.post(`/api/admin/notifications/campaigns/${id}/cancel`, {}),
};
