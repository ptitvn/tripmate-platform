'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ApiError, errorText, money } from '@/lib/api';
import {
  applyOptionChatProposal,
  clearOptionChatHistory,
  discardOptionChatProposal,
  loadOptionChatWorkspace,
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
  working: null, // null | 'send' | 'apply' | 'undo' | 'discard'
  error: null,
};

function buildWelcome(scope, generation) {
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

/**
 * Mount keyed by `${userId}:${generationId}` so switching accounts or generations never leaks threads.
 */
export default function TripMateChat({
  open,
  onClose,
  scope,
  onScopeChange,
  generation,
  onGenerationUpdated,
  onReloadGeneration,
  onQuotaChanged,
}) {
  const [threads, setThreads] = useState({});
  const [meta, setMeta] = useState({
    loaded: false,
    chatEnabled: true,
    chatCreditCost: 0,
    chatDailyUsed: 0,
    chatDailyLimit: 25,
    optionsVersion: generation?.optionsVersion || 1,
  });
  const [confirmSend, setConfirmSend] = useState(null); // { scope, text, requestId } when chatCreditCost > 0

  const inflightByScope = useRef({});
  const scrollRef = useRef(null);
  const frameRef = useRef(null);
  const inputRef = useRef(null);

  const generationId = generation?.generationId;
  const currentOptionsVersion = generation?.optionsVersion || meta.optionsVersion || 1;

  const choices = useMemo(() => {
    const list = [{ id: 'all', label: 'Cả 3 phương án (so sánh / gợi ý mới)' }];
    (generation?.options || []).forEach((o, idx) => {
      list.push({ id: o.optionId, label: `Phương án ${idx + 1}: ${o.title}` });
    });
    (generation?.customOptions || []).forEach((o, idx) => {
      list.push({ id: o.optionId, label: `Bản riêng ${idx + 1}: ${o.title}` });
    });
    return list;
  }, [generation?.options, generation?.customOptions]);

  // Load persisted threads from backend when generation opens
  useEffect(() => {
    if (!generationId) return undefined;
    let active = true;
    loadOptionChatWorkspace(generationId)
      .then(ws => {
        if (!active || !ws) return;
        setMeta({
          loaded: true,
          chatEnabled: ws.chatEnabled !== false,
          chatCreditCost: Number(ws.chatCreditCost || 0),
          chatDailyUsed: Number(ws.chatDailyUsed || 0),
          chatDailyLimit: Number(ws.chatDailyLimit || 25),
          optionsVersion: Number(ws.optionsVersion || 1),
        });
        if (ws.threads && typeof ws.threads === 'object') {
          setThreads(prev => {
            const next = { ...prev };
            Object.entries(ws.threads).forEach(([sc, serverThread]) => {
              const existing = prev[sc] || EMPTY_THREAD;
              next[sc] = {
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
      .catch(() => {
        if (active) setMeta(prev => ({ ...prev, loaded: true }));
      });
    return () => {
      active = false;
    };
  }, [generationId]);

  const state = threads[scope] || EMPTY_THREAD;
  const starter = useMemo(() => buildWelcome(scope, generation), [scope, generation]);
  const lastAssistant = [...state.history].reverse().find(m => m.role === 'assistant') || starter;
  const busy = state.working !== null;

  function patchThread(targetScope, patchOrFn) {
    setThreads(prev => {
      const current = prev[targetScope] || EMPTY_THREAD;
      const patch = typeof patchOrFn === 'function' ? patchOrFn(current) : patchOrFn;
      return { ...prev, [targetScope]: { ...current, ...patch } };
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

  // Auto-scroll on new message/status in active scope
  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [open, scope, state.history.length, state.pending?.proposalId, state.working, state.error]);

  async function executeSend(targetScope, text, reqId) {
    if (inflightByScope.current[targetScope]) return;
    inflightByScope.current[targetScope] = true;
    setConfirmSend(null);
    patchThread(targetScope, { working: 'send', error: null });

    try {
      const currentPending = threads[targetScope]?.pending;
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

      patchThread(targetScope, cur => ({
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

      if (res.creditsCharged > 0) {
        onQuotaChanged?.();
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

      patchThread(targetScope, {
        working: null,
        error: {
          message,
          isConflict,
          retry: isConflict || isAuth ? null : () => executeSend(targetScope, text, reqId),
        },
      });
    } finally {
      delete inflightByScope.current[targetScope];
    }
  }

  function requestSend(rawText, existingReqId) {
    const text = (rawText || '').trim();
    if (!text || text.length > 1200) return;
    if (inflightByScope.current[scope]) return;

    const reqId = existingReqId || createRequestId();
    // If backend configures credit cost > 0, require explicit user confirmation even for quick suggestions
    if (meta.chatCreditCost > 0 && !existingReqId) {
      setConfirmSend({ scope, text, requestId: reqId });
      return;
    }
    executeSend(scope, text, reqId);
  }

  async function handleApply(targetScope, proposal, idempotencyKey = createRequestId()) {
    if (!proposal || inflightByScope.current[targetScope]) return;
    inflightByScope.current[targetScope] = true;
    patchThread(targetScope, { working: 'apply', error: null });

    try {
      const res = await applyOptionChatProposal(generationId, proposal.proposalId, {
        expectedOptionsVersion: currentOptionsVersion,
        idempotencyKey,
      });

      if (res?.generation) {
        onGenerationUpdated?.(res.generation);
      }
      setMeta(prev => ({
        ...prev,
        optionsVersion: res?.optionsVersion || prev.optionsVersion + 1,
      }));

      const reply =
        targetScope === 'all'
          ? `Đã lưu bản riêng "${proposal.proposedOption?.title || proposal.title}". Cả 3 phương án ban đầu vẫn được giữ nguyên.`
          : `Đã áp dụng thay đổi vào phương án đang chọn. Các phương án còn lại vẫn giữ nguyên.`;

      patchThread(targetScope, cur => ({
        pending: null,
        undoToken: res?.undoToken || null,
        working: null,
        error: null,
        history: [...cur.history, { role: 'assistant', reply, suggestions: [] }],
      }));
    } catch (err) {
      const isConflict = (err instanceof ApiError && err.status === 409) || err?.code === 'VERSION_CONFLICT';
      patchThread(targetScope, {
        working: null,
        error: {
          message: isConflict
            ? 'Phương án đã thay đổi ở nơi khác. Hãy tải lại dữ liệu trước khi áp dụng.'
            : errorText(err),
          isConflict,
          retry: isConflict ? null : () => handleApply(targetScope, proposal, idempotencyKey),
        },
        ...(isConflict ? { pending: null } : {}),
      });
    } finally {
      delete inflightByScope.current[targetScope];
    }
  }

  async function handleDiscard(targetScope, proposal) {
    if (!proposal || inflightByScope.current[targetScope]) return;
    inflightByScope.current[targetScope] = true;
    patchThread(targetScope, { working: 'discard', error: null });
    try {
      await discardOptionChatProposal(generationId, proposal.proposalId);
      patchThread(targetScope, cur => ({
        pending: null,
        working: null,
        error: null,
        history: [
          ...cur.history,
          {
            role: 'assistant',
            reply: 'Đã bỏ bản nháp. Mình vẫn giữ nguyên phương án trước đó.',
            suggestions: starter.suggestions,
          },
        ],
      }));
    } catch (err) {
      patchThread(targetScope, {
        working: null,
        error: { message: errorText(err), retry: () => handleDiscard(targetScope, proposal) },
      });
    } finally {
      delete inflightByScope.current[targetScope];
    }
  }

  async function handleUndo(targetScope, undoToken, idempotencyKey = createRequestId()) {
    if (!undoToken || inflightByScope.current[targetScope]) return;
    inflightByScope.current[targetScope] = true;
    patchThread(targetScope, { working: 'undo', error: null });
    try {
      const res = await undoOptionChatApply(generationId, {
        scope: targetScope,
        undoToken,
        expectedOptionsVersion: currentOptionsVersion,
        idempotencyKey,
      });
      if (res?.generation) {
        onGenerationUpdated?.(res.generation);
      }
      setMeta(prev => ({
        ...prev,
        optionsVersion: res?.optionsVersion || prev.optionsVersion + 1,
      }));
      patchThread(targetScope, cur => ({
        pending: null,
        undoToken: null,
        working: null,
        error: null,
        history: [
          ...cur.history,
          {
            role: 'assistant',
            reply: 'Đã hoàn tác thay đổi vừa áp dụng. Phương án đã quay về phiên bản trước đó.',
            suggestions: starter.suggestions,
          },
        ],
      }));
    } catch (err) {
      const isConflict = (err instanceof ApiError && err.status === 409) || err?.code === 'VERSION_CONFLICT';
      patchThread(targetScope, {
        working: null,
        error: {
          message: isConflict ? 'Phương án đã thay đổi. Hãy tải lại dữ liệu.' : errorText(err),
          isConflict,
          retry: isConflict ? null : () => handleUndo(targetScope, undoToken, idempotencyKey),
        },
      });
    } finally {
      delete inflightByScope.current[targetScope];
    }
  }

  async function handleClearHistory() {
    if (busy) return;
    try {
      await clearOptionChatHistory(generationId);
      setThreads({});
      setConfirmSend(null);
    } catch (err) {
      patchThread(scope, { error: { message: errorText(err), retry: null } });
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key !== 'Tab' || !window.matchMedia('(max-width: 760px)').matches) return;
    const focusables = [...frameRef.current.querySelectorAll('select:enabled,textarea:enabled,button:enabled')];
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

  const tripLabel = `${generation?.destination || 'Chuyến đi'} • ${generation?.durationDays || ''} ngày • ${generation?.travelerCount || ''} người`;

  return (
    <>
      <div className="tc-backdrop md:hidden" onClick={onClose} aria-hidden="true" />
      <aside
        ref={frameRef}
        tabIndex={-1}
        className="tc-chat"
        onKeyDown={handleKeyDown}
        role="dialog"
        aria-label="Hỏi trợ lý TripMate AI"
      >
        <header className="tc-head">
          <div className="tc-spark">
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">auto_awesome</span>
          </div>
          <div className="tc-head-text">
            <h2>Trợ lý TripMate</h2>
            <p className="tm-num">{tripLabel}</p>
          </div>
          {Object.keys(threads).length > 0 && (
            <button
              type="button"
              className="tc-icon"
              title="Xóa lịch sử trò chuyện"
              aria-label="Xóa lịch sử trò chuyện"
              onClick={handleClearHistory}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">delete_sweep</span>
            </button>
          )}
          <button type="button" className="tc-icon" aria-label="Đóng trò chuyện" onClick={onClose}>
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">close</span>
          </button>
        </header>

        <div className="tc-context-wrap">
          <div className="tc-context">
            <span className="material-symbols-outlined tc-context-icon" aria-hidden="true">forum</span>
            <select
              aria-label="Phạm vi trò chuyện"
              value={scope}
              onChange={e => {
                setConfirmSend(null);
                onScopeChange(e.target.value);
              }}
            >
              {choices.map(c => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
            <span className="material-symbols-outlined tc-context-chevron" aria-hidden="true">expand_more</span>
          </div>

          {state.activeConstraints?.length > 0 && (
            <div className="tc-constraints" aria-label="Ràng buộc đang giữ">
              {state.activeConstraints.slice(0, 4).map((c, idx) => (
                <span key={idx} className="tc-constraint-chip" title={c}>
                  ✓ {c}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="tc-scroll" ref={scrollRef}>
          <div className="tc-log" role="log" aria-live="polite" aria-relevant="additions">
            {[starter, ...state.history].map((item, idx) => (
              <div key={`${scope}-${idx}`} className={item.role === 'user' ? 'tc-user' : 'tc-bot'}>
                <span className="tc-sr">{item.role === 'user' ? 'Bạn' : 'Trợ lý'}</span>
                {item.reply}
              </div>
            ))}

            {state.pending && (
              <ProposalPreview
                proposal={state.pending}
                busy={busy}
                onApply={() => handleApply(scope, state.pending)}
                onDiscard={() => handleDiscard(scope, state.pending)}
              />
            )}

            {state.undoToken && !state.pending && (
              <button
                type="button"
                className="tc-undo"
                disabled={busy}
                onClick={() => handleUndo(scope, state.undoToken)}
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
                    ? 'Trợ lý AI đang phân tích…'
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
                {state.error.isConflict && onReloadGeneration && (
                  <button
                    type="button"
                    onClick={() => {
                      patchThread(scope, { error: null });
                      onReloadGeneration();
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
                onClick={() => executeSend(confirmSend.scope, confirmSend.text, confirmSend.requestId)}
              >
                Xác nhận gửi ({meta.chatCreditCost} Credit)
              </button>
            </div>
          </div>
        )}

        <div className="tc-end">
          <div className="tc-price tm-num">
            <span>
              {meta.chatCreditCost > 0
                ? `Phí hỏi AI: ${meta.chatCreditCost} Credit/lượt • Áp dụng & hoàn tác: 0 Credit`
                : 'Hỏi AI: Miễn phí (bản thử nghiệm MVP) • Áp dụng: 0 Credit'}
            </span>
            <span>
              {meta.chatDailyUsed}/{meta.chatDailyLimit} lượt
            </span>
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
              placeholder={state.pending ? 'Bạn muốn chỉnh thêm gì trên bản nháp này?' : 'Nhắn cho TripMate bằng tiếng Việt…'}
              rows={2}
              maxLength={1200}
              readOnly={busy}
              value={state.input}
              onChange={e => patchThread(scope, { input: e.target.value })}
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
          <div className="tc-note">
            Chi phí là ước tính tham khảo. Đóng cửa sổ sẽ không áp dụng bản nháp.
          </div>
        </div>
      </aside>
    </>
  );
}
