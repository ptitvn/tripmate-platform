'use client';
import { useState } from 'react';
import { money } from '@/lib/api';
import TravelImage from '@/components/ui/TravelImage';

const BREAKDOWN_LABELS = [
  ['accommodation', 'Lưu trú'],
  ['transportation', 'Di chuyển'],
  ['food', 'Ăn uống'],
  ['attractions', 'Tham quan'],
  ['entertainment', 'Giải trí'],
  ['shopping', 'Mua sắm'],
  ['other', 'Khác'],
  ['reserve', 'Dự phòng'],
];

export default function AiResultsView({
  generation,
  selectingId,
  onSelectOption,
  onEditPreferences,
  onGenerateItinerary,
  generatingItinerary = false,
  existingItineraryForSelected = null,
  quota = null,
}) {
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'compare'
  const [expandedOptionId, setExpandedOptionId] = useState(null);

  if (!generation) return null;
  const options = generation.options || [];

  return (
    <div className="flex flex-col gap-6">
      {/* Header summary */}
      <section className="rounded-xl border border-border bg-surface p-gutter-lg shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-primary font-label text-xs">
              {generation.destination}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-mono text-xs">
              {generation.durationDays} ngày • {generation.travelerCount} người
            </span>
            {generation.requestedBudget > 0 && (
              <span className="font-mono text-xs text-on-surface-muted">
                Ngân sách mục tiêu: {money(generation.requestedBudget)}
              </span>
            )}
          </div>
          <h2 className="font-headline text-headline-sm text-on-surface">
            3 Phương án du lịch cá nhân hóa dành riêng cho bạn
          </h2>
          <p className="text-xs text-on-surface-muted">{generation.disclaimer}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="inline-flex rounded-lg border border-border bg-background p-1">
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`px-3 py-1.5 rounded-md font-label text-xs transition-colors ${
                viewMode === 'cards' ? 'bg-primary text-on-primary' : 'text-on-surface-muted hover:text-on-surface'
              }`}
            >
              Thẻ 3 phương án
            </button>
            <button
              type="button"
              onClick={() => setViewMode('compare')}
              className={`px-3 py-1.5 rounded-md font-label text-xs transition-colors ${
                viewMode === 'compare' ? 'bg-primary text-on-primary' : 'text-on-surface-muted hover:text-on-surface'
              }`}
            >
              So sánh chi tiết
            </button>
          </div>
          <button
            type="button"
            onClick={onEditPreferences}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-border bg-surface text-on-surface hover:border-primary font-label text-xs"
          >
            <span className="material-symbols-outlined text-[16px]">tune</span>
            <span>Sửa sở thích</span>
          </button>
        </div>
      </section>

      {generation.budgetExceeded && generation.budgetWarning && (
        <div
          role="alert"
          className="rounded-xl border border-warning bg-warning-container p-4 flex items-start gap-3 text-on-warning-container text-sm"
        >
          <span className="material-symbols-outlined text-[20px] shrink-0 mt-0.5">warning</span>
          <span>{generation.budgetWarning}</span>
        </div>
      )}

      {generation.selectedOptionId && (() => {
        const chosen = options.find(o => o.optionId === generation.selectedOptionId);
        const creditCost = existingItineraryForSelected ? 0 : 2;
        const notEnoughCredits = !existingItineraryForSelected && quota && quota.creditsRemaining < 2;
        return (
          <div
            role="status"
            className="rounded-xl border border-primary/40 bg-secondary/70 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-on-surface text-sm"
          >
            <div className="flex items-start gap-2.5">
              <span className="material-symbols-outlined text-[22px] text-primary shrink-0 mt-0.5">check_circle</span>
              <div>
                <p className="font-title font-semibold text-on-surface">
                  Phương án đã chọn: {chosen ? chosen.title : generation.selectedOptionId}
                </p>
                <p className="text-xs text-on-surface-muted mt-0.5">
                  {existingItineraryForSelected
                    ? 'Lịch trình chi tiết cho phương án này đã được lưu trong Database — mở lại hoàn toàn miễn phí (0 Credit).'
                    : 'Xác nhận tạo lịch trình chi tiết theo từng ngày, khung giờ, địa điểm và dự toán 9 hạng mục (tốn 2 AI Credits).'}
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={generatingItinerary || notEnoughCredits}
              onClick={() => onGenerateItinerary && onGenerateItinerary(generation.selectedOptionId)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-on-primary font-label text-xs font-semibold hover:opacity-95 disabled:opacity-50 shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]">
                {existingItineraryForSelected ? 'visibility' : 'auto_awesome'}
              </span>
              <span>
                {generatingItinerary
                  ? 'Đang tạo lịch trình…'
                  : existingItineraryForSelected
                    ? 'Mở lịch trình chi tiết đã lưu (0 Credit)'
                    : notEnoughCredits
                      ? 'Không đủ 2 AI Credits'
                      : `Tạo lịch trình chi tiết (${creditCost} Credits)`}
              </span>
            </button>
          </div>
        );
      })()}

      {/* CARDS VIEW */}
      {viewMode === 'cards' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-stretch">
          {options.map((opt, idx) => {
            const isSelected = generation.selectedOptionId === opt.optionId;
            const isExpanded = expandedOptionId === opt.optionId;
            const overBudget = generation.requestedBudget > 0 && opt.estimatedTotalCost > generation.requestedBudget;

            return (
              <article
                key={opt.optionId}
                style={{ animationDelay: `${idx * 70}ms` }}
                className={`group rounded-xl bg-surface overflow-hidden flex flex-col justify-between gap-4 tm-card-hover tm-slide-up ${
                  isSelected
                    ? 'border-2 border-primary shadow-md'
                    : 'border border-border hover:border-primary/60 shadow-sm'
                }`}
              >
                <TravelImage
                  destination={generation.destination}
                  name={`${opt.title} — ${generation.destination}`}
                  category={opt.travelStyle}
                  aspectClass="aspect-[16/9]"
                >
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-surface/90 backdrop-blur-sm text-primary font-label text-xs font-semibold shadow-sm">
                      Phương án {idx + 1} • {opt.travelStyle}
                    </span>
                  </div>
                  <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-surface/90 backdrop-blur-sm font-label text-xs text-on-surface shadow-sm">
                    {opt.pace}
                  </span>
                </TravelImage>

                <div className="px-gutter-lg pb-gutter-lg flex flex-col justify-between gap-5 flex-1">
                  <div className="flex flex-col gap-3.5">

                  <div>
                    <h3 className="font-headline text-title-lg text-on-surface">{opt.title}</h3>
                    <p className="font-body text-body-md text-on-surface-muted mt-1.5">{opt.description}</p>
                  </div>

                  <div className="rounded-lg bg-background border border-border p-3.5 flex flex-col gap-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs text-on-surface-muted">Tổng chi phí ước tính</span>
                      <span className={`font-mono text-title-md font-bold tabular-nums ${overBudget ? 'text-error' : 'text-primary'}`}>
                        {money(opt.estimatedTotalCost)}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="text-on-surface-muted">Bình quân mỗi người</span>
                      <span className="font-mono font-semibold text-on-surface tabular-nums">
                        {money(opt.estimatedCostPerPerson)}
                      </span>
                    </div>
                    <p className="text-[11px] text-on-surface-muted pt-1 border-t border-border mt-1">
                      Nghỉ ngơi: {opt.restLevel}
                    </p>
                  </div>

                  {opt.highlights?.length > 0 && (
                    <div className="flex flex-col gap-1.5">
                      <span className="font-label text-xs uppercase text-on-surface-muted">Điểm nhấn nổi bật</span>
                      <ul className="flex flex-col gap-1 text-sm text-on-surface">
                        {opt.highlights.map((h, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <span className="material-symbols-outlined text-[16px] text-primary shrink-0 mt-0.5">star</span>
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {opt.matchingReasons?.length > 0 && (
                    <div className="rounded-lg bg-primary-container/45 p-3 flex flex-col gap-1">
                      <span className="font-label text-xs text-primary">Vì sao phù hợp với bạn</span>
                      <ul className="list-disc pl-4 text-xs text-on-surface flex flex-col gap-1">
                        {opt.matchingReasons.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-2 text-xs">
                    {opt.advantages?.length > 0 && (
                      <div>
                        <strong className="text-success">Ưu điểm:</strong> {opt.advantages.join(' • ')}
                      </div>
                    )}
                    {opt.tradeOffs?.length > 0 && (
                      <div>
                        <strong className="text-accent-text">Đánh đổi:</strong> {opt.tradeOffs.join(' • ')}
                      </div>
                    )}
                  </div>

                  {isExpanded && (
                    <div className="pt-3 border-t border-border flex flex-col gap-3 text-xs">
                      <div>
                        <p className="font-label text-on-surface mb-1">Phân bổ ngân sách (VND ước tính)</p>
                        <div className="grid grid-cols-2 gap-1.5">
                          {BREAKDOWN_LABELS.map(([key, label]) => (
                            <div key={key} className="flex items-center justify-between bg-background rounded px-2 py-1">
                              <span className="text-on-surface-muted">{label}</span>
                              <span className="font-mono font-semibold">{money(opt.budgetBreakdown?.[key] || 0)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      {opt.dailyOverview?.length > 0 && (
                        <div>
                          <p className="font-label text-on-surface mb-1">Tóm tắt theo ngày</p>
                          <ul className="list-disc pl-4 flex flex-col gap-1 text-on-surface-muted">
                            {opt.dailyOverview.map((d, i) => (
                              <li key={i}>{d}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {opt.warnings?.length > 0 && (
                        <div className="rounded bg-warning-container/60 p-2.5 text-on-warning-container">
                          {opt.warnings.map((w, i) => (
                            <p key={i}>• {w}</p>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-border flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => setExpandedOptionId(isExpanded ? null : opt.optionId)}
                    className="w-full py-2 rounded-md border border-border bg-background hover:border-primary font-label text-xs text-on-surface"
                  >
                    {isExpanded ? 'Thu gọn chi tiết' : 'Xem phân bổ chi phí & tóm tắt ngày'}
                  </button>
                  <button
                    type="button"
                    disabled={selectingId === opt.optionId}
                    onClick={() => onSelectOption(opt.optionId)}
                    className={`w-full py-2.5 rounded-md font-label text-label-md transition-colors ${
                      isSelected
                        ? 'bg-success text-white'
                        : 'bg-primary text-on-primary hover:bg-primary-hover'
                    }`}
                  >
                    {selectingId === opt.optionId
                      ? 'Đang lưu lựa chọn…'
                      : isSelected
                      ? '✓ Đã chọn phương án này'
                      : 'Chọn phương án này'}
                  </button>
                </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* COMPARISON TABLE VIEW */}
      {viewMode === 'compare' && (
        <section className="rounded-xl border border-border bg-surface overflow-x-auto shadow-sm">
          <table className="w-full min-w-[760px] text-left border-collapse text-sm">
            <thead>
              <tr className="bg-background border-b border-border">
                <th className="p-4 font-label text-on-surface w-48">Tiêu chí so sánh</th>
                {options.map((opt, idx) => (
                  <th key={opt.optionId} className="p-4 font-headline text-title-md text-on-surface">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-label text-primary">Phương án {idx + 1}</span>
                      <span>{opt.title}</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              <tr>
                <td className="p-4 font-label text-on-surface-muted">Phong cách</td>
                {options.map(o => (
                  <td key={o.optionId} className="p-4 text-on-surface">{o.travelStyle}</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-label text-on-surface-muted">Tổng ngân sách ước tính</td>
                {options.map(o => (
                  <td key={o.optionId} className="p-4 font-mono font-bold text-primary tabular-nums">
                    {money(o.estimatedTotalCost)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-label text-on-surface-muted">Chi phí mỗi người</td>
                {options.map(o => (
                  <td key={o.optionId} className="p-4 font-mono font-semibold text-on-surface tabular-nums">
                    {money(o.estimatedCostPerPerson)}
                  </td>
                ))}
              </tr>
              {BREAKDOWN_LABELS.map(([key, label]) => (
                <tr key={key} className="bg-background/40">
                  <td className="px-4 py-2.5 text-xs text-on-surface-muted">• {label}</td>
                  {options.map(o => (
                    <td key={o.optionId} className="px-4 py-2.5 font-mono text-xs tabular-nums">
                      {money(o.budgetBreakdown?.[key] || 0)}
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <td className="p-4 font-label text-on-surface-muted">Số hoạt động gợi ý</td>
                {options.map(o => (
                  <td key={o.optionId} className="p-4 font-mono">{o.suggestedActivities?.length || 0} hoạt động</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-label text-on-surface-muted">Nhịp độ & Nghỉ ngơi</td>
                {options.map(o => (
                  <td key={o.optionId} className="p-4">
                    <strong>{o.pace}</strong>
                    <p className="text-xs text-on-surface-muted mt-0.5">{o.restLevel}</p>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-label text-on-surface-muted">Sở thích đáp ứng</td>
                {options.map(o => (
                  <td key={o.optionId} className="p-4 text-xs">
                    {(o.matchingReasons || []).join('; ')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-label text-on-surface-muted">Ưu điểm & Hạn chế</td>
                {options.map(o => (
                  <td key={o.optionId} className="p-4 text-xs flex flex-col gap-1.5">
                    <div>
                      <strong className="text-success">+ Ưu điểm:</strong> {(o.advantages || []).join(', ')}
                    </div>
                    <div>
                      <strong className="text-accent-text">- Đánh đổi:</strong> {(o.tradeOffs || []).join(', ')}
                    </div>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-label text-on-surface-muted">Chọn phương án</td>
                {options.map(o => {
                  const isSelected = generation.selectedOptionId === o.optionId;
                  return (
                    <td key={o.optionId} className="p-4">
                      <button
                        type="button"
                        disabled={selectingId === o.optionId}
                        onClick={() => onSelectOption(o.optionId)}
                        className={`w-full py-2 px-3 rounded-md font-label text-xs ${
                          isSelected ? 'bg-success text-white' : 'bg-primary text-on-primary hover:bg-primary-hover'
                        }`}
                      >
                        {isSelected ? '✓ Đã chọn' : 'Chọn phương án này'}
                      </button>
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
