import { api } from '@/lib/api';

export async function getBillingConfig() {
  const res = await api('/billing/config');
  return res?.data ?? { sandboxEnabled: false, maxPaidOrdersPerDay: 5 };
}

export async function listCreditPackages() {
  const res = await api('/billing/packages');
  return res?.data ?? [];
}

export async function createSandboxOrder({ packageCode, paymentMethod = 'SANDBOX_QR', idempotencyKey }) {
  const res = await api('/billing/orders', {
    method: 'POST',
    body: JSON.stringify({ packageCode, paymentMethod, idempotencyKey }),
  });
  return res?.data ?? res;
}

export async function confirmSandboxOrder(orderCode, { outcome, signatureHash }) {
  const res = await api(`/billing/orders/${encodeURIComponent(orderCode)}/sandbox-confirm`, {
    method: 'POST',
    body: JSON.stringify({ outcome, signatureHash }),
  });
  return res?.data ?? res;
}

export async function listMyOrders() {
  const res = await api('/billing/orders');
  return res?.data ?? [];
}

export async function adminGetBillingSummary({ status = 'ALL', q = '' } = {}) {
  const params = new URLSearchParams();
  if (status) params.set('status', status);
  if (q) params.set('q', q);
  const res = await api(`/admin/billing/orders?${params.toString()}`);
  return res?.data ?? res;
}

export async function adminToggleCreditPackage(code, active) {
  const res = await api(`/admin/billing/packages/${encodeURIComponent(code)}`, {
    method: 'PATCH',
    body: JSON.stringify({ active }),
  });
  return res?.data ?? res;
}
