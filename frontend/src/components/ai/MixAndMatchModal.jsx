'use client';
import { useState } from 'react';
import { errorText } from '@/lib/api';

export default function MixAndMatchModal({ generation, totalDays, defaultDay = 1, onImport, onClose }) {
  const [search, setSearch] = useState('');
  const [targetDay, setTargetDay] = useState(defaultDay);
  const [importingKey, setImportingKey] = useState('');
  const [error, setError] = useState('');

  const options = generation?.options || [];
  const items = [];
  options.forEach(opt => {
    (opt.suggestedActivities || []).forEach((act, idx) => {
      items.push({
        key: `${opt.optionId}-act-${idx}`,
        optionId: opt.optionId,
        optionTitle: opt.title,
        travelStyle: opt.travelStyle,
        title: act,
      });
    });
  });

  const filtered = items.filter(
    it =>
      !search.trim() ||
      it.title.toLowerCase().includes(search.toLowerCase()) ||
      it.optionTitle.toLowerCase().includes(search.toLowerCase())
  );

  async function handleAdd(item) {
    setImportingKey(item.key);
    setError('');
    try {
      await onImport({
        sourceType: 'OPTION_SUGGESTION',
        sourceId: item.optionId,
        title: item.title,
        category: 'Tham quan',
        placeName: item.title,
        description: `Kết hợp từ ${item.optionTitle} (${item.travelStyle})`,
        targetDayNumber: Number(targetDay),
        startTime: '14:00',
        endTime: '16:00',
        estimatedCost: 0,
      });
      onClose();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setImportingKey('');
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-xl border border-border bg-surface p-6 shadow-xl flex flex-col gap-4">
        <div className="flex items-start justify-between gap-2 border-b border-border pb-3">
          <div>
            <h3 className="font-headline text-title-lg text-on-surface">Kết hợp hoạt động từ 3 phương án (Mix & Match)</h3>
            <p className="text-xs text-on-surface-muted mt-0.5">
              Chọn gợi ý có sẵn từ các phương án Phase 01 để thêm vào lịch trình (<strong>0 AI Credit</strong>, không ghi đè phương án gốc).
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-xl font-bold text-on-surface-muted px-2">×</button>
        </div>

        {error && <div role="alert" className="rounded-lg border border-error bg-error-container p-3 text-xs text-on-error-container">{error}</div>}

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Tìm hoạt động hoặc phương án…"
            className="flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm"
          />
          <select
            value={targetDay}
            onChange={e => setTargetDay(Number(e.target.value))}
            className="rounded-md border border-border bg-background px-3 py-2 text-sm"
          >
            {Array.from({ length: totalDays }, (_, i) => i + 1).map(n => (
              <option key={n} value={n}>Thêm vào Ngày {n}</option>
            ))}
          </select>
        </div>

        {filtered.length === 0 ? (
          <p className="text-xs text-on-surface-muted py-6 text-center">Không có gợi ý nào khớp từ khóa tìm kiếm.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {filtered.map(item => (
              <div key={item.key} className="rounded-lg border border-border bg-background p-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-on-surface truncate">{item.title}</p>
                  <p className="text-[11px] text-on-surface-muted">Từ: {item.optionTitle} ({item.travelStyle})</p>
                </div>
                <button
                  type="button"
                  disabled={Boolean(importingKey)}
                  onClick={() => handleAdd(item)}
                  className="px-3 py-1.5 rounded-md bg-primary text-on-primary text-xs font-label shrink-0 disabled:opacity-50"
                >
                  {importingKey === item.key ? 'Đang thêm…' : `+ Ngày ${targetDay}`}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
