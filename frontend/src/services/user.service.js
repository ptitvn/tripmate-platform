import { api } from '@/lib/api';

export async function getMyProfile() {
  const res = await api('/users/me');
  return res?.data ?? res;
}

export async function updateMyProfile(payload) {
  const res = await api('/users/me', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return res?.data ?? res;
}

export async function changeMyPassword({ currentPassword, newPassword }) {
  const res = await api('/users/me/password', {
    method: 'POST',
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  return res;
}

export async function updateAnalyticsConsent(consent) {
  const res = await api('/users/me/analytics-consent', {
    method: 'PATCH',
    body: JSON.stringify({ consent }),
  });
  return res?.data ?? res;
}

export async function exportMyData() {
  const res = await api('/users/me/export');
  return res?.data ?? res;
}

export async function deleteMyAccount({ confirmPassword = '', confirmPhrase = '' }) {
  const res = await api('/users/me/delete', {
    method: 'POST',
    body: JSON.stringify({ confirmPassword, confirmPhrase }),
  });
  return res;
}
