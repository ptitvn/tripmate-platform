import { api } from '@/lib/api';

export async function getAiQuota() {
  const res = await api('/ai/quota');
  return res?.data ?? res;
}

export async function listAiHistory() {
  const res = await api('/ai/options');
  return res?.data ?? [];
}

export async function getAiGeneration(generationId) {
  const res = await api(`/ai/options/${encodeURIComponent(generationId)}`);
  return res?.data ?? res;
}

export async function generateAiOptions(payload) {
  const res = await api('/ai/options', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res?.data ?? res;
}

export async function selectAiOption(generationId, optionId) {
  const res = await api(`/ai/options/${encodeURIComponent(generationId)}/select`, {
    method: 'PATCH',
    body: JSON.stringify({ optionId }),
  });
  return res?.data ?? res;
}

export async function generateDetailedItinerary({ generationId, optionId, idempotencyKey, regenerate = false }) {
  const res = await api('/ai/itineraries', {
    method: 'POST',
    body: JSON.stringify({ generationId, optionId, idempotencyKey, regenerate }),
  });
  return res?.data ?? res;
}

export async function listAiItineraries() {
  const res = await api('/ai/itineraries');
  return res?.data ?? [];
}

export async function getAiItinerary(itineraryId) {
  const res = await api(`/ai/itineraries/${encodeURIComponent(itineraryId)}`);
  return res?.data ?? res;
}

export async function listGenerationItineraries(generationId) {
  const res = await api(`/ai/generations/${encodeURIComponent(generationId)}/itineraries`);
  return res?.data ?? [];
}

// ---- Phase 03: Manual Customization, Reorder, Mix & Match (0 Credit) ----

export async function addItineraryActivity(itineraryId, payload) {
  const res = await api(`/ai/itineraries/${encodeURIComponent(itineraryId)}/activities`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res?.data ?? res;
}

export async function updateItineraryActivity(itineraryId, activityId, payload) {
  const res = await api(
    `/ai/itineraries/${encodeURIComponent(itineraryId)}/activities/${encodeURIComponent(activityId)}`,
    { method: 'PATCH', body: JSON.stringify(payload) }
  );
  return res?.data ?? res;
}

export async function deleteItineraryActivity(itineraryId, activityId, expectedVersion) {
  const qs = expectedVersion != null ? `?expectedVersion=${encodeURIComponent(expectedVersion)}` : '';
  const res = await api(
    `/ai/itineraries/${encodeURIComponent(itineraryId)}/activities/${encodeURIComponent(activityId)}${qs}`,
    { method: 'DELETE' }
  );
  return res?.data ?? res;
}

export async function reorderItineraryActivity(itineraryId, payload) {
  const res = await api(`/ai/itineraries/${encodeURIComponent(itineraryId)}/reorder`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res?.data ?? res;
}

export async function mixAndMatchActivity(itineraryId, payload) {
  const res = await api(`/ai/itineraries/${encodeURIComponent(itineraryId)}/mix-match`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res?.data ?? res;
}

// ---- Phase 03: AI Proposals (1 Credit) & Apply (0 Credit) ----

export async function proposeActivityReplacement(itineraryId, activityId, payload) {
  const res = await api(
    `/ai/itineraries/${encodeURIComponent(itineraryId)}/activities/${encodeURIComponent(activityId)}/suggestions`,
    { method: 'POST', body: JSON.stringify(payload) }
  );
  return res?.data ?? res;
}

export async function applyActivitySuggestion(itineraryId, activityId, payload) {
  const res = await api(
    `/ai/itineraries/${encodeURIComponent(itineraryId)}/activities/${encodeURIComponent(activityId)}/apply-suggestion`,
    { method: 'POST', body: JSON.stringify(payload) }
  );
  return res?.data ?? res;
}

export async function proposeDayRegeneration(itineraryId, dayNumber, payload) {
  const res = await api(
    `/ai/itineraries/${encodeURIComponent(itineraryId)}/days/${encodeURIComponent(dayNumber)}/regenerate`,
    { method: 'POST', body: JSON.stringify(payload) }
  );
  return res?.data ?? res;
}

export async function applyDayRegeneration(itineraryId, dayNumber, payload) {
  const res = await api(
    `/ai/itineraries/${encodeURIComponent(itineraryId)}/days/${encodeURIComponent(dayNumber)}/apply-regeneration`,
    { method: 'POST', body: JSON.stringify(payload) }
  );
  return res?.data ?? res;
}

export async function proposeNaturalLanguageAdjustment(itineraryId, payload) {
  const res = await api(`/ai/itineraries/${encodeURIComponent(itineraryId)}/adjustments`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res?.data ?? res;
}

export async function applyNaturalLanguageAdjustment(itineraryId, proposalId, expectedVersion) {
  const res = await api(
    `/ai/itineraries/${encodeURIComponent(itineraryId)}/adjustments/${encodeURIComponent(proposalId)}/apply`,
    { method: 'POST', body: JSON.stringify({ expectedVersion }) }
  );
  return res?.data ?? res;
}

// ---- Phase 03: Versioning / Undo / Redo (0 Credit) ----

export async function listItineraryVersions(itineraryId) {
  const res = await api(`/ai/itineraries/${encodeURIComponent(itineraryId)}/versions`);
  return res?.data ?? [];
}

export async function restoreItineraryVersion(itineraryId, versionNumber) {
  const res = await api(
    `/ai/itineraries/${encodeURIComponent(itineraryId)}/versions/${encodeURIComponent(versionNumber)}/restore`,
    { method: 'POST' }
  );
  return res?.data ?? res;
}

// ---- Conversational AI Assistant for 3-Option Refinement ----

export async function loadOptionChatWorkspace(generationId) {
  const res = await api(`/ai/options/${encodeURIComponent(generationId)}/chat`);
  return res?.data ?? res;
}

export async function sendOptionChatMessage(generationId, payload) {
  const res = await api(`/ai/options/${encodeURIComponent(generationId)}/chat/messages`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res?.data ?? res;
}

export async function applyOptionChatProposal(generationId, proposalId, payload) {
  const res = await api(
    `/ai/options/${encodeURIComponent(generationId)}/chat/proposals/${encodeURIComponent(proposalId)}/apply`,
    { method: 'POST', body: JSON.stringify(payload) }
  );
  return res?.data ?? res;
}

export async function discardOptionChatProposal(generationId, proposalId) {
  const res = await api(
    `/ai/options/${encodeURIComponent(generationId)}/chat/proposals/${encodeURIComponent(proposalId)}/discard`,
    { method: 'POST' }
  );
  return res?.data ?? res;
}

export async function undoOptionChatApply(generationId, payload) {
  const res = await api(`/ai/options/${encodeURIComponent(generationId)}/chat/undo`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res?.data ?? res;
}

export async function clearOptionChatHistory(generationId) {
  const res = await api(`/ai/options/${encodeURIComponent(generationId)}/chat`, {
    method: 'DELETE',
  });
  return res?.data ?? res;
}

export async function restoreOriginalAiOption(generationId, optionId) {
  const res = await api(
    `/ai/options/${encodeURIComponent(generationId)}/options/${encodeURIComponent(optionId)}/restore-original`,
    { method: 'POST' }
  );
  return res?.data ?? res;
}

// ---- Phase 10: Global AI Assistant (Cross-Site Unified Chat) ----

export async function getPublicAssistantGuide() {
  const res = await api('/ai/assistant/public-guide');
  return res?.data ?? res;
}

export async function askPublicAssistantGuide(payload) {
  const res = await api('/ai/assistant/public-guide/ask', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res?.data ?? res;
}

export async function loadGlobalAssistantWorkspace() {
  const res = await api('/ai/assistant/conversations');
  return res?.data ?? res;
}

export async function createGlobalAssistantConversation(payload = {}) {
  const res = await api('/ai/assistant/conversations', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res?.data ?? res;
}

export async function getGlobalAssistantConversation(conversationId) {
  const res = await api(`/ai/assistant/conversations/${encodeURIComponent(conversationId)}`);
  return res?.data ?? res;
}

export async function renameGlobalAssistantConversation(conversationId, title) {
  const res = await api(`/ai/assistant/conversations/${encodeURIComponent(conversationId)}`, {
    method: 'PATCH',
    body: JSON.stringify({ title }),
  });
  return res?.data ?? res;
}

export async function deleteGlobalAssistantConversation(conversationId) {
  const res = await api(`/ai/assistant/conversations/${encodeURIComponent(conversationId)}`, {
    method: 'DELETE',
  });
  return res?.data ?? res;
}

export async function sendGlobalAssistantMessage(payload) {
  const res = await api('/ai/assistant/messages', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res?.data ?? res;
}

export async function listAssistantContextTrips() {
  const res = await api('/ai/assistant/context-trips');
  return res?.data ?? [];
}

// ---- Phase 12: Confirmed AI Actions (Confirm / Cancel / Undo — 0 Gemini call, 0 Credit) ----

export async function confirmAiActionProposal(proposalId, payload) {
  const res = await api(`/ai/assistant/actions/${encodeURIComponent(proposalId)}/confirm`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res?.data ?? res;
}

export async function cancelAiActionProposal(proposalId) {
  const res = await api(`/ai/assistant/actions/${encodeURIComponent(proposalId)}/cancel`, {
    method: 'POST',
  });
  return res?.data ?? res;
}

export async function undoAiActionProposal(proposalId) {
  const res = await api(`/ai/assistant/actions/${encodeURIComponent(proposalId)}/undo`, {
    method: 'POST',
  });
  return res?.data ?? res;
}
