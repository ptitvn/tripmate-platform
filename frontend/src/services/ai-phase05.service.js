import { api } from '@/lib/api';

// ---- AI-T042: Personal Travel Preference Profile ----

export async function getTravelPreferences() {
  const res = await api('/users/me/travel-preferences');
  return res?.data ?? res;
}

export async function saveTravelPreferences(payload) {
  const res = await api('/users/me/travel-preferences', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return res?.data ?? res;
}

export async function deleteTravelPreferences() {
  return api('/users/me/travel-preferences', { method: 'DELETE' });
}

// ---- AI-T044: Unified AI History ----

export async function listUnifiedAiHistory({ type = 'ALL', status = 'ALL', q = '' } = {}) {
  const params = new URLSearchParams();
  if (type) params.set('type', type);
  if (status) params.set('status', status);
  if (q) params.set('q', q);
  const res = await api(`/ai/history?${params.toString()}`);
  return res?.data ?? [];
}

export async function deleteAiHistoryItem(generationId) {
  return api(`/ai/history/${encodeURIComponent(generationId)}`, { method: 'DELETE' });
}

// ---- AI-T045/046/047: Credit Wallet, Ledger, Policy, Plans & Usage ----

export async function getCreditWallet() {
  const res = await api('/ai/credits');
  return res?.data ?? res;
}

export async function listCreditTransactions() {
  const res = await api('/ai/credits/transactions');
  return res?.data ?? [];
}

export async function getCreditPolicy() {
  const res = await api('/ai/credits/policy');
  return res?.data ?? res;
}

export async function getServicePlans() {
  const res = await api('/ai/plans');
  return res?.data ?? [];
}

export async function getMyAiUsage() {
  const res = await api('/ai/usage/me');
  return res?.data ?? res;
}

// ---- AI-T049: AI Quality Feedback ----

export async function submitAiFeedback(payload) {
  const res = await api('/ai/feedback', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res?.data ?? res;
}
