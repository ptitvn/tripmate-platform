'use client';
import { money } from '@/lib/api';

const CATEGORY_COLORS = {
  'Di chuyển': '#007F7B',
  'Ăn uống': '#007F7B',
  'Lưu trú': '#0B253B',
  'Tham quan': '#2E9B8F',
  'Giải trí': '#8B6F47',
  'Khác': '#94A3B8',
};

function safePercent(spent, planned) {
  const s = Number(spent) || 0;
  const p = Number(planned) || 0;
  if (p <= 0) return s > 0 ? 100 : 0;
  return Math.max(0, Math.round((s / p) * 100));
}

export function CircularProgressRing({ percent = 0, size = 56, strokeWidth = 5, overBudget = false, warning = false, label }) {
  const clamped = Math.min(100, Math.max(0, Number.isFinite(percent) ? percent : 0));
  const r = (size - strokeWidth) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (clamped / 100) * c;
  const strokeColor = overBudget ? '#DC2626' : warning ? '#D97706' : '#007F7B';

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" data-progress style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E2E8F0" strokeWidth={strokeWidth} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          className="transition-all duration-300 ease-out motion-reduce:transition-none"
        />
      </svg>
      <span
        className={`absolute text-[11px] font-headline font-extrabold tm-num ${
          overBudget ? 'text-error' : warning ? 'text-amber-700' : 'text-[#102F43]'
        }`}
      >
        {label ?? `${Math.round(Number.isFinite(percent) ? percent : 0)}%`}
      </span>
    </div>
  );
}

/**
 * Biểu đồ ngân sách thu gọn (Dashboard & Trip Overview)
 * Xử lý an toàn ngân sách = 0 (không sinh NaN/Infinity) và cảnh báo rõ khi vượt mức.
 */
export default function BudgetProgressWidget({
  plannedBudgetVnd = 0,
  spentVnd = 0,
  spentLabel = 'Đã chi / Dự toán',
  categories = [],
  compact = false,
  className = '',
}) {
  const planned = Math.max(0, Number(plannedBudgetVnd) || 0);
  const spent = Math.max(0, Number(spentVnd) || 0);
  const remaining = planned - spent;
  const overBudget = planned > 0 && spent > planned;
  const nearLimit = planned > 0 && !overBudget && safePercent(spent, planned) >= 80;
  const rawPercent = planned > 0 ? Math.max(0, Math.round((spent / planned) * 100)) : 0;
  const barPercent = Math.min(100, rawPercent);
  const categoryTotal = categories.reduce((acc, item) => acc + Math.max(0, Number(item.amount) || 0), 0);

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-label font-semibold uppercase tracking-wider text-[#64748B]">
            Ngân sách chuyến đi
          </p>
          <p className="font-headline text-lg font-extrabold text-[#102F43] tm-num truncate mt-0.5">
            {planned > 0 ? money(planned) : 'Chưa đặt ngân sách'}
          </p>
        </div>
        <CircularProgressRing
          percent={rawPercent}
          overBudget={overBudget}
          warning={nearLimit}
          label={planned <= 0 ? '—' : `${rawPercent}%`}
          size={compact ? 50 : 58}
        />
      </div>

      {/* Linear Progress */}
      <div className="flex flex-col gap-1.5">
        <div className="h-2 w-full rounded-full bg-[#E2E8F0]/80 overflow-hidden" role="progressbar" aria-valuenow={barPercent} aria-valuemin={0} aria-valuemax={100}>
          <div
            className={`h-full rounded-full transition-all duration-300 ease-out motion-reduce:transition-none ${
              overBudget ? 'bg-error' : nearLimit ? 'bg-amber-500' : 'bg-[#007F7B]'
            }`}
            style={{ width: `${barPercent}%` }}
          />
        </div>
        <div className="flex items-center justify-between gap-2 text-[11px] tm-num">
          <span className="text-[#64748B]">
            {spentLabel}: <strong className="text-[#102F43]">{money(spent)}</strong>
          </span>
          <span className={`font-semibold ${overBudget ? 'text-error' : 'text-[#007F7B]'}`}>
            {planned <= 0
              ? '—'
              : overBudget
                ? `Vượt ${money(Math.abs(remaining))}`
                : `Còn ${money(remaining)}`}
          </span>
        </div>
      </div>

      {overBudget && (
        <div role="alert" className="rounded-xl bg-error/10 border border-error/25 px-3 py-2 text-[11px] text-error font-medium flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[15px] shrink-0" aria-hidden="true">warning</span>
          <span>
            {planned > 0
              ? `Chi phí đã vượt ngân sách dự kiến ${money(Math.abs(remaining))}.`
              : 'Bạn đã ghi nhận chi phí nhưng chưa thiết lập tổng ngân sách.'}
          </span>
        </div>
      )}

      {!compact && categoryTotal > 0 && (
        <div className="flex flex-col gap-2 pt-2 border-t border-[#E2E8F0]/80">
          <p className="text-[11px] font-label font-semibold text-[#64748B]">Phân bổ theo danh mục</p>
          <div className="flex h-2.5 w-full rounded-full overflow-hidden bg-[#F8F7F3] gap-0.5">
            {categories
              .filter(c => Number(c.amount) > 0)
              .map(c => {
                const pct = Math.max(2, (Number(c.amount) / categoryTotal) * 100);
                const color = CATEGORY_COLORS[c.label] || CATEGORY_COLORS['Khác'];
                return (
                  <div
                    key={c.label}
                    style={{ width: `${pct}%`, backgroundColor: color }}
                    title={`${c.label}: ${money(c.amount)}`}
                    className="h-full first:rounded-l-full last:rounded-r-full transition-all duration-300"
                  />
                );
              })}
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1">
            {categories
              .filter(c => Number(c.amount) > 0)
              .slice(0, 6)
              .map(c => {
                const color = CATEGORY_COLORS[c.label] || CATEGORY_COLORS['Khác'];
                return (
                  <div key={c.label} className="flex items-center justify-between gap-1.5 text-[11px]">
                    <span className="inline-flex items-center gap-1.5 min-w-0 text-[#64748B]">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: color }} />
                      <span className="truncate">{c.label}</span>
                    </span>
                    <span className="font-semibold text-[#102F43] tm-num shrink-0">{money(c.amount)}</span>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}
