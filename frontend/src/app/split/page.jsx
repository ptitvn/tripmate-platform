'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import WorkspaceLayout from '@/components/layouts/WorkspaceLayout';
import { apiClient } from '@/lib/api-client';
import {
  FINANCE_CATEGORIES,
  PAYMENT_METHODS,
  SPLIT_METHODS,
  financeService,
  formatVnd,
  paymentMethodLabel,
} from '@/services/finance.service';

const SETTLEMENT_STATUS_LABELS = {
  CONFIRMED: 'Đã xác nhận',
  PENDING: 'Chờ xác nhận',
  REJECTED: 'Đã từ chối',
  CANCELLED: 'Đã hủy',
};

function initialsOf(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'TM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function SplitBillPage() {
  const [trips, setTrips] = useState([]);
  const [selectedTripId, setSelectedTripId] = useState('');
  const [members, setMembers] = useState([]);
  const [balances, setBalances] = useState(null);
  const [settlements, setSettlements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Quick add member
  const [newMemberName, setNewMemberName] = useState('');

  // Expense & Split form
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('FOOD');
  const [amountVnd, setAmountVnd] = useState('');
  const [paidByMemberId, setPaidByMemberId] = useState('');
  const [splitMethod, setSplitMethod] = useState('EQUAL');
  const [selectedMemberIds, setSelectedMemberIds] = useState([]);
  const [splitInputs, setSplitInputs] = useState({});
  const [preview, setPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Settlement form
  const [fromMemberId, setFromMemberId] = useState('');
  const [toMemberId, setToMemberId] = useState('');
  const [settleAmount, setSettleAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('BANK_TRANSFER');
  const [paymentRef, setPaymentRef] = useState('');
  const [settleNotes, setSettleNotes] = useState('');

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
        setError(err?.message || 'Vui lòng đăng nhập để sử dụng tính năng chia tiền nhóm.');
        setLoading(false);
      }
    }
    init();
    return () => { active = false; };
  }, []);

  async function loadSplitData(tripId) {
    if (!tripId) return;
    setLoading(true);
    setError('');
    try {
      const [balRes, setRes] = await Promise.all([
        financeService.getBalances(tripId),
        financeService.listSettlements(tripId),
      ]);
      const balData = balRes?.data || null;
      const mems = balData?.members || [];
      setBalances(balData);
      setMembers(mems);
      setSettlements(setRes?.data || []);
      if (mems.length > 0) {
        setPaidByMemberId((prev) => prev || String(mems[0].memberId));
        setSelectedMemberIds((prev) => (prev.length > 0 ? prev : mems.map((m) => m.memberId)));
        setFromMemberId((prev) => prev || String(mems[0].memberId));
        if (mems.length > 1) {
          setToMemberId((prev) => prev || String(mems[1].memberId));
        }
      }
    } catch (err) {
      setError(err?.message || 'Không thể tải dữ liệu chia tiền nhóm.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!selectedTripId) return;
    let active = true;
    async function fetchSplitData() {
      try {
        const [balRes, setRes] = await Promise.all([
          financeService.getBalances(selectedTripId),
          financeService.listSettlements(selectedTripId),
        ]);
        if (!active) return;
        const balData = balRes?.data || null;
        const mems = balData?.members || [];
        setBalances(balData);
        setMembers(mems);
        setSettlements(setRes?.data || []);
        if (mems.length > 0) {
          setPaidByMemberId(String(mems[0].memberId));
          setSelectedMemberIds(mems.map((m) => m.memberId));
          setFromMemberId(String(mems[0].memberId));
          setToMemberId(mems.length > 1 ? String(mems[1].memberId) : '');
        }
      } catch (err) {
        if (!active) return;
        setError(err?.message || 'Không thể tải dữ liệu chia tiền nhóm.');
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchSplitData();
    return () => { active = false; };
  }, [selectedTripId]);

  function toggleParticipant(memberId) {
    setSelectedMemberIds((prev) =>
      prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId]
    );
    setPreview(null);
  }

  function buildParticipantsPayload() {
    return selectedMemberIds.map((memberId) => {
      const val = splitInputs[memberId];
      if (splitMethod === 'EXACT_AMOUNT') {
        return { memberId, exactAmountVnd: Number(val || 0) };
      }
      if (splitMethod === 'PERCENTAGE') {
        return { memberId, percentage: Number(val || 0) };
      }
      if (splitMethod === 'SHARES') {
        return { memberId, shares: Math.max(1, Number(val || 1)) };
      }
      return { memberId };
    });
  }

  async function handleAddMember(e) {
    e.preventDefault();
    if (!selectedTripId || !newMemberName.trim()) return;
    setError('');
    try {
      await apiClient.post(`/api/trips/${selectedTripId}/members`, { name: newMemberName.trim() });
      setNewMemberName('');
      setNotice('Đã thêm thành viên vào chuyến đi.');
      await loadSplitData(selectedTripId);
    } catch (err) {
      setError(err?.message || 'Không thể thêm thành viên.');
    }
  }

  async function handlePreviewSplit() {
    if (!selectedTripId) return;
    setError('');
    try {
      const res = await financeService.previewSplit(selectedTripId, {
        amountVnd: Number(amountVnd || 0),
        currency: 'VND',
        splitMethod,
        participants: buildParticipantsPayload(),
      });
      setPreview(res?.data || null);
    } catch (err) {
      setPreview(null);
      setError(err?.message || 'Dữ liệu chia tiền chưa hợp lệ.');
    }
  }

  async function handleCreateExpense(e) {
    e.preventDefault();
    if (!selectedTripId) return;
    setSubmitting(true);
    setError('');
    setNotice('');
    try {
      await financeService.createExpense(selectedTripId, {
        title: title.trim(),
        category,
        amountVnd: Number(amountVnd || 0),
        currency: 'VND',
        paidByMemberId: Number(paidByMemberId),
        splitMethod,
        participants: buildParticipantsPayload(),
        idempotencyKey: `ui-exp-${Date.now()}`,
      });
      setTitle('');
      setAmountVnd('');
      setPreview(null);
      setNotice('Đã ghi nhận khoản chi và cập nhật công nợ nhóm (0 AI Credit).');
      await loadSplitData(selectedTripId);
    } catch (err) {
      setError(err?.message || 'Không thể lưu khoản chi.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCreateSettlement(e) {
    e.preventDefault();
    if (!selectedTripId) return;
    setSubmitting(true);
    setError('');
    setNotice('');
    try {
      const res = await financeService.createSettlement(selectedTripId, {
        fromMemberId: Number(fromMemberId),
        toMemberId: Number(toMemberId),
        amountVnd: Number(settleAmount || 0),
        currency: 'VND',
        paymentMethod,
        paymentReference: paymentRef.trim() || null,
        notes: settleNotes.trim() || null,
        idempotencyKey: `ui-set-${Date.now()}`,
      });
      setSettleAmount('');
      setPaymentRef('');
      setSettleNotes('');
      setNotice(
        res?.data?.balanceChangeWarning ||
          'Đã tạo yêu cầu ghi nhận thanh toán (đang chờ người nhận xác nhận).'
      );
      await loadSplitData(selectedTripId);
    } catch (err) {
      setError(err?.message || 'Không thể ghi nhận thanh toán.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSettlementAction(settlementId, action) {
    if (!selectedTripId) return;
    setError('');
    setNotice('');
    try {
      if (action === 'confirm') {
        await financeService.confirmSettlement(selectedTripId, settlementId);
        setNotice('Đã xác nhận nhận tiền và cập nhật Net Balance.');
      } else if (action === 'reject') {
        await financeService.rejectSettlement(selectedTripId, settlementId);
        setNotice('Đã từ chối giao dịch thanh toán.');
      } else {
        await financeService.cancelSettlement(selectedTripId, settlementId);
        setNotice('Đã hủy yêu cầu thanh toán.');
      }
      await loadSplitData(selectedTripId);
    } catch (err) {
      setError(err?.message || 'Không thể xử lý giao dịch thanh toán.');
    }
  }

  return (
    <WorkspaceLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6 tm-tab-panel">
        <div className="rounded-[24px] bg-[#103D35] text-white p-6 sm:p-8 shadow-[0_14px_38px_-16px_rgba(16,61,53,0.4)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#E5C992]">
              Chia tiền nhóm &amp; Công nợ minh bạch • 0 AI Credit
            </p>
            <h1 className="font-headline text-2xl sm:text-3xl font-extrabold text-white mt-1">
              Chia tiền &amp; Thanh toán công nợ
            </h1>
            <p className="text-xs sm:text-sm text-white/80 mt-1">
              Tính toán chính xác đến từng đồng VND (không dùng AI để tính tiền, không giữ tiền người dùng).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {trips.length > 0 && (
              <select
                value={selectedTripId}
                onChange={(e) => {
                  setPreview(null);
                  setSelectedTripId(e.target.value);
                }}
                className="rounded-full border border-white/25 bg-white/15 backdrop-blur-md px-4 py-2 text-xs sm:text-sm text-white font-medium"
                aria-label="Chọn chuyến đi"
              >
                {trips.map((t) => (
                  <option key={t.id} value={t.id} className="text-[#142D29]">
                    {t.title} ({t.destination})
                  </option>
                ))}
              </select>
            )}
            <Link
              href="/app/budget"
              className="rounded-full bg-[#087F73] hover:bg-[#06665D] px-4 py-2 text-xs sm:text-sm font-label font-semibold text-white transition-colors"
            >
              Ngân sách chuyến đi
            </Link>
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
            <Link href="/app/trips" className="inline-block rounded-full bg-[#103D35] px-5 py-2 text-xs font-label font-semibold text-white">
              Tạo chuyến đi mới
            </Link>
          </div>
        )}

        {!loading && selectedTripId && (
          <>
            {/* Quick add member */}
            <form onSubmit={handleAddMember} className="rounded-xl border border-border bg-surface p-4 flex flex-wrap items-center gap-3">
              <span className="text-xs font-semibold text-on-surface">
                Thành viên chia tiền ({members.length}):
              </span>
              <div className="flex flex-wrap gap-1.5">
                {members.map((m) => (
                  <span key={m.memberId} className="rounded-full bg-surface-muted px-2.5 py-1 text-xs text-on-surface">
                    {m.memberName}
                  </span>
                ))}
              </div>
              <div className="ml-auto flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Thêm tên thành viên..."
                  value={newMemberName}
                  onChange={(e) => setNewMemberName(e.target.value)}
                  className="rounded-lg border border-border px-3 py-1.5 text-xs"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-on-primary"
                >
                  + Thêm
                </button>
              </div>
            </form>

            {/* Expense Form + Net Balances */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form onSubmit={handleCreateExpense} className="rounded-2xl border border-border bg-surface p-5 space-y-4">
                <h2 className="text-base font-semibold text-on-surface">Thêm khoản chi &amp; Chia tiền</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-on-surface-muted mb-1">Tên khoản chi</label>
                    <input
                      required
                      type="text"
                      placeholder="VD: Ăn tối lẩu gà lá é"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full rounded-lg border border-border px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-on-surface-muted mb-1">Số tiền (VND)</label>
                    <input
                      required
                      type="number"
                      min="1"
                      placeholder="1200000"
                      value={amountVnd}
                      onChange={(e) => { setAmountVnd(e.target.value); setPreview(null); }}
                      className="w-full rounded-lg border border-border px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-on-surface-muted mb-1">Danh mục</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full rounded-lg border border-border px-3 py-2 text-sm"
                    >
                      {FINANCE_CATEGORIES.map((c) => (
                        <option key={c.code} value={c.code}>{c.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-on-surface-muted mb-1">Người thanh toán</label>
                    <select
                      value={paidByMemberId}
                      onChange={(e) => setPaidByMemberId(e.target.value)}
                      className="w-full rounded-lg border border-border px-3 py-2 text-sm"
                    >
                      {members.map((m) => (
                        <option key={m.memberId} value={m.memberId}>{m.memberName}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-on-surface-muted mb-1">Phương thức chia</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {SPLIT_METHODS.map((m) => (
                      <button
                        key={m.code}
                        type="button"
                        onClick={() => { setSplitMethod(m.code); setPreview(null); }}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                          splitMethod === m.code
                            ? 'border-primary bg-primary/10 text-primary'
                            : 'border-border text-on-surface-muted'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs text-on-surface-muted">
                    Thành viên hưởng khoản chi (có thể bỏ chọn người trả nếu trả hộ)
                  </label>
                  <div className="space-y-2">
                    {members.map((m) => {
                      const checked = selectedMemberIds.includes(m.memberId);
                      return (
                        <div key={m.memberId} className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2">
                          <label className="flex items-center gap-2 text-xs font-medium text-on-surface">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleParticipant(m.memberId)}
                            />
                            {m.memberName}
                          </label>
                          {checked && splitMethod !== 'EQUAL' && (
                            <input
                              type="number"
                              step={splitMethod === 'PERCENTAGE' ? '0.01' : '1'}
                              min="0"
                              placeholder={
                                splitMethod === 'EXACT_AMOUNT' ? 'VND' :
                                splitMethod === 'PERCENTAGE' ? '%' : 'Phần'
                              }
                              value={splitInputs[m.memberId] ?? ''}
                              onChange={(e) => {
                                setSplitInputs((prev) => ({ ...prev, [m.memberId]: e.target.value }));
                                setPreview(null);
                              }}
                              className="w-28 rounded-md border border-border px-2 py-1 text-xs text-right"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {preview && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 space-y-1">
                    <p className="text-xs font-semibold text-emerald-900">
                      Xem trước kết quả chia (Tổng: {formatVnd(preview.sumOwedVnd)})
                    </p>
                    {preview.splits.map((s) => (
                      <div key={s.memberId} className="flex justify-between text-xs text-emerald-800">
                        <span>{s.memberName}</span>
                        <span className="font-semibold">{formatVnd(s.owedAmountVnd)}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handlePreviewSplit}
                    className="flex-1 rounded-lg border border-border px-4 py-2 text-xs font-semibold text-on-surface hover:bg-surface-muted"
                  >
                    Xem trước chia tiền
                  </button>
                  <button
                    type="submit"
                    disabled={submitting || members.length === 0}
                    className="flex-1 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-on-primary disabled:opacity-50"
                  >
                    {submitting ? 'Đang lưu...' : 'Lưu khoản chi'}
                  </button>
                </div>
              </form>

              {/* Member Net Balances & Debt Simplification */}
              <div className="space-y-6">
                <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-semibold text-on-surface">Số dư công nợ từng thành viên</h2>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                      Tổng kiểm tra: {formatVnd(balances?.netBalanceCheckSumVnd || 0)}
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-border text-on-surface-muted">
                        <tr>
                          <th className="py-2 pr-2">Thành viên</th>
                          <th className="py-2 pr-2 text-right">Đã trả</th>
                          <th className="py-2 pr-2 text-right">Phải chịu</th>
                          <th className="py-2 text-right">Net Balance</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {members.map((m) => (
                          <tr key={m.memberId}>
                            <td className="py-2.5 pr-2 font-medium text-on-surface">
                              <span className="inline-flex items-center gap-2">
                                <span className="w-7 h-7 rounded-full bg-[#103D35] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                                  {initialsOf(m.memberName)}
                                </span>
                                <span>{m.memberName}</span>
                              </span>
                            </td>
                            <td className="py-2.5 pr-2 text-right tm-num">{formatVnd(m.totalPaidVnd)}</td>
                            <td className="py-2.5 pr-2 text-right tm-num">{formatVnd(m.totalOwedVnd)}</td>
                            <td className={`py-2.5 text-right font-bold tm-num ${
                              m.netBalanceVnd > 0 ? 'text-[#087F73]' :
                              m.netBalanceVnd < 0 ? 'text-red-600' : 'text-on-surface-muted'
                            }`}>
                              {m.netBalanceVnd > 0 ? `+${formatVnd(m.netBalanceVnd)}` : formatVnd(m.netBalanceVnd)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
                  <h2 className="text-base font-semibold text-on-surface">Đề xuất đơn giản hóa công nợ</h2>
                  <p className="text-xs text-on-surface-muted">{balances?.simplificationNote}</p>
                  {!balances?.suggestions?.length ? (
                    <p className="text-xs text-emerald-700 font-medium py-2">
                      Tất cả thành viên đã cân bằng công nợ!
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {balances.suggestions.map((sg, idx) => (
                        <div key={idx} className="flex items-center justify-between gap-2 rounded-xl border border-border px-3 py-2.5 text-xs">
                          <span>
                            <strong>{sg.fromMemberName}</strong> trả <strong>{sg.toMemberName}</strong>:{' '}
                            <strong className="text-primary">{formatVnd(sg.amountVnd)}</strong>
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setFromMemberId(String(sg.fromMemberId));
                              setToMemberId(String(sg.toMemberId));
                              setSettleAmount(String(sg.amountVnd));
                            }}
                            className="rounded-md bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary hover:bg-primary/20"
                          >
                            Điền thanh toán
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Record Settlement & Settlement History */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <form onSubmit={handleCreateSettlement} className="rounded-2xl border border-border bg-surface p-5 space-y-3">
                <h2 className="text-base font-semibold text-on-surface">Ghi nhận thanh toán công nợ</h2>
                <p className="text-[11px] text-on-surface-muted">
                  TripMate chỉ ghi nhận việc thanh toán giữa các thành viên, không trực tiếp chuyển tiền hay thu hộ.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs text-on-surface-muted mb-1">Người trả</label>
                    <select
                      value={fromMemberId}
                      onChange={(e) => setFromMemberId(e.target.value)}
                      className="w-full rounded-lg border border-border px-2.5 py-1.5 text-xs"
                    >
                      {members.map((m) => (
                        <option key={m.memberId} value={m.memberId}>{m.memberName}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-on-surface-muted mb-1">Người nhận</label>
                    <select
                      value={toMemberId}
                      onChange={(e) => setToMemberId(e.target.value)}
                      className="w-full rounded-lg border border-border px-2.5 py-1.5 text-xs"
                    >
                      {members.map((m) => (
                        <option key={m.memberId} value={m.memberId}>{m.memberName}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-on-surface-muted mb-1">Số tiền (VND)</label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={settleAmount}
                    onChange={(e) => setSettleAmount(e.target.value)}
                    className="w-full rounded-lg border border-border px-3 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs text-on-surface-muted mb-1">Phương thức</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full rounded-lg border border-border px-3 py-1.5 text-xs"
                  >
                    {PAYMENT_METHODS.map((pm) => (
                      <option key={pm.code} value={pm.code}>{pm.label}</option>
                    ))}
                  </select>
                </div>
                <input
                  type="text"
                  placeholder="Mã giao dịch tham chiếu (tùy chọn)"
                  value={paymentRef}
                  onChange={(e) => setPaymentRef(e.target.value)}
                  className="w-full rounded-lg border border-border px-3 py-1.5 text-xs"
                />
                <input
                  type="text"
                  placeholder="Ghi chú (tùy chọn)"
                  value={settleNotes}
                  onChange={(e) => setSettleNotes(e.target.value)}
                  className="w-full rounded-lg border border-border px-3 py-1.5 text-xs"
                />
                <button
                  type="submit"
                  disabled={submitting || members.length < 2}
                  className="w-full rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-on-primary disabled:opacity-50"
                >
                  Gửi yêu cầu xác nhận
                </button>
              </form>

              <div className="lg:col-span-2 rounded-2xl border border-border bg-surface p-5 space-y-3">
                <h2 className="text-base font-semibold text-on-surface">Lịch sử giao dịch thanh toán</h2>
                {settlements.length === 0 ? (
                  <p className="text-xs text-on-surface-muted py-4 text-center">
                    Chưa có giao dịch thanh toán công nợ nào.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {settlements.map((s) => (
                      <div key={s.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-border p-3 text-xs">
                        <div>
                          <p className="font-semibold text-on-surface">
                            {s.fromMemberName} → {s.toMemberName}: {formatVnd(s.amountVnd)}
                          </p>
                          <p className="text-on-surface-muted mt-0.5">
                            {paymentMethodLabel(s.paymentMethod)}
                            {s.paymentReference ? ` · Mã: ${s.paymentReference}` : ''}
                            {s.notes ? ` · ${s.notes}` : ''}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            s.status === 'CONFIRMED' ? 'bg-[#DCEDE5] text-[#103D35]' :
                            s.status === 'PENDING' ? 'bg-amber-100 text-amber-800' :
                            'bg-slate-100 text-slate-600'
                          }`}>
                            {SETTLEMENT_STATUS_LABELS[s.status] || s.status}
                          </span>
                          {s.status === 'PENDING' && (
                            <>
                              <button
                                type="button"
                                disabled={submitting}
                                onClick={() => handleSettlementAction(s.id, 'confirm')}
                                className="rounded-full bg-[#087F73] hover:bg-[#06665D] px-3 py-1 text-[11px] font-semibold text-white disabled:opacity-50"
                              >
                                Xác nhận
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSettlementAction(s.id, 'reject')}
                                className="rounded-md border border-red-200 px-2 py-1 text-[11px] font-medium text-red-600"
                              >
                                Từ chối
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSettlementAction(s.id, 'cancel')}
                                className="rounded-md border border-border px-2 py-1 text-[11px] text-on-surface-muted"
                              >
                                Hủy
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </WorkspaceLayout>
  );
}
