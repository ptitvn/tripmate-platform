'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import WorkspaceLayout from '@/components/layouts/WorkspaceLayout';
import { useGlobalAiAssistant } from '@/context/GlobalAiAssistantContext';
import { apiClient } from '@/lib/api-client';
import {
  FINANCE_CATEGORIES,
  categoryLabel,
  financeService,
  formatVnd,
  splitMethodLabel,
} from '@/services/finance.service';

const CHART_COLORS = ['#0B253B', '#007F7B', '#007F7B', '#2A9D8F', '#457B9D', '#E9C46A', '#E76F51', '#64748B'];

function ActualSpendDonut({ categories = [], totalSpent = 0 }) {
  const active = categories.filter((c) => Number(c.actualSpentVnd || 0) > 0);
  if (active.length === 0 || totalSpent <= 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#E2E8F0] bg-[#F8F7F3] p-6 text-center text-xs text-[#64748B]">
        Chưa có khoản chi thực tế để hiển thị biểu đồ phân bổ.
      </div>
    );
  }
  const r = 52;
  const circ = 2 * Math.PI * r;
  const segs = active.reduce((acc, c, idx) => {
    const prev = acc.length > 0 ? acc[acc.length - 1].next : 0;
    const val = Number(c.actualSpentVnd || 0);
    const ratio = val / totalSpent;
    const dash = ratio * circ;
    acc.push({
      code: c.category,
      label: categoryLabel(c.category),
      val,
      pct: Math.round(ratio * 100),
      color: CHART_COLORS[idx % CHART_COLORS.length],
      dash,
      offset: prev,
      next: prev + dash,
    });
    return acc;
  }, []);

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative w-36 h-36 shrink-0">
        <svg viewBox="0 0 132 132" className="w-full h-full -rotate-90" role="img" aria-label="Biểu đồ chi tiêu thực tế theo danh mục">
          <circle cx="66" cy="66" r={r} fill="none" stroke="#E2E8F0" strokeWidth="16" />
          {segs.map((s) => (
            <circle
              key={s.code}
              cx="66"
              cy="66"
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth="16"
              strokeDasharray={`${s.dash} ${circ - s.dash}`}
              strokeDashoffset={-s.offset}
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
          <span className="text-[10px] font-label uppercase text-[#64748B]">Thực chi</span>
          <span className="tm-num text-xs font-extrabold text-[#102F43] leading-tight mt-0.5">
            {formatVnd(totalSpent)}
          </span>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 flex-1 w-full">
        {segs.map((s) => (
          <div key={s.code} className="flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-2 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
              <span className="text-[#102F43] truncate">{s.label}</span>
            </span>
            <span className="tm-num font-semibold text-[#64748B] shrink-0">
              {formatVnd(s.val)} ({s.pct}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function BudgetPageInner() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlTripId = searchParams.get('tripId');
  const { registerTripContext, unregisterTripContext, openAssistant } = useGlobalAiAssistant();

  const [trips, setTrips] = useState([]);
  const [tripsLoaded, setTripsLoaded] = useState(false);
  const [manualTripId, setManualTripId] = useState('');
  const [summary, setSummary] = useState(null);
  const [expenseSummary, setExpenseSummary] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [aiContext, setAiContext] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Budget form
  const [totalBudgetInput, setTotalBudgetInput] = useState('');
  const [reserveBudgetInput, setReserveBudgetInput] = useState('');
  const [allocInputs, setAllocInputs] = useState({});
  const [savingBudget, setSavingBudget] = useState(false);

  // Filters
  const [searchQ, setSearchQ] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [payerFilter, setPayerFilter] = useState('');

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await apiClient.get('/api/trips/workspace?filter=ALL');
        const list = res?.data || [];
        if (!active) return;
        setTrips(list);
        setTripsLoaded(true);
        if (list.length === 0) {
          setLoading(false);
        }
      } catch (err) {
        if (!active) return;
        setError(err?.message || 'Vui lòng đăng nhập để quản lý ngân sách chuyến đi.');
        setTripsLoaded(true);
        setLoading(false);
      }
    }
    init();
    return () => { active = false; };
  }, []);

  const matchedUrlTrip = urlTripId ? trips.find((t) => String(t.id) === String(urlTripId)) : null;
  const invalidUrlTrip = Boolean(tripsLoaded && urlTripId && !matchedUrlTrip);
  const selectedTripId = !tripsLoaded
    ? ''
    : urlTripId
      ? (matchedUrlTrip ? String(matchedUrlTrip.id) : '')
      : (manualTripId && trips.some((t) => String(t.id) === String(manualTripId))
          ? String(manualTripId)
          : (trips.length > 0 ? String(trips[0].id) : ''));

  const effectiveError = invalidUrlTrip
    ? 'Chuyến đi được chỉ định không tồn tại hoặc bạn không còn quyền truy cập. Vui lòng chọn một chuyến đi khác.'
    : error;
  const effectiveLoading = loading && !invalidUrlTrip && (Boolean(selectedTripId) || !tripsLoaded);

  useEffect(() => {
    if (!selectedTripId) {
      unregisterTripContext();
      return;
    }
    const activeTrip = trips.find((t) => String(t.id) === String(selectedTripId));
    if (activeTrip) {
      registerTripContext({
        tripId: Number(activeTrip.id),
        title: activeTrip.title,
        destination: activeTrip.destination,
      });
    }
    return () => unregisterTripContext();
  }, [selectedTripId, trips, registerTripContext, unregisterTripContext]);

  function handleSelectTrip(nextTripId) {
    setError('');
    setNotice('');
    setLoading(Boolean(nextTripId));
    setManualTripId(nextTripId);
    const params = new URLSearchParams(searchParams.toString());
    if (nextTripId) {
      params.set('tripId', String(nextTripId));
    } else {
      params.delete('tripId');
    }
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  async function loadTripFinance(tripId, q = searchQ, cat = catFilter) {
    if (!tripId) return;
    setLoading(true);
    setError('');
    try {
      const [sumRes, expSumRes, expRes, aiCtxRes] = await Promise.all([
        financeService.getBudgetSummary(tripId),
        financeService.getExpenseSummary(tripId),
        financeService.listExpenses(tripId, { q, category: cat, size: 50 }),
        financeService.getAiFinancialContext(tripId).catch(() => null),
      ]);
      const sumData = sumRes?.data || null;
      setSummary(sumData);
      setExpenseSummary(expSumRes?.data || null);
      setExpenses(expRes?.data?.items || []);
      setAiContext(aiCtxRes?.data || null);
      if (sumData) {
        setTotalBudgetInput(String(sumData.totalBudgetVnd || 0));
        setReserveBudgetInput(String(sumData.reserveBudgetVnd || 0));
        const map = {};
        (sumData.categories || []).forEach((c) => {
          map[c.category] = String(c.allocatedAmountVnd || 0);
        });
        setAllocInputs(map);
      }
    } catch (err) {
      setError(err?.message || 'Không thể tải dữ liệu ngân sách chuyến đi.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!selectedTripId) return;
    let active = true;
    async function fetchTripFinance() {
      try {
        const [sumRes, expSumRes, expRes, aiCtxRes] = await Promise.all([
          financeService.getBudgetSummary(selectedTripId),
          financeService.getExpenseSummary(selectedTripId),
          financeService.listExpenses(selectedTripId, { size: 50 }),
          financeService.getAiFinancialContext(selectedTripId).catch(() => null),
        ]);
        if (!active) return;
        const sumData = sumRes?.data || null;
        setSummary(sumData);
        setExpenseSummary(expSumRes?.data || null);
        setExpenses(expRes?.data?.items || []);
        setAiContext(aiCtxRes?.data || null);
        if (sumData) {
          setTotalBudgetInput(String(sumData.totalBudgetVnd || 0));
          setReserveBudgetInput(String(sumData.reserveBudgetVnd || 0));
          const map = {};
          (sumData.categories || []).forEach((c) => {
            map[c.category] = String(c.allocatedAmountVnd || 0);
          });
          setAllocInputs(map);
        }
      } catch (err) {
        if (!active) return;
        setError(err?.message || 'Không thể tải dữ liệu ngân sách chuyến đi.');
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchTripFinance();
    return () => { active = false; };
  }, [selectedTripId]);

  async function handleSaveBudget(e) {
    e.preventDefault();
    if (!selectedTripId) return;
    setSavingBudget(true);
    setError('');
    setNotice('');
    try {
      await financeService.updateBudget(selectedTripId, {
        totalBudgetVnd: Number(totalBudgetInput || 0),
        reserveBudgetVnd: Number(reserveBudgetInput || 0),
        currency: 'VND',
      });
      setNotice('Đã cập nhật tổng ngân sách và khoản dự phòng.');
      await loadTripFinance(selectedTripId);
    } catch (err) {
      setError(err?.message || 'Không thể cập nhật ngân sách.');
    } finally {
      setSavingBudget(false);
    }
  }

  async function handleSaveAllocations(e) {
    e.preventDefault();
    if (!selectedTripId) return;
    setSavingBudget(true);
    setError('');
    setNotice('');
    try {
      const allocations = FINANCE_CATEGORIES.map((c) => ({
        category: c.code,
        allocatedAmountVnd: Math.max(0, Number(allocInputs[c.code] || 0)),
        notes: '',
      }));
      await financeService.updateAllocations(selectedTripId, allocations);
      setNotice('Đã lưu phân bổ ngân sách theo danh mục.');
      await loadTripFinance(selectedTripId);
    } catch (err) {
      setError(err?.message || 'Không thể lưu phân bổ ngân sách.');
    } finally {
      setSavingBudget(false);
    }
  }

  async function handleCancelExpense(expenseId, expenseTitle) {
    if (!selectedTripId) return;
    if (!window.confirm(`Hủy khoản chi "${expenseTitle || `#${expenseId}`}"? Ngân sách và công nợ nhóm sẽ được tính lại.`)) return;
    setError('');
    setNotice('');
    try {
      const res = await financeService.cancelExpense(selectedTripId, expenseId);
      const warn = res?.data?.settlementAdjustmentWarning;
      setNotice(warn || 'Đã hủy khoản chi và tính lại ngân sách.');
      await loadTripFinance(selectedTripId);
    } catch (err) {
      setError(err?.message || 'Không thể hủy khoản chi.');
    }
  }

  const payerNames = Array.from(new Set(expenses.map((e) => e.paidByMemberName).filter(Boolean)));
  const visibleExpenses = payerFilter
    ? expenses.filter((e) => e.paidByMemberName === payerFilter)
    : expenses;
  const totalBudgetVal = Math.round(Number(summary?.totalBudgetVnd || 0));
  const aiBaselineVal = Math.round(Number(summary?.aiBaselineBudgetVnd || 0));
  const actualSpentVal = Math.round(Number(summary?.actualExpensesVnd || 0));
  const remainingVal = totalBudgetVal - actualSpentVal;
  const aiDiffVal = aiBaselineVal > 0 ? actualSpentVal - aiBaselineVal : null;
  const isUnsetBudget = totalBudgetVal <= 0;
  const isZeroBudgetWithSpend = isUnsetBudget && actualSpentVal > 0;
  const isOverBudget = totalBudgetVal > 0 && actualSpentVal > totalBudgetVal;
  const isExactLimit = totalBudgetVal > 0 && actualSpentVal === totalBudgetVal;
  const usagePctExact = totalBudgetVal > 0 ? Math.round((actualSpentVal * 10000) / totalBudgetVal) / 100 : null;
  const isNearLimit = usagePctExact !== null && usagePctExact >= 80 && !isExactLimit && !isOverBudget;
  const clampedBarPct = usagePctExact !== null ? Math.min(100, Math.max(0, usagePctExact)) : 0;

  const maxDailySpend = Math.max(
    1,
    ...((summary?.dailySpend || []).map((d) => Number(d.amountVnd || 0)))
  );

  return (
    <WorkspaceLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6 tm-tab-panel">
        <div className="rounded-[24px] border border-white/35 bg-[linear-gradient(115deg,#07525F_0%,#007D7A_55%,#07877F_100%)] text-white p-6 sm:p-8 shadow-[0_12px_32px_rgba(0,125,122,0.16)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#A7F3E8]">
              Quản lý tài chính chuyến đi • 0 AI Credit
            </p>
            <h1 className="font-headline text-2xl sm:text-3xl font-extrabold text-white mt-1">
              Ngân sách &amp; Chi tiêu thực tế
            </h1>
            <p className="text-xs sm:text-sm text-white/80 mt-1">
              Đối chiếu minh bạch giữa dự toán AI và chi tiêu thực tế theo từng danh mục.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {trips.length > 0 && (
              <select
                value={selectedTripId}
                onChange={(e) => handleSelectTrip(e.target.value)}
                className="rounded-full border border-white/25 bg-white/15 backdrop-blur-md px-4 py-2 text-xs sm:text-sm text-white font-medium"
                aria-label="Chọn chuyến đi"
              >
                {!selectedTripId && (
                  <option value="" className="text-[#102F43]">
                    Chọn chuyến đi…
                  </option>
                )}
                {trips.map((t) => (
                  <option key={t.id} value={t.id} className="text-[#102F43]">
                    {t.title} ({t.destination})
                  </option>
                ))}
              </select>
            )}
            <Link
              href={selectedTripId ? `/app/split?tripId=${selectedTripId}` : '/app/split'}
              className="rounded-full bg-white hover:bg-[#E6F7F7] px-4 py-2 text-xs sm:text-sm font-label font-bold text-[#0B253B] shadow-sm transition-colors"
            >
              + Thêm khoản chi
            </Link>
            <Link
              href={selectedTripId ? `/app/split?tripId=${selectedTripId}` : '/app/split'}
              className="ocean-btn-ai"
            >
              Chia tiền &amp; Công nợ
            </Link>
            {selectedTripId && (
              <a
                href={financeService.exportCsvUrl(selectedTripId)}
                className="rounded-full border border-white/25 bg-white/15 hover:bg-white/25 px-4 py-2 text-xs sm:text-sm font-label font-semibold text-white transition-colors"
              >
                Xuất CSV
              </a>
            )}
          </div>
        </div>

        {effectiveError && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {effectiveError}
          </div>
        )}
        {notice && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {notice}
          </div>
        )}

        {!loading && trips.length === 0 && (
          <div className="rounded-2xl border border-border bg-surface p-8 text-center space-y-3">
            <h2 className="text-lg font-semibold text-on-surface">Chưa có chuyến đi nào</h2>
            <p className="text-sm text-on-surface-muted">
              Tạo chuyến đi thủ công hoặc chuyển lịch trình từ AI Travel Planner để bắt đầu quản lý ngân sách.
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <Link href="/app/trips" className="rounded-full bg-[#0B253B] px-5 py-2 text-xs font-label font-semibold text-white">
                Đi tới Chuyến đi của tôi
              </Link>
              <Link href="/app/ai-planner" className="rounded-full border border-[#E2E8F0] px-5 py-2 text-xs font-label font-semibold text-[#102F43]">
                Lập lịch trình AI
              </Link>
            </div>
          </div>
        )}

        {effectiveLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-24 rounded-xl bg-surface-muted animate-pulse" />
            ))}
          </div>
        )}

        {!effectiveLoading && !invalidUrlTrip && summary && (
          <>
            {summary.warnings?.length > 0 && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 space-y-1">
                <p className="text-sm font-semibold text-amber-900">Cảnh báo ngân sách</p>
                {summary.warnings.map((w, idx) => (
                  <p key={idx} className="text-xs text-amber-800">• {w}</p>
                ))}
              </div>
            )}

            {/* Summary Cards — Còn lại / Đã chi / Ngân sách first (UI-701 Tabular Numerals) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className={`rounded-[20px] border p-4 shadow-xs ${
                isOverBudget
                  ? 'border-red-300 bg-red-50/70'
                  : isUnsetBudget
                    ? 'border-amber-200 bg-amber-50/60'
                    : 'border-[#E2E8F0] bg-white'
              }`}>
                <p className="text-[11px] font-label uppercase tracking-wider text-[#64748B]">Còn lại</p>
                <p className={`font-headline text-xl font-extrabold tm-num mt-1 ${
                  isOverBudget ? 'text-error' : isUnsetBudget ? 'text-amber-800' : 'text-[#007F7B]'
                }`}>
                  {isUnsetBudget ? 'Chưa đặt' : formatVnd(remainingVal)}
                </p>
                <p className="text-xs text-[#64748B] tm-num mt-1">
                  {isOverBudget
                    ? `Vượt ${formatVnd(Math.abs(remainingVal))}`
                    : isUnsetBudget
                      ? 'Nhập hạn mức bên dưới'
                      : `Chưa phân bổ: ${formatVnd(summary.unallocatedBudgetVnd)}`}
                </p>
              </div>
              <div className="rounded-[20px] border border-[#007F7B]/30 bg-[#E6F7F7]/35 p-4 shadow-xs">
                <p className="text-[11px] font-label uppercase tracking-wider text-[#0B253B]">Đã chi thực tế</p>
                <p className="font-headline text-xl font-extrabold text-[#007F7B] tm-num mt-1">{formatVnd(actualSpentVal)}</p>
                <p className="text-xs text-[#0B253B] tm-num mt-1">
                  {usagePctExact === null ? 'Chưa có hạn mức' : <>Đã dùng: <strong>{usagePctExact}%</strong></>}
                </p>
              </div>
              <div className="rounded-[20px] border border-[#E2E8F0] bg-white p-4 shadow-xs">
                <p className="text-[11px] font-label uppercase tracking-wider text-[#64748B]">Ngân sách đặt</p>
                <p className="font-headline text-xl font-extrabold text-[#102F43] tm-num mt-1">
                  {isUnsetBudget ? '0 ₫ (Chưa đặt)' : formatVnd(totalBudgetVal)}
                </p>
                <p className="text-xs text-[#64748B] tm-num mt-1">
                  Dự phòng: {formatVnd(summary.reserveBudgetVnd)}
                </p>
              </div>
              <div className="rounded-[20px] border border-[#E2E8F0] bg-white p-4 shadow-xs">
                <p className="text-[11px] font-label uppercase tracking-wider text-[#007F7B]">Dự toán AI / Lịch trình</p>
                <p className="font-headline text-xl font-extrabold text-[#102F43] tm-num mt-1">
                  {formatVnd(aiBaselineVal || summary.estimatedTripCostVnd)}
                </p>
                <p className={`text-xs tm-num mt-1 ${
                  aiDiffVal === null
                    ? 'text-[#64748B]'
                    : aiDiffVal > 0
                      ? 'text-error font-semibold'
                      : 'text-[#007F7B] font-semibold'
                }`}>
                  {aiDiffVal === null
                    ? `Ước tính hiện tại: ${formatVnd(summary.estimatedTripCostVnd)}`
                    : aiDiffVal === 0
                      ? 'Khớp dự toán AI'
                      : aiDiffVal > 0
                        ? `Cao hơn AI: ${formatVnd(aiDiffVal)}`
                        : `Thấp hơn AI: ${formatVnd(Math.abs(aiDiffVal))}`}
                </p>
              </div>
              <div className="rounded-[20px] border border-[#E2E8F0] bg-white p-4 shadow-xs">
                <p className="text-[11px] font-label uppercase tracking-wider text-[#64748B]">Chi phí / thành viên</p>
                <p className="font-headline text-xl font-extrabold text-[#102F43] tm-num mt-1">
                  {formatVnd(expenseSummary?.averagePerMemberVnd || 0)}
                </p>
                <p className="text-xs text-[#64748B] tm-num mt-1">
                  {expenseSummary?.activeExpenseCount || 0} khoản chi thực tế
                </p>
              </div>
            </div>

            {/* Budget Status Progress Bar (Task 17 & 18 — 6 safe states, clamped bar) */}
            <div className={`rounded-[22px] border p-5 shadow-xs space-y-3 ${
              isOverBudget
                ? 'border-red-300 bg-red-50/70'
                : isExactLimit || isNearLimit || isZeroBudgetWithSpend
                  ? 'border-amber-300 bg-amber-50/70'
                  : 'border-[#E2E8F0] bg-white'
            }`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-label font-semibold uppercase tracking-[0.14em] text-[#526D7E]">
                    Tiến độ sử dụng ngân sách
                  </span>
                  <h2 className="font-headline text-base font-bold text-[#102F43] mt-0.5">
                    {isZeroBudgetWithSpend
                      ? 'Ngân sách đang là 0 ₫ nhưng đã có chi tiêu'
                      : isUnsetBudget
                        ? 'Chưa thiết lập ngân sách'
                        : isOverBudget
                          ? `Vượt ngân sách ${formatVnd(actualSpentVal - totalBudgetVal)} (${usagePctExact}%)`
                          : isExactLimit
                            ? 'Đã sử dụng hết ngân sách (100%)'
                            : isNearLimit
                              ? `Sắp chạm hạn mức ngân sách (${usagePctExact}%)`
                              : `Trong ngân sách — Còn lại ${formatVnd(remainingVal)}`}
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {isUnsetBudget && (
                    <a
                      href="#budget-setup-form"
                      className="px-4 py-1.5 rounded-full bg-[#007F7B] hover:bg-[#006D69] text-white text-xs font-label font-semibold"
                    >
                      Thiết lập ngân sách
                    </a>
                  )}
                  {(isOverBudget || isExactLimit || isNearLimit) && (
                    <button
                      type="button"
                      onClick={() => openAssistant?.('Hãy gợi ý cách điều chỉnh chi tiêu hoặc lịch trình để tối ưu ngân sách chuyến đi này.')}
                      className="px-4 py-1.5 rounded-full bg-[#0B253B] hover:bg-[#007F7B] text-white text-xs font-label font-semibold transition-colors"
                    >
                      Hỏi AI cách điều chỉnh
                    </button>
                  )}
                </div>
              </div>
              <div className="h-3 w-full rounded-full bg-[#E2E8F0] overflow-hidden" role="progressbar" aria-valuenow={clampedBarPct} aria-valuemin={0} aria-valuemax={100}>
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isOverBudget
                      ? 'bg-red-600'
                      : isExactLimit || isNearLimit || isZeroBudgetWithSpend
                        ? 'bg-amber-500'
                        : 'bg-[#007F7B]'
                  }`}
                  style={{ width: `${clampedBarPct}%` }}
                />
              </div>
              <div className="flex flex-wrap justify-between gap-2 text-xs text-[#526D7E] tm-num">
                <span>Đã chi: <strong className="text-[#102F43]">{formatVnd(actualSpentVal)}</strong></span>
                <span>Dự toán AI: <strong className="text-[#102F43]">{aiBaselineVal > 0 ? formatVnd(aiBaselineVal) : 'Chưa có'}</strong></span>
                <span>Ngân sách đặt: <strong className="text-[#102F43]">{isUnsetBudget ? '0 ₫ (Chưa đặt)' : formatVnd(totalBudgetVal)}</strong></span>
              </div>
            </div>

            {/* Real SVG Spending Distribution Chart (UI-701 / UI-709) */}
            <div className="rounded-[22px] border border-[#E2E8F0] bg-white p-6 shadow-xs flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-label font-semibold uppercase tracking-[0.14em] text-[#007F7B]">
                    Biểu đồ dữ liệu thực tế
                  </span>
                  <h2 className="font-headline text-base font-bold text-[#102F43]">Phân bổ chi tiêu thực tế theo danh mục</h2>
                </div>
                <span className="text-xs text-[#64748B]">Số liệu tính trực tiếp từ giao dịch đã ghi nhận</span>
              </div>
              <ActualSpendDonut
                categories={summary.categories || []}
                totalSpent={Number(summary.actualExpensesVnd || 0)}
              />
            </div>

            {/* Budget Setup & Category Allocations */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <form id="budget-setup-form" onSubmit={handleSaveBudget} className="rounded-2xl border border-border bg-surface p-5 space-y-4">
                <h2 className="text-base font-semibold text-on-surface">Thiết lập tổng ngân sách</h2>
                <div>
                  <label className="block text-xs font-medium text-on-surface-muted mb-1">
                    Tổng ngân sách (VND)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={totalBudgetInput}
                    onChange={(e) => setTotalBudgetInput(e.target.value)}
                    className="w-full rounded-lg border border-border px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-on-surface-muted mb-1">
                    Khoản dự phòng (VND — không tính là chi tiêu thực tế)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={reserveBudgetInput}
                    onChange={(e) => setReserveBudgetInput(e.target.value)}
                    className="w-full rounded-lg border border-border px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingBudget}
                  className="w-full rounded-lg bg-primary px-4 py-2 text-sm font-medium text-on-primary disabled:opacity-50"
                >
                  {savingBudget ? 'Đang lưu...' : 'Lưu ngân sách'}
                </button>

                {/* AI Financial Context Card (T069) */}
                {aiContext && (
                  <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-2">
                    <p className="text-xs font-semibold uppercase text-emerald-900">
                      Tối ưu lịch trình theo ngân sách (AI)
                    </p>
                    <p className="text-xs text-emerald-800">
                      Ngân sách khả dụng còn lại: <strong>{formatVnd(aiContext.availableBudgetVnd)}</strong> ·{' '}
                      {aiContext.unlockedUpcomingActivities?.length || 0} hoạt động chưa khóa có thể tối ưu.
                    </p>
                    <p className="text-[11px] text-emerald-700">{aiContext.privacyNote}</p>
                    <Link
                      href={`/app/trips/${selectedTripId}`}
                      className="inline-block text-xs font-semibold text-[#007F7B] hover:underline"
                    >
                      Mở lịch trình chuyến đi để AI đề xuất điều chỉnh →
                    </Link>
                  </div>
                )}
              </form>

              <form onSubmit={handleSaveAllocations} className="lg:col-span-2 rounded-2xl border border-border bg-surface p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-on-surface">Phân bổ ngân sách &amp; Chi tiêu theo danh mục</h2>
                  <button
                    type="submit"
                    disabled={savingBudget}
                    className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-on-primary disabled:opacity-50"
                  >
                    Lưu phân bổ
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(summary.categories || []).map((c) => {
                    const pct = c.allocatedAmountVnd > 0
                      ? Math.min(100, Math.round((c.actualSpentVnd * 100) / c.allocatedAmountVnd))
                      : 0;
                    return (
                      <div key={c.category} className="rounded-xl border border-border p-3 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-on-surface">{categoryLabel(c.category)}</span>
                          {c.overbudget && (
                            <span className="rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-medium text-red-700">
                              Vượt {formatVnd(c.overbudgetAmountVnd)}
                            </span>
                          )}
                        </div>
                        <input
                          type="number"
                          min="0"
                          value={allocInputs[c.category] ?? '0'}
                          onChange={(e) => setAllocInputs((prev) => ({ ...prev, [c.category]: e.target.value }))}
                          className="w-full rounded-md border border-border px-2.5 py-1.5 text-xs"
                          aria-label={`Phân bổ ${categoryLabel(c.category)}`}
                        />
                        <div className="flex justify-between text-[11px] text-on-surface-muted">
                          <span>Thực chi: {formatVnd(c.actualSpentVnd)}</span>
                          <span>Còn: {formatVnd(c.remainingVnd)}</span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-surface-muted overflow-hidden">
                          <div
                            className={`h-full ${c.overbudget ? 'bg-red-500' : 'bg-primary'}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </form>
            </div>

            {/* Daily Spend Chart */}
            {summary.dailySpend?.length > 0 && (
              <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
                <h2 className="text-base font-semibold text-on-surface">Chi tiêu thực tế theo ngày</h2>
                <div className="space-y-2">
                  {summary.dailySpend.map((d) => {
                    const widthPct = Math.max(4, Math.round((Number(d.amountVnd) * 100) / maxDailySpend));
                    return (
                      <div key={d.date} className="flex items-center gap-3 text-xs">
                        <span className="w-24 shrink-0 text-on-surface-muted">{d.date}</span>
                        <div className="flex-1 h-5 rounded-md bg-surface-muted overflow-hidden">
                          <div className="h-full bg-primary/80 rounded-md" style={{ width: `${widthPct}%` }} />
                        </div>
                        <span className="w-32 text-right font-medium text-on-surface">
                          {formatVnd(d.amountVnd)} ({d.expenseCount})
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Expense History */}
            <div className="rounded-2xl border border-border bg-surface p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="text-base font-semibold text-on-surface">Lịch sử khoản chi thực tế</h2>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    placeholder="Tìm khoản chi..."
                    value={searchQ}
                    onChange={(e) => setSearchQ(e.target.value)}
                    className="rounded-lg border border-border px-3 py-1.5 text-xs"
                  />
                  <select
                    value={catFilter}
                    onChange={(e) => setCatFilter(e.target.value)}
                    aria-label="Lọc theo danh mục"
                    className="rounded-lg border border-border px-3 py-1.5 text-xs"
                  >
                    <option value="">Tất cả danh mục</option>
                    {FINANCE_CATEGORIES.map((c) => (
                      <option key={c.code} value={c.code}>{c.label}</option>
                    ))}
                  </select>
                  <select
                    value={payerFilter}
                    onChange={(e) => setPayerFilter(e.target.value)}
                    aria-label="Lọc theo người trả"
                    className="rounded-lg border border-border px-3 py-1.5 text-xs"
                  >
                    <option value="">Tất cả người trả</option>
                    {payerNames.map((name) => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => loadTripFinance(selectedTripId, searchQ, catFilter)}
                    className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-on-primary"
                  >
                    Lọc
                  </button>
                </div>
              </div>

              {visibleExpenses.length === 0 ? (
                <p className="text-sm text-on-surface-muted py-4 text-center">
                  Chưa có khoản chi nào phù hợp. Chuyển sang trang{' '}
                  <Link href={selectedTripId ? `/app/split?tripId=${selectedTripId}` : '/app/split'} className="text-[#007F7B] font-semibold underline">Chia tiền nhóm</Link> để thêm khoản chi đầu tiên.
                </p>
              ) : (
                <>
                  {/* Desktop table */}
                  <div className="hidden sm:block overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-border text-on-surface-muted">
                        <tr>
                          <th className="py-2 pr-3">Ngày</th>
                          <th className="py-2 pr-3">Khoản chi</th>
                          <th className="py-2 pr-3">Danh mục</th>
                          <th className="py-2 pr-3">Người trả</th>
                          <th className="py-2 pr-3">Kiểu chia</th>
                          <th className="py-2 pr-3 text-right">Số tiền</th>
                          <th className="py-2 text-right">Thao tác</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {visibleExpenses.map((ex) => (
                          <tr key={ex.id}>
                            <td className="py-2.5 pr-3 whitespace-nowrap tm-num">{ex.expenseDate}</td>
                            <td className="py-2.5 pr-3 font-medium text-on-surface">
                              {ex.title}
                              {ex.relatedAccommodationId && (
                                <span className="ml-1.5 rounded bg-[#E6F7F7] px-1.5 py-0.5 text-[10px] font-semibold text-[#0B253B]">
                                  Lưu trú
                                </span>
                              )}
                            </td>
                            <td className="py-2.5 pr-3">{categoryLabel(ex.category)}</td>
                            <td className="py-2.5 pr-3">{ex.paidByMemberName}</td>
                            <td className="py-2.5 pr-3">
                              {splitMethodLabel(ex.splitMethod)} ({ex.splits?.length || 0} người)
                            </td>
                            <td className="py-2.5 pr-3 text-right font-semibold text-on-surface whitespace-nowrap tm-num">
                              {formatVnd(ex.amountVnd)}
                            </td>
                            <td className="py-2.5 text-right">
                              <button
                                type="button"
                                onClick={() => handleCancelExpense(ex.id, ex.title)}
                                className="text-red-600 hover:underline font-medium"
                              >
                                Hủy
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {/* Mobile transaction cards */}
                  <div className="sm:hidden space-y-2.5">
                    {visibleExpenses.map((ex) => (
                      <div key={ex.id} className="rounded-xl border border-[#E2E8F0] p-3.5 text-xs space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-semibold text-[#102F43] truncate">{ex.title}</p>
                            <p className="text-[11px] text-[#64748B] tm-num">
                              {ex.expenseDate} · {categoryLabel(ex.category)} · {ex.paidByMemberName} trả
                            </p>
                          </div>
                          <span className="font-headline font-bold text-[#007F7B] tm-num shrink-0">
                            {formatVnd(ex.amountVnd)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between pt-1.5 border-t border-[#E2E8F0]/70">
                          <span className="text-[11px] text-[#64748B]">
                            {splitMethodLabel(ex.splitMethod)} ({ex.splits?.length || 0} người)
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCancelExpense(ex.id, ex.title)}
                            className="text-red-600 font-semibold"
                          >
                            Hủy khoản chi
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </WorkspaceLayout>
  );
}

export default function BudgetPage() {
  return (
    <Suspense fallback={<WorkspaceLayout><div className="p-8 text-center text-sm text-[#64748B]">Đang tải ngân sách chuyến đi…</div></WorkspaceLayout>}>
      <BudgetPageInner />
    </Suspense>
  );
}
