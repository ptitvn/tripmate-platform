'use client';
import { useState } from 'react';
import { errorText, money } from '@/lib/api';

const REPLACE_REASONS = [
  'Tìm nơi yên tĩnh hơn',
  'Tìm địa điểm rẻ hơn',
  'Tìm địa điểm gần hơn',
  'Phù hợp gia đình / trẻ em',
  'Quán cafe đẹp hơn',
  'Hoạt động trong nhà (tránh mưa/nắng)',
  'Ít phải đi bộ hơn',
];

const REGEN_GOALS = [
  'Giảm số lượng hoạt động & tăng nghỉ ngơi',
  'Giảm ngân sách ngày này',
  'Tăng trải nghiệm ẩm thực địa phương',
  'Ưu tiên hoạt động trong nhà',
  'Ưu tiên thiên nhiên yên tĩnh',
  'Hạn chế di chuyển xa',
];

export function ReplaceActivityDialog({ activity, onPropose, onApply, onClose }) {
  const [reason, setReason] = useState(REPLACE_REASONS[0]);
  const [customInstruction, setCustomInstruction] = useState('');
  const [loading, setLoading] = useState(false);
  const [applyingId, setApplyingId] = useState('');
  const [proposal, setProposal] = useState(null);
  const [error, setError] = useState('');

  async function handlePropose() {
    if (loading) return;
    setLoading(true);
    setError('');
    try {
      const res = await onPropose({ reason, customInstruction: customInstruction.trim() });
      setProposal(res);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setLoading(false);
    }
  }

  async function handleApply(suggestionId) {
    if (!proposal || applyingId) return;
    setApplyingId(suggestionId);
    setError('');
    try {
      await onApply({ proposalId: proposal.proposalId, suggestionId });
      onClose();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setApplyingId('');
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border border-border bg-surface p-6 shadow-xl flex flex-col gap-4">
        <div className="flex items-start justify-between gap-2 border-b border-border pb-3">
          <div>
            <h3 className="font-headline text-title-lg text-on-surface">AI đề xuất hoạt động thay thế</h3>
            <p className="text-xs text-on-surface-muted mt-0.5">
              Hoạt động hiện tại: <strong>{activity.title}</strong> ({activity.startTime}–{activity.endTime}, {money(activity.estimatedCost)})
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-xl font-bold text-on-surface-muted px-2">×</button>
        </div>

        {error && <div role="alert" className="rounded-lg border border-error bg-error-container p-3 text-xs text-on-error-container">{error}</div>}

        {!proposal ? (
          <div className="flex flex-col gap-3.5">
            <div className="flex flex-wrap gap-2">
              {REPLACE_REASONS.map(r => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setReason(r)}
                  className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${
                    reason === r ? 'border-primary bg-primary text-on-primary' : 'border-border bg-background text-on-surface hover:border-primary'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
            <label className="flex flex-col gap-1 text-xs">
              <span className="font-label text-on-surface-muted">Yêu cầu bổ sung (tùy chọn)</span>
              <input
                type="text"
                value={customInstruction}
                onChange={e => setCustomInstruction(e.target.value)}
                placeholder="Ví dụ: Quán có view hồ, giá dưới 200k..."
                className="rounded-md border border-border bg-background px-3 py-2 text-sm"
              />
            </label>
            <div className="flex items-center justify-between pt-3 border-t border-border">
              <span className="text-xs text-on-surface-muted">Chi phí dự kiến: <strong className="text-primary">1 AI Credit</strong> (áp dụng sau: 0 Credit)</span>
              <div className="flex gap-2">
                <button type="button" onClick={onClose} className="px-3.5 py-2 rounded-md border border-border text-xs font-label">Hủy</button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handlePropose}
                  className="px-4 py-2 rounded-md bg-primary text-on-primary text-xs font-label font-semibold disabled:opacity-50"
                >
                  {loading ? 'AI đang tìm phương án…' : 'Tìm phương án thay thế (1 Credit)'}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <p className="text-xs text-on-surface-muted">Chọn 1 trong các đề xuất bên dưới để áp dụng (<strong>0 Credit</strong>):</p>
            {(proposal.suggestions || []).map(sug => (
              <div key={sug.suggestionId} className="rounded-lg border border-border bg-background p-4 flex flex-col gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <strong className="font-title text-sm text-on-surface">{sug.activityName}</strong>
                    <span className="ml-2 px-2 py-0.5 rounded-full bg-secondary text-on-secondary text-[11px]">{sug.category}</span>
                  </div>
                  <span className="font-mono text-xs font-bold text-primary">
                    {money(sug.estimatedCost)}{' '}
                    <span className={sug.costDifference > 0 ? 'text-error' : 'text-success'}>
                      ({sug.costDifference >= 0 ? '+' : ''}{money(sug.costDifference)})
                    </span>
                  </span>
                </div>
                <p className="text-xs text-on-surface-muted">
                  Địa điểm: <strong className="text-on-surface">{sug.placeName}</strong> • {sug.durationMinutes} phút
                  ({sug.durationDifferenceMinutes >= 0 ? '+' : ''}{sug.durationDifferenceMinutes}p)
                </p>
                <p className="text-xs text-on-surface">{sug.description}</p>
                <p className="text-xs text-primary">Lý do: {sug.recommendationReason}</p>
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    disabled={Boolean(applyingId)}
                    onClick={() => handleApply(sug.suggestionId)}
                    className="px-3.5 py-1.5 rounded-md bg-primary text-on-primary text-xs font-label font-semibold disabled:opacity-50"
                  >
                    {applyingId === sug.suggestionId ? 'Đang áp dụng…' : 'Áp dụng đề xuất này (0 Credit)'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function RegenerateDayDialog({ day, onPropose, onApply, onClose }) {
  const [goal, setGoal] = useState(REGEN_GOALS[0]);
  const [customInstruction, setCustomInstruction] = useState('');
  const [loading, setLoading] = useState(false);
  const [applying, setApplying] = useState(false);
  const [proposal, setProposal] = useState(null);
  const [error, setError] = useState('');

  const lockedCount = (day.activities || []).filter(a => a.locked).length;

  async function handlePropose() {
    if (loading) return;
    setLoading(true);
    setError('');
    try {
      const res = await onPropose({ goal, customInstruction: customInstruction.trim() });
      setProposal(res);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setLoading(false);
    }
  }

  async function handleApply() {
    if (!proposal || applying) return;
    setApplying(true);
    setError('');
    try {
      await onApply({ proposalId: proposal.proposalId });
      onClose();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setApplying(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl border border-border bg-surface p-6 shadow-xl flex flex-col gap-4">
        <div className="flex items-start justify-between gap-2 border-b border-border pb-3">
          <div>
            <h3 className="font-headline text-title-lg text-on-surface">AI tạo lại Ngày {day.dayNumber} ({day.date})</h3>
            <p className="text-xs text-on-surface-muted mt-0.5">
              Các ngày khác được giữ nguyên 100%. {lockedCount > 0 ? `Có ${lockedCount} hoạt động đã khóa sẽ được bảo toàn.` : 'Bạn có thể khóa các hoạt động quan trọng trước khi tạo lại.'}
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-xl font-bold text-on-surface-muted px-2">×</button>
        </div>

        {error && <div role="alert" className="rounded-lg border border-error bg-error-container p-3 text-xs text-on-error-container">{error}</div>}

        {!proposal ? (
          <div className="flex flex-col gap-3.5">
            <div className="flex flex-wrap gap-2">
              {REGEN_GOALS.map(g => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGoal(g)}
                  className={`px-3 py-1.5 rounded-full text-xs border ${
                    goal === g ? 'border-primary bg-primary text-on-primary' : 'border-border bg-background text-on-surface'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
            <label className="flex flex-col gap-1 text-xs">
              <span className="font-label text-on-surface-muted">Yêu cầu bằng tiếng Việt (tùy chọn)</span>
              <textarea
                rows={2}
                value={customInstruction}
                onChange={e => setCustomInstruction(e.target.value)}
                placeholder="Ví dụ: Buổi sáng đi nhẹ nhàng, buổi chiều nghỉ ngơi ở quán cafe yên tĩnh..."
                className="rounded-md border border-border bg-background px-3 py-2 text-sm"
              />
            </label>
            <div className="flex items-center justify-between pt-3 border-t border-border">
              <span className="text-xs text-on-surface-muted">Chi phí: <strong className="text-primary">1 AI Credit</strong> (xem trước trước khi áp dụng)</span>
              <div className="flex gap-2">
                <button type="button" onClick={onClose} className="px-3.5 py-2 rounded-md border border-border text-xs font-label">Hủy</button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handlePropose}
                  className="px-4 py-2 rounded-md bg-primary text-on-primary text-xs font-label font-semibold disabled:opacity-50"
                >
                  {loading ? 'AI đang tạo lại ngày…' : 'Tạo bản xem trước (1 Credit)'}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg border border-border bg-background p-3.5">
                <p className="font-title font-semibold text-on-surface-muted mb-2">Lịch trình cũ ({money(proposal.previousDay?.estimatedDailyCost)})</p>
                <ul className="space-y-1.5">
                  {(proposal.previousDay?.activities || []).map(a => (
                    <li key={a.activityId}>• {a.startTime}–{a.endTime} <strong>{a.title}</strong> ({money(a.estimatedCost)})</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-lg border-2 border-primary bg-secondary/40 p-3.5">
                <p className="font-title font-semibold text-primary mb-2">
                  Đề xuất mới ({money(proposal.proposedDay?.estimatedDailyCost)} • {proposal.costDifference >= 0 ? '+' : ''}{money(proposal.costDifference)})
                </p>
                <ul className="space-y-1.5">
                  {(proposal.proposedDay?.activities || []).map(a => (
                    <li key={a.activityId}>• {a.startTime}–{a.endTime} <strong>{a.title}</strong> {a.locked ? '🔒' : ''} ({money(a.estimatedCost)})</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-border">
              <button type="button" onClick={onClose} className="px-3.5 py-2 rounded-md border border-border text-xs font-label">Hủy bỏ</button>
              <button
                type="button"
                disabled={applying}
                onClick={handleApply}
                className="px-4 py-2 rounded-md bg-primary text-on-primary text-xs font-label font-semibold disabled:opacity-50"
              >
                {applying ? 'Đang áp dụng…' : 'Xác nhận áp dụng Ngày mới (0 Credit)'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function NaturalLanguageAdjustDialog({ dayNumber, onPropose, onApply, onClose }) {
  const [instruction, setInstruction] = useState('');
  const [loading, setLoading] = useState(false);
  const [applying, setApplying] = useState(false);
  const [proposal, setProposal] = useState(null);
  const [error, setError] = useState('');

  async function handlePropose() {
    if (!instruction.trim() || loading) return;
    setLoading(true);
    setError('');
    try {
      const res = await onPropose({ targetDayNumber: dayNumber, instruction: instruction.trim() });
      setProposal(res);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setLoading(false);
    }
  }

  async function handleApply() {
    if (!proposal || applying) return;
    setApplying(true);
    setError('');
    try {
      await onApply(proposal.proposalId);
      onClose();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setApplying(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-xl border border-border bg-surface p-6 shadow-xl flex flex-col gap-4">
        <div className="flex items-start justify-between gap-2 border-b border-border pb-3">
          <div>
            <h3 className="font-headline text-title-lg text-on-surface">Điều chỉnh Ngày {dayNumber} bằng tiếng Việt</h3>
            <p className="text-xs text-on-surface-muted mt-0.5">Giới hạn phạm vi Ngày {dayNumber} để tối ưu tốc độ & AI Credit. Xem trước thao tác trước khi áp dụng.</p>
          </div>
          <button type="button" onClick={onClose} className="text-xl font-bold text-on-surface-muted px-2">×</button>
        </div>

        {error && <div role="alert" className="rounded-lg border border-error bg-error-container p-3 text-xs text-on-error-container">{error}</div>}

        {!proposal ? (
          <div className="flex flex-col gap-3">
            <textarea
              rows={3}
              value={instruction}
              onChange={e => setInstruction(e.target.value)}
              placeholder="Ví dụ: Giữ nguyên buổi sáng, thay hoạt động buổi tối bằng quán cafe yên tĩnh và giảm chi phí xuống khoảng 200k..."
              className="rounded-md border border-border bg-background px-3 py-2 text-sm"
            />
            <div className="flex items-center justify-between pt-2 border-t border-border">
              <span className="text-xs text-on-surface-muted">Chi phí: <strong className="text-primary">1 AI Credit</strong></span>
              <div className="flex gap-2">
                <button type="button" onClick={onClose} className="px-3.5 py-2 rounded-md border border-border text-xs font-label">Hủy</button>
                <button
                  type="button"
                  disabled={loading || !instruction.trim()}
                  onClick={handlePropose}
                  className="px-4 py-2 rounded-md bg-primary text-on-primary text-xs font-label font-semibold disabled:opacity-50"
                >
                  {loading ? 'AI đang phân tích…' : 'Phân tích thay đổi (1 Credit)'}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <p className="text-sm font-medium text-on-surface">{proposal.summary}</p>
            <div className="flex flex-col gap-2 text-xs">
              {(proposal.operations || []).map((op, i) => (
                <div key={i} className="rounded-lg border border-border bg-background p-3">
                  <span className="px-2 py-0.5 rounded bg-primary-container text-primary font-mono text-[11px]">{op.operation}</span>
                  {op.title && <strong className="ml-2 text-on-surface">{op.title}</strong>}
                  {op.startTime && <span className="ml-2 font-mono text-on-surface-muted">{op.startTime}–{op.endTime}</span>}
                  {op.estimatedCost != null && <span className="ml-2 font-mono text-primary">{money(op.estimatedCost)}</span>}
                  {op.reason && <p className="text-on-surface-muted mt-1">{op.reason}</p>}
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-border">
              <button type="button" onClick={onClose} className="px-3.5 py-2 rounded-md border border-border text-xs font-label">Hủy</button>
              <button
                type="button"
                disabled={applying}
                onClick={handleApply}
                className="px-4 py-2 rounded-md bg-primary text-on-primary text-xs font-label font-semibold disabled:opacity-50"
              >
                {applying ? 'Đang áp dụng…' : 'Áp dụng thay đổi (0 Credit)'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
