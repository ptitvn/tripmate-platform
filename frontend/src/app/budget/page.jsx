'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import WorkspaceLayout from '@/components/layouts/WorkspaceLayout';
import { apiClient } from '@/lib/api-client';
import {
  FINANCE_CATEGORIES,
  categoryLabel,
  financeService,
  formatVnd,
  splitMethodLabel,
} from '@/services/finance.service';

export default function BudgetPage() {
  const [trips, setTrips] = useState([]);
  const [selectedTripId, setSelectedTripId] = useState('');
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

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await apiClient.get('/api/trips/workspace?filter=ALL');
        const list = res?.data || [];
        if (!active) return;
        setTrips(list);
        if (list.length > 0) {
          setSelectedTripId(String(list[0].id));
        } else {
          setLoading(false);
        }
      } catch (err) {
        if (!active) return;
        setError(err?.message || 'Vui lòng đăng nhập để quản lý ngân sách chuyến đi.');
        setLoading(false);
      }
    }
    init();
    return () => { active = false; };
  }, []);

  async function loadTripFinance(tripId, q = searchQ, cat = catFilter) {
    if (!tripId) return;
    setLoading(true);
    setError('');
    try {
      const [sumRes, expSumRes, expRes, aiCtxRes] = await Promise.all([
        financeService.getBudgetSummary(tripId),
        financeService.getExpenseSummary(tripId),
        financeService.listExpenses(tripId, { q, category: cat, size: 50 }),
        financeService.getAiFinancialContext(tripId),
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
          financeService.getAiFinancialContext(selectedTripId),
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

  async function handleCancelExpense(expenseId) {
    if (!selectedTripId) return;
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

  const maxDailySpend = Math.max(
    1,
    ...((summary?.dailySpend || []).map((d) => Number(d.amountVnd || 0)))
  );

  return (
    <WorkspaceLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Quản lý tài chính chuyến đi
            </p>
            <h1 className="text-2xl font-bold text-on-surface mt-1">
              Ngân sách &amp; Chi tiêu thực tế
            </h1>
            <p className="text-sm text-on-surface-muted mt-1">
              Theo dõi ngân sách, đối chiếu dự toán AI và chi tiêu thực tế (0 AI Credit).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {trips.length > 0 && (
              <select
                value={selectedTripId}
                onChange={(e) => setSelectedTripId(e.target.value)}
                className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-on-surface"
                aria-label="Chọn chuyến đi"
              >
                {trips.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title} ({t.destination})
                  </option>
                ))}
              </select>
            )}
            <Link
              href="/split"
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-on-primary hover:opacity-90"
            >
              Chia tiền &amp; Công nợ
            </Link>
            {selectedTripId && (
              <a
                href={financeService.exportCsvUrl(selectedTripId)}
                className="rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-on-surface hover:bg-surface-muted"
              >
                Xuất CSV
              </a>
            )}
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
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
              <Link href="/trips" className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-on-primary">
                Đi tới Chuyến đi của tôi
              </Link>
              <Link href="/ai-planner" className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-on-surface">
                Lập lịch trình AI
              </Link>
            </div>
          </div>
        )}

        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-24 rounded-xl bg-surface-muted animate-pulse" />
            ))}
          </div>
        )}

        {!loading && summary && (
          <>
            {summary.warnings?.length > 0 && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 space-y-1">
                <p className="text-sm font-semibold text-amber-900">Cảnh báo ngân sách</p>
                {summary.warnings.map((w, idx) => (
                  <p key={idx} className="text-xs text-amber-800">• {w}</p>
                ))}
              </div>
            )}

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="rounded-xl border border-border bg-surface p-4">
                <p className="text-xs text-on-surface-muted">Tổng ngân sách</p>
                <p className="text-xl font-bold text-on-surface mt-1">{formatVnd(summary.totalBudgetVnd)}</p>
                <p className="text-xs text-on-surface-muted mt-1">
                  Dự phòng: {formatVnd(summary.reserveBudgetVnd)}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-surface p-4">
                <p className="text-xs text-on-surface-muted">Dự toán AI / Lịch trình</p>
                <p className="text-xl font-bold text-on-surface mt-1">
                  {formatVnd(summary.aiBaselineBudgetVnd || summary.estimatedTripCostVnd)}
                </p>
                <p className="text-xs text-on-surface-muted mt-1">
                  Ước tính hiện tại: {formatVnd(summary.estimatedTripCostVnd)}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-surface p-4">
                <p className="text-xs text-on-surface-muted">Chi tiêu thực tế</p>
                <p className="text-xl font-bold text-primary mt-1">{formatVnd(summary.actualExpensesVnd)}</p>
                <p className="text-xs text-on-surface-muted mt-1">
                  Đã dùng: {summary.budgetUsagePercent}%
                </p>
              </div>
              <div className="rounded-xl border border-border bg-surface p-4">
                <p className="text-xs text-on-surface-muted">Ngân sách còn lại</p>
                <p className={`text-xl font-bold mt-1 ${summary.remainingBudgetVnd < 0 ? 'text-red-600' : 'text-emerald-700'}`}>
                  {formatVnd(summary.remainingBudgetVnd)}
                </p>
                <p className="text-xs text-on-surface-muted mt-1">
                  Chưa phân bổ: {formatVnd(summary.unallocatedBudgetVnd)}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-surface p-4">
                <p className="text-xs text-on-surface-muted">Trung bình / thành viên</p>
                <p className="text-xl font-bold text-on-surface mt-1">
                  {formatVnd(expenseSummary?.averagePerMemberVnd || 0)}
                </p>
                <p className="text-xs text-on-surface-muted mt-1">
                  {expenseSummary?.activeExpenseCount || 0} khoản chi hợp lệ
                </p>
              </div>
            </div>

            {/* Budget Setup & Category Allocations */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <form onSubmit={handleSaveBudget} className="rounded-2xl border border-border bg-surface p-5 space-y-4">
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
                      href={`/trips/${selectedTripId}`}
                      className="inline-block text-xs font-semibold text-primary hover:underline"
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
                    className="rounded-lg border border-border px-3 py-1.5 text-xs"
                  >
                    <option value="">Tất cả danh mục</option>
                    {FINANCE_CATEGORIES.map((c) => (
                      <option key={c.code} value={c.code}>{c.label}</option>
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

              {expenses.length === 0 ? (
                <p className="text-sm text-on-surface-muted py-4 text-center">
                  Chưa có khoản chi nào phù hợp. Chuyển sang trang{' '}
                  <Link href="/split" className="text-primary underline">Chia tiền nhóm</Link> để thêm khoản chi đầu tiên.
                </p>
              ) : (
                <div className="overflow-x-auto">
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
                      {expenses.map((ex) => (
                        <tr key={ex.id}>
                          <td className="py-2.5 pr-3 whitespace-nowrap">{ex.expenseDate}</td>
                          <td className="py-2.5 pr-3 font-medium text-on-surface">{ex.title}</td>
                          <td className="py-2.5 pr-3">{categoryLabel(ex.category)}</td>
                          <td className="py-2.5 pr-3">{ex.paidByMemberName}</td>
                          <td className="py-2.5 pr-3">
                            {splitMethodLabel(ex.splitMethod)} ({ex.splits?.length || 0} người)
                          </td>
                          <td className="py-2.5 pr-3 text-right font-semibold text-on-surface whitespace-nowrap">
                            {formatVnd(ex.amountVnd)}
                          </td>
                          <td className="py-2.5 text-right">
                            <button
                              type="button"
                              onClick={() => handleCancelExpense(ex.id)}
                              className="text-red-600 hover:underline"
                            >
                              Hủy
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </WorkspaceLayout>
  );
}
