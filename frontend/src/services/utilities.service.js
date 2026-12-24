import { apiClient } from '@/lib/api-client';

export const CHECKLIST_CATEGORIES = [
  'Giấy tờ cá nhân',
  'Quần áo',
  'Đồ vệ sinh cá nhân',
  'Thiết bị điện tử',
  'Sạc và phụ kiện',
  'Đồ dùng y tế',
  'Đồ ăn và nước uống',
  'Đồ dùng trẻ em',
  'Đồ dùng ngoài trời',
  'Đồ dùng đi biển',
  'Đồ dùng thời tiết lạnh',
  'Vật dụng khác',
];

export const utilitiesService = {
  // Checklist (T073 & T074)
  getChecklist: (tripId, params = {}) => {
    const sp = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') sp.set(k, String(v));
    });
    const qs = sp.toString();
    return apiClient.get(`/api/trips/${tripId}/checklist${qs ? `?${qs}` : ''}`);
  },
  addChecklistItem: (tripId, body) => apiClient.post(`/api/trips/${tripId}/checklist/items`, body),
  updateChecklistItem: (tripId, itemId, body) =>
    apiClient.patch(`/api/trips/${tripId}/checklist/items/${itemId}`, body),
  toggleChecklistItem: (tripId, itemId) =>
    apiClient.post(`/api/trips/${tripId}/checklist/items/${itemId}/toggle`, {}),
  deleteChecklistItem: (tripId, itemId) =>
    apiClient.delete(`/api/trips/${tripId}/checklist/items/${itemId}`),
  copyChecklistFrom: (tripId, sourceTripId) =>
    apiClient.post(`/api/trips/${tripId}/checklist/copy-from/${sourceTripId}`, {}),
  generateAiChecklist: (tripId, body = {}) =>
    apiClient.post(`/api/trips/${tripId}/checklist/ai-suggestions`, body),
  applyAiChecklist: (tripId, body) =>
    apiClient.post(`/api/trips/${tripId}/checklist/apply-suggestions`, body),

  // Trip Tasks (T075)
  listTasks: (tripId, params = {}) => {
    const sp = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') sp.set(k, String(v));
    });
    const qs = sp.toString();
    return apiClient.get(`/api/trips/${tripId}/tasks${qs ? `?${qs}` : ''}`);
  },
  createTask: (tripId, body) => apiClient.post(`/api/trips/${tripId}/tasks`, body),
  updateTask: (tripId, taskId, body) => apiClient.patch(`/api/trips/${tripId}/tasks/${taskId}`, body),
  deleteTask: (tripId, taskId) => apiClient.delete(`/api/trips/${tripId}/tasks/${taskId}`),

  // Trip Notes (T076)
  listNotes: (tripId, params = {}) => {
    const sp = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') sp.set(k, String(v));
    });
    const qs = sp.toString();
    return apiClient.get(`/api/trips/${tripId}/notes${qs ? `?${qs}` : ''}`);
  },
  createNote: (tripId, body) => apiClient.post(`/api/trips/${tripId}/notes`, body),
  updateNote: (tripId, noteId, body) => apiClient.patch(`/api/trips/${tripId}/notes/${noteId}`, body),
  deleteNote: (tripId, noteId) => apiClient.delete(`/api/trips/${tripId}/notes/${noteId}`),

  // Export Preview (T078)
  getExportPreview: (tripId, includeSharedNotes = false) =>
    apiClient.get(`/api/trips/${tripId}/export/preview?includeSharedNotes=${includeSharedNotes}`),

  // Notifications (T077 + Phase 17.1H)
  listNotifications: () => apiClient.get('/api/notifications'),
  queryNotifications: (params = {}) => {
    const sp = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '' && v !== 'ALL') sp.set(k, String(v));
    });
    if (params.status) sp.set('status', String(params.status));
    const qs = sp.toString();
    return apiClient.get(`/api/notifications/feed${qs ? `?${qs}` : ''}`);
  },
  getUnreadCount: () => apiClient.get('/api/notifications/unread-count'),
  markNotificationRead: (id) => apiClient.patch(`/api/notifications/${id}/read`, {}),
  markNotificationUnread: (id) => apiClient.patch(`/api/notifications/${id}/unread`, {}),
  archiveNotification: (id) => apiClient.patch(`/api/notifications/${id}/archive`, {}),
  restoreNotification: (id) => apiClient.patch(`/api/notifications/${id}/restore`, {}),
  markAllNotificationsRead: () => apiClient.post('/api/notifications/read-all', {}),
  batchNotifications: (ids, action) => apiClient.post('/api/notifications/batch', { ids, action }),
  deleteNotification: (id) => apiClient.delete(`/api/notifications/${id}`),
  getNotificationPreferences: () => apiClient.get('/api/users/me/notification-preferences'),
  updateNotificationPreferences: (body) =>
    apiClient.put('/api/users/me/notification-preferences', body),
  resetNotificationPreferences: () => apiClient.post('/api/users/me/notification-preferences/reset', {}),

  // Community MVP (T079)
  listCommunityPosts: (params = {}) => {
    const sp = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') sp.set(k, String(v));
    });
    const qs = sp.toString();
    return apiClient.get(`/api/community/posts${qs ? `?${qs}` : ''}`);
  },
  getCommunityPost: (postId) => apiClient.get(`/api/community/posts/${postId}`),
  createCommunityPost: (body) => apiClient.post('/api/community/posts', body),
  deleteCommunityPost: (postId) => apiClient.delete(`/api/community/posts/${postId}`),
  saveCommunityPost: (postId) => apiClient.post(`/api/community/posts/${postId}/save`, {}),
  unsaveCommunityPost: (postId) => apiClient.delete(`/api/community/posts/${postId}/save`),
  copyCommunityTrip: (postId) => apiClient.post(`/api/community/posts/${postId}/copy-trip`, {}),
  reportCommunityPost: (postId, reason, category = 'OTHER') =>
    apiClient.post(`/api/community/posts/${postId}/report`, { reason, category }),
  listMyCommunityReports: () => apiClient.get('/api/community/posts/reports/my'),
};
