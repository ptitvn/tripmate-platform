'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ApiError, errorText, money } from '@/lib/api';
import AiActionCard from './AiActionCard';
import {
  applyOptionChatProposal,
  askPublicAssistantGuide,
  clearOptionChatHistory,
  createGlobalAssistantConversation,
  deleteGlobalAssistantConversation,
  discardOptionChatProposal,
  getGlobalAssistantConversation,
  getPublicAssistantGuide,
  listAssistantContextTrips,
  loadGlobalAssistantWorkspace,
  loadOptionChatWorkspace,
  sendGlobalAssistantMessage,
  sendOptionChatMessage,
  undoOptionChatApply,
} from '@/services/ai-planner.service';
import './TripMateChat.css';

function createRequestId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `chat-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

const EMPTY_THREAD = {
  history: [],
  input: '',
  pending: null,
  undoToken: null,
  activeConstraints: [],
  working: null,
  error: null,
};

function getPageAwareStarter(pathname, isGuest, currentTripId) {
  if (isGuest) {
    return {
      role: 'assistant',
      reply:
        'Xin chào! Mình là Trợ lý TripMate AI. Bạn có thể xem hướng dẫn sử dụng website ngay tại đây (miễn phí). Để trò chuyện tự do với Gemini AI, dịch ngoại ngữ hoặc lưu lịch sử trò chuyện, hãy đăng nhập tài khoản nhé.',
      suggestions: [
        'Mời bạn vào nhóm ở đâu?',
        'Cách lập lịch trình bằng AI Travel Planner?',
        'Cách tìm chỗ ở theo ngân sách?',
      ],
    };
  }
  if (pathname?.startsWith('/app/map') || pathname === '/map') {
    return {
      role: 'assistant',
      reply: 'Mình đang đồng hành cùng bạn tại Bản đồ du lịch. Bạn muốn hỏi cách thêm điểm vào lịch trình, lên ý tưởng đi chơi cuối tuần hay hỏi bất kỳ điều gì khác?',
      suggestions: [
        'Cách thêm điểm từ Bản đồ vào lịch trình?',
        'Mình muốn đi chơi cuối tuần, thích chỗ yên tĩnh',
        'Dịch câu cảm ơn sang tiếng Nhật',
      ],
    };
  }
  if (pathname?.startsWith('/app/stays') || pathname === '/stays') {
    return {
      role: 'assistant',
      reply: 'Mình đang đồng hành cùng bạn tại trang Tìm chỗ ở. Bạn cần hướng dẫn tìm phòng theo ngân sách hay hỏi thêm mẹo chọn lưu trú?',
      suggestions: [
        'Cách tìm chỗ ở theo ngân sách?',
        'Mẹo chọn homestay yên tĩnh khi đi nhóm nhỏ',
        'Mời bạn vào nhóm ở đâu?',
      ],
    };
  }
  if (currentTripId) {
    return {
      role: 'assistant',
      reply: 'Mình đang đọc ngữ cảnh chuyến đi hiện tại. Bạn có thể hỏi ngay số tiền còn lại, lịch trình ngày mai, checklist còn thiếu, công nợ hoặc nhờ phân tích chi tiêu (bạn cũng có thể chuyển sang "Hỏi chung" bất cứ lúc nào).',
      suggestions: [
        'Còn bao nhiêu tiền?',
        'Ngày mai có lịch gì?',
        'Checklist còn thiếu gì?',
        'Phân tích chi tiêu chuyến này',
      ],
    };
  }
  if (pathname?.startsWith('/app/budget') || pathname?.startsWith('/app/split')) {
    return {
      role: 'assistant',
      reply: 'Bạn cần hướng dẫn chia tiền nhóm, quản lý ngân sách hay hỏi thêm câu hỏi du lịch nào khác?',
      suggestions: [
        'Chia tiền nhóm và quản lý ngân sách ở đâu?',
        'Mẹo tối ưu chi phí cho chuyến đi nhóm 4 người',
        'Mời bạn vào nhóm ở đâu?',
      ],
    };
  }
  return {
    role: 'assistant',
    reply: 'Chào bạn! Mình là Trợ lý TripMate AI. Bạn có thể hỏi cách dùng website, lên ý tưởng du lịch, dịch câu ngoại ngữ hoặc hỏi kiến thức phổ thông ngay tại đây.',
    suggestions: [
      'Mình muốn đi chơi cuối tuần, thích chỗ yên tĩnh',
      'Dịch câu cảm ơn sang tiếng Nhật',
      'Mời bạn vào nhóm ở đâu?',
    ],
  };
}

function buildPlannerWelcome(scope, generation) {
  const options = [...(generation?.options || []), ...(generation?.customOptions || [])];
  if (scope === 'all') {
    return {
      role: 'assistant',
      reply: `Mình đang xem cả 3 phương án cho chuyến đi ${generation?.destination || ''} (${generation?.durationDays || ''} ngày, ${generation?.travelerCount || ''} người). Bạn muốn so sánh nhanh, ghép điểm hay của các phương án, hay nhờ mình gợi ý một hướng khác?`,
      suggestions: [
        'Phương án nào ít phải di chuyển nhất?',
        'So sánh tổng chi phí của 3 phương án',
        'Ghép ngày đầu của phương án 1 với ngày sau của phương án 3',
        'Mình thích không gian yên tĩnh, gợi ý hướng khác ít đông hơn',
      ],
    };
  }
  const idx = (generation?.options || []).findIndex(o => o.optionId === scope);
  const opt = options.find(o => o.optionId === scope);
  const label = idx >= 0 ? `Phương án ${idx + 1}: ${opt?.title || scope}` : opt?.title || scope;
  return {
    role: 'assistant',
    reply: `Mình đang hỗ trợ riêng cho "${label}". Bạn muốn giảm chi phí, đổi giờ xuất phát, giữ điểm tham quan nào hay thay đổi nhịp độ nghỉ ngơi? Thay đổi chỉ được lưu khi bạn bấm "Áp dụng".`,
    suggestions: [
      'Giảm chi phí giúp mình',
      'Giữ chỗ ở, bỏ lịch trước 9h',
      'Giữ các điểm tham quan chính, tăng thời gian nghỉ ngơi',
    ],
  };
}

function ProposalPreview({ proposal, busy, onApply, onDiscard }) {
  const delta = proposal.deltaVnd;
  return (
    <div className="tc-preview" role="region" aria-label="Bản xem trước thay đổi">
      <div className="tc-title">
        <span className="material-symbols-outlined text-[18px] text-[#087F73]" aria-hidden="true">auto_awesome</span>
        <span>Bản xem trước · {proposal.title}</span>
      </div>
      {proposal.reasoning && <p className="tc-preview-reason">{proposal.reasoning}</p>}

      {(proposal.changes || []).map((c, i) => (
        <div className="tc-change" key={i}>
          <b>{c.label}</b>
          {c.before && <del>{c.before}</del>}
          <span>{c.after}</span>
        </div>
      ))}

      {proposal.preserved?.length > 0 && (
        <div className="tc-preserved">
          <strong>Giữ nguyên:</strong> {proposal.preserved.join(' • ')}
        </div>
      )}

      {proposal.warnings?.length > 0 && (
        <div className="tc-warn">
          {proposal.warnings.map((w, i) => (
            <div key={i}>• {w}</div>
          ))}
        </div>
      )}

      <div className="tc-total">
        <span>Dự toán tham khảo</span>
        <div className="flex items-center gap-2 flex-wrap">
          {proposal.beforeTotalVnd != null && proposal.beforeTotalVnd !== proposal.afterTotalVnd && (
            <del className="tm-num">{money(proposal.beforeTotalVnd)}</del>
          )}
          <strong className="tm-num">{money(proposal.afterTotalVnd)}</strong>
          {delta != null && delta !== 0 && (
            <span className={`tc-delta tm-num ${delta < 0 ? 'tc-delta-save' : 'tc-delta-up'}`}>
              {delta < 0 ? `${money(delta)}` : `+${money(delta)}`}
            </span>
          )}
        </div>
      </div>

      <div className="tc-actions">
        <button type="button" disabled={busy} onClick={onDiscard}>
          Bỏ bản nháp
        </button>
        <button type="button" className="tc-apply" disabled={busy} onClick={onApply}>
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">check</span>
          <span>{proposal.scope === 'all' ? 'Lưu bản riêng' : 'Áp dụng'}</span>
        </button>
      </div>
    </div>
  );
}

function DataCardView({ card }) {
  const toneClass = card.tone === 'danger' ? 'tc-tone-danger' : card.tone === 'warning' ? 'tc-tone-warning' : '';
  return (
    <div className={`tc-datacard ${toneClass}`}>
      <div className="tc-datacard-head">
        <strong>{card.title}</strong>
        {card.subtitle && <span>{card.subtitle}</span>}
      </div>
      {card.metrics?.length > 0 && (
        <div className="tc-metrics">
          {card.metrics.map((m, i) => (
            <div className="tc-metric" key={i}>
              <span className="tc-metric-label">{m.label}</span>
              <span className={`tc-metric-val tm-num ${m.emphasis ? `tc-emph-${m.emphasis}` : ''}`}>
                {m.value}
              </span>
            </div>
          ))}
        </div>
      )}
      {card.items?.length > 0 && (
        <ul className="tc-datacard-list">
          {card.items.map((it, i) => (
            <li key={i}>{it}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * Single unified TripMate AI Assistant panel across the entire website.
 * Keyed by user + sessionEpoch so switching accounts or logging out cleanly resets all state.
 */
export default function TripMateChat({
  open,
  expanded = false,
  onToggleExpand,
  onClose,
  user,
  pathname = '/',
  currentTripId = null,
  tripContext = null,
  mode = 'general', // 'general' | 'planner'
  onModeChange,
  plannerScope = 'all',
  onPlannerScopeChange,
  plannerContext = null,
  prefillPrompt = '',
  onConsumePrefill,
  onAvailabilityChange,
}) {
  const isGuest = !user?.id;
  const generation = plannerContext?.generation || null;
  const generationId = generation?.generationId || null;

  // Stable thread map keyed by deterministic conversation key:
  // - Planner: `planner:${generationId}:${scope}`
  // - General / Trip: `conv:${conversationId}` or `draft:general` / `draft:trip:${tripId}`
  const [threads, setThreads] = useState({});
  const [conversations, setConversations] = useState([]);
  const [accessibleTrips, setAccessibleTrips] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [globalScope, setGlobalScope] = useState('general'); // 'general' | `trip:${tripId}`
  const [showHistory, setShowHistory] = useState(false);
  const [confirmSend, setConfirmSend] = useState(null);
  const [meta, setMeta] = useState({
    chatEnabled: true,
    chatCreditCost: 0,
    chatDailyUsed: 0,
    chatDailyLimit: 10,
    optionsVersion: generation?.optionsVersion || 1,
  });

  const inflightByKey = useRef({});
  const mountedRef = useRef(true);
  const scrollRef = useRef(null);
  const nearBottomRef = useRef(true);
  const frameRef = useRef(null);
  const inputRef = useRef(null);
  const [copiedKey, setCopiedKey] = useState(null);

  function handleCopyReply(key, text) {
    if (!text) return;
    navigator.clipboard?.writeText(String(text)).then(() => {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(prev => (prev === key ? null : prev)), 1800);
    }).catch(() => {});
  }

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Load workspace config/history once when mounted (0 LLM call, 0 Credit)
  useEffect(() => {
    let active = true;
    if (isGuest) {
      getPublicAssistantGuide()
        .then(info => {
          if (!active || !info) return;
          const enabled = info.chatEnabled !== false;
          setMeta(prev => ({
            ...prev,
            chatEnabled: enabled,
            chatCreditCost: Number(info.chatCreditCost || 0),
            chatDailyLimit: Number(info.chatDailyLimit || 25),
          }));
          onAvailabilityChange?.(enabled);
        })
        .catch(() => {});
    } else {
      Promise.all([loadGlobalAssistantWorkspace(), listAssistantContextTrips().catch(() => [])])
        .then(([ws, trips]) => {
          if (!active || !ws) return;
          const enabled = ws.chatEnabled !== false;
          setMeta(prev => ({
            ...prev,
            chatEnabled: enabled,
            chatCreditCost: Number(ws.chatCreditCost || 0),
            chatDailyUsed: Number(ws.chatDailyUsed || 0),
            chatDailyLimit: Number(ws.chatDailyLimit || 10),
          }));
          onAvailabilityChange?.(enabled);
          const list = Array.isArray(ws.conversations) ? ws.conversations : [];
          setConversations(list);
          setAccessibleTrips(Array.isArray(trips) ? trips : []);
          const latestGeneral = list.find(c => c.scopeType === 'GENERAL');
          if (latestGeneral) {
            setActiveConvId(prev => prev || latestGeneral.conversationId);
          }
        })
        .catch(() => {});
    }
    return () => {
      active = false;
    };
  }, [isGuest, onAvailabilityChange]);

  // Load messages for selected global conversation when opened
  useEffect(() => {
    if (isGuest || !open || mode !== 'general' || !activeConvId) return undefined;
    const threadKey = `conv:${activeConvId}`;
    if (threads[threadKey]?.loadedFromServer) return undefined;
    let active = true;
    getGlobalAssistantConversation(activeConvId)
      .then(detail => {
        if (!active || !detail) return;
        setThreads(prev => ({
          ...prev,
          [threadKey]: {
            ...EMPTY_THREAD,
            ...(prev[threadKey] || {}),
            loadedFromServer: true,
            history: (detail.messages || []).map(m => ({
              role: m.role,
              reply: m.reply,
              suggestions: m.suggestions || [],
              navActions: m.navActions || [],
              dataCards: m.dataCards || [],
              tripChoices: m.tripChoices || [],
              actionProposal: m.actionProposal || null,
              sourceType: m.sourceType,
            })),
            activeConstraints: detail.activeConstraints || [],
          },
        }));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isGuest, open, mode, activeConvId, threads]);

  // Load persisted planner threads when generation changes
  useEffect(() => {
    if (isGuest || !generationId) return undefined;
    let active = true;
    loadOptionChatWorkspace(generationId)
      .then(ws => {
        if (!active || !ws) return;
        setMeta(prev => ({
          ...prev,
          chatEnabled: ws.chatEnabled !== false,
          chatCreditCost: Number(ws.chatCreditCost || 0),
          chatDailyUsed: Number(ws.chatDailyUsed || 0),
          chatDailyLimit: Number(ws.chatDailyLimit || 25),
          optionsVersion: Number(ws.optionsVersion || 1),
        }));
        if (ws.threads && typeof ws.threads === 'object') {
          setThreads(prev => {
            const next = { ...prev };
            Object.entries(ws.threads).forEach(([sc, serverThread]) => {
              const key = `planner:${generationId}:${sc}`;
              const existing = prev[key] || EMPTY_THREAD;
              next[key] = {
                ...EMPTY_THREAD,
                ...existing,
                history: (serverThread.messages || []).map(m => ({
                  role: m.role,
                  reply: m.reply,
                  suggestions: m.suggestions || [],
                  responseType: m.responseType,
                })),
                pending: serverThread.pendingProposal || null,
                undoToken: serverThread.undoToken || null,
                activeConstraints: serverThread.activeConstraints || [],
              };
            });
            return next;
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isGuest, generationId]);

  const activeThreadKey = useMemo(() => {
    if (mode === 'planner' && generationId) {
      return `planner:${generationId}:${plannerScope}`;
    }
    if (isGuest) return 'guest:guide';
    if (activeConvId) return `conv:${activeConvId}`;
    return globalScope.startsWith('trip:') ? `draft:${globalScope}` : 'draft:general';
  }, [mode, generationId, plannerScope, isGuest, activeConvId, globalScope]);

  const state = threads[activeThreadKey] || EMPTY_THREAD;
  const starter = useMemo(() => {
    if (mode === 'planner' && generation) {
      return buildPlannerWelcome(plannerScope, generation);
    }
    return getPageAwareStarter(pathname, isGuest, globalScope.startsWith('trip:') ? currentTripId : null);
  }, [mode, generation, plannerScope, pathname, isGuest, globalScope, currentTripId]);

  const lastAssistant = [...state.history].reverse().find(m => m.role === 'assistant') || starter;
  const busy = state.working !== null;
  const currentOptionsVersion = generation?.optionsVersion || meta.optionsVersion || 1;

  // Auto-align scope when user navigates to a specific trip page (preserving general thread in background)
  const effectiveRouteTripId = tripContext?.tripId || currentTripId;
  useEffect(() => {
    if (isGuest || !effectiveRouteTripId) return undefined;
    const t = setTimeout(() => {
      const targetScope = `trip:${effectiveRouteTripId}`;
      setGlobalScope(targetScope);
      const existingTripConv = conversations.find(
        c => c.scopeType === 'TRIP' && String(c.scopeId) === String(effectiveRouteTripId)
      );
      setActiveConvId(existingTripConv ? existingTripConv.conversationId : null);
    }, 0);
    return () => clearTimeout(t);
  }, [isGuest, effectiveRouteTripId, conversations]);

  // Build unified scope selector choices
  const scopeChoices = useMemo(() => {
    const list = [{ id: 'global:general', label: 'Hỏi chung · Trợ lý TripMate' }];
    if (!isGuest) {
      const seenTripIds = new Set();
      if (effectiveRouteTripId) {
        const labelTitle = tripContext?.title
          ? `Chuyến đi: ${tripContext.title}${tripContext.activeDayNumber ? ` (Ngày ${tripContext.activeDayNumber})` : ''}`
          : `Chuyến đi hiện tại (#${effectiveRouteTripId})`;
        list.push({ id: `global:trip:${effectiveRouteTripId}`, label: labelTitle });
        seenTripIds.add(String(effectiveRouteTripId));
      }
      accessibleTrips.forEach(t => {
        if (!seenTripIds.has(String(t.tripId))) {
          list.push({ id: `global:trip:${t.tripId}`, label: `Chuyến đi: ${t.title}` });
          seenTripIds.add(String(t.tripId));
        }
      });
    }
    if (!isGuest && generation) {
      list.push({ id: 'planner:all', label: `3 Phương án: ${generation.destination}` });
      (generation.options || []).forEach((o, idx) => {
        list.push({ id: `planner:${o.optionId}`, label: `Phương án ${idx + 1}: ${o.title}` });
      });
      (generation.customOptions || []).forEach((o, idx) => {
        list.push({ id: `planner:${o.optionId}`, label: `Bản riêng ${idx + 1}: ${o.title}` });
      });
    }
    return list;
  }, [isGuest, effectiveRouteTripId, tripContext, accessibleTrips, generation]);

  const selectedScopeValue =
    mode === 'planner' && generation
      ? `planner:${plannerScope}`
      : globalScope.startsWith('trip:')
        ? `global:${globalScope}`
        : 'global:general';

  function handleScopeSelectChange(val) {
    setConfirmSend(null);
    if (val.startsWith('planner:')) {
      const sc = val.slice('planner:'.length);
      onModeChange?.('planner');
      onPlannerScopeChange?.(sc);
      return;
    }
    onModeChange?.('general');
    if (val.startsWith('global:trip:')) {
      const tId = val.slice('global:trip:'.length);
      setGlobalScope(`trip:${tId}`);
      const existingTripConv = conversations.find(c => c.scopeType === 'TRIP' && c.scopeId === tId);
      setActiveConvId(existingTripConv ? existingTripConv.conversationId : null);
    } else {
      setGlobalScope('general');
      const existingGenConv = conversations.find(c => c.scopeType === 'GENERAL');
      setActiveConvId(existingGenConv ? existingGenConv.conversationId : null);
    }
  }

  function patchThread(key, patchOrFn) {
    if (!mountedRef.current) return;
    setThreads(prev => {
      const current = prev[key] || EMPTY_THREAD;
      const patch = typeof patchOrFn === 'function' ? patchOrFn(current) : patchOrFn;
      return { ...prev, [key]: { ...current, ...patch } };
    });
  }

  // Focus & Escape/Tab accessibility management
  useEffect(() => {
    if (!open) return undefined;
    const prevFocus = document.activeElement;
    const mq = window.matchMedia('(max-width: 760px)');
    const syncModal = () => {
      frameRef.current?.setAttribute('aria-modal', String(mq.matches));
    };
    syncModal();
    mq.addEventListener('change', syncModal);
    frameRef.current?.focus({ preventScroll: true });
    return () => {
      mq.removeEventListener('change', syncModal);
      if (prevFocus && prevFocus.isConnected) {
        prevFocus.focus({ preventScroll: true });
      }
    };
  }, [open]);

  // Consume prefilled prompt from AI Planner conversational entry without auto-sending (0 Credit)
  useEffect(() => {
    if (!open || !prefillPrompt || !onConsumePrefill) return;
    const t = setTimeout(() => {
      patchThread(activeThreadKey, { input: prefillPrompt });
      onConsumePrefill();
      inputRef.current?.focus();
    }, 0);
    return () => clearTimeout(t);
  }, [open, prefillPrompt, activeThreadKey, onConsumePrefill]);

  // Smart auto-scroll: only scroll when user is near the bottom (never interrupt reading old messages)
  useEffect(() => {
    if (open && scrollRef.current && nearBottomRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [open, activeThreadKey, state.history.length, state.pending?.proposalId, state.working, state.error]);

  async function executeSend(targetKey, targetMode, targetScope, targetConvId, text, reqId) {
    if (inflightByKey.current[targetKey]) return;
    inflightByKey.current[targetKey] = true;
    setConfirmSend(null);
    patchThread(targetKey, { working: 'send', error: null });

    try {
      // 1. Guest mode: public verified guide (0 LLM call)
      if (isGuest) {
        const res = await askPublicAssistantGuide({ message: text, pagePath: pathname });
        patchThread(targetKey, cur => ({
          history: [
            ...cur.history,
            { role: 'user', reply: text },
            {
              role: 'assistant',
              reply: res.reply,
              suggestions: res.suggestions || [],
              navActions: res.navActions || [],
              requiresAuth: Boolean(res.requiresAuth),
            },
          ],
          input: cur.input.trim() === text ? '' : cur.input,
          working: null,
          error: null,
        }));
        return;
      }

      // 2. Planner 3-option refinement mode
      if (targetMode === 'planner' && generationId) {
        const currentPending = threads[targetKey]?.pending;
        const res = await sendOptionChatMessage(generationId, {
          scope: targetScope,
          message: text,
          pendingProposalId: currentPending?.proposalId || null,
          expectedOptionsVersion: currentOptionsVersion,
          requestId: reqId,
        });
        if (!res?.reply || (res.proposal && res.proposal.scope !== targetScope)) {
          throw new Error('Phản hồi từ trợ lý AI không đúng cấu trúc.');
        }
        patchThread(targetKey, cur => ({
          history: [
            ...cur.history,
            { role: 'user', reply: text },
            {
              role: 'assistant',
              reply: res.reply,
              suggestions: res.suggestions || [],
              responseType: res.responseType,
            },
          ],
          input: cur.input.trim() === text ? '' : cur.input,
          pending: res.proposal || cur.pending,
          activeConstraints: res.activeConstraints || cur.activeConstraints,
          working: null,
          error: null,
        }));
        setMeta(prev => ({
          ...prev,
          chatDailyUsed: res.chatDailyUsed ?? prev.chatDailyUsed,
          chatDailyLimit: res.chatDailyLimit ?? prev.chatDailyLimit,
          optionsVersion: res.optionsVersion ?? prev.optionsVersion,
        }));
        if (res.creditsCharged > 0) plannerContext?.onQuotaChanged?.();
        return;
      }

      // 3. Global general / trip conversation mode
      const isTrip = targetScope.startsWith('trip:');
      const targetTripId = isTrip ? targetScope.slice('trip:'.length) : null;
      const res = await sendGlobalAssistantMessage({
        conversationId: targetConvId || null,
        scopeType: isTrip ? 'TRIP' : 'GENERAL',
        scopeId: targetTripId,
        pagePath: pathname,
        activeDayNumber:
          isTrip && tripContext && String(tripContext.tripId) === String(targetTripId)
            ? tripContext.activeDayNumber
            : null,
        message: text,
        requestId: reqId,
      });

      const resolvedKey = `conv:${res.conversationId}`;
      const existingDraft = threads[targetKey] || EMPTY_THREAD;
      const updatedThread = {
        ...EMPTY_THREAD,
        ...(threads[resolvedKey] || existingDraft),
        loadedFromServer: true,
        history: [
          ...((threads[resolvedKey] || existingDraft).history || []),
          { role: 'user', reply: text },
          {
            role: 'assistant',
            reply: res.reply,
            suggestions: res.suggestions || [],
            navActions: res.navActions || [],
            dataCards: res.dataCards || [],
            tripChoices: res.tripChoices || [],
            actionProposal: res.actionProposal || null,
            sourceType: res.sourceType,
          },
        ],
        input: existingDraft.input?.trim() === text ? '' : existingDraft.input || '',
        activeConstraints: res.activeConstraints || [],
        working: null,
        error: null,
      };

      if (mountedRef.current) {
        setThreads(prev => {
          const next = { ...prev, [resolvedKey]: updatedThread };
          if (targetKey !== resolvedKey) {
            next[targetKey] = { ...EMPTY_THREAD };
          }
          return next;
        });
        setActiveConvId(prev => (prev === targetConvId || !prev ? res.conversationId : prev));
        setConversations(prev => {
          const filtered = prev.filter(c => c.conversationId !== res.conversationId);
          return [
            {
              conversationId: res.conversationId,
              scopeType: res.scopeType,
              scopeId: res.scopeId,
              title: res.conversationTitle,
              lastPagePath: pathname,
              updatedAt: new Date().toISOString(),
            },
            ...filtered,
          ];
        });
        setMeta(prev => ({
          ...prev,
          chatDailyUsed: res.chatDailyUsed ?? prev.chatDailyUsed,
          chatDailyLimit: res.chatDailyLimit ?? prev.chatDailyLimit,
        }));
      }
      if (!window.matchMedia('(max-width: 760px)').matches) {
        inputRef.current?.focus();
      }
    } catch (err) {
      const status = err instanceof ApiError ? err.status : null;
      const isConflict = status === 409 || err?.code === 'VERSION_CONFLICT';
      const isAuth = status === 401;
      const message = isConflict
        ? 'Phương án đã thay đổi ở tab khác. Hãy tải lại dữ liệu trước khi tiếp tục.'
        : isAuth
          ? 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại (tin nhắn của bạn vẫn được giữ).'
          : errorText(err);
      patchThread(targetKey, {
        working: null,
        error: {
          message,
          isConflict,
          retry:
            isConflict || isAuth
              ? null
              : () => executeSend(targetKey, targetMode, targetScope, targetConvId, text, reqId),
        },
      });
    } finally {
      delete inflightByKey.current[targetKey];
    }
  }

  function requestSend(rawText, existingReqId) {
    const text = (rawText || '').trim();
    if (!text || text.length > 1200) return;
    if (inflightByKey.current[activeThreadKey]) return;

    const reqId = existingReqId || createRequestId();
    const targetScope = mode === 'planner' ? plannerScope : globalScope;
    if (!isGuest && meta.chatCreditCost > 0 && !existingReqId) {
      setConfirmSend({
        key: activeThreadKey,
        mode,
        scope: targetScope,
        convId: activeConvId,
        text,
        requestId: reqId,
      });
      return;
    }
    executeSend(activeThreadKey, mode, targetScope, activeConvId, text, reqId);
  }

  async function handleNewConversation() {
    if (isGuest || busy) return;
    setShowHistory(false);
    onModeChange?.('general');
    const isTrip = globalScope.startsWith('trip:');
    try {
      const created = await createGlobalAssistantConversation({
        scopeType: isTrip ? 'TRIP' : 'GENERAL',
        scopeId: isTrip ? globalScope.slice('trip:'.length) : null,
        title: isTrip ? 'Hỏi về chuyến đi' : 'Cuộc trò chuyện mới',
        pagePath: pathname,
      });
      setConversations(prev => [
        {
          conversationId: created.conversationId,
          scopeType: created.scopeType,
          scopeId: created.scopeId,
          title: created.title,
          lastPagePath: pathname,
          updatedAt: created.updatedAt,
        },
        ...prev,
      ]);
      setActiveConvId(created.conversationId);
      patchThread(`conv:${created.conversationId}`, { ...EMPTY_THREAD, loadedFromServer: true });
    } catch (err) {
      patchThread(activeThreadKey, { error: { message: errorText(err), retry: null } });
    }
  }

  async function handleDeleteConversation(convId) {
    if (isGuest) return;
    try {
      await deleteGlobalAssistantConversation(convId);
      setConversations(prev => {
        const next = prev.filter(c => c.conversationId !== convId);
        if (activeConvId === convId) {
          setActiveConvId(next[0]?.conversationId || null);
        }
        return next;
      });
      setThreads(prev => {
        const next = { ...prev };
        delete next[`conv:${convId}`];
        return next;
      });
    } catch (err) {
      patchThread(activeThreadKey, { error: { message: errorText(err), retry: null } });
    }
  }

  async function handleApply(targetKey, targetScope, proposal, idempotencyKey = createRequestId()) {
    if (!proposal || !generationId || inflightByKey.current[targetKey]) return;
    inflightByKey.current[targetKey] = true;
    patchThread(targetKey, { working: 'apply', error: null });
    try {
      const res = await applyOptionChatProposal(generationId, proposal.proposalId, {
        expectedOptionsVersion: currentOptionsVersion,
        idempotencyKey,
      });
      if (res?.generation) plannerContext?.onGenerationUpdated?.(res.generation);
      setMeta(prev => ({ ...prev, optionsVersion: res?.optionsVersion || prev.optionsVersion + 1 }));
      const reply =
        targetScope === 'all'
          ? `Đã lưu bản riêng "${proposal.proposedOption?.title || proposal.title}". Cả 3 phương án ban đầu vẫn được giữ nguyên.`
          : 'Đã áp dụng thay đổi vào phương án đang chọn. Các phương án còn lại vẫn giữ nguyên.';
      patchThread(targetKey, cur => ({
        pending: null,
        undoToken: res?.undoToken || null,
        working: null,
        error: null,
        history: [...cur.history, { role: 'assistant', reply, suggestions: [] }],
      }));
    } catch (err) {
      const isConflict = (err instanceof ApiError && err.status === 409) || err?.code === 'VERSION_CONFLICT';
      patchThread(targetKey, {
        working: null,
        error: {
          message: isConflict ? 'Phương án đã thay đổi ở nơi khác. Hãy tải lại dữ liệu trước khi áp dụng.' : errorText(err),
          isConflict,
          retry: isConflict ? null : () => handleApply(targetKey, targetScope, proposal, idempotencyKey),
        },
        ...(isConflict ? { pending: null } : {}),
      });
    } finally {
      delete inflightByKey.current[targetKey];
    }
  }

  async function handleDiscard(targetKey, proposal) {
    if (!proposal || !generationId || inflightByKey.current[targetKey]) return;
    inflightByKey.current[targetKey] = true;
    patchThread(targetKey, { working: 'discard', error: null });
    try {
      await discardOptionChatProposal(generationId, proposal.proposalId);
      patchThread(targetKey, cur => ({
        pending: null,
        working: null,
        error: null,
        history: [
          ...cur.history,
          { role: 'assistant', reply: 'Đã bỏ bản nháp. Mình vẫn giữ nguyên phương án trước đó.', suggestions: starter.suggestions },
        ],
      }));
    } catch (err) {
      patchThread(targetKey, { working: null, error: { message: errorText(err), retry: () => handleDiscard(targetKey, proposal) } });
    } finally {
      delete inflightByKey.current[targetKey];
    }
  }

  async function handleUndo(targetKey, targetScope, undoToken, idempotencyKey = createRequestId()) {
    if (!undoToken || !generationId || inflightByKey.current[targetKey]) return;
    inflightByKey.current[targetKey] = true;
    patchThread(targetKey, { working: 'undo', error: null });
    try {
      const res = await undoOptionChatApply(generationId, {
        scope: targetScope,
        undoToken,
        expectedOptionsVersion: currentOptionsVersion,
        idempotencyKey,
      });
      if (res?.generation) plannerContext?.onGenerationUpdated?.(res.generation);
      setMeta(prev => ({ ...prev, optionsVersion: res?.optionsVersion || prev.optionsVersion + 1 }));
      patchThread(targetKey, cur => ({
        pending: null,
        undoToken: null,
        working: null,
        error: null,
        history: [
          ...cur.history,
          { role: 'assistant', reply: 'Đã hoàn tác thay đổi vừa áp dụng. Phương án đã quay về phiên bản trước đó.', suggestions: starter.suggestions },
        ],
      }));
    } catch (err) {
      const isConflict = (err instanceof ApiError && err.status === 409) || err?.code === 'VERSION_CONFLICT';
      patchThread(targetKey, {
        working: null,
        error: {
          message: isConflict ? 'Phương án đã thay đổi. Hãy tải lại dữ liệu.' : errorText(err),
          isConflict,
          retry: isConflict ? null : () => handleUndo(targetKey, targetScope, undoToken, idempotencyKey),
        },
      });
    } finally {
      delete inflightByKey.current[targetKey];
    }
  }

  async function handleClearPlannerHistory() {
    if (!generationId || busy) return;
    try {
      await clearOptionChatHistory(generationId);
      setThreads(prev => {
        const next = { ...prev };
        Object.keys(next).forEach(k => {
          if (k.startsWith(`planner:${generationId}:`)) delete next[k];
        });
        return next;
      });
    } catch (err) {
      patchThread(activeThreadKey, { error: { message: errorText(err), retry: null } });
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key !== 'Tab' || !window.matchMedia('(max-width: 760px)').matches) return;
    const focusables = [...frameRef.current.querySelectorAll('select:enabled,textarea:enabled,button:enabled,a[href]')];
    if (!focusables.length) return;
    if (e.shiftKey && (document.activeElement === focusables[0] || document.activeElement === frameRef.current)) {
      e.preventDefault();
      focusables[focusables.length - 1]?.focus();
    } else if (!e.shiftKey && document.activeElement === focusables[focusables.length - 1]) {
      e.preventDefault();
      focusables[0]?.focus();
    }
  }

  if (!open || !meta.chatEnabled) return null;

  const subtitle =
    mode === 'planner' && generation
      ? `${generation.destination} • ${generation.durationDays} ngày • ${generation.travelerCount} người`
      : isGuest
        ? 'Hướng dẫn công khai • TripMate AI'
        : globalScope.startsWith('trip:')
          ? 'Hội thoại gắn chuyến đi'
          : 'Hỏi chung trên toàn website';

  const loginNextHref = `/login?next=${encodeURIComponent(pathname || '/')}`;

  return (
    <>
      <div className="tc-backdrop md:hidden" onClick={onClose} aria-hidden="true" />
      <aside
        ref={frameRef}
        tabIndex={-1}
        className={`tc-chat ${expanded ? 'tc-expanded' : ''}`}
        onKeyDown={handleKeyDown}
        role="dialog"
        aria-label="Trợ lý TripMate AI"
      >
        <header className="tc-head">
          <button
            type="button"
            className="tc-icon md:hidden"
            aria-label="Quay lại trang"
            onClick={onClose}
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">arrow_back</span>
          </button>
          <div className="tc-spark">
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">auto_awesome</span>
          </div>
          <div className="tc-head-text">
            <h2>Trợ lý TripMate</h2>
            <p className="tm-num">{subtitle}</p>
          </div>

          {!isGuest && mode === 'general' && (
            <button
              type="button"
              className="tc-icon"
              title="Lịch sử trò chuyện"
              aria-label="Lịch sử trò chuyện"
              aria-expanded={showHistory}
              onClick={() => setShowHistory(v => !v)}
            >
              <span className="material-symbols-outlined text-[19px]" aria-hidden="true">history</span>
            </button>
          )}
          {!isGuest && mode === 'planner' && generationId && (
            <button
              type="button"
              className="tc-icon"
              title="Xóa lịch sử hội thoại 3 phương án"
              aria-label="Xóa lịch sử hội thoại 3 phương án"
              onClick={handleClearPlannerHistory}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">delete_sweep</span>
            </button>
          )}
          {onToggleExpand && (
            <button
              type="button"
              className="tc-icon hidden md:inline-flex"
              title={expanded ? 'Thu gọn khung chat' : 'Mở rộng khung chat'}
              aria-label={expanded ? 'Thu gọn khung chat' : 'Mở rộng khung chat'}
              onClick={onToggleExpand}
            >
              <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                {expanded ? 'close_fullscreen' : 'open_in_full'}
              </span>
            </button>
          )}
          <button type="button" className="tc-icon" aria-label="Đóng trò chuyện" onClick={onClose}>
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">close</span>
          </button>
        </header>

        {/* Conversation History Switcher (Global mode, authenticated users) */}
        {!isGuest && mode === 'general' && showHistory && (
          <div className="tc-history-drawer" role="region" aria-label="Lịch sử trò chuyện">
            <div className="tc-history-head">
              <span>Cuộc trò chuyện của bạn ({conversations.length})</span>
              <button type="button" className="tc-history-new" onClick={handleNewConversation}>
                + Trò chuyện mới
              </button>
            </div>
            {conversations.length === 0 ? (
              <p className="text-xs text-[#64748B] m-0">Chưa có lịch sử trò chuyện nào.</p>
            ) : (
              conversations.map(c => (
                <div
                  key={c.conversationId}
                  className={`tc-history-item ${activeConvId === c.conversationId ? 'tc-active' : ''}`}
                >
                  <button
                    type="button"
                    className="tc-history-item-btn"
                    onClick={() => {
                      setActiveConvId(c.conversationId);
                      setGlobalScope(c.scopeType === 'TRIP' && c.scopeId ? `trip:${c.scopeId}` : 'general');
                      setShowHistory(false);
                    }}
                  >
                    {c.title}
                  </button>
                  <button
                    type="button"
                    className="tc-history-del"
                    aria-label={`Xóa cuộc trò chuyện ${c.title}`}
                    onClick={() => handleDeleteConversation(c.conversationId)}
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">delete</span>
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        <div className="tc-context-wrap">
          <div className="tc-context">
            <span className="material-symbols-outlined tc-context-icon" aria-hidden="true">forum</span>
            <select
              aria-label="Phạm vi trò chuyện"
              value={selectedScopeValue}
              onChange={e => handleScopeSelectChange(e.target.value)}
            >
              {scopeChoices.map(c => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
            <span className="material-symbols-outlined tc-context-chevron" aria-hidden="true">expand_more</span>
          </div>

          {state.activeConstraints?.length > 0 && (
            <div className="tc-constraints" aria-label="Ràng buộc đang ghi nhớ">
              {state.activeConstraints.slice(0, 4).map((c, idx) => (
                <span key={idx} className="tc-constraint-chip" title={c}>
                  ✓ {c}
                </span>
              ))}
            </div>
          )}
        </div>

        <div
          className="tc-scroll"
          ref={scrollRef}
          onScroll={e => {
            const el = e.currentTarget;
            nearBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 140;
          }}
        >
          <div className="tc-log" role="log" aria-live="polite" aria-relevant="additions">
            {[starter, ...state.history].map((item, idx) => {
              const msgKey = `${activeThreadKey}-${idx}`;
              return (
              <div key={msgKey} className={item.role === 'user' ? 'tc-user' : 'tc-bot'}>
                <span className="tc-sr">{item.role === 'user' ? 'Bạn' : 'Trợ lý'}</span>
                <div>{item.reply}</div>
                {item.role !== 'user' && item.reply && idx > 0 && (
                  <button
                    type="button"
                    onClick={() => handleCopyReply(msgKey, item.reply)}
                    aria-label="Sao chép câu trả lời"
                    className="mt-1.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-label font-medium text-[#64748B] hover:bg-[#F8F7F3] hover:text-[#103D35] transition-colors"
                  >
                    <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                      {copiedKey === msgKey ? 'check' : 'content_copy'}
                    </span>
                    <span>{copiedKey === msgKey ? 'Đã chép' : 'Sao chép'}</span>
                  </button>
                )}
                {item.dataCards?.length > 0 &&
                  item.dataCards.map((card, cIdx) => <DataCardView key={cIdx} card={card} />)}
                {item.actionProposal && (
                  <AiActionCard
                    proposal={item.actionProposal}
                    onRequestRefine={prop => {
                      const hint =
                        prop.actionType === 'ADD_TRIP_ACTIVITY'
                          ? 'Muộn hơn 1 tiếng đi'
                          : 'Thêm ';
                      patchThread(activeThreadKey, { input: hint });
                      inputRef.current?.focus();
                    }}
                  />
                )}
                {item.tripChoices?.length > 0 && (
                  <div className="tc-trip-choices">
                    {item.tripChoices.map(tc => (
                      <button
                        key={tc.tripId}
                        type="button"
                        className="tc-trip-choice-btn"
                        onClick={() => handleScopeSelectChange(`global:trip:${tc.tripId}`)}
                      >
                        Chuyển sang: {tc.title}
                      </button>
                    ))}
                  </div>
                )}
                {item.navActions?.length > 0 && (
                  <div className="tc-nav-actions">
                    {item.navActions.map((act, aIdx) => (
                      <Link key={aIdx} href={act.href} className="tc-nav-link">
                        <span>{act.label}</span>
                        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">arrow_forward</span>
                      </Link>
                    ))}
                  </div>
                )}
                {item.requiresAuth && (
                  <div>
                    <Link href={loginNextHref} className="tc-auth-cta" onClick={onClose}>
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">login</span>
                      <span>Đăng nhập để trò chuyện với AI</span>
                    </Link>
                  </div>
                )}
              </div>
              );
            })}

            {mode === 'planner' && state.pending && (
              <ProposalPreview
                proposal={state.pending}
                busy={busy}
                onApply={() => handleApply(activeThreadKey, plannerScope, state.pending)}
                onDiscard={() => handleDiscard(activeThreadKey, state.pending)}
              />
            )}

            {mode === 'planner' && state.undoToken && !state.pending && (
              <button
                type="button"
                className="tc-undo"
                disabled={busy}
                onClick={() => handleUndo(activeThreadKey, plannerScope, state.undoToken)}
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">undo</span>
                <span>Hoàn tác thay đổi vừa áp dụng</span>
              </button>
            )}

            {state.working && (
              <p role="status" className="tc-wait">
                <span className="material-symbols-outlined text-[17px] tc-spin text-[#087F73]" aria-hidden="true">
                  progress_activity
                </span>
                <span>
                  {state.working === 'send'
                    ? 'Trợ lý AI đang trả lời…'
                    : state.working === 'apply'
                      ? 'Đang áp dụng bản xem trước…'
                      : state.working === 'undo'
                        ? 'Đang hoàn tác…'
                        : 'Đang bỏ bản nháp…'}
                </span>
              </p>
            )}

            {state.error && (
              <div className="tc-error" role="alert">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">error</span>
                <span className="flex-1">{state.error.message}</span>
                {state.error.retry && (
                  <button type="button" onClick={state.error.retry}>
                    Thử lại
                  </button>
                )}
                {state.error.isConflict && plannerContext?.onReloadGeneration && (
                  <button
                    type="button"
                    onClick={() => {
                      patchThread(activeThreadKey, { error: null });
                      plannerContext.onReloadGeneration();
                    }}
                  >
                    Tải lại dữ liệu
                  </button>
                )}
              </div>
            )}
          </div>

          {!busy && !state.error && lastAssistant?.suggestions?.length > 0 && (
            <div className="tc-ideas">
              {state.history.length === 0 && (
                <div className="tc-ideas-label">
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">lightbulb</span>
                  <span>Gợi ý hỏi nhanh</span>
                </div>
              )}
              {lastAssistant.suggestions.map(s => (
                <button key={s} type="button" onClick={() => requestSend(s)}>
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>

        {confirmSend && (
          <div className="tc-confirm-bar" role="alertdialog" aria-label="Xác nhận sử dụng AI Credit">
            <div>
              Lượt hỏi AI này tốn <strong className="tm-num">{meta.chatCreditCost} AI Credit</strong>. Bạn xác nhận gửi?
            </div>
            <div className="tc-confirm-actions">
              <button type="button" onClick={() => setConfirmSend(null)}>
                Hủy
              </button>
              <button
                type="button"
                className="tc-confirm-ok"
                onClick={() =>
                  executeSend(
                    confirmSend.key,
                    confirmSend.mode,
                    confirmSend.scope,
                    confirmSend.convId,
                    confirmSend.text,
                    confirmSend.requestId
                  )
                }
              >
                Xác nhận gửi ({meta.chatCreditCost} Credit)
              </button>
            </div>
          </div>
        )}

        <div className="tc-end">
          <div className="tc-price tm-num">
            <span>
              {isGuest
                ? 'Hướng dẫn công khai: Miễn phí (0 Credit)'
                : meta.chatCreditCost > 0
                  ? `Phí hỏi AI: ${meta.chatCreditCost} Credit/lượt • Hướng dẫn: 0 Credit`
                  : 'Hỏi AI: Miễn phí • Hướng dẫn: 0 Credit'}
            </span>
            {!isGuest && (
              <span>
                {meta.chatDailyUsed}/{meta.chatDailyLimit} lượt
              </span>
            )}
          </div>
          <form
            onSubmit={e => {
              e.preventDefault();
              requestSend(state.input);
            }}
          >
            <textarea
              ref={inputRef}
              aria-label="Nhập câu hỏi cho trợ lý TripMate"
              placeholder={
                mode === 'planner' && state.pending
                  ? 'Bạn muốn chỉnh thêm gì trên bản nháp này?'
                  : 'Hỏi TripMate về cách dùng web, du lịch, dịch câu…'
              }
              rows={2}
              maxLength={1200}
              readOnly={busy}
              value={state.input}
              onChange={e => patchThread(activeThreadKey, { input: e.target.value })}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  requestSend(state.input);
                }
              }}
            />
            <button
              type="submit"
              className="tc-send"
              disabled={busy || !state.input.trim()}
              aria-label="Gửi tin nhắn"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">send</span>
            </button>
          </form>
          <div className="tc-note flex items-center justify-between gap-2">
            <span className="truncate">
              {mode === 'planner'
                ? 'Chi phí là ước tính tham khảo. Đóng cửa sổ sẽ không áp dụng bản nháp.'
                : 'Enter gửi • Shift + Enter xuống dòng'}
            </span>
            <span className={`tm-num shrink-0 ${state.input.length >= 1100 ? 'text-error font-semibold' : ''}`}>
              {state.input.length}/1200
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}
