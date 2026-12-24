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
  chatOpen = false,
  chatScope = 'all',
  onAskAiOption,
  onAskAiAlternative,
  onRestoreOriginalOption,
  restoringOptionId = '',
}) {
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'compare'
  const [compareSelection, setCompareSelection] = useState('all'); // 'all' | '0,1' | '0,2' | '1,2'
  const [expandedOptionId, setExpandedOptionId] = useState(null);

  if (!generation) return null;
  const options = generation.options || [];
  const customOptions = generation.customOptions || [];
  const allOptions = [...options, ...customOptions];
  const modifiedMap = generation.modifiedOptions || {};

  const costs = options.map(o => Number(o.estimatedTotalCost || 0)).filter(v => v > 0);
  const minCost = costs.length > 0 ? Math.min(...costs) : null;
  const maxCost = costs.length > 0 ? Math.max(...costs) : null;

  return (
    <div className="flex flex-col gap-6 tm-tab-panel">
      {/* Header summary */}
      <section className="rounded-[22px] border border-[#E2E8F0] bg-white p-6 shadow-[0_8px_28px_-14px_rgba(11,37,59,0.08)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-0.5 rounded-full bg-[#0B253B] text-white font-label text-xs font-semibold">
              {generation.destination}
            </span>
            <span className="px-3 py-0.5 rounded-full bg-[#E6F7F7] text-[#0B253B] tm-num text-xs font-semibold">
              {generation.durationDays} ngày • {generation.travelerCount} người
            </span>
            {generation.requestedBudget > 0 && (
              <span className="px-3 py-0.5 rounded-full bg-[#F8F7F3] border border-[#E2E8F0] tm-num text-xs text-[#102F43]">
                Mục tiêu: <strong className="text-[#007F7B]">{money(generation.requestedBudget)}</strong>
              </span>
            )}
          </div>
          <h2 className="font-headline text-xl sm:text-2xl font-extrabold text-[#102F43] tracking-tight">
            3 Phương án du lịch cá nhân hóa dành cho bạn
          </h2>
          <p className="text-xs text-[#64748B] max-w-2xl">
            {generation.disclaimer || 'Chi phí hiển thị là mức dự toán tham khảo để bạn dễ dàng so sánh và lựa chọn phong cách phù hợp nhất.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="inline-flex rounded-full border border-[#E2E8F0] bg-[#F8F7F3] p-1">
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full font-label text-xs font-semibold transition-all ${
                viewMode === 'cards' ? 'bg-[#0B253B] text-white shadow-xs' : 'text-[#64748B] hover:text-[#102F43]'
              }`}
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">grid_view</span>
              <span>3 Phương án</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('compare')}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full font-label text-xs font-semibold transition-all ${
                viewMode === 'compare' ? 'bg-[#0B253B] text-white shadow-xs' : 'text-[#64748B] hover:text-[#102F43]'
              }`}
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">compare</span>
              <span>So sánh chi tiết</span>
            </button>
          </div>
          <button
            type="button"
            onClick={onEditPreferences}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#E2E8F0] bg-white text-[#102F43] hover:border-[#007F7B] font-label text-xs font-semibold transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">tune</span>
            <span>Sửa khảo sát</span>
          </button>
        </div>
      </section>

      {generation.budgetExceeded && generation.budgetWarning && (
        <div
          role="alert"
          className="rounded-2xl border border-amber-300 bg-amber-50 p-4 flex items-start gap-3 text-amber-900 text-xs sm:text-sm"
        >
          <span className="material-symbols-outlined text-[20px] text-amber-600 shrink-0 mt-0.5">warning</span>
          <span>{generation.budgetWarning}</span>
        </div>
      )}

      {/* Selected Option Action Banner */}
      {generation.selectedOptionId && (() => {
        const chosen = allOptions.find(o => o.optionId === generation.selectedOptionId);
        const creditCost = existingItineraryForSelected ? 0 : 2;
        const notEnoughCredits = !existingItineraryForSelected && quota && quota.creditsRemaining < 2;
        return (
          <div
            role="status"
            className="rounded-[22px] bg-[#0B253B] text-white p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[0_14px_34px_-16px_rgba(11,37,59,0.45)]"
          >
            <div className="flex items-start gap-3">
              <span className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[22px] text-[#A7F3E8]">check_circle</span>
              </span>
              <div>
                <p className="text-[11px] font-label uppercase tracking-wider text-[#A7F3E8]">
                  Phương án đang chọn
                </p>
                <p className="font-headline text-base sm:text-lg font-bold text-white mt-0.5">
                  {chosen ? chosen.title : generation.selectedOptionId}
                </p>
                <p className="text-xs text-white/80 mt-0.5">
                  {existingItineraryForSelected
                    ? 'Lịch trình chi tiết cho phương án này đã được lưu — mở lại hoàn toàn miễn phí (0 Credit).'
                    : 'Tạo lịch trình chi tiết từng ngày, khung giờ, địa điểm và dự toán danh mục (tốn 2 AI Credits).'}
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={generatingItinerary || notEnoughCredits}
              onClick={() => onGenerateItinerary && onGenerateItinerary(generation.selectedOptionId)}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#007F7B] hover:bg-[#006C69] text-white font-label text-xs sm:text-sm font-semibold transition-all disabled:opacity-50 shrink-0 shadow-md"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {existingItineraryForSelected ? 'visibility' : 'auto_awesome'}
              </span>
              <span>
                {generatingItinerary
                  ? 'Đang tạo lịch trình…'
                  : existingItineraryForSelected
                    ? 'Mở lịch trình chi tiết (0 Credit)'
                    : notEnoughCredits
                      ? 'Không đủ 2 AI Credits'
                      : `Tạo lịch trình chi tiết (${creditCost} Credits)`}
              </span>
            </button>
          </div>
        );
      })()}

      {/* CARDS VIEW (UI-402) */}
      {viewMode === 'cards' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {options.map((opt, idx) => {
            const isSelected = generation.selectedOptionId === opt.optionId;
            const isAsking = chatOpen && chatScope === opt.optionId;
            const isModified = Boolean(modifiedMap[opt.optionId]);
            const isExpanded = expandedOptionId === opt.optionId;
            const overBudget = generation.requestedBudget > 0 && opt.estimatedTotalCost > generation.requestedBudget;

            return (
              <article
                key={opt.optionId}
                style={{ animationDelay: `${idx * 70}ms` }}
                className={`group rounded-[22px] bg-white overflow-hidden flex flex-col justify-between tm-card-hover tm-slide-up transition-all ${
                  isSelected
                    ? 'border-2 border-[#0B253B] shadow-[0_14px_34px_-14px_rgba(11,37,59,0.22)] ring-2 ring-[#0B253B]/15'
                    : isAsking
                      ? 'border-2 border-[#007F7B] shadow-[0_12px_28px_-14px_rgba(0,127,123,0.24)] ring-2 ring-[#007F7B]/20'
                      : 'border border-[#E2E8F0] hover:border-[#007F7B]/60 shadow-[0_8px_24px_-14px_rgba(11,37,59,0.1)]'
                }`}
              >
                <div className="flex flex-col flex-1">
                  <TravelImage
                    destination={generation.destination}
                    name={`${opt.title} — ${generation.destination}`}
                    allowRegionalFallback
                    variantIndex={idx}
                    aspectClass="aspect-[16/10]"
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B253B]/80 via-transparent to-black/20" />
                    <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
                      <span className="px-3 py-1 rounded-full bg-white/95 backdrop-blur-sm text-[#0B253B] font-label text-[11px] font-bold shadow-xs">
                        Phương án {idx + 1}
                      </span>
                      {opt.travelStyle && (
                        <span className="px-2.5 py-1 rounded-full bg-[#0B253B]/85 backdrop-blur-sm text-[#A7F3E8] font-label text-[11px] font-semibold">
                          {opt.travelStyle}
                        </span>
                      )}
                      {isAsking && (
                        <span className="px-2.5 py-1 rounded-full bg-[#007F7B] text-white font-label text-[11px] font-bold shadow-xs">
                          Đang hỏi AI
                        </span>
                      )}
                      {isModified && (
                        <span className="px-2.5 py-1 rounded-full bg-[#A7F3E8] text-[#0B253B] font-label text-[11px] font-bold shadow-xs">
                          Đã chỉnh qua AI
                        </span>
                      )}
                    </div>
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-white">
                      <span className="inline-flex items-center gap-1 text-[11px] font-label font-medium bg-black/40 backdrop-blur-sm px-2.5 py-1 rounded-full">
                        <span className="material-symbols-outlined text-[13px]" aria-hidden="true">calendar_today</span>
                        {generation.durationDays} ngày
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-label font-medium bg-black/40 backdrop-blur-sm px-2.5 py-1 rounded-full">
                        <span className="material-symbols-outlined text-[13px]" aria-hidden="true">speed</span>
                        {opt.pace || 'Cân bằng'}
                      </span>
                    </div>
                  </TravelImage>

                  <div className="p-5 sm:p-6 flex flex-col gap-4 flex-1">
                    <div>
                      <h3 className="font-headline text-lg font-bold text-[#102F43] leading-snug">{opt.title}</h3>
                      <p className="font-body text-xs sm:text-sm text-[#64748B] mt-1.5 leading-relaxed">{opt.description}</p>
                    </div>

                    {/* Cost Summary Box */}
                    <div className="rounded-2xl bg-[#F8F7F3] border border-[#E2E8F0] p-4 flex flex-col gap-1.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs text-[#64748B]">Tổng chi phí dự kiến</span>
                        <span className={`tm-num text-lg font-extrabold ${overBudget ? 'text-error' : 'text-[#007F7B]'}`}>
                          {money(opt.estimatedTotalCost)}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between gap-2 text-xs">
                        <span className="text-[#64748B]">Bình quân mỗi người</span>
                        <span className="tm-num font-bold text-[#102F43]">
                          {money(opt.estimatedCostPerPerson)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-[11px] text-[#64748B] pt-1.5 border-t border-[#E2E8F0] mt-1">
                        <span>Mức nghỉ ngơi: <strong className="text-[#102F43]">{opt.restLevel || 'Cân bằng'}</strong></span>
                        <span>Dự toán tham khảo</span>
                      </div>
                    </div>

                    {/* Highlights */}
                    {opt.highlights?.length > 0 && (
                      <div className="flex flex-col gap-2">
                        <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                          Hoạt động nổi bật
                        </span>
                        <ul className="flex flex-col gap-1.5 text-xs sm:text-sm text-[#102F43]">
                          {opt.highlights.map((h, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="material-symbols-outlined text-[15px] text-[#007F7B] shrink-0 mt-0.5" aria-hidden="true">check_circle</span>
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Matching Reasons (grounded, no fake % score) */}
                    {opt.matchingReasons?.length > 0 && (
                      <div className="rounded-2xl bg-[#E6F7F7]/45 border border-[#007F7B]/20 p-3.5 flex flex-col gap-1.5">
                        <span className="font-label text-[11px] font-bold uppercase tracking-wider text-[#0B253B]">
                          Lý do phù hợp với sở thích của bạn
                        </span>
                        <ul className="list-disc pl-4 text-xs text-[#102F43] flex flex-col gap-1">
                          {opt.matchingReasons.map((r, i) => (
                            <li key={i}>{r}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Pros & Trade-offs */}
                    <div className="flex flex-col gap-2 text-xs pt-1">
                      {opt.advantages?.length > 0 && (
                        <div className="flex items-start gap-1.5">
                          <span className="material-symbols-outlined text-[15px] text-[#007F7B] shrink-0 mt-0.5" aria-hidden="true">thumb_up</span>
                          <p className="text-[#102F43]">
                            <strong className="text-[#007F7B]">Ưu điểm:</strong> {opt.advantages.join(' • ')}
                          </p>
                        </div>
                      )}
                      {opt.tradeOffs?.length > 0 && (
                        <div className="flex items-start gap-1.5">
                          <span className="material-symbols-outlined text-[15px] text-[#007F7B] shrink-0 mt-0.5" aria-hidden="true">info</span>
                          <p className="text-[#64748B]">
                            <strong className="text-[#102F43]">Hạn chế / Đánh đổi:</strong> {opt.tradeOffs.join(' • ')}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Expandable Budget & Daily Overview */}
                    {isExpanded && (
                      <div className="pt-3 border-t border-[#E2E8F0] flex flex-col gap-3 text-xs tm-tab-panel">
                        <div>
                          <p className="font-label font-semibold text-[#102F43] mb-2">Phân bổ dự toán tham khảo</p>
                          <div className="grid grid-cols-2 gap-1.5">
                            {BREAKDOWN_LABELS.map(([key, label]) => (
                              <div key={key} className="flex items-center justify-between bg-[#F8F7F3] rounded-lg px-2.5 py-1.5">
                                <span className="text-[#64748B]">{label}</span>
                                <span className="tm-num font-semibold text-[#102F43]">{money(opt.budgetBreakdown?.[key] || 0)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                        {opt.dailyOverview?.length > 0 && (
                          <div>
                            <p className="font-label font-semibold text-[#102F43] mb-1.5">Tóm tắt từng ngày</p>
                            <ul className="list-disc pl-4 flex flex-col gap-1 text-[#64748B]">
                              {opt.dailyOverview.map((d, i) => (
                                <li key={i}>{d}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {opt.warnings?.length > 0 && (
                          <div className="rounded-xl bg-amber-50 border border-amber-200 p-2.5 text-amber-900">
                            {opt.warnings.map((w, i) => (
                              <p key={i}>• {w}</p>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-3 border-t border-[#E2E8F0] flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setExpandedOptionId(isExpanded ? null : opt.optionId)}
                      className="flex-1 py-2 px-3 rounded-full border border-[#E2E8F0] bg-[#F8F7F3] hover:border-[#007F7B] font-label text-xs font-semibold text-[#102F43] transition-colors"
                    >
                      {isExpanded ? 'Thu gọn' : 'Chi tiết dự toán'}
                    </button>
                    {onAskAiOption && (
                      <button
                        type="button"
                        onClick={() => onAskAiOption(opt.optionId)}
                        className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full border font-label text-xs font-semibold transition-colors shrink-0 ${
                          isAsking
                            ? 'border-[#007F7B] bg-[#E6F7F7] text-[#0B253B]'
                            : 'border-[#007F7B]/40 bg-white text-[#007F7B] hover:bg-[#E6F7F7]/60'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[15px]" aria-hidden="true">forum</span>
                        <span>Hỏi AI</span>
                      </button>
                    )}
                  </div>
                  {isModified && onRestoreOriginalOption && (
                    <button
                      type="button"
                      disabled={restoringOptionId === opt.optionId}
                      onClick={() => onRestoreOriginalOption(opt.optionId)}
                      className="w-full py-1.5 rounded-full border border-dashed border-[#007F7B]/40 text-[11px] font-label font-semibold text-[#007F7B] hover:bg-[#F8F7F3] transition-colors disabled:opacity-50"
                    >
                      {restoringOptionId === opt.optionId ? 'Đang khôi phục bản gốc…' : 'Khôi phục bản gốc ban đầu (0 Credit)'}
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={selectingId === opt.optionId}
                    onClick={() => onSelectOption(opt.optionId)}
                    className={`w-full py-2.5 rounded-full font-label text-xs sm:text-sm font-semibold transition-all ${
                      isSelected
                        ? 'bg-[#0B253B]/10 text-[#0B253B] border border-[#0B253B]/30'
                        : 'bg-[#007F7B] text-white hover:bg-[#006C69]'
                    }`}
                  >
                    {selectingId === opt.optionId
                      ? 'Đang lưu lựa chọn…'
                      : isSelected
                        ? '✓ Đã chọn phương án này'
                        : 'Chọn phương án này'}
                  </button>
                  {isSelected && onGenerateItinerary && (
                    <button
                      type="button"
                      disabled={generatingItinerary || (!existingItineraryForSelected && quota && quota.creditsRemaining < 2)}
                      onClick={() => onGenerateItinerary(opt.optionId)}
                      className="w-full py-2.5 px-4 rounded-full bg-[#0B253B] hover:bg-[#007F7B] text-white font-label text-xs sm:text-sm font-bold transition-all disabled:opacity-50 inline-flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <span className="material-symbols-outlined text-[17px] text-[#A7F3E8]" aria-hidden="true">
                        {existingItineraryForSelected ? 'visibility' : 'auto_awesome'}
                      </span>
                      <span>
                        {generatingItinerary
                          ? 'Đang tạo lịch trình…'
                          : existingItineraryForSelected
                            ? 'Mở lịch trình chi tiết (0 Credit) →'
                            : (!existingItineraryForSelected && quota && quota.creditsRemaining < 2)
                              ? 'Không đủ 2 AI Credits'
                              : 'Tạo lịch trình chi tiết (2 Credits) →'}
                      </span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* SAVED CUSTOM / COMBINED OPTIONS (from scope "all") */}
      {customOptions.length > 0 && (
        <section className="rounded-[22px] border border-[#007F7B]/30 bg-[#F8F7F3] p-5 sm:p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#007F7B]">
                Bản tùy chỉnh từ trợ lý AI • 3 phương án gốc vẫn được giữ nguyên
              </span>
              <h3 className="font-headline text-lg font-bold text-[#102F43]">
                Phương án riêng bạn đã lưu ({customOptions.length})
              </h3>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {customOptions.map((opt, idx) => {
              const isSelected = generation.selectedOptionId === opt.optionId;
              const isAsking = chatOpen && chatScope === opt.optionId;
              return (
                <article
                  key={opt.optionId}
                  className={`rounded-2xl bg-white p-5 flex flex-col justify-between gap-4 transition-all ${
                    isSelected
                      ? 'border-2 border-[#0B253B] shadow-md'
                      : isAsking
                        ? 'border-2 border-[#007F7B] shadow-sm'
                        : 'border border-[#E2E8F0]'
                  }`}
                >
                  <div className="flex flex-col gap-2.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#0B253B] text-[#A7F3E8] font-label text-[11px] font-bold">
                        Bản riêng {idx + 1}
                      </span>
                      {opt.travelStyle && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#E6F7F7] text-[#0B253B] font-label text-[11px] font-semibold">
                          {opt.travelStyle}
                        </span>
                      )}
                      {isAsking && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#007F7B] text-white font-label text-[11px] font-bold">
                          Đang hỏi AI
                        </span>
                      )}
                    </div>
                    <h4 className="font-headline text-base font-bold text-[#102F43]">{opt.title}</h4>
                    <p className="text-xs text-[#64748B] leading-relaxed">{opt.description}</p>
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F8F7F3] border border-[#E2E8F0] px-3.5 py-2.5 text-xs">
                      <span className="text-[#64748B]">Dự toán tham khảo</span>
                      <span className="tm-num font-extrabold text-[#007F7B]">
                        {money(opt.estimatedTotalCost)} ({money(opt.estimatedCostPerPerson)}/người)
                      </span>
                    </div>
                    {opt.dailyOverview?.length > 0 && (
                      <ul className="list-disc pl-4 text-xs text-[#102F43] flex flex-col gap-1">
                        {opt.dailyOverview.map((d, i) => (
                          <li key={i}>{d}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="flex items-center gap-2 pt-2 border-t border-[#E2E8F0]">
                    {onAskAiOption && (
                      <button
                        type="button"
                        onClick={() => onAskAiOption(opt.optionId)}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full border border-[#007F7B]/40 text-[#007F7B] hover:bg-[#E6F7F7]/60 font-label text-xs font-semibold transition-colors"
                      >
                        <span className="material-symbols-outlined text-[15px]" aria-hidden="true">forum</span>
                        <span>Hỏi AI</span>
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={selectingId === opt.optionId}
                      onClick={() => onSelectOption(opt.optionId)}
                      className={`flex-1 py-2 px-4 rounded-full font-label text-xs font-semibold transition-colors ${
                        isSelected ? 'bg-[#0B253B] text-white' : 'bg-[#007F7B] text-white hover:bg-[#006C69]'
                      }`}
                    >
                      {isSelected ? '✓ Đã chọn bản riêng này' : 'Chọn bản riêng này'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* ALTERNATIVE / COMBINE CTA BELOW THE 3 CARDS */}
      {onAskAiAlternative && (
        <section className="rounded-[22px] border border-dashed border-[#007F7B]/45 bg-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_6px_20px_-14px_rgba(11,37,59,0.12)]">
          <div className="flex items-start gap-3.5">
            <span className="w-10 h-10 rounded-xl bg-[#E6F7F7] text-[#0B253B] flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[21px]" aria-hidden="true">auto_awesome</span>
            </span>
            <div>
              <h3 className="font-headline text-base font-bold text-[#102F43]">
                Chưa ưng cả ba? Nhờ AI gợi ý khác
              </h3>
              <p className="text-xs text-[#64748B] mt-0.5 max-w-xl">
                Trò chuyện trực tiếp bằng tiếng Việt để so sánh, ghép điểm hay của 2 phương án hoặc đề xuất một hướng đi hoàn toàn mới mà vẫn giữ nguyên 3 phương án gốc.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onAskAiAlternative}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#0B253B] hover:bg-[#007F7B] text-white font-label text-xs sm:text-sm font-semibold transition-colors shrink-0"
          >
            <span className="material-symbols-outlined text-[17px]" aria-hidden="true">forum</span>
            <span>Nhờ AI gợi ý khác</span>
          </button>
        </section>
      )}

      {/* COMPARISON VIEW (UI-403 + Phase 14B.4 2/3-option toggle & Ask AI CTA) */}
      {viewMode === 'compare' && (() => {
        const comparedOptions =
          compareSelection === 'all' || options.length < 3
            ? options
            : compareSelection
                .split(',')
                .map(n => options[Number(n)])
                .filter(Boolean);
        return (
        <section className="rounded-[22px] border border-[#E2E8F0] bg-white overflow-hidden shadow-[0_8px_28px_-14px_rgba(11,37,59,0.08)]">
          <div className="px-6 py-4 border-b border-[#E2E8F0] bg-[#F8F7F3] flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h3 className="font-headline text-base font-bold text-[#102F43]">
                So sánh trực tiếp {comparedOptions.length} phương án
              </h3>
              <p className="text-xs text-[#64748B]">
                Đối chiếu khách quan theo ngân sách, nhịp độ di chuyển, nghỉ ngơi và ưu – nhược điểm thực tế.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {options.length >= 3 && (
                <div className="inline-flex rounded-full border border-[#E2E8F0] bg-white p-0.5 text-[11px] font-label font-semibold">
                  {[
                    ['all', 'Cả 3'],
                    ['0,1', 'PA 1 & 2'],
                    ['0,2', 'PA 1 & 3'],
                    ['1,2', 'PA 2 & 3'],
                  ].map(([k, lbl]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setCompareSelection(k)}
                      className={`px-2.5 py-1 rounded-full transition-colors ${
                        compareSelection === k ? 'bg-[#0B253B] text-white' : 'text-[#64748B] hover:text-[#102F43]'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              )}
              {onAskAiAlternative && (
                <button
                  type="button"
                  onClick={() => onAskAiAlternative()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0B253B] hover:bg-[#007F7B] text-white font-label text-xs font-semibold transition-colors"
                >
                  <span className="material-symbols-outlined text-[15px] text-[#A7F3E8]" aria-hidden="true">auto_awesome</span>
                  <span>Hỏi AI nên chọn phương án nào?</span>
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto tm-scroll-thin">
            <table className={`w-full ${comparedOptions.length === 2 ? 'min-w-[580px]' : 'min-w-[780px]'} text-left border-collapse text-sm`}>
              <thead>
                <tr className="bg-white border-b border-[#E2E8F0]">
                  <th className="p-4 font-label text-xs uppercase tracking-wider text-[#64748B] w-48 sticky left-0 bg-white z-10 border-r border-[#E2E8F0]">
                    Tiêu chí
                  </th>
                  {comparedOptions.map(opt => {
                    const idx = options.findIndex(o => o.optionId === opt.optionId);
                    const isSelected = generation.selectedOptionId === opt.optionId;
                    return (
                      <th
                        key={opt.optionId}
                        className={`p-4 font-headline text-sm font-bold align-top ${
                          isSelected ? 'bg-[#E6F7F7]/40 text-[#0B253B]' : 'text-[#102F43]'
                        }`}
                      >
                        <div className="flex flex-col gap-1">
                          <span className="text-[11px] font-label font-semibold text-[#007F7B]">
                            Phương án {idx + 1} {isSelected ? '• Đang chọn' : ''}
                          </span>
                          <span>{opt.title}</span>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                <tr>
                  <td className="p-4 font-label text-xs font-semibold text-[#64748B] sticky left-0 bg-white border-r border-[#E2E8F0]">
                    Phong cách du lịch
                  </td>
                  {comparedOptions.map(o => (
                    <td key={o.optionId} className="p-4 text-xs sm:text-sm font-semibold text-[#102F43]">
                      {o.travelStyle || 'Cân bằng'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-label text-xs font-semibold text-[#64748B] sticky left-0 bg-white border-r border-[#E2E8F0]">
                    Tổng chi phí dự kiến
                  </td>
                  {comparedOptions.map(o => {
                    const isLowest = minCost !== null && maxCost !== minCost && Number(o.estimatedTotalCost) === minCost;
                    const isHighest = maxCost !== null && maxCost !== minCost && Number(o.estimatedTotalCost) === maxCost;
                    return (
                      <td key={o.optionId} className="p-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="tm-num font-extrabold text-[#007F7B]">{money(o.estimatedTotalCost)}</span>
                          {isLowest && (
                            <span className="px-2 py-0.5 rounded-full bg-[#E6F7F7] text-[#0B253B] text-[10px] font-label font-semibold">
                              Tiết kiệm nhất
                            </span>
                          )}
                          {isHighest && (
                            <span className="px-2 py-0.5 rounded-full bg-[#F8F7F3] border border-[#E2E8F0] text-[#64748B] text-[10px] font-label font-semibold">
                              Chi phí cao hơn
                            </span>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="p-4 font-label text-xs font-semibold text-[#64748B] sticky left-0 bg-white border-r border-[#E2E8F0]">
                    Chi phí mỗi người
                  </td>
                  {comparedOptions.map(o => (
                    <td key={o.optionId} className="p-4 tm-num font-bold text-[#102F43]">
                      {money(o.estimatedCostPerPerson)}
                    </td>
                  ))}
                </tr>
                {BREAKDOWN_LABELS.map(([key, label]) => (
                  <tr key={key} className="bg-[#F8F7F3]/50">
                    <td className="px-4 py-2.5 text-xs text-[#64748B] sticky left-0 bg-[#F8F7F3] border-r border-[#E2E8F0]">
                      • {label}
                    </td>
                    {comparedOptions.map(o => (
                      <td key={o.optionId} className="px-4 py-2.5 tm-num text-xs text-[#102F43]">
                        {money(o.budgetBreakdown?.[key] || 0)}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <td className="p-4 font-label text-xs font-semibold text-[#64748B] sticky left-0 bg-white border-r border-[#E2E8F0]">
                    Hoạt động gợi ý
                  </td>
                  {comparedOptions.map(o => (
                    <td key={o.optionId} className="p-4 text-xs text-[#102F43]">
                      <strong className="tm-num">{o.suggestedActivities?.length || o.highlights?.length || 0} điểm nhấn</strong>
                      {o.highlights?.length > 0 && (
                        <p className="text-[#64748B] mt-1 line-clamp-2">{o.highlights.join(' • ')}</p>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-label text-xs font-semibold text-[#64748B] sticky left-0 bg-white border-r border-[#E2E8F0]">
                    Mức độ di chuyển & Nghỉ ngơi
                  </td>
                  {comparedOptions.map(o => (
                    <td key={o.optionId} className="p-4 text-xs">
                      <strong className="text-[#102F43]">{o.pace || 'Cân bằng'}</strong>
                      <p className="text-[#64748B] mt-0.5">{o.restLevel || 'Thời gian nghỉ ngơi hợp lý'}</p>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-label text-xs font-semibold text-[#64748B] sticky left-0 bg-white border-r border-[#E2E8F0]">
                    Sở thích được đáp ứng
                  </td>
                  {comparedOptions.map(o => (
                    <td key={o.optionId} className="p-4 text-xs text-[#102F43]">
                      {(o.matchingReasons || []).join('; ') || '—'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-label text-xs font-semibold text-[#64748B] sticky left-0 bg-white border-r border-[#E2E8F0]">
                    Ưu điểm
                  </td>
                  {comparedOptions.map(o => (
                    <td key={o.optionId} className="p-4 text-xs text-[#007F7B]">
                      {(o.advantages || []).join(' • ') || '—'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-label text-xs font-semibold text-[#64748B] sticky left-0 bg-white border-r border-[#E2E8F0]">
                    Hạn chế / Đánh đổi
                  </td>
                  {comparedOptions.map(o => (
                    <td key={o.optionId} className="p-4 text-xs text-[#64748B]">
                      {(o.tradeOffs || []).join(' • ') || '—'}
                    </td>
                  ))}
                </tr>
                <tr className="bg-[#F8F7F3]/70">
                  <td className="p-4 font-label text-xs font-semibold text-[#64748B] sticky left-0 bg-[#F8F7F3] border-r border-[#E2E8F0]">
                    Lựa chọn
                  </td>
                  {comparedOptions.map(o => {
                    const isSelected = generation.selectedOptionId === o.optionId;
                    return (
                      <td key={o.optionId} className="p-4">
                        <button
                          type="button"
                          disabled={selectingId === o.optionId}
                          onClick={() => onSelectOption(o.optionId)}
                          className={`w-full py-2.5 px-4 rounded-full font-label text-xs font-semibold transition-colors ${
                            isSelected ? 'bg-[#0B253B] text-white' : 'bg-[#007F7B] text-white hover:bg-[#006C69]'
                          }`}
                        >
                          {isSelected ? '✓ Đã chọn phương án này' : 'Chọn phương án này'}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        </section>
        );
      })()}
    </div>
  );
}
