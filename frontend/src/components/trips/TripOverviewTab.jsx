'use client';
import Link from 'next/link';
import { money, viDate } from '@/lib/api';
import BudgetProgressWidget from '@/components/trips/BudgetProgressWidget';
import { useGlobalAiAssistant } from '@/context/GlobalAiAssistantContext';

function normalizeCategory(raw = '') {
  const s = String(raw || '').toLowerCase();
  if (s.includes('chuyển') || s.includes('xe') || s.includes('bay') || s.includes('transport')) return 'Di chuyển';
  if (s.includes('ăn') || s.includes('uống') || s.includes('cafe') || s.includes('food')) return 'Ăn uống';
  if (s.includes('lưu trú') || s.includes('khách sạn') || s.includes('homestay') || s.includes('stay')) return 'Lưu trú';
  if (s.includes('tham quan') || s.includes('check-in') || s.includes('sight')) return 'Tham quan';
  if (s.includes('giải trí') || s.includes('mua sắm') || s.includes('entertain')) return 'Giải trí';
  return 'Khác';
}

function daysUntil(dateStr) {
  if (!dateStr) return null;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  return Math.round((target - now) / 86400000);
}

function initialsOf(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'TM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function TripOverviewTab({
  trip,
  days,
  totalActivitiesCostVnd,
  remainingBudgetVnd,
  collaborators = [],
  accommodations = [],
  checklist = null,
  tasks = [],
  onSwitchTab,
}) {
  const { openAssistant } = useGlobalAiAssistant();
  const countdown = daysUntil(trip.startDate);
  const allActivities = (days || []).flatMap(d => (d.activities || []).map(a => ({ ...a, dayNumber: d.dayNumber, dayDate: d.date })));
  const upcomingActivities = allActivities.filter(a => a.status !== 'DONE').slice(0, 4);

  const categoryTotalsMap = new Map();
  for (const act of allActivities) {
    const cost = Math.max(0, Number(act.estimatedCostVnd) || 0);
    if (cost <= 0) continue;
    const cat = normalizeCategory(act.category);
    categoryTotalsMap.set(cat, (categoryTotalsMap.get(cat) || 0) + cost);
  }
  const budgetCategories = Array.from(categoryTotalsMap.entries())
    .map(([label, amount]) => ({ label, amount }))
    .sort((a, b) => b.amount - a.amount);

  const checklistItems = checklist?.items || [];
  const checkedCount = checklistItems.filter(i => i.checked).length;
  const pendingTasks = (tasks || []).filter(t => t.status !== 'DONE');

  return (
    <section className="flex flex-col gap-6 tm-tab-panel">
      {/* Top 4 Real-Data KPI Cards (UI-604) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-[20px] border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <span className="text-[11px] font-label font-semibold uppercase tracking-wider text-[#64748B]">
            Thời gian khởi hành
          </span>
          <p className="font-headline text-2xl font-extrabold text-[#103D35] tm-num mt-1">
            {countdown === null
              ? 'Chưa đặt ngày'
              : countdown > 0
                ? `Còn ${countdown} ngày`
                : countdown === 0
                  ? 'Khởi hành hôm nay'
                  : 'Đã khởi hành'}
          </p>
          <p className="text-xs text-[#64748B] mt-1 tm-num">
            {viDate(trip.startDate)} → {viDate(trip.endDate)}
          </p>
        </div>

        <div className="rounded-[20px] border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <span className="text-[11px] font-label font-semibold uppercase tracking-wider text-[#64748B]">
            Ngân sách kế hoạch
          </span>
          <p className="font-headline text-2xl font-extrabold text-[#087F73] tm-num mt-1">
            {money(trip.plannedBudgetVnd)}
          </p>
          <p className="text-xs text-[#64748B] mt-1 tm-num">
            Dự toán hoạt động: <strong className="text-[#142D29]">{money(totalActivitiesCostVnd)}</strong>
            {remainingBudgetVnd < 0 ? ' (Vượt mức)' : ''}
          </p>
        </div>

        <div className="rounded-[20px] border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <span className="text-[11px] font-label font-semibold uppercase tracking-wider text-[#64748B]">
            Tiến độ hành lý
          </span>
          <p className="font-headline text-2xl font-extrabold text-[#142D29] tm-num mt-1">
            {checklistItems.length > 0 ? `${checkedCount} / ${checklistItems.length} mục` : 'Chưa tạo'}
          </p>
          <Link href="/app/checklist" className="text-xs font-label font-semibold text-[#087F73] hover:underline mt-1 inline-block">
            Mở Checklist hành lý →
          </Link>
        </div>

        <div className="rounded-[20px] border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <span className="text-[11px] font-label font-semibold uppercase tracking-wider text-[#64748B]">
            Công việc cần làm
          </span>
          <p className="font-headline text-2xl font-extrabold text-[#142D29] tm-num mt-1">
            {pendingTasks.length} việc chưa xong
          </p>
          <button
            type="button"
            onClick={() => onSwitchTab('notes')}
            className="text-xs font-label font-semibold text-[#087F73] hover:underline mt-1"
          >
            Xem công việc & ghi chú →
          </button>
        </div>
      </div>

      {/* Main Overview Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Upcoming Activities */}
        <div className="lg:col-span-7 rounded-[22px] border border-[#E2E8F0] bg-white p-6 shadow-xs flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
            <div>
              <span className="text-[11px] font-label font-semibold uppercase tracking-[0.14em] text-[#C5A46D]">
                Lịch trình sắp tới
              </span>
              <h2 className="font-headline text-lg font-bold text-[#142D29]">Hoạt động tiếp theo</h2>
            </div>
            <button
              type="button"
              onClick={() => onSwitchTab('itinerary')}
              className="text-xs font-label font-semibold text-[#087F73] hover:underline"
            >
              Xem toàn bộ lịch trình →
            </button>
          </div>

          <div className="flex flex-col gap-2.5">
            {upcomingActivities.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#E2E8F0] bg-[#F8F7F3] p-8 text-center flex flex-col items-center gap-3">
                <p className="text-xs text-[#64748B]">
                  Bạn chưa thêm hoạt động nào cho chuyến đi này.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSwitchTab('itinerary')}
                    className="px-4 py-2 rounded-full bg-[#103D35] hover:bg-[#087F73] text-white text-xs font-label font-semibold transition-colors"
                  >
                    Thêm hoạt động đầu tiên
                  </button>
                  <button
                    type="button"
                    onClick={() => openAssistant?.()}
                    className="px-4 py-2 rounded-full border border-[#E2E8F0] bg-white hover:border-[#087F73] text-[#142D29] text-xs font-label font-semibold transition-colors"
                  >
                    Hỏi AI về chuyến đi
                  </button>
                </div>
              </div>
            ) : (
              upcomingActivities.map(act => (
                <div
                  key={act.id}
                  className="rounded-2xl border border-[#E2E8F0] bg-[#F8F7F3]/60 p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[11px]">
                      <span className="px-2 py-0.5 rounded-full bg-[#DCEDE5] text-[#103D35] font-label font-semibold tm-num">
                        Ngày {act.dayNumber} • {act.startTime}
                      </span>
                      <span className="text-[#64748B]">{act.category}</span>
                    </div>
                    <p className="font-headline text-sm font-bold text-[#142D29] truncate mt-1">{act.title}</p>
                    <p className="text-xs text-[#64748B] truncate">{act.placeName}</p>
                  </div>
                  <span className="tm-num text-xs font-bold text-[#087F73] shrink-0">
                    {money(act.estimatedCostVnd || 0)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Budget Visualization + Saved Accommodations + Members */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <div className="rounded-[22px] border border-[#E2E8F0] bg-white p-6 shadow-xs flex flex-col gap-3">
            <BudgetProgressWidget
              plannedBudgetVnd={trip.plannedBudgetVnd}
              spentVnd={totalActivitiesCostVnd}
              spentLabel="Dự toán hoạt động"
              categories={budgetCategories}
            />
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E2E8F0]/80">
              <Link href={`/app/budget?tripId=${trip.id}`} className="text-xs font-label font-semibold text-[#087F73] hover:underline">
                Mở chi tiêu thực tế →
              </Link>
              <button
                type="button"
                onClick={() => openAssistant?.()}
                className="inline-flex items-center gap-1 text-xs font-label font-semibold text-[#103D35] hover:text-[#087F73]"
              >
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">auto_awesome</span>
                <span>Hỏi AI</span>
              </button>
            </div>
          </div>

          <div className="rounded-[22px] border border-[#E2E8F0] bg-white p-6 shadow-xs flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E2E8F0]">
              <h2 className="font-headline text-base font-bold text-[#142D29]">
                Chỗ ở đã lưu ({accommodations.length})
              </h2>
              <Link href="/app/stays" className="text-xs font-label font-semibold text-[#087F73] hover:underline">
                Quản lý →
              </Link>
            </div>
            {accommodations.length === 0 ? (
              <p className="text-xs text-[#64748B]">Chưa lưu chỗ ở nào cho chuyến đi này.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {accommodations.slice(0, 3).map(acc => (
                  <div key={acc.id} className="rounded-xl bg-[#F8F7F3] border border-[#E2E8F0] p-3 text-xs flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <strong className="text-[#142D29] block truncate">{acc.accommodationName}</strong>
                      <span className="text-[#64748B] tm-num">{viDate(acc.checkInDate)} → {viDate(acc.checkOutDate)}</span>
                    </div>
                    <span className="tm-num font-bold text-[#087F73] shrink-0">{money(acc.estimatedTotalCost || 0)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-[22px] border border-[#E2E8F0] bg-white p-6 shadow-xs flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E2E8F0]">
              <h2 className="font-headline text-base font-bold text-[#142D29]">
                Thành viên ({collaborators.length})
              </h2>
              <button
                type="button"
                onClick={() => onSwitchTab('members')}
                className="text-xs font-label font-semibold text-[#087F73] hover:underline"
              >
                Quản lý →
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {collaborators.map(c => (
                <div key={c.userId} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F8F7F3] border border-[#E2E8F0] text-xs">
                  <span className="w-6 h-6 rounded-full bg-[#103D35] text-white text-[10px] font-bold flex items-center justify-center">
                    {initialsOf(c.fullName)}
                  </span>
                  <span className="font-semibold text-[#142D29]">{c.fullName}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
