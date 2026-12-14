import { api } from '@/lib/api';

// ---- AI-T033: Convert AI Itinerary -> Active Trip (0 Credit) ----

export async function applyAiItineraryToTrip(itineraryId, payload) {
  const res = await api(`/ai/itineraries/${encodeURIComponent(itineraryId)}/apply`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res?.data ?? res;
}

// ---- AI-T035: Real User Dashboard ----

export async function getDashboardSummary() {
  const res = await api('/dashboard/summary');
  return res?.data ?? res;
}

// ---- AI-T034: Trip Management CRUD ----

export async function listWorkspaceTrips({ filter = 'ALL', q = '' } = {}) {
  const params = new URLSearchParams();
  if (filter) params.set('filter', filter);
  if (q) params.set('q', q);
  const res = await api(`/trips/workspace?${params.toString()}`);
  return res?.data ?? [];
}

export async function createManualTrip(payload) {
  return api('/trips', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateTripMetadata(tripId, payload) {
  const res = await api(`/trips/${encodeURIComponent(tripId)}/metadata`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return res?.data ?? res;
}

export async function archiveTrip(tripId) {
  const res = await api(`/trips/${encodeURIComponent(tripId)}/archive`, { method: 'POST' });
  return res?.data ?? res;
}

export async function restoreTrip(tripId) {
  const res = await api(`/trips/${encodeURIComponent(tripId)}/restore`, { method: 'POST' });
  return res?.data ?? res;
}

export async function duplicateTrip(tripId) {
  const res = await api(`/trips/${encodeURIComponent(tripId)}/duplicate`, { method: 'POST' });
  return res?.data ?? res;
}

export async function deleteTrip(tripId) {
  return api(`/trips/${encodeURIComponent(tripId)}`, { method: 'DELETE' });
}

// ---- AI-T036: Real Trip Itinerary Management ----

export async function getTripItinerary(tripId) {
  const res = await api(`/trips/${encodeURIComponent(tripId)}/itinerary`);
  return res?.data ?? res;
}

export async function addTripActivity(tripId, dayNumber, payload) {
  const res = await api(`/trips/${encodeURIComponent(tripId)}/days/${encodeURIComponent(dayNumber)}/activities`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res?.data ?? res;
}

export async function updateTripActivity(tripId, activityId, payload) {
  const res = await api(`/trips/${encodeURIComponent(tripId)}/activities/${encodeURIComponent(activityId)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return res?.data ?? res;
}

export async function deleteTripActivity(tripId, activityId) {
  const res = await api(`/trips/${encodeURIComponent(tripId)}/activities/${encodeURIComponent(activityId)}`, {
    method: 'DELETE',
  });
  return res?.data ?? res;
}

// ---- AI-T037: Collaboration & Invitations ----

export async function listCollaborators(tripId) {
  const res = await api(`/trips/${encodeURIComponent(tripId)}/collaborators`);
  return res?.data ?? [];
}

export async function listInvitations(tripId) {
  const res = await api(`/trips/${encodeURIComponent(tripId)}/invitations`);
  return res?.data ?? [];
}

export async function createInvitation(tripId, payload) {
  const res = await api(`/trips/${encodeURIComponent(tripId)}/invitations`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res?.data ?? res;
}

export async function revokeInvitation(tripId, invitationId) {
  return api(`/trips/${encodeURIComponent(tripId)}/invitations/${encodeURIComponent(invitationId)}`, {
    method: 'DELETE',
  });
}

export async function acceptInvitation(inviteToken) {
  const res = await api('/trip-invitations/accept', {
    method: 'POST',
    body: JSON.stringify({ inviteToken }),
  });
  return res?.data ?? res;
}

export async function updateCollaboratorRole(tripId, collaboratorId, role) {
  const res = await api(`/trips/${encodeURIComponent(tripId)}/collaborators/${encodeURIComponent(collaboratorId)}`, {
    method: 'PATCH',
    body: JSON.stringify({ role }),
  });
  return res?.data ?? res;
}

export async function removeCollaborator(tripId, collaboratorId) {
  return api(`/trips/${encodeURIComponent(tripId)}/collaborators/${encodeURIComponent(collaboratorId)}`, {
    method: 'DELETE',
  });
}

export async function leaveTrip(tripId) {
  return api(`/trips/${encodeURIComponent(tripId)}/leave`, { method: 'POST' });
}

// ---- AI-T038: Read-Only Sharing ----

export async function createShareLink(tripId) {
  const res = await api(`/trips/${encodeURIComponent(tripId)}/share`, { method: 'POST' });
  return res?.data ?? res;
}

export async function revokeShareLink(tripId) {
  return api(`/trips/${encodeURIComponent(tripId)}/share`, { method: 'DELETE' });
}

export async function getPublicSharedTrip(shareToken) {
  const res = await api(`/public/trips/${encodeURIComponent(shareToken)}`);
  return res?.data ?? res;
}

// ---- AI-T039: Active Trip AI Suggestion (1 Credit) ----

export async function suggestActiveTripActivity(tripId, payload) {
  const res = await api(`/trips/${encodeURIComponent(tripId)}/ai/suggest-activity`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res?.data ?? res;
}
