'use client';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { money } from '@/lib/api';
import { formatAssistantError, getRouteContextSuggestions } from '@/lib/assistant-context';
import AiActionCard from './AiActionCard';
import AssistantHistoryPanel from './AssistantHistoryPanel';
import AssistantMarkdown from './AssistantMarkdown';
import {
  applyOptionChatProposal,
  askPublicAssistantGuide,
  clearOptionChatHistory,
  deleteGlobalAssistantConversation,
  discardOptionChatProposal,
  getGlobalAssistantConversation,
  getPublicAssistantGuide,
  listAssistantContextTrips,
  loadGlobalAssistantWorkspace,
  loadOptionChatWorkspace,
  renameGlobalAssistantConversation,
  sendGlobalAssistantMessage,
  sendOptionChatMessage,
  undoOptionChatApply,
} from '@/services/ai-planner.service';
import styles from './GlobalAiAssistant.module.css';

function createRequestId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `chat-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

const emptySubscribe = () => () => {};

const EMPTY_THREAD = {
  history: [],
  input: '',
  pending: null,
  undoToken: null,
  activeConstraints: [],
  working: null,
  error: null,
};

function SparklesIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
      <path d="M20 3v4" />
      <path d="M22 5h-4" />
    </svg>
  );
}

function ProposalPreview({ proposal, busy, onApply, onDiscard }) {
  const delta = proposal.deltaVnd;
  return (
    <div className={styles.previewBox} role="region" aria-label="Bản xem trước thay đổi">
      <div className={styles.previewTitle}>
        <SparklesIcon size={16} />
        <span>Bản xem trước · {proposal.title}</span>
      </div>
      {proposal.reasoning && <p className="m-0 text-[#334155]">{proposal.reasoning}</p>}

      {(proposal.changes || []).map((c, i) => (
        <div className={styles.previewChange} key={i}>
          <b>{c.label}</b>
          {c.before && <del className="text-[#94a3b8]">{c.before}</del>}
          <span>{c.after}</span>
        </div>
      ))}

      {proposal.preserved?.length > 0 && (
        <div className="text-xs text-[#475569]">
          <strong>Giữ nguyên:</strong> {proposal.preserved.join(' • ')}
        </div>
      )}

      {proposal.warnings?.length > 0 && (
        <div className="text-xs text-amber-800">
          {proposal.warnings.map((w, i) => (
            <div key={i}>• {w}</div>
          ))}
        </div>
      )}

      <div className={styles.previewTotal}>
        <span>Dự toán tham khảo</span>
        <div className="flex items-center gap-2 flex-wrap">
          {proposal.beforeTotalVnd != null && proposal.beforeTotalVnd !== proposal.afterTotalVnd && (
            <del className="tm-num text-[#94a3b8]">{money(proposal.beforeTotalVnd)}</del>
          )}
          <strong className="tm-num">{money(proposal.afterTotalVnd)}</strong>
          {delta != null && delta !== 0 && (
            <span className={`tm-num font-semibold ${delta < 0 ? 'text-emerald-600' : 'text-amber-600'}`}>
              {delta < 0 ? `${money(delta)}` : `+${money(delta)}`}
            </span>
          )}
        </div>
      </div>

      <div className={styles.previewActions}>
        <button type="button" className={styles.previewBtn} disabled={busy} onClick={onDiscard}>
          Hủy
        </button>
        <button type="button" className={`${styles.previewBtn} ${styles.previewBtnApply}`} disabled={busy} onClick={onApply}>
          <span>{proposal.scope === 'all' ? 'Lưu bản riêng' : 'Áp dụng'}</span>
        </button>
      </div>
    </div>
  );
}

function DataCardView({ card }) {
  const toneCls =
    card.tone === 'danger'
      ? styles.dataCardDanger
      : card.tone === 'warning'
        ? styles.dataCardWarning
        : '';
  return (
    <div className={`${styles.dataCard} ${toneCls}`}>
      <div className={styles.dataCardHead}>
        <strong>{card.title}</strong>
        {card.subtitle && <span>{card.subtitle}</span>}
      </div>
      {card.metrics?.length > 0 && (
        <div className={styles.metricsGrid}>
          {card.metrics.map((m, i) => (
            <div className={styles.metricItem} key={i}>
              <span className={styles.metricLabel}>{m.label}</span>
              <span className={`${styles.metricVal} tm-num`}>{m.value}</span>
            </div>
          ))}
        </div>
      )}
      {card.items?.length > 0 && (
        <ul className="mt-1.5 mb-0 pl-4 text-xs text-[#334155] list-disc">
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
 * Isolated via GlobalAiAssistant.module.css and rendered in document.body via React Portal.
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
  mode = 'general',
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

  const portalMounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [threads, setThreads] = useState({});
  const [conversations, setConversations] = useState([]);
  const [accessibleTrips, setAccessibleTrips] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [globalScope, setGlobalScope] = useState('general');
  const [dismissedRouteTripId, setDismissedRouteTripId] = useState(null);
  const [showTripPicker, setShowTripPicker] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState(null);
  const [confirmSend, setConfirmSend] = useState(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [copiedKey, setCopiedKey] = useState(null);
  const [meta, setMeta] = useState({
    chatEnabled: true,
    chatCreditCost: 0,
    chatDailyUsed: 0,
    chatDailyLimit: 10,
    creditsRemaining: null,
    optionsVersion: generation?.optionsVersion || 1,
  });

  const inflightByKey = useRef({});
  const mountedRef = useRef(true);
  const scrollRef = useRef(null);
  const nearBottomRef = useRef(true);
  const frameRef = useRef(null);
  const inputRef = useRef(null);
  const [panelPos, setPanelPos] = useState(null); // { left, top } on desktop/tablet when dragged
  const [isDraggingPanel, setIsDraggingPanel] = useState(false);
  const dragCleanupRef = useRef(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      dragCleanupRef.current?.();
    };
  }, []);

  useEffect(() => {
    if (!panelPos || typeof window === 'undefined') return undefined;
    const onResize = () => {
      if (window.innerWidth < 768) return;
      const el = frameRef.current;
      const w = el ? el.offsetWidth : 550;
      const h = el ? el.offsetHeight : 640;
      const maxLeft = Math.max(8, window.innerWidth - w - 8);
      const maxTop = Math.max(8, window.innerHeight - h - 8);
      setPanelPos(prev =>
        prev
          ? {
              left: Math.min(Math.max(8, prev.left), maxLeft),
              top: Math.min(Math.max(8, prev.top), maxTop),
            }
          : null
      );
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [panelPos]);

  function handleHeaderPointerDown(e) {
    if (expanded || typeof window === 'undefined' || window.innerWidth < 768) return;
    if (e.button !== undefined && e.button !== 0) return;
    const target = e.target;
    if (target?.closest?.('button, a, input, textarea, select, [role="button"]')) return;
    const el = frameRef.current;
    if (!el) return;

    e.preventDefault();
    const rect = el.getBoundingClientRect();
    const offsetX = e.clientX - rect.left;
    const offsetY = e.clientY - rect.top;
    const panelW = rect.width;
    const panelH = rect.height;

    setIsDraggingPanel(true);
    setPanelPos({ left: rect.left, top: rect.top });

    const onMove = ev => {
      const maxLeft = Math.max(8, window.innerWidth - panelW - 8);
      const maxTop = Math.max(8, window.innerHeight - panelH - 8);
      const nextLeft = Math.min(Math.max(8, ev.clientX - offsetX), maxLeft);
      const nextTop = Math.min(Math.max(8, ev.clientY - offsetY), maxTop);
      setPanelPos({ left: Math.round(nextLeft), top: Math.round(nextTop) });
    };

    const cleanup = () => {
      setIsDraggingPanel(false);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', cleanup);
      window.removeEventListener('pointercancel', cleanup);
      dragCleanupRef.current = null;
    };

    dragCleanupRef.current?.();
    dragCleanupRef.current = cleanup;
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', cleanup);
    window.addEventListener('pointercancel', cleanup);
  }

  function handleHeaderDoubleClick(e) {
    if (e.target?.closest?.('button, a, input, textarea, select')) return;
    setPanelPos(null);
  }

  function handleCopyReply(key, text) {
    if (!text) return;
    navigator.clipboard?.writeText(String(text)).then(() => {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(prev => (prev === key ? null : prev)), 1800);
    }).catch(() => {});
  }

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
            creditsRemaining: null,
          }));
          onAvailabilityChange?.(enabled);
        })
        .catch(() => {});
    } else {
      let cancelled = false;
      const t = setTimeout(() => {
        if (!cancelled) {
          setHistoryLoading(true);
          setHistoryError(null);
        }
      }, 0);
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
            creditsRemaining: ws.creditsRemaining ?? prev.creditsRemaining,
          }));
          onAvailabilityChange?.(enabled);
          setConversations(Array.isArray(ws.conversations) ? ws.conversations : []);
          setAccessibleTrips(Array.isArray(trips) ? trips : []);
          setHistoryLoading(false);
          setHistoryError(null);
        })
        .catch(() => {
          if (!active) return;
          setHistoryLoading(false);
          setHistoryError('Không thể tải danh sách cuộc trò chuyện. Vui lòng thử lại.');
        });
      return () => {
        cancelled = true;
        clearTimeout(t);
        active = false;
      };
    }
    return () => {
      active = false;
    };
  }, [isGuest, onAvailabilityChange]);

  function reloadHistoryWorkspace() {
    if (isGuest) return;
    setHistoryLoading(true);
    setHistoryError(null);
    loadGlobalAssistantWorkspace()
      .then(ws => {
        if (!mountedRef.current || !ws) return;
        setConversations(Array.isArray(ws.conversations) ? ws.conversations : []);
        setHistoryLoading(false);
      })
      .catch(() => {
        if (!mountedRef.current) return;
        setHistoryLoading(false);
        setHistoryError('Không thể tải danh sách cuộc trò chuyện. Vui lòng thử lại.');
      });
  }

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
  const busy = state.working !== null;
  const currentOptionsVersion = generation?.optionsVersion || meta.optionsVersion || 1;
  const effectiveRouteTripId = tripContext?.tripId || currentTripId;

  // Only bind trip scope automatically when the user is actually on a trip route (never on Notifications/Dashboard/Settings/etc.)
  useEffect(() => {
    if (isGuest) return undefined;
    if (!effectiveRouteTripId) {
      return undefined;
    }
    if (dismissedRouteTripId === String(effectiveRouteTripId)) {
      return undefined;
    }
    if (activeConvId || state.history.length > 0 || state.input.trim()) {
      return undefined;
    }
    const t = setTimeout(() => {
      setGlobalScope(`trip:${effectiveRouteTripId}`);
    }, 0);
    return () => clearTimeout(t);
  }, [isGuest, effectiveRouteTripId, dismissedRouteTripId, activeConvId, state.history.length, state.input]);

  const activeTripLabel = useMemo(() => {
    if (!globalScope.startsWith('trip:')) return null;
    const tId = globalScope.slice('trip:'.length);
    if (tripContext && String(tripContext.tripId) === String(tId) && tripContext.title) {
      return `Chuyến đi: ${tripContext.title}`;
    }
    const matched = accessibleTrips.find(t => String(t.tripId) === String(tId));
    return matched ? `Chuyến đi: ${matched.title}` : `Chuyến đi #${tId}`;
  }, [globalScope, tripContext, accessibleTrips]);

  const welcomeSuggestions = useMemo(
    () =>
      getRouteContextSuggestions({
        pathname,
        isGuest,
        mode,
        plannerScope,
        generation,
        currentTripId: globalScope.startsWith('trip:') ? globalScope.slice('trip:'.length) : null,
        globalScope,
      }),
    [pathname, isGuest, mode, plannerScope, generation, globalScope]
  );

  const lastAssistant = [...state.history].reverse().find(m => m.role === 'assistant');

  const plannerOptionLabel = useMemo(() => {
    if (mode !== 'planner' || !generation) return null;
    if (plannerScope === 'all') return 'Đang trao đổi về cả 3 phương án';
    const idx = (generation.options || []).findIndex(o => o.optionId === plannerScope);
    if (idx >= 0) return `Đang trao đổi về phương án ${idx + 1}`;
    const custom = (generation.customOptions || []).find(o => o.optionId === plannerScope);
    return custom ? `Đang trao đổi về ${custom.title}` : 'Đang trao đổi về phương án đã chọn';
  }, [mode, generation, plannerScope]);

  function handleScopeSelectChange(val) {
    setConfirmSend(null);
    setShowTripPicker(false);
    if (val.startsWith('planner:')) {
      const sc = val.slice('planner:'.length);
      onModeChange?.('planner');
      onPlannerScopeChange?.(sc);
      return;
    }
    onModeChange?.('general');
    if (val.startsWith('global:trip:')) {
      const tId = val.slice('global:trip:'.length);
      setDismissedRouteTripId(null);
      setGlobalScope(`trip:${tId}`);
      const existingTripConv = conversations.find(c => c.scopeType === 'TRIP' && String(c.scopeId) === String(tId));
      setActiveConvId(existingTripConv ? existingTripConv.conversationId : null);
    } else {
      if (effectiveRouteTripId) {
        setDismissedRouteTripId(String(effectiveRouteTripId));
      }
      setGlobalScope('general');
      setActiveConvId(null);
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

  // Auto-resize textarea up to 5 lines (~120px)
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [state.input, open, activeThreadKey, showHistory]);

  // Focus & Escape/Tab accessibility management
  useEffect(() => {
    if (!open) return undefined;
    const prevFocus = document.activeElement;
    const mq = window.matchMedia('(max-width: 767px)');
    const syncModal = () => {
      frameRef.current?.setAttribute('aria-modal', String(mq.matches || expanded));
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
  }, [open, expanded]);

  // Consume prefilled prompt without auto-sending (0 Credit)
  useEffect(() => {
    if (!open || !prefillPrompt || !onConsumePrefill) return;
    const t = setTimeout(() => {
      patchThread(activeThreadKey, { input: prefillPrompt });
      onConsumePrefill();
      inputRef.current?.focus();
    }, 0);
    return () => clearTimeout(t);
  }, [open, prefillPrompt, activeThreadKey, onConsumePrefill]);

  // Smart auto-scroll
  useEffect(() => {
    if (open && !showHistory && scrollRef.current && nearBottomRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [open, showHistory, activeThreadKey, state.history.length, state.pending?.proposalId, state.working, state.error]);

  function fillSuggestionIntoInput(text) {
    if (!text) return;
    patchThread(activeThreadKey, { input: text });
    setTimeout(() => {
      inputRef.current?.focus();
    }, 0);
  }

  async function executeSend(targetKey, targetMode, targetScope, targetConvId, text, reqId) {
    if (inflightByKey.current[targetKey]) return;
    inflightByKey.current[targetKey] = true;
    setConfirmSend(null);
    patchThread(targetKey, { working: 'send', error: null });

    try {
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
              previewText: res.reply ? String(res.reply).replace(/\s+/g, ' ').slice(0, 110) : '',
            },
            ...filtered,
          ];
        });
        setMeta(prev => ({
          ...prev,
          creditsRemaining: res.creditsRemaining ?? prev.creditsRemaining,
          chatDailyUsed: res.chatDailyUsed ?? prev.chatDailyUsed,
          chatDailyLimit: res.chatDailyLimit ?? prev.chatDailyLimit,
        }));
      }
      if (!window.matchMedia('(max-width: 767px)').matches) {
        inputRef.current?.focus();
      }
    } catch (err) {
      const formatted = formatAssistantError(err);
      patchThread(targetKey, {
        working: null,
        error: {
          message: formatted.message,
          isConflict: Boolean(formatted.isConflict),
          retry: formatted.retryable
            ? () => executeSend(targetKey, targetMode, targetScope, targetConvId, text, reqId)
            : null,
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

  function handleRegenerate(msgIdx) {
    if (busy) return;
    for (let j = msgIdx - 1; j >= 0; j -= 1) {
      if (state.history[j]?.role === 'user' && state.history[j]?.reply) {
        requestSend(state.history[j].reply);
        return;
      }
    }
  }

  function handleStartNewDraft() {
    if (busy) return;
    setShowHistory(false);
    setConfirmSend(null);
    setShowTripPicker(false);
    if (mode === 'planner') {
      onModeChange?.('general');
    }
    setActiveConvId(null);
    if (!effectiveRouteTripId) {
      setGlobalScope('general');
    }
    const draftKey = globalScope.startsWith('trip:') && effectiveRouteTripId ? `draft:trip:${effectiveRouteTripId}` : 'draft:general';
    patchThread(draftKey, { ...EMPTY_THREAD });
    setTimeout(() => inputRef.current?.focus(), 0);
  }

  async function handleRenameConversation(convId, newTitle) {
    if (isGuest) return;
    const updated = await renameGlobalAssistantConversation(convId, newTitle);
    setConversations(prev =>
      prev.map(c => (c.conversationId === convId ? { ...c, title: updated?.title || newTitle } : c))
    );
  }

  async function handleDeleteConversation(convId) {
    if (isGuest) return;
    try {
      await deleteGlobalAssistantConversation(convId);
      setConversations(prev => {
        const next = prev.filter(c => c.conversationId !== convId);
        if (activeConvId === convId) {
          setActiveConvId(null);
        }
        return next;
      });
      setThreads(prev => {
        const next = { ...prev };
        delete next[`conv:${convId}`];
        return next;
      });
    } catch (err) {
      patchThread(activeThreadKey, { error: { message: formatAssistantError(err).message, retry: null } });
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
      const formatted = formatAssistantError(err);
      patchThread(targetKey, {
        working: null,
        error: {
          message: formatted.message,
          isConflict: Boolean(formatted.isConflict),
          retry: formatted.isConflict ? null : () => handleApply(targetKey, targetScope, proposal, idempotencyKey),
        },
        ...(formatted.isConflict ? { pending: null } : {}),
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
          { role: 'assistant', reply: 'Đã bỏ bản nháp. Mình vẫn giữ nguyên phương án trước đó.', suggestions: [] },
        ],
      }));
    } catch (err) {
      patchThread(targetKey, {
        working: null,
        error: { message: formatAssistantError(err).message, retry: () => handleDiscard(targetKey, proposal) },
      });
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
          { role: 'assistant', reply: 'Đã hoàn tác thay đổi vừa áp dụng. Phương án đã quay về phiên bản trước đó.', suggestions: [] },
        ],
      }));
    } catch (err) {
      const formatted = formatAssistantError(err);
      patchThread(targetKey, {
        working: null,
        error: {
          message: formatted.message,
          isConflict: Boolean(formatted.isConflict),
          retry: formatted.isConflict ? null : () => handleUndo(targetKey, targetScope, undoToken, idempotencyKey),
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
      patchThread(activeThreadKey, { error: { message: formatAssistantError(err).message, retry: null } });
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      if (showHistory) {
        setShowHistory(false);
      } else if (showTripPicker) {
        setShowTripPicker(false);
      } else {
        onClose();
      }
      return;
    }
    if (e.key !== 'Tab' || !window.matchMedia('(max-width: 767px)').matches) return;
    const focusables = [...frameRef.current.querySelectorAll('select:enabled,textarea:enabled,button:enabled,a[href],input:enabled')];
    if (!focusables.length) return;
    if (e.shiftKey && (document.activeElement === focusables[0] || document.activeElement === frameRef.current)) {
      e.preventDefault();
      focusables[focusables.length - 1]?.focus();
    } else if (!e.shiftKey && document.activeElement === focusables[focusables.length - 1]) {
      e.preventDefault();
      focusables[0]?.focus();
    }
  }

  if (!portalMounted || !open || !meta.chatEnabled) return null;

  const displayName = user?.fullName || user?.name || '';
  const loginNextHref = `/login?next=${encodeURIComponent(pathname || '/')}`;
  const remainingToday = Math.max(0, Number(meta.chatDailyLimit || 0) - Number(meta.chatDailyUsed || 0));
  const showContextBar = Boolean(plannerOptionLabel || activeTripLabel || state.activeConstraints?.length > 0);
  const isHistoryView = !isGuest && mode === 'general' && showHistory;

  return createPortal(
    <>
      {expanded && (
        <div className={`${styles.backdrop} hidden md:block`} onClick={onToggleExpand} aria-hidden="true" />
      )}
      <section
        ref={frameRef}
        tabIndex={-1}
        className={`${styles.aiPanel} ${expanded ? styles.aiPanelExpanded : ''} ${isDraggingPanel ? styles.aiPanelDragging : ''}`}
        style={
          !expanded && panelPos
            ? { left: `${panelPos.left}px`, top: `${panelPos.top}px`, right: 'auto', bottom: 'auto' }
            : undefined
        }
        onKeyDown={handleKeyDown}
        role="dialog"
        aria-label="Trợ lý TripMate AI"
      >
        {isHistoryView ? (
          <AssistantHistoryPanel
            conversations={conversations}
            activeConvId={activeConvId}
            loading={historyLoading}
            error={historyError}
            onRetry={reloadHistoryWorkspace}
            onSelect={c => {
              setActiveConvId(c.conversationId);
              setGlobalScope(c.scopeType === 'TRIP' && c.scopeId ? `trip:${c.scopeId}` : 'general');
              setShowHistory(false);
            }}
            onNewConversation={handleStartNewDraft}
            onRename={handleRenameConversation}
            onDelete={handleDeleteConversation}
            onBack={() => setShowHistory(false)}
            onClosePanel={onClose}
            onHeaderPointerDown={!expanded ? handleHeaderPointerDown : undefined}
            onHeaderDoubleClick={!expanded ? handleHeaderDoubleClick : undefined}
            isDragging={isDraggingPanel}
          />
        ) : (
          <>
            {/* 03 – White Header (draggable on desktop/tablet when not expanded) */}
            <header
              className={`${styles.header} ${!expanded ? styles.headerDraggable : ''} ${isDraggingPanel ? styles.headerDragging : ''}`}
              onPointerDown={!expanded ? handleHeaderPointerDown : undefined}
              onDoubleClick={!expanded ? handleHeaderDoubleClick : undefined}
              title={!expanded ? 'Giữ chuột để di chuyển khung AI (nhấp đúp để đặt lại vị trí)' : undefined}
            >
              <div className={styles.logoCircle} aria-hidden="true">
                <SparklesIcon size={23} />
              </div>
              <div className={styles.headerText}>
                <h2 className={styles.headerTitle}>Trợ lý TripMate AI</h2>
                <p className={styles.headerSubtitle}>Đồng hành cùng bạn trên mọi hành trình</p>
              </div>
              <div className={styles.headerActions}>
                {!isGuest && mode === 'general' && (
                  <button
                    type="button"
                    className={styles.iconBtn}
                    title="Lịch sử trò chuyện"
                    aria-label="Lịch sử trò chuyện"
                    aria-expanded={false}
                    onClick={() => setShowHistory(true)}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                      <path d="M3 3v5h5" />
                      <path d="M12 7v5l4 2" />
                    </svg>
                  </button>
                )}
                {!isGuest && mode === 'planner' && generationId && (
                  <button
                    type="button"
                    className={styles.iconBtn}
                    title="Xóa lịch sử phương án"
                    aria-label="Xóa lịch sử phương án"
                    onClick={handleClearPlannerHistory}
                  >
                    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M3 6h18" />
                      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                    </svg>
                  </button>
                )}
                <button
                  type="button"
                  className={styles.iconBtn}
                  title="Cuộc trò chuyện mới"
                  aria-label="Cuộc trò chuyện mới"
                  onClick={handleStartNewDraft}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12h14" />
                    <path d="M12 5v14" />
                  </svg>
                </button>
                {onToggleExpand && (
                  <button
                    type="button"
                    className={`${styles.iconBtn} hidden md:inline-flex`}
                    title={expanded ? 'Thu nhỏ' : 'Phóng to'}
                    aria-label={expanded ? 'Thu nhỏ' : 'Phóng to'}
                    onClick={onToggleExpand}
                  >
                    {expanded ? (
                      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polyline points="4 14 10 14 10 20" />
                        <polyline points="20 10 14 10 14 4" />
                        <line x1="14" x2="21" y1="10" y2="3" />
                        <line x1="3" x2="10" y1="21" y2="14" />
                      </svg>
                    ) : (
                      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polyline points="15 3 21 3 21 9" />
                        <polyline points="9 21 3 21 3 15" />
                        <line x1="21" x2="14" y1="3" y2="10" />
                        <line x1="3" x2="10" y1="21" y2="14" />
                      </svg>
                    )}
                  </button>
                )}
                <button
                  type="button"
                  className={styles.iconBtn}
                  title="Đóng"
                  aria-label="Đóng"
                  onClick={onClose}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                  </svg>
                </button>
              </div>
            </header>

            {/* 04 – Removable Context Chip Bar */}
            {showContextBar && (
              <div className={styles.contextBar}>
                {plannerOptionLabel && (
                  <span className={styles.contextChip}>
                    <span>{plannerOptionLabel}</span>
                    <button
                      type="button"
                      className={styles.contextChipClose}
                      aria-label="Chuyển sang hỏi chung"
                      title="Chuyển sang hỏi chung"
                      onClick={() => handleScopeSelectChange('global:general')}
                    >
                      ×
                    </button>
                  </span>
                )}
                {!plannerOptionLabel && activeTripLabel && (
                  <span className={styles.contextChip}>
                    <span>{activeTripLabel}</span>
                    <button
                      type="button"
                      className={styles.contextChipClose}
                      aria-label="Bỏ ngữ cảnh chuyến đi"
                      title="Bỏ ngữ cảnh chuyến đi"
                      onClick={() => handleScopeSelectChange('global:general')}
                    >
                      ×
                    </button>
                  </span>
                )}
                {state.activeConstraints?.slice(0, 3).map((c, idx) => (
                  <span key={idx} className={styles.constraintChip} title={c}>
                    ✓ {c}
                  </span>
                ))}
              </div>
            )}

            <div className={styles.bodyWrap}>
            <div
              className={styles.messageBody}
              ref={scrollRef}
              onScroll={e => {
                const el = e.currentTarget;
                const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
                nearBottomRef.current = nearBottom;
                setShowScrollBottom(!nearBottom && state.history.length > 0);
              }}
            >
              {state.history.length === 0 ? (
                /* 05 & 06 – Welcome Screen + 3 Suggestion Cards */
                <div className={styles.welcome}>
                  <h3 className={styles.welcomeTitle}>
                    {isGuest
                      ? 'Xin chào! Mình là TripMate AI.'
                      : `Xin chào${displayName ? ` ${displayName}` : ''}! 👋`}
                  </h3>
                  <p className={styles.welcomeSubtitle}>
                    {isGuest
                      ? 'Hỏi mình về cách sử dụng TripMate AI hoặc đăng nhập để trò chuyện với Gemini AI.'
                      : 'Hỏi mình về điểm đến, lịch trình hay chi phí chuyến đi.'}
                  </p>

                  <div className={styles.welcomeSectionLabel}>Gợi ý dành cho bạn</div>
                  <div className={styles.suggestionList}>
                    {welcomeSuggestions.slice(0, 3).map(s => (
                      <button
                        key={s}
                        type="button"
                        className={styles.suggestionCard}
                        onClick={() => fillSuggestionIntoInput(s)}
                      >
                        <span className={styles.suggestionIconCircle}>
                          <SparklesIcon size={18} />
                        </span>
                        <span className={styles.suggestionText}>{s}</span>
                        <svg className={styles.suggestionChevron} width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="m9 18 6-6-6-6" />
                        </svg>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className={styles.log} role="log" aria-live="polite" aria-relevant="additions">
                  {state.history.map((item, idx) => {
                    const msgKey = `${activeThreadKey}-${idx}`;
                    const isUser = item.role === 'user';
                    return (
                      <div key={msgKey} className={`${styles.msgRow} ${isUser ? styles.msgRowUser : styles.msgRowBot}`}>
                        {!isUser && (
                          <div className={styles.botAvatar} aria-hidden="true">
                            <SparklesIcon size={15} />
                          </div>
                        )}
                        <div className={isUser ? styles.userBubble : styles.botBubble}>
                          <span className={styles.srOnly}>{isUser ? 'Bạn' : 'Trợ lý'}</span>
                          {isUser ? (
                            <div className="whitespace-pre-wrap">{item.reply}</div>
                          ) : (
                            <AssistantMarkdown content={item.reply} />
                          )}

                          {item.dataCards?.length > 0 &&
                            item.dataCards.map((card, cIdx) => <DataCardView key={cIdx} card={card} />)}

                          {item.actionProposal && (
                            <AiActionCard
                              proposal={item.actionProposal}
                              onRequestRefine={prop => {
                                const hint =
                                  prop.actionType === 'ADD_TRIP_ACTIVITY' ? 'Muộn hơn 1 tiếng đi' : 'Thêm ';
                                patchThread(activeThreadKey, { input: hint });
                                inputRef.current?.focus();
                              }}
                            />
                          )}

                          {item.tripChoices?.length > 0 && (
                            <div className={styles.navActionRow}>
                              {item.tripChoices.map(tc => (
                                <button
                                  key={tc.tripId}
                                  type="button"
                                  className={styles.navActionLink}
                                  onClick={() => handleScopeSelectChange(`global:trip:${tc.tripId}`)}
                                >
                                  Chuyển sang: {tc.title}
                                </button>
                              ))}
                            </div>
                          )}

                          {item.navActions?.length > 0 && (
                            <div className={styles.navActionRow}>
                              {item.navActions.map((act, aIdx) => (
                                <Link key={aIdx} href={act.href} className={styles.navActionLink}>
                                  <span>{act.label}</span>
                                  <span aria-hidden="true">→</span>
                                </Link>
                              ))}
                            </div>
                          )}

                          {item.requiresAuth && (
                            <div>
                              <Link href={loginNextHref} className={styles.authCta} onClick={onClose}>
                                <span>Đăng nhập để trò chuyện với AI</span>
                              </Link>
                            </div>
                          )}

                          {!isUser && item.reply && (
                            <div className={styles.msgActions}>
                              <button
                                type="button"
                                className={styles.msgActionBtn}
                                onClick={() => handleCopyReply(msgKey, item.reply)}
                                aria-label="Sao chép câu trả lời"
                              >
                                {copiedKey === msgKey ? 'Đã chép' : 'Sao chép'}
                              </button>
                              {idx === state.history.length - 1 && !busy && (
                                <button
                                  type="button"
                                  className={styles.msgActionBtn}
                                  onClick={() => handleRegenerate(idx)}
                                  title={
                                    meta.chatCreditCost > 0
                                      ? `Tạo lại câu trả lời (${meta.chatCreditCost} Credit)`
                                      : 'Tạo lại câu trả lời'
                                  }
                                >
                                  {meta.chatCreditCost > 0
                                    ? `Tạo lại (${meta.chatCreditCost} Credit)`
                                    : 'Tạo lại'}
                                </button>
                              )}
                            </div>
                          )}
                        </div>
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
                      className={styles.undoBtn}
                      disabled={busy}
                      onClick={() => handleUndo(activeThreadKey, plannerScope, state.undoToken)}
                    >
                      <span>Hoàn tác thay đổi vừa áp dụng</span>
                    </button>
                  )}

                  {!busy && !state.error && lastAssistant?.suggestions?.length > 0 && (
                    <div className={styles.followupRow}>
                      {lastAssistant.suggestions.slice(0, 3).map(s => (
                        <button
                          key={s}
                          type="button"
                          className={styles.followupChip}
                          onClick={() => fillSuggestionIntoInput(s)}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {state.working && (
                <div role="status" className={styles.waitRow}>
                  <div className={styles.botAvatar} aria-hidden="true">
                    <SparklesIcon size={15} />
                  </div>
                  <div className={styles.typingBubble}>
                    {state.working === 'send' ? (
                      <span className={styles.dots} aria-label="Trợ lý AI đang trả lời">
                        <span />
                        <span />
                        <span />
                      </span>
                    ) : (
                      <span>
                        {state.working === 'apply'
                          ? 'Đang áp dụng bản xem trước…'
                          : state.working === 'undo'
                            ? 'Đang hoàn tác…'
                            : 'Đang hủy bản nháp…'}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {state.error && (
                <div className={styles.errorBox} role="alert">
                  <span className="flex-1">{state.error.message}</span>
                  {state.error.retry && (
                    <button type="button" className={styles.errorRetryBtn} onClick={state.error.retry}>
                      Thử lại
                    </button>
                  )}
                  {state.error.isConflict && plannerContext?.onReloadGeneration && (
                    <button
                      type="button"
                      className={styles.errorRetryBtn}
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

            {showScrollBottom && (
              <button
                type="button"
                className={styles.scrollDownBtn}
                onClick={() => {
                  if (scrollRef.current) {
                    scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
                    nearBottomRef.current = true;
                    setShowScrollBottom(false);
                  }
                }}
              >
                ↓ Xuống tin nhắn mới
              </button>
            )}
          </div>

        {confirmSend && (
          <div className={styles.confirmBar} role="alertdialog" aria-label="Xác nhận sử dụng AI Credit">
            <div>
              Lượt hỏi AI này tốn <strong className="tm-num">{meta.chatCreditCost} AI Credit</strong>. Bạn xác nhận gửi?
            </div>
            <div className={styles.confirmActions}>
              <button type="button" className={styles.confirmCancelBtn} onClick={() => setConfirmSend(null)}>
                Hủy
              </button>
              <button
                type="button"
                className={styles.confirmOkBtn}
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

        {/* 07, 08, 09 – Fixed Composer */}
          <footer className={styles.composer}>
            {showTripPicker && !isGuest && accessibleTrips.length > 0 && (
              <div className={styles.tripPopover} role="listbox" aria-label="Chọn chuyến đi làm ngữ cảnh">
                {accessibleTrips.map(t => (
                  <button
                    key={t.tripId}
                    type="button"
                    className={styles.tripPopoverItem}
                    onClick={() => handleScopeSelectChange(`global:trip:${t.tripId}`)}
                  >
                    Chuyến đi: {t.title}
                  </button>
                ))}
              </div>
            )}

            <form
              className={styles.composerBox}
              onSubmit={e => {
                e.preventDefault();
                requestSend(state.input);
              }}
            >
              <textarea
                ref={inputRef}
                className={styles.composerTextarea}
                aria-label="Nhập câu hỏi cho trợ lý TripMate"
                placeholder="Hỏi TripMate bất cứ điều gì..."
                rows={1}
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
                className={styles.sendBtn}
                disabled={busy || !state.input.trim()}
                aria-label="Gửi tin nhắn"
                title="Gửi tin nhắn"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m5 12 7-7 7 7" />
                  <path d="M12 19V5" />
                </svg>
              </button>
            </form>

            <div className={`${styles.composerMeta} tm-num`}>
              <div className={styles.metaLeft}>
                <span>
                  {isGuest
                    ? 'Hướng dẫn miễn phí'
                    : `Còn ${remainingToday}/${meta.chatDailyLimit} lượt hỏi hôm nay`}
                </span>
                {!isGuest && meta.creditsRemaining !== null && (
                  <span
                    className={styles.creditBadge}
                    title={`Số dư tài khoản: ${meta.creditsRemaining} AI Credit`}
                  >
                    {meta.creditsRemaining} Credit
                  </span>
                )}
                {!isGuest && mode === 'general' && accessibleTrips.length > 0 && !activeTripLabel && (
                  <button
                    type="button"
                    className={styles.tripPickBtn}
                    onClick={() => setShowTripPicker(v => !v)}
                    aria-expanded={showTripPicker}
                  >
                    + Chuyến đi
                  </button>
                )}
              </div>
              <span className={styles.metaRight}>Enter để gửi</span>
            </div>
          </footer>
          </>
        )}
      </section>
    </>,
    document.body
  );
}
