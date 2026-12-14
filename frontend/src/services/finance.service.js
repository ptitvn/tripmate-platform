import { apiClient } from '@/lib/api-client';

export const FINANCE_CATEGORIES = [
  { code: 'TRANSPORTATION', label: 'Di chuyển' },
  { code: 'ACCOMMODATION', label: 'Lưu trú' },
  { code: 'FOOD', label: 'Ăn uống' },
  { code: 'ATTRACTION', label: 'Tham quan' },
  { code: 'ENTERTAINMENT', label: 'Giải trí' },
  { code: 'SHOPPING', label: 'Mua sắm' },
  { code: 'HEALTH', label: 'Y tế' },
  { code: 'OTHER', label: 'Khác' },
];

export const SPLIT_METHODS = [
  { code: 'EQUAL', label: 'Chia đều' },
  { code: 'EXACT_AMOUNT', label: 'Số tiền cụ thể' },
  { code: 'PERCENTAGE', label: 'Theo phần trăm (%)' },
  { code: 'SHARES', label: 'Theo số phần' },
];

export const PAYMENT_METHODS = [
  { code: 'BANK_TRANSFER', label: 'Chuyển khoản ngân hàng' },
  { code: 'CASH', label: 'Tiền mặt' },
  { code: 'E_WALLET', label: 'Ví điện tử' },
  { code: 'OTHER', label: 'Khác' },
];

export function formatVnd(amount) {
  const num = Number(amount || 0);
  const sign = num < 0 ? '-' : '';
  return `${sign}${Math.abs(Math.round(num)).toLocaleString('vi-VN')} ₫`;
}

export function categoryLabel(code) {
  return FINANCE_CATEGORIES.find((c) => c.code === code)?.label || code;
}

export function splitMethodLabel(code) {
  return SPLIT_METHODS.find((m) => m.code === code)?.label || code;
}

export function paymentMethodLabel(code) {
  return PAYMENT_METHODS.find((m) => m.code === code)?.label || code;
}

export const financeService = {
  // Budget
  getBudget: (tripId) => apiClient.get(`/api/trips/${tripId}/budget`),
  updateBudget: (tripId, body) => apiClient.put(`/api/trips/${tripId}/budget`, body),
  getBudgetSummary: (tripId) => apiClient.get(`/api/trips/${tripId}/budget/summary`),
  updateAllocations: (tripId, allocations) =>
    apiClient.put(`/api/trips/${tripId}/budget/allocations`, { allocations }),

  // Expenses & Splitting
  listExpenses: (tripId, params = {}) => {
    const sp = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') sp.set(k, String(v));
    });
    const qs = sp.toString();
    return apiClient.get(`/api/trips/${tripId}/finance/expenses${qs ? `?${qs}` : ''}`);
  },
  createExpense: (tripId, body) => apiClient.post(`/api/trips/${tripId}/finance/expenses`, body),
  updateExpense: (tripId, expenseId, body) =>
    apiClient.patch(`/api/trips/${tripId}/finance/expenses/${expenseId}`, body),
  cancelExpense: (tripId, expenseId) =>
    apiClient.delete(`/api/trips/${tripId}/finance/expenses/${expenseId}`),
  getExpenseSummary: (tripId) => apiClient.get(`/api/trips/${tripId}/finance/expenses/summary`),
  previewSplit: (tripId, body) =>
    apiClient.post(`/api/trips/${tripId}/finance/expenses/preview-split`, body),
  exportCsvUrl: (tripId) => `/api/trips/${tripId}/finance/expenses/export.csv`,

  // Balances & Settlements
  getBalances: (tripId) => apiClient.get(`/api/trips/${tripId}/finance/balances`),
  listSettlements: (tripId) => apiClient.get(`/api/trips/${tripId}/finance/settlements`),
  createSettlement: (tripId, body) =>
    apiClient.post(`/api/trips/${tripId}/finance/settlements`, body),
  confirmSettlement: (tripId, settlementId) =>
    apiClient.post(`/api/trips/${tripId}/finance/settlements/${settlementId}/confirm`, {}),
  rejectSettlement: (tripId, settlementId) =>
    apiClient.post(`/api/trips/${tripId}/finance/settlements/${settlementId}/reject`, {}),
  cancelSettlement: (tripId, settlementId) =>
    apiClient.post(`/api/trips/${tripId}/finance/settlements/${settlementId}/cancel`, {}),

  // AI Financial Context (0 Credit)
  getAiFinancialContext: (tripId) => apiClient.get(`/api/trips/${tripId}/finance/ai-context`),
};
