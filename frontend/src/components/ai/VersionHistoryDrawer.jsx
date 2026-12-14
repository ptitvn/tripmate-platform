'use client';
import { money } from '@/lib/api';

const CHANGE_LABELS = {
  INITIAL_SNAPSHOT: 'Phiên bản gốc',
  MANUAL_EDIT: 'Chỉnh sửa thủ công',
  ACTIVITY_REPLACEMENT: 'AI thay thế hoạt động',
  DAY_REGENERATION: 'AI tạo lại ngày',
  AI_ADJUSTMENT: 'AI điều chỉnh ngôn ngữ',
  ACTIVITY_REORDER: 'Kéo thả / Sắp xếp lại',
  OPTION_COMBINATION: 'Kết hợp phương án',
  RESTORE_VERSION: 'Khôi phục phiên bản',
};

export default function VersionHistoryDrawer({ versions = [], currentVersion, restoring, onRestore, onClose }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex justify-end" role="dialog" aria-modal="true">
      <div className="w-full max-w-md bg-surface h-full p-5 shadow-2xl flex flex-col gap-4 overflow-y-auto">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div>
            <h3 className="font-headline text-title-lg text-on-surface">Lịch sử phiên bản (v{currentVersion})</h3>
            <p className="text-xs text-on-surface-muted">Khôi phục / Undo / Redo hoàn toàn miễn phí (0 AI Credit).</p>
          </div>
          <button type="button" onClick={onClose} className="text-xl font-bold text-on-surface-muted px-2">×</button>
        </div>

        {versions.length === 0 ? (
          <p className="text-xs text-on-surface-muted py-6 text-center">
            Chưa có lịch sử chỉnh sửa nào. Phiên bản sẽ tự động được lưu khi bạn chỉnh sửa lịch trình.
          </p>
        ) : (
          <div className="flex flex-col gap-2.5">
            {versions.map(v => {
              const isCurrent = v.versionNumber === currentVersion;
              return (
                <div
                  key={v.versionNumber}
                  className={`rounded-lg border p-3.5 flex flex-col gap-1.5 ${
                    isCurrent ? 'border-primary bg-secondary/50' : 'border-border bg-background'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs font-bold text-primary">v{v.versionNumber}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-label bg-surface border border-border">
                        {CHANGE_LABELS[v.changeType] || v.changeType}
                      </span>
                      {v.aiGenerated && (
                        <span className="px-1.5 py-0.5 rounded bg-primary-container text-primary text-[10px] font-label">AI</span>
                      )}
                    </div>
                    <span className="font-mono text-xs text-on-surface-muted">{money(v.estimatedTotalCost)}</span>
                  </div>
                  {v.changeSummary && <p className="text-xs text-on-surface">{v.changeSummary}</p>}
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-on-surface-muted">
                      {v.createdAt ? new Date(v.createdAt).toLocaleString('vi-VN') : ''}
                    </span>
                    {!isCurrent && (
                      <button
                        type="button"
                        disabled={restoring}
                        onClick={() => onRestore(v.versionNumber)}
                        className="text-xs font-label text-primary hover:underline disabled:opacity-50"
                      >
                        {restoring ? 'Đang khôi phục…' : 'Khôi phục bản này'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
