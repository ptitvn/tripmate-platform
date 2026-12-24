'use client';
import { useState } from 'react';
import Link from 'next/link';
import { errorText, money } from '@/lib/api';
import {
  cancelAiActionProposal,
  confirmAiActionProposal,
  undoAiActionProposal,
} from '@/services/ai-planner.service';

function makeIdemKey() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `act-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function broadcastTripDataChanged(tripId, actionType) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('tripmate:trip-data-changed', { detail: { tripId, actionType } }));
  }
}

/**
 * Interactive Phase 12 Action Confirmation Card rendered inside TripMateChat:
 * - Checklist preview with per-item checkboxes + duplicate warnings
 * - Activity preview with day/time/cost/conflict/locked warnings
 * - Confirm / Refine / Cancel buttons, Success card with View link + Undo
 */
export default function AiActionCard({ proposal, onRequestRefine }) {
  const [status, setStatus] = useState(proposal.status || 'PENDING'); // PENDING | EXECUTED | CANCELLED | UNDONE
  const [selectedSet, setSelectedSet] = useState(() => {
    const initial = new Set();
    (proposal.checklistItems || []).forEach((it, idx) => {
      if (it.selected) initial.add(idx);
    });
    return initial;
  });
  const [busy, setBusy] = useState(false);
  const [execResult, setExecResult] = useState(null);
  const [errMsg, setErrMsg] = useState('');
  const [confirmIdemKey] = useState(() => makeIdemKey());

  const isChecklist = proposal.actionType === 'ADD_CHECKLIST_ITEMS';
  const isActivity = proposal.actionType === 'ADD_TRIP_ACTIVITY';
  const act = proposal.activity;

  function toggleItem(idx) {
    setSelectedSet(prev => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  }

  async function handleConfirm() {
    if (busy || status !== 'PENDING') return;
    setBusy(true);
    setErrMsg('');
    try {
      const res = await confirmAiActionProposal(proposal.proposalId, {
        idempotencyKey: confirmIdemKey,
        selectedIndices: isChecklist ? [...selectedSet] : null,
      });
      setStatus('EXECUTED');
      setExecResult(res);
      broadcastTripDataChanged(proposal.tripId, proposal.actionType);
    } catch (e) {
      setErrMsg(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  async function handleCancel() {
    if (busy || status !== 'PENDING') return;
    setBusy(true);
    setErrMsg('');
    try {
      await cancelAiActionProposal(proposal.proposalId);
      setStatus('CANCELLED');
    } catch (e) {
      setErrMsg(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  async function handleUndo() {
    if (busy || status !== 'EXECUTED') return;
    setBusy(true);
    setErrMsg('');
    try {
      await undoAiActionProposal(proposal.proposalId);
      setStatus('UNDONE');
      broadcastTripDataChanged(proposal.tripId, proposal.actionType);
    } catch (e) {
      setErrMsg(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  if (status === 'CANCELLED') {
    return (
      <div className="tc-datacard" role="status">
        <div className="tc-datacard-head">
          <strong>Đã hủy đề xuất · {proposal.title}</strong>
          <span>Không có dữ liệu nào bị thay đổi.</span>
        </div>
      </div>
    );
  }

  if (status === 'UNDONE') {
    return (
      <div className="tc-datacard" role="status">
        <div className="tc-datacard-head">
          <strong>Đã hoàn tác · {proposal.title}</strong>
          <span>Mục vừa thêm đã được gỡ khỏi chuyến đi.</span>
        </div>
      </div>
    );
  }

  if (status === 'EXPIRED') {
    return (
      <div className="tc-datacard" role="status">
        <div className="tc-datacard-head">
          <strong>Đề xuất đã hết hạn · {proposal.title}</strong>
          <span>Vui lòng gửi lại yêu cầu để tạo đề xuất mới. Không có dữ liệu nào bị thay đổi.</span>
        </div>
      </div>
    );
  }

  if (status === 'SUPERSEDED') {
    return (
      <div className="tc-datacard" role="status">
        <div className="tc-datacard-head">
          <strong>Đã thay thế bằng đề xuất mới hơn · {proposal.title}</strong>
          <span>Hãy xem bản xem trước cập nhật bên dưới.</span>
        </div>
      </div>
    );
  }

  if (status === 'EXECUTED') {
    const viewHref =
      execResult?.viewHref ||
      (isChecklist ? `/app/checklist?tripId=${proposal.tripId}` : `/app/trips/${proposal.tripId}`);
    const message = execResult?.message || `Đã xác nhận & thực hiện · ${proposal.title}`;
    const canUndo = execResult ? Boolean(execResult.canUndo) : true;
    return (
      <div className="tc-datacard" role="status" style={{ borderColor: '#007F7B', background: '#effaf6' }}>
        <div className="tc-datacard-head">
          <strong className="flex items-center gap-1.5 text-[#0B253B]">
            <span className="material-symbols-outlined text-[17px] text-[#007F7B]" aria-hidden="true">check_circle</span>
            <span>{message}</span>
          </strong>
          <span>Chuyến đi: {proposal.tripTitle} · Đã đồng bộ giao diện</span>
        </div>
        <div className="tc-nav-actions">
          {viewHref && (
            <Link href={viewHref} className="tc-nav-link">
              <span>Xem dữ liệu vừa cập nhật</span>
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">arrow_forward</span>
            </Link>
          )}
          {canUndo && (
            <button type="button" className="tc-undo" disabled={busy} onClick={handleUndo}>
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">undo</span>
              <span>{busy ? 'Đang hoàn tác…' : 'Hoàn tác'}</span>
            </button>
          )}
        </div>
        {errMsg && <div className="tc-error" role="alert">{errMsg}</div>}
      </div>
    );
  }

  const disableConfirm =
    busy ||
    (isChecklist && selectedSet.size === 0) ||
    (isActivity && act?.lockedConflict);

  return (
    <div className="tc-preview" role="region" aria-label={`Xác nhận hành động: ${proposal.title}`}>
      <div className="tc-title">
        <span className="material-symbols-outlined text-[18px] text-[#007F7B]" aria-hidden="true">
          {isChecklist ? 'checklist' : 'event_available'}
        </span>
        <span>{isChecklist ? 'Đề xuất Checklist' : 'Đề xuất Lịch trình'} · {proposal.tripTitle}</span>
      </div>

      {/* Checklist interactive items */}
      {isChecklist && proposal.checklistItems?.length > 0 && (
        <div className="flex flex-col gap-1.5">
          {proposal.checklistItems.map((it, idx) => (
            <label
              key={idx}
              className="flex items-start gap-2 rounded-lg bg-[#F8F7F3] border border-[#E2E8F0] px-2.5 py-2 text-xs cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedSet.has(idx)}
                disabled={busy}
                onChange={() => toggleItem(idx)}
                className="mt-0.5 accent-[#007F7B]"
              />
              <span className="flex-1">
                <strong className="text-[#102F43]">{it.title}</strong>
                <span className="block text-[11px] text-[#64748B]">
                  {it.category} · {it.priority === 'ESSENTIAL' ? 'Thiết yếu' : 'Nên mang'}
                  {it.duplicate ? ' · Đã có trong checklist' : ''}
                </span>
              </span>
            </label>
          ))}
        </div>
      )}

      {/* Activity details */}
      {isActivity && act && (
        <div className="flex flex-col gap-1.5 text-xs">
          <div className="tc-change">
            <b>{act.title}</b>
            <span>
              Ngày {act.dayNumber}{act.date ? ` (${act.date})` : ''} · {act.startTime}–{act.endTime} · {act.category}
            </span>
          </div>
          {act.estimatedCostVnd > 0 && (
            <div className="tc-total">
              <span>Chi phí dự kiến</span>
              <strong className="tm-num">{money(act.estimatedCostVnd)}</strong>
            </div>
          )}
          {act.estimationNote && (
            <p className="m-0 text-[11px] text-[#64748B]">{act.estimationNote}</p>
          )}
        </div>
      )}

      {proposal.warnings?.length > 0 && (
        <div className="tc-warn">
          {proposal.warnings.map((w, i) => (
            <div key={i}>• {w}</div>
          ))}
        </div>
      )}

      {errMsg && <div className="tc-error" role="alert">{errMsg}</div>}

      <div className="tc-actions">
        <button type="button" disabled={busy} onClick={handleCancel}>
          Hủy
        </button>
        {onRequestRefine && (
          <button type="button" disabled={busy} onClick={() => onRequestRefine(proposal)}>
            Chỉnh lại
          </button>
        )}
        <button type="button" className="tc-apply" disabled={disableConfirm} onClick={handleConfirm}>
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">check</span>
          <span>{busy ? 'Đang lưu…' : 'Xác nhận'}</span>
        </button>
      </div>
    </div>
  );
}
