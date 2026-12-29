'use client';

import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import WorkspaceLayout from '@/components/layouts/WorkspaceLayout';
import { useAuth } from '@/context/AuthContext';
import { useGlobalAiAssistant } from '@/context/GlobalAiAssistantContext';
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

function makeIdemKey(prefix) {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return `${prefix}-${crypto.randomUUID()}`;
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function initialsOf(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'TM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function SplitBillInner() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlTripId = searchParams.get('tripId');
  const { user } = useAuth();
  const { registerTripContext, unregisterTripContext } = useGlobalAiAssistant();

  const [trips, setTrips] = useState([]);
  const [tripsLoaded, setTripsLoaded] = useState(false);
  const [manualTripId, setManualTripId] = useState('');
  const [members, setMembers] = useState([]);
  const [balances, setBalances] = useState(null);
  const [settlements, setSettlements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Quick add member
  const [newMemberName, setNewMemberName] = useState('');

  // Expense & Split form
  const todayIso = new Date().toISOString().slice(0, 10);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('FOOD');
  const [amountVnd, setAmountVnd] = useState('');
  const [expenseDate, setExpenseDate] = useState(todayIso);
  const [expenseNotes, setExpenseNotes] = useState('');
  const [paidByMemberId, setPaidByMemberId] = useState('');
  const [splitMethod, setSplitMethod] = useState('EQUAL');
  const [selectedMemberIds, setSelectedMemberIds] = useState([]);
  const [splitInputs, setSplitInputs] = useState({});
  const [preview, setPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [busySettlementId, setBusySettlementId] = useState(null);

  // Stable idempotency keys per form draft (prevents duplicate writes on double click / slow network)
  const expenseIdemRef = useRef(makeIdemKey('ui-exp'));
  const settleIdemRef = useRef(makeIdemKey('ui-set'));
  const submitLockRef = useRef(false);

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
        setTripsLoaded(true);
        if (list.length === 0) setLoading(false);
      } catch (err) {
        if (!active) return;
        setError(err?.message || 'Vui lòng đăng nhập để sử dụng tính năng chia tiền nhóm.');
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
    setPreview(null);
    expenseIdemRef.current = makeIdemKey('ui-exp');
    settleIdemRef.current = makeIdemKey('ui-set');
    setLoading(Boolean(nextTripId));
    setManualTripId(nextTripId);
    const params = new URLSearchParams(searchParams.toString());
    if (nextTripId) params.set('tripId', String(nextTripId));
    else params.delete('tripId');
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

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
        setPaidByMemberId((prev) => (prev && mems.some((m) => String(m.memberId) === String(prev)) ? prev : String(mems[0].memberId)));
        setSelectedMemberIds((prev) => {
          const valid = prev.filter((id) => mems.some((m) => m.memberId === id));
          return valid.length > 0 ? valid : mems.map((m) => m.memberId);
        });
        setFromMemberId((prev) => (prev && mems.some((m) => String(m.memberId) === String(prev)) ? prev : String(mems[0].memberId)));
        setToMemberId((prev) => (prev && mems.some((m) => String(m.memberId) === String(prev)) ? prev : mems.length > 1 ? String(mems[1].memberId) : ''));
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

  const activeTrip = useMemo(
    () => trips.find((t) => String(t.id) === String(selectedTripId)) || null,
    [trips, selectedTripId]
  );
  const isTripOwner = activeTrip?.myRole === 'OWNER';

  const myMember = useMemo(
    () =>
      user?.id
        ? members.find((m) => m.linkedUserId != null && String(m.linkedUserId) === String(user.id)) || null
        : null,
    [members, user]
  );

  const memberById = useMemo(() => {
    const map = new Map();
    members.forEach((m) => map.set(String(m.memberId), m));
    return map;
  }, [members]);

  function displayMemberLabel(m) {
    if (!m) return '';
    const isMe = user?.id && m.linkedUserId != null && String(m.linkedUserId) === String(user.id);
    return isMe ? `${m.memberName} (Bạn)` : m.memberName;
  }

  function canConfirmOrRejectSettlement(s) {
    if (!user?.id || s.status !== 'PENDING') return false;
    const fromM = memberById.get(String(s.fromMemberId));
    const toM = memberById.get(String(s.toMemberId));
    if (fromM?.linkedUserId != null && String(fromM.linkedUserId) === String(user.id)) return false;
    if (toM?.linkedUserId != null) {
      return String(toM.linkedUserId) === String(user.id);
    }
    return isTripOwner;
  }

  function canCancelSettlement(s) {
    if (!user?.id || s.status !== 'PENDING') return false;
    return isTripOwner || (s.createdByUserId != null && String(s.createdByUserId) === String(user.id));
  }
  const myNet = Number(myMember?.netBalanceVnd || 0);
  const youOwe = myNet < 0 ? Math.abs(myNet) : 0;
  const owedToYou = myNet > 0 ? myNet : 0;

  function toggleParticipant(memberId) {
    setSelectedMemberIds((prev) =>
      prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId]
    );
    setPreview(null);
  }

  function buildParticipantsPayload() {
    return selectedMemberIds.map((memberId) => {
      const val = splitInputs[memberId];
      if (splitMethod === 'EXACT_AMOUNT') return { memberId, exactAmountVnd: Number(val || 0) };
      if (splitMethod === 'PERCENTAGE') return { memberId, percentage: Number(val || 0) };
      if (splitMethod === 'SHARES') return { memberId, shares: Math.max(1, Number(val || 1)) };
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
    if (!selectedTripId || submitLockRef.current) return;
    submitLockRef.current = true;
    setSubmitting(true);
    setError('');
    setNotice('');
    try {
      await financeService.createExpense(selectedTripId, {
        title: title.trim(),
        category,
        amountVnd: Number(amountVnd || 0),
        expenseDate: expenseDate || undefined,
        notes: expenseNotes.trim() || undefined,
        currency: 'VND',
        paidByMemberId: Number(paidByMemberId),
        splitMethod,
        participants: buildParticipantsPayload(),
        idempotencyKey: expenseIdemRef.current,
      });
      expenseIdemRef.current = makeIdemKey('ui-exp');
      setTitle('');
      setAmountVnd('');
      setExpenseNotes('');
      setPreview(null);
      setNotice('Đã ghi nhận khoản chi và cập nhật công nợ nhóm (0 AI Credit).');
      await loadSplitData(selectedTripId);
    } catch (err) {
      setError(err?.message || 'Không thể lưu khoản chi.');
    } finally {
      submitLockRef.current = false;
      setSubmitting(false);
    }
  }

  async function handleCreateSettlement(e) {
    e.preventDefault();
    if (!selectedTripId || submitLockRef.current) return;
    submitLockRef.current = true;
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
        idempotencyKey: settleIdemRef.current,
      });
      settleIdemRef.current = makeIdemKey('ui-set');
      setSettleAmount('');
      setPaymentRef('');
      setSettleNotes('');
      setNotice(
        res?.data?.balanceChangeWarning ||
          'Đã tạo yêu cầu ghi nhận thanh toán (đang chờ người nhận xác nhận). Đối soát không làm tăng tổng chi phí chuyến đi.'
      );
      await loadSplitData(selectedTripId);
    } catch (err) {
      setError(err?.message || 'Không thể ghi nhận thanh toán.');
    } finally {
      submitLockRef.current = false;
      setSubmitting(false);
    }
  }

  async function handleSettlementAction(settlementId, action) {
    if (!selectedTripId || busySettlementId) return;
    setBusySettlementId(settlementId);
    setError('');
    setNotice('');
    try {
      if (action === 'confirm') {
        await financeService.confirmSettlement(selectedTripId, settlementId);
        setNotice('Đã xác nhận nhận tiền và cập nhật số dư ròng.');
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
    } finally {
      setBusySettlementId(null);
    }
  }

  return (
    <WorkspaceLayout title="Chia tiền nhóm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6 tm-tab-panel">
        <div className="rounded-[24px] border border-white/35 bg-[linear-gradient(115deg,#07525F_0%,#007D7A_55%,#07877F_100%)] text-white p-6 sm:p-8 shadow-[0_12px_32px_rgba(0,125,122,0.16)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#A7F3E8]">
              Chia tiền nhóm &amp; Công nợ minh bạch • 0 AI Credit
            </p>
            <h1 className="font-headline text-2xl sm:text-3xl font-extrabold text-white mt-1">
              Chia tiền &amp; Thanh toán công nợ
            </h1>
            <p className="text-xs sm:text-sm text-white/80 mt-1">
              Số nguyên VND chính xác tuyệt đối, phân bổ phần dư nhất quán (chênh lệch tối đa 1 ₫). Không chuyển tiền thật.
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
                  <option value="" className="text-[#102F43]">Chọn chuyến đi…</option>
                )}
                {trips.map((t) => (
                  <option key={t.id} value={t.id} className="text-[#102F43]">
                    {t.title} ({t.destination})
                  </option>
                ))}
              </select>
            )}
            <Link
              href={selectedTripId ? `/app/budget?tripId=${selectedTripId}` : '/app/budget'}
              className="rounded-full bg-[#007F7B] hover:bg-[#006C69] px-4 py-2 text-xs sm:text-sm font-label font-semibold text-white transition-colors"
            >
              Ngân sách chuyến đi
            </Link>
          </div>
        </div>

        {effectiveError && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {effectiveError}
          </div>
        )}
        {notice && (
          <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {notice}
          </div>
        )}

        {!effectiveLoading && trips.length === 0 && (
          <div className="rounded-2xl border border-border bg-surface p-8 text-center space-y-3">
            <h2 className="text-lg font-semibold text-on-surface">Chưa có chuyến đi nào</h2>
            <Link href="/app/trips" className="inline-block rounded-full bg-[#0B253B] px-5 py-2 text-xs font-label font-semibold text-white">
              Tạo chuyến đi mới
            </Link>
          </div>
        )}

        {effectiveLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => <div key={i} className="h-24 rounded-2xl bg-white border border-[#E2E8F0] animate-pulse" />)}
          </div>
        )}

        {!effectiveLoading && !invalidUrlTrip && selectedTripId && (
          <>
            {/* Personal Balance Summary: Bạn cần trả / Bạn được nhận */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-[20px] border border-[#E2E8F0] bg-white p-5 shadow-xs">
                <p className="text-[11px] font-label font-semibold uppercase tracking-wider text-[#64748B]">Bạn cần trả</p>
                <p className={`font-headline text-2xl font-extrabold tm-num mt-1 ${youOwe > 0 ? 'text-red-600' : 'text-[#102F43]'}`}>
                  {formatVnd(youOwe)}
                </p>
                <p className="text-xs text-[#64748B] mt-1">
                  {youOwe > 0 ? 'Cần chuyển cho thành viên đã ứng trước' : 'Bạn không nợ khoản nào'}
                </p>
              </div>
              <div className="rounded-[20px] border border-[#007F7B]/30 bg-[#E6F7F7]/35 p-5 shadow-xs">
                <p className="text-[11px] font-label font-semibold uppercase tracking-wider text-[#0B253B]">Bạn được nhận</p>
                <p className="font-headline text-2xl font-extrabold text-[#007F7B] tm-num mt-1">
                  {formatVnd(owedToYou)}
                </p>
                <p className="text-xs text-[#0B253B] mt-1">
                  {owedToYou > 0 ? 'Khoản bạn đã ứng trước cho nhóm' : 'Chưa có khoản cần thu lại'}
                </p>
              </div>
              <div className="rounded-[20px] border border-[#E2E8F0] bg-white p-5 shadow-xs">
                <p className="text-[11px] font-label font-semibold uppercase tracking-wider text-[#64748B]">Tổng kiểm tra số dư ròng</p>
                <p className="font-headline text-2xl font-extrabold text-[#102F43] tm-num mt-1">
                  {formatVnd(balances?.netBalanceCheckSumVnd || 0)}
                </p>
                <p className="text-xs text-[#64748B] mt-1 tm-num">
                  Tổng chi thực tế: <strong>{formatVnd(balances?.totalExpensesVnd ?? balances?.totalActiveExpensesVnd ?? 0)}</strong>
                </p>
              </div>
            </div>

            {/* Quick add member */}
            <form onSubmit={handleAddMember} className="rounded-xl border border-border bg-surface p-4 flex flex-wrap items-center gap-3">
              <span className="text-xs font-semibold text-on-surface">
                Thành viên chia tiền ({members.length}):
              </span>
              <div className="flex flex-wrap gap-1.5">
                {members.map((m) => (
                  <span key={m.memberId} className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-2.5 py-1 text-xs text-on-surface">
                    <span>{displayMemberLabel(m)}</span>
                    <span className={`text-[10px] font-medium ${m.linkedUserId != null ? 'text-[#007F7B]' : 'text-[#64748B]'}`}>
                      • {m.linkedUserId != null ? 'Đã liên kết' : 'Khách'}
                    </span>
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
                <button type="submit" className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-on-primary">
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
                    <label className="block text-xs text-on-surface-muted mb-1">Tên khoản chi *</label>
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
                    <label className="block text-xs text-on-surface-muted mb-1">Số tiền (VND) *</label>
                    <input
                      required
                      type="number"
                      min="1"
                      placeholder="100000"
                      value={amountVnd}
                      onChange={(e) => { setAmountVnd(e.target.value); setPreview(null); }}
                      className="w-full rounded-lg border border-border px-3 py-2 text-sm tm-num"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-on-surface-muted mb-1">Danh mục</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full rounded-lg border border-border px-3 py-2 text-sm"
                    >
                      {FINANCE_CATEGORIES.map((c) => <option key={c.code} value={c.code}>{c.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-on-surface-muted mb-1">Người thanh toán</label>
                    <select
                      value={paidByMemberId}
                      onChange={(e) => setPaidByMemberId(e.target.value)}
                      className="w-full rounded-lg border border-border px-3 py-2 text-sm"
                    >
                      {members.map((m) => <option key={m.memberId} value={m.memberId}>{m.memberName}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-on-surface-muted mb-1">Ngày chi</label>
                    <input
                      type="date"
                      value={expenseDate}
                      onChange={(e) => setExpenseDate(e.target.value)}
                      className="w-full rounded-lg border border-border px-3 py-2 text-sm tm-num"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-on-surface-muted mb-1">Ghi chú (tùy chọn)</label>
                    <input
                      type="text"
                      placeholder="VD: Quán gần chợ"
                      value={expenseNotes}
                      onChange={(e) => setExpenseNotes(e.target.value)}
                      className="w-full rounded-lg border border-border px-3 py-2 text-sm"
                    />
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
                    Thành viên cùng chia ({selectedMemberIds.length} người — có thể bỏ chọn người trả nếu trả hộ)
                  </label>
                  <div className="space-y-2">
                    {members.map((m) => {
                      const checked = selectedMemberIds.includes(m.memberId);
                      return (
                        <div key={m.memberId} className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2">
                          <label className="flex items-center gap-2 text-xs font-medium text-on-surface">
                            <input type="checkbox" checked={checked} onChange={() => toggleParticipant(m.memberId)} />
                            {m.memberName}
                          </label>
                          {checked && splitMethod !== 'EQUAL' && (
                            <input
                              type="number"
                              step={splitMethod === 'PERCENTAGE' ? '0.01' : '1'}
                              min="0"
                              placeholder={splitMethod === 'EXACT_AMOUNT' ? 'VND' : splitMethod === 'PERCENTAGE' ? '%' : 'Phần'}
                              value={splitInputs[m.memberId] ?? ''}
                              onChange={(e) => {
                                setSplitInputs((prev) => ({ ...prev, [m.memberId]: e.target.value }));
                                setPreview(null);
                              }}
                              className="w-28 rounded-md border border-border px-2 py-1 text-xs text-right tm-num"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {preview && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 space-y-1">
                    <p className="text-xs font-semibold text-emerald-900 tm-num">
                      Xem trước kết quả chia (Tổng: {formatVnd(preview.sumOwedVnd)})
                    </p>
                    {preview.splits.map((s) => (
                      <div key={s.memberId} className="flex justify-between text-xs text-emerald-800 tm-num">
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
                  <h2 className="text-base font-semibold text-on-surface">Số dư công nợ từng thành viên</h2>
                  <div className="hidden sm:block overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-border text-on-surface-muted">
                        <tr>
                          <th className="py-2 pr-2">Thành viên</th>
                          <th className="py-2 pr-2 text-right">Đã trả</th>
                          <th className="py-2 pr-2 text-right">Phải chịu</th>
                          <th className="py-2 text-right">Số dư ròng</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {members.map((m) => (
                          <tr key={m.memberId}>
                            <td className="py-2.5 pr-2 font-medium text-on-surface">
                              <span className="inline-flex items-center gap-2">
                                <span className="w-7 h-7 rounded-full bg-[#0B253B] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                                  {initialsOf(m.memberName)}
                                </span>
                                <span className="flex flex-col">
                                  <span>{displayMemberLabel(m)}</span>
                                  <span className={`text-[10px] font-normal ${m.linkedUserId != null ? 'text-[#007F7B]' : 'text-[#64748B]'}`}>
                                    {m.linkedUserId != null ? 'Đã liên kết tài khoản' : 'Khách'}
                                  </span>
                                </span>
                              </span>
                            </td>
                            <td className="py-2.5 pr-2 text-right tm-num">{formatVnd(m.totalPaidVnd)}</td>
                            <td className="py-2.5 pr-2 text-right tm-num">{formatVnd(m.totalOwedVnd)}</td>
                            <td className={`py-2.5 text-right font-bold tm-num ${
                              m.netBalanceVnd > 0 ? 'text-[#007F7B]' :
                              m.netBalanceVnd < 0 ? 'text-red-600' : 'text-on-surface-muted'
                            }`}>
                              {m.netBalanceVnd > 0 ? `+${formatVnd(m.netBalanceVnd)}` : formatVnd(m.netBalanceVnd)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {/* Mobile cards */}
                  <div className="sm:hidden space-y-2">
                    {members.map((m) => (
                      <div key={m.memberId} className="rounded-xl border border-[#E2E8F0] p-3 text-xs flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-7 h-7 rounded-full bg-[#0B253B] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                            {initialsOf(m.memberName)}
                          </span>
                          <div className="min-w-0">
                            <p className="font-semibold text-[#102F43] truncate">
                              {displayMemberLabel(m)}{' '}
                              <span className={`text-[10px] font-normal ${m.linkedUserId != null ? 'text-[#007F7B]' : 'text-[#64748B]'}`}>
                                ({m.linkedUserId != null ? 'Đã liên kết' : 'Khách'})
                              </span>
                            </p>
                            <p className="text-[11px] text-[#64748B] tm-num">Trả {formatVnd(m.totalPaidVnd)} · Chịu {formatVnd(m.totalOwedVnd)}</p>
                          </div>
                        </div>
                        <span className={`font-bold tm-num shrink-0 ${
                          m.netBalanceVnd > 0 ? 'text-[#007F7B]' : m.netBalanceVnd < 0 ? 'text-red-600' : 'text-[#64748B]'
                        }`}>
                          {m.netBalanceVnd > 0 ? `+${formatVnd(m.netBalanceVnd)}` : formatVnd(m.netBalanceVnd)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
                  <h2 className="text-base font-semibold text-on-surface">Đề xuất đơn giản hóa công nợ</h2>
                  <p className="text-xs text-on-surface-muted">{balances?.simplificationNote}</p>
                  {!balances?.suggestions?.length ? (
                    <p className="text-xs text-emerald-700 font-medium py-2">Tất cả thành viên đã cân bằng công nợ (0 ₫)!</p>
                  ) : (
                    <div className="space-y-2">
                      {balances.suggestions.map((sg, idx) => (
                        <div key={idx} className="flex items-center justify-between gap-2 rounded-xl border border-border px-3 py-2.5 text-xs">
                          <span>
                            <strong>{sg.fromMemberName}</strong> trả <strong>{sg.toMemberName}</strong>:{' '}
                            <strong className="text-primary tm-num">{formatVnd(sg.amountVnd)}</strong>
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setFromMemberId(String(sg.fromMemberId));
                              setToMemberId(String(sg.toMemberId));
                              setSettleAmount(String(sg.amountVnd));
                            }}
                            className="rounded-md bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary hover:bg-primary/20 shrink-0"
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
                  TripMate chỉ ghi nhận đối soát thủ công, không chuyển tiền thật. Đối soát không làm tăng tổng chi phí chuyến đi.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs text-on-surface-muted mb-1">Người trả</label>
                    <select value={fromMemberId} onChange={(e) => setFromMemberId(e.target.value)} className="w-full rounded-lg border border-border px-2.5 py-1.5 text-xs">
                      {members.map((m) => <option key={m.memberId} value={m.memberId}>{m.memberName}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-on-surface-muted mb-1">Người nhận</label>
                    <select value={toMemberId} onChange={(e) => setToMemberId(e.target.value)} className="w-full rounded-lg border border-border px-2.5 py-1.5 text-xs">
                      {members.map((m) => <option key={m.memberId} value={m.memberId}>{m.memberName}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-on-surface-muted mb-1">Số tiền (VND)</label>
                  <input required type="number" min="1" value={settleAmount} onChange={(e) => setSettleAmount(e.target.value)} className="w-full rounded-lg border border-border px-3 py-1.5 text-xs tm-num" />
                </div>
                <div>
                  <label className="block text-xs text-on-surface-muted mb-1">Phương thức</label>
                  <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="w-full rounded-lg border border-border px-3 py-1.5 text-xs">
                    {PAYMENT_METHODS.map((pm) => <option key={pm.code} value={pm.code}>{pm.label}</option>)}
                  </select>
                </div>
                <input type="text" placeholder="Mã giao dịch tham chiếu (tùy chọn)" value={paymentRef} onChange={(e) => setPaymentRef(e.target.value)} className="w-full rounded-lg border border-border px-3 py-1.5 text-xs" />
                <input type="text" placeholder="Ghi chú (tùy chọn)" value={settleNotes} onChange={(e) => setSettleNotes(e.target.value)} className="w-full rounded-lg border border-border px-3 py-1.5 text-xs" />
                <button type="submit" disabled={submitting || members.length < 2} className="w-full rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-on-primary disabled:opacity-50">
                  {submitting ? 'Đang gửi...' : 'Gửi yêu cầu xác nhận'}
                </button>
              </form>

              <div className="lg:col-span-2 rounded-2xl border border-border bg-surface p-5 space-y-3">
                <h2 className="text-base font-semibold text-on-surface">Lịch sử giao dịch thanh toán</h2>
                {settlements.length === 0 ? (
                  <p className="text-xs text-on-surface-muted py-4 text-center">Chưa có giao dịch thanh toán công nợ nào.</p>
                ) : (
                  <div className="space-y-2.5">
                    {settlements.map((s) => (
                      <div key={s.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-border p-3 text-xs">
                        <div>
                          <p className="font-semibold text-on-surface tm-num">
                            {s.fromMemberName} → {s.toMemberName}: {formatVnd(s.amountVnd)}
                          </p>
                          <p className="text-on-surface-muted mt-0.5">
                            {paymentMethodLabel(s.paymentMethod)}
                            {s.paymentReference ? ` · Mã: ${s.paymentReference}` : ''}
                            {s.notes ? ` · ${s.notes}` : ''}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            s.status === 'CONFIRMED' ? 'bg-[#E6F7F7] text-[#0B253B]' :
                            s.status === 'PENDING' ? 'bg-amber-100 text-amber-800' :
                            'bg-slate-100 text-slate-600'
                          }`}>
                            {SETTLEMENT_STATUS_LABELS[s.status] || s.status}
                          </span>
                          {s.status === 'PENDING' && (
                            <>
                              {canConfirmOrRejectSettlement(s) && (
                                <>
                                  <button
                                    type="button"
                                    disabled={busySettlementId === s.id}
                                    onClick={() => handleSettlementAction(s.id, 'confirm')}
                                    className="rounded-full bg-[#007F7B] hover:bg-[#006C69] px-3 py-1 text-[11px] font-semibold text-white disabled:opacity-50"
                                  >
                                    Xác nhận
                                  </button>
                                  <button
                                    type="button"
                                    disabled={busySettlementId === s.id}
                                    onClick={() => handleSettlementAction(s.id, 'reject')}
                                    className="rounded-md border border-red-200 px-2 py-1 text-[11px] font-medium text-red-600 disabled:opacity-50"
                                  >
                                    Từ chối
                                  </button>
                                </>
                              )}
                              {canCancelSettlement(s) && (
                                <button
                                  type="button"
                                  disabled={busySettlementId === s.id}
                                  onClick={() => handleSettlementAction(s.id, 'cancel')}
                                  className="rounded-md border border-border px-2 py-1 text-[11px] text-on-surface-muted disabled:opacity-50"
                                >
                                  Hủy
                                </button>
                              )}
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

export default function SplitBillPage() {
  return (
    <Suspense fallback={<WorkspaceLayout title="Chia tiền nhóm"><div className="p-8 text-center text-sm text-[#64748B]">Đang tải chia tiền nhóm…</div></WorkspaceLayout>}>
      <SplitBillInner />
    </Suspense>
  );
}
