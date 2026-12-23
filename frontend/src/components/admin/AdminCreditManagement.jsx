'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { adminService } from '@/services/admin.service';
import { formatAdminDateTimeVn } from '@/lib/admin-navigation';

function makeIdemKey() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return `ui-adm-cr-${crypto.randomUUID()}`;
  return `ui-adm-cr-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function txBadge(type) {
  const t = String(type || '').toUpperCase();
  if (t === 'GRANT') return { cls: 'bg-[#DCEDE5] text-[#103D35] border-[#087F73]/25', label: 'Cấp Credit (GRANT)' };
  if (t === 'REFUND') return { cls: 'bg-sky-50 text-sky-800 border-sky-200', label: 'Hoàn Credit (REFUND)' };
  if (t === 'CONSUME') return { cls: 'bg-amber-50 text-amber-800 border-amber-200', label: 'Sử dụng AI (CONSUME)' };
  return { cls: 'bg-purple-50 text-purple-800 border-purple-200', label: `Điều chỉnh (${t})` };
}

export default function AdminCreditManagement() {
  const searchParams = useSearchParams();
  const deepLinkUserId = searchParams.get('userId') || '';

  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [userMeta, setUserMeta] = useState({ page: 0, totalItems: 0, totalPages: 1 });
  const [userQueryInput, setUserQueryInput] = useState('');
  const [userQuery, setUserQuery] = useState('');
  const [userPage, setUserPage] = useState(0);

  // Selected user for credit adjustment & optional ledger filtering
  const [selectedUser, setSelectedUser] = useState(null);
  const [ledgerFilterUserId, setLedgerFilterUserId] = useState(deepLinkUserId);
  const [txType, setTxType] = useState('ALL');
  const [txQueryInput, setTxQueryInput] = useState('');
  const [txQuery, setTxQuery] = useState('');
  const [txPage, setTxPage] = useState(0);
  const [txData, setTxData] = useState({ items: [], page: 0, totalItems: 0, totalPages: 1 });

  // Adjustment form state (with double-submit lock & idempotency key)
  const [direction, setDirection] = useState('ADD'); // ADD | DEDUCT
  const [amountInput, setAmountInput] = useState('5');
  const [adjType, setAdjType] = useState('GRANT');
  const [reason, setReason] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busyAdjust, setBusyAdjust] = useState(false);
  const idemKeyRef = useRef(makeIdemKey());
  const lockRef = useRef(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadCreditWorkspace = useCallback(
    async (uQ = userQuery, uP = userPage, lUid = ledgerFilterUserId, lType = txType, lQ = txQuery, lP = txPage) => {
      setLoading(true);
      setError('');
      try {
        const [ovRes, uRes, txRes] = await Promise.all([
          adminService.getCreditOverview(),
          adminService.listUsers({ q: uQ, page: uP, size: 10 }),
          adminService.listCreditTransactions({
            userId: lUid || undefined,
            type: lType,
            q: lQ,
            page: lP,
            size: 15,
          }),
        ]);

        setOverview(ovRes?.data || null);

        const ud = uRes?.data || {};
        const userList = Array.isArray(ud.items) ? ud.items : [];
        setUsers(userList);
        setUserMeta({
          page: Number(ud.page ?? uP),
          totalItems: Number(ud.totalItems ?? 0),
          totalPages: Math.max(1, Number(ud.totalPages ?? 1)),
        });

        const td = txRes?.data || {};
        setTxData({
          items: Array.isArray(td.items) ? td.items : [],
          page: Number(td.page ?? lP),
          totalItems: Number(td.totalItems ?? 0),
          totalPages: Math.max(1, Number(td.totalPages ?? 1)),
        });

        // Keep selectedUser balance fresh if present in fetched page
        setSelectedUser((prev) => {
          if (!prev) return null;
          const refreshed = userList.find((u) => Number(u.id) === Number(prev.id));
          return refreshed || prev;
        });
      } catch (err) {
        setError(err?.message || 'Không thể tải dữ liệu quản lý AI Credit.');
      } finally {
        setLoading(false);
      }
    },
    [userQuery, userPage, ledgerFilterUserId, txType, txQuery, txPage]
  );

  useEffect(() => {
    let active = true;
    const t = setTimeout(() => {
      if (active) loadCreditWorkspace(userQuery, userPage, ledgerFilterUserId, txType, txQuery, txPage);
    }, 0);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [userQuery, userPage, ledgerFilterUserId, txType, txQuery, txPage, loadCreditWorkspace]);

  // Honor deep link `/admin?tab=credits&userId={id}` accurately even if user is on another page
  useEffect(() => {
    if (!deepLinkUserId) return undefined;
    let active = true;
    const t = setTimeout(() => {
      if (!active) return;
      setLedgerFilterUserId(deepLinkUserId);
      setTxPage(0);
      adminService
        .getUser(deepLinkUserId)
        .then((res) => {
          if (!active) return;
          if (res?.data) {
            setSelectedUser(res.data);
            idemKeyRef.current = makeIdemKey();
          }
        })
        .catch(() => {
          if (!active) return;
          setError(`Không tìm thấy người dùng #${deepLinkUserId} từ liên kết điều hướng.`);
        });
    }, 0);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [deepLinkUserId]);

  function selectUserForCredit(u) {
    setSelectedUser(u);
    setLedgerFilterUserId(String(u.id));
    setTxPage(0);
    idemKeyRef.current = makeIdemKey();
  }

  const parsedAbsAmount = Math.max(0, Math.floor(Number(amountInput || 0)));
  const signedDelta = direction === 'DEDUCT' ? -parsedAbsAmount : parsedAbsAmount;
  const currentBalance = selectedUser ? Number(selectedUser.creditsRemaining || 0) : 0;
  const previewBalance = selectedUser ? currentBalance + signedDelta : null;
  const wouldGoNegative = previewBalance !== null && previewBalance < 0;

  const effectiveType = useMemo(() => {
    if (direction === 'DEDUCT') return 'ADJUSTMENT';
    return adjType;
  }, [direction, adjType]);

  function handleOpenConfirm(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!selectedUser) {
      setError('Vui lòng chọn một người dùng trong danh sách trước khi điều chỉnh Credit.');
      return;
    }
    if (!Number.isFinite(parsedAbsAmount) || parsedAbsAmount <= 0) {
      setError('Số lượng Credit điều chỉnh phải là số nguyên dương lớn hơn 0.');
      return;
    }
    if (wouldGoNegative) {
      setError(`Không thể trừ vượt quá số dư hiện tại (${currentBalance} Credit). Số dư không được phép âm.`);
      return;
    }
    if (!reason.trim()) {
      setError('Vui lòng nhập lý do điều chỉnh Credit (bắt buộc để ghi Audit Log).');
      return;
    }
    setConfirmOpen(true);
  }

  async function executeCreditAdjustment() {
    if (!selectedUser || lockRef.current || busyAdjust) return;
    lockRef.current = true;
    setBusyAdjust(true);
    setError('');
    setNotice('');
    try {
      const res = await adminService.adjustCredits({
        userId: Number(selectedUser.id),
        adjustmentAmount: signedDelta,
        adjustmentType: effectiveType,
        reason: reason.trim(),
        idempotencyKey: idemKeyRef.current,
      });
      const d = res?.data || {};
      idemKeyRef.current = makeIdemKey();
      setReason('');
      setConfirmOpen(false);
      setNotice(
        `Đã điều chỉnh ${signedDelta >= 0 ? `+${signedDelta}` : signedDelta} Credit cho ${selectedUser.name} (#${
          selectedUser.id
        }): ${d.balanceBefore} → ${d.balanceAfter} Credit (đã lưu Sổ cái & Audit Log).`
      );
      const refreshedUser = await adminService.getUser(selectedUser.id).catch(() => null);
      if (refreshedUser?.data) setSelectedUser(refreshedUser.data);
      await loadCreditWorkspace(userQuery, userPage, ledgerFilterUserId, txType, txQuery, 0);
    } catch (err) {
      setConfirmOpen(false);
      setError(err?.message || 'Không thể điều chỉnh AI Credit.');
    } finally {
      lockRef.current = false;
      setBusyAdjust(false);
    }
  }

  return (
    <section className="space-y-5" data-testid="admin-credit-management-module">
      {/* Real Backend KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          [
            'Tổng Credit đã cấp',
            overview?.totalCreditsGranted ?? 0,
            `Trên ${overview?.initializedWallets ?? 0} ví đã khởi tạo`,
            'text-[#103D35]',
          ],
          [
            'Tổng Credit đã sử dụng',
            overview?.totalCreditsUsed ?? 0,
            'Tiêu thụ cho các yêu cầu Gemini AI',
            'text-amber-700',
          ],
          [
            'Tổng Credit đã hoàn',
            overview?.totalCreditsRefunded ?? 0,
            'Hoàn tự động khi AI lỗi / điều chỉnh',
            'text-sky-700',
          ],
          [
            'Tổng số dư hiện tại',
            overview?.totalCurrentBalance ?? 0,
            `${overview?.totalTransactions ?? 0} bản ghi trong Sổ cái`,
            'text-[#087F73]',
          ],
        ].map(([label, val, sub, colorCls]) => (
          <div key={label} className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
            <p className="text-xs text-[#64748B] font-medium">{label}</p>
            <p className={`font-headline text-2xl font-extrabold tm-num mt-1 ${colorCls}`}>
              {Number(val || 0).toLocaleString('vi-VN')} <span className="text-sm font-semibold">Cr</span>
            </p>
            <p className="text-[11px] text-[#64748B] mt-1">{sub}</p>
          </div>
        ))}
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          {error}
        </div>
      )}
      {notice && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
          {notice}
        </div>
      )}

      {/* Main Split: User Balances + Adjustment Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left 7 cols: User Balances Table */}
        <div className="lg:col-span-7 rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5 space-y-3.5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-sm font-bold text-[#142D29]">Danh sách số dư người dùng</h2>
              <p className="text-[11px] text-[#64748B]">
                Chọn một tài khoản để xem lịch sử giao dịch riêng và thực hiện cộng/trừ Credit.
              </p>
            </div>
            <button
              type="button"
              onClick={() => loadCreditWorkspace()}
              className="inline-flex items-center gap-1 rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] hover:border-[#087F73] px-3 py-1.5 text-xs font-semibold text-[#142D29]"
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                refresh
              </span>
              <span>Làm mới</span>
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setUserPage(0);
              setUserQuery(userQueryInput.trim());
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={userQueryInput}
              onChange={(e) => setUserQueryInput(e.target.value)}
              placeholder="Tìm người dùng theo ID, họ tên hoặc email..."
              className="flex-1 rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs text-[#142D29]"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#103D35] hover:bg-[#087F73] px-4 py-2 text-xs font-semibold text-white"
            >
              Tìm
            </button>
          </form>

          {loading && users.length === 0 ? (
            <div className="space-y-2 py-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-9 rounded-xl bg-[#F1F5F3] animate-pulse" />
              ))}
            </div>
          ) : users.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[#E2E8F0] p-6 text-center text-xs text-[#64748B]">
              Không tìm thấy người dùng phù hợp.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E2E8F0] text-[#64748B]">
                  <tr>
                    <th className="py-2 pr-2">Người dùng</th>
                    <th className="py-2 pr-2">Gói</th>
                    <th className="py-2 pr-2">Số dư hiện tại</th>
                    <th className="py-2 pr-2">Đã dùng</th>
                    <th className="py-2 text-right">Chọn</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {users.map((u) => {
                    const isSelected = selectedUser && Number(selectedUser.id) === Number(u.id);
                    return (
                      <tr
                        key={u.id}
                        className={`transition-colors ${
                          isSelected ? 'bg-[#E5F5EF]/60' : 'hover:bg-[#F8FAF9]'
                        }`}
                      >
                        <td className="py-2.5 pr-2">
                          <p className="font-semibold text-[#142D29]">
                            #{u.id} · {u.name}
                          </p>
                          <p className="text-[11px] text-[#64748B]">{u.email}</p>
                        </td>
                        <td className="py-2.5 pr-2 text-[#475569]">{u.planCode || 'FREE'}</td>
                        <td className="py-2.5 pr-2 tm-num font-bold text-[#087F73]">{u.creditsRemaining} Cr</td>
                        <td className="py-2.5 pr-2 tm-num text-[#64748B]">{u.totalCreditsUsed} Cr</td>
                        <td className="py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => selectUserForCredit(u)}
                            className={`rounded-lg px-3 py-1 text-[11px] font-semibold transition-colors ${
                              isSelected
                                ? 'bg-[#087F73] text-white'
                                : 'border border-[#E2E8F0] bg-white hover:border-[#087F73] text-[#142D29]'
                            }`}
                          >
                            {isSelected ? 'Đang chọn' : 'Chọn'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {userMeta.totalPages > 1 && (
            <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0] text-xs">
              <span className="text-[#64748B] tm-num">
                Trang {userMeta.page + 1} / {userMeta.totalPages} ({userMeta.totalItems} tài khoản)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={userMeta.page <= 0}
                  onClick={() => setUserPage((p) => Math.max(0, p - 1))}
                  className="px-3 py-1 rounded-lg border border-[#E2E8F0] disabled:opacity-40"
                >
                  Trước
                </button>
                <button
                  type="button"
                  disabled={userMeta.page + 1 >= userMeta.totalPages}
                  onClick={() => setUserPage((p) => p + 1)}
                  className="px-3 py-1 rounded-lg border border-[#E2E8F0] disabled:opacity-40"
                >
                  Sau
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right 5 cols: Credit Adjustment Form */}
        <form
          onSubmit={handleOpenConfirm}
          className="lg:col-span-5 rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-4 h-fit shadow-xs text-xs"
        >
          <div>
            <span className="text-[11px] font-label font-semibold uppercase tracking-wider text-[#087F73]">
              Giao dịch sổ cái bất biến
            </span>
            <h2 className="font-headline text-base font-extrabold text-[#142D29] mt-0.5">
              Điều chỉnh AI Credit
            </h2>
            <p className="text-[11px] text-[#64748B] mt-0.5">
              Sử dụng khóa chống trùng (Idempotency Key) và Pessimistic Lock; tuyệt đối không cho phép số dư âm.
            </p>
          </div>

          {selectedUser ? (
            <div className="rounded-xl border border-[#087F73]/30 bg-[#E5F5EF]/50 p-3.5 flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-bold text-[#103D35] truncate">
                  #{selectedUser.id} · {selectedUser.name}
                </p>
                <p className="text-[11px] text-[#475569] truncate">{selectedUser.email}</p>
                <p className="text-[11px] text-[#103D35] mt-1 tm-num">
                  Số dư hiện tại: <strong>{selectedUser.creditsRemaining} Credit</strong> · Đã dùng:{' '}
                  {selectedUser.totalCreditsUsed}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="text-[11px] text-[#64748B] hover:text-[#142D29] shrink-0"
              >
                Bỏ chọn
              </button>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8F7F3] p-4 text-center text-[#64748B]">
              Hãy nhấn <strong>Chọn</strong> ở một người dùng bên trái (hoặc mở từ trang Quản lý người dùng) để điều chỉnh Credit.
            </div>
          )}

          {/* Add vs Deduct Segmented Control */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F1F5F3] border border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => {
                setDirection('ADD');
                setAdjType('GRANT');
                idemKeyRef.current = makeIdemKey();
              }}
              className={`py-2 rounded-lg font-label font-semibold transition-all ${
                direction === 'ADD' ? 'bg-[#087F73] text-white shadow-xs' : 'text-[#475569] hover:text-[#142D29]'
              }`}
            >
              + Cộng Credit
            </button>
            <button
              type="button"
              onClick={() => {
                setDirection('DEDUCT');
                setAdjType('ADJUSTMENT');
                idemKeyRef.current = makeIdemKey();
              }}
              className={`py-2 rounded-lg font-label font-semibold transition-all ${
                direction === 'DEDUCT' ? 'bg-amber-600 text-white shadow-xs' : 'text-[#475569] hover:text-[#142D29]'
              }`}
            >
              − Trừ Credit
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-semibold text-[#142D29]">Số lượng Credit *</span>
              <input
                type="number"
                required
                min={1}
                max={10000}
                step={1}
                value={amountInput}
                onChange={(e) => {
                  setAmountInput(e.target.value);
                  idemKeyRef.current = makeIdemKey();
                }}
                className="rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs tm-num text-[#142D29]"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-semibold text-[#142D29]">Phân loại giao dịch</span>
              <select
                value={effectiveType}
                disabled={direction === 'DEDUCT'}
                onChange={(e) => {
                  setAdjType(e.target.value);
                  idemKeyRef.current = makeIdemKey();
                }}
                className="rounded-xl border border-[#E2E8F0] px-2.5 py-2 text-xs text-[#142D29] disabled:bg-[#F8F7F3]"
              >
                <option value="GRANT">Cấp thêm (GRANT)</option>
                <option value="REFUND">Hoàn trả (REFUND)</option>
                <option value="ADJUSTMENT">Điều chỉnh (ADJUSTMENT)</option>
              </select>
            </label>
          </div>

          {/* Live Before / After Balance Preview */}
          {selectedUser && (
            <div
              className={`rounded-xl border p-3.5 space-y-1 tm-num ${
                wouldGoNegative ? 'border-red-300 bg-red-50 text-red-900' : 'border-[#E2E8F0] bg-[#F8F7F3] text-[#142D29]'
              }`}
            >
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                Xem trước biến động số dư
              </p>
              <div className="flex items-center justify-between text-sm font-bold pt-0.5">
                <span>Trước: {currentBalance} Cr</span>
                <span className={signedDelta >= 0 ? 'text-[#087F73]' : 'text-amber-700'}>
                  {signedDelta >= 0 ? `+${signedDelta}` : signedDelta} Cr
                </span>
                <span className={wouldGoNegative ? 'text-red-700' : 'text-[#103D35]'}>
                  Sau: {previewBalance} Cr
                </span>
              </div>
              {wouldGoNegative && (
                <p className="text-[11px] text-red-700 font-medium pt-1">
                  Số dư sau điều chỉnh bị âm — hệ thống không cho phép trừ vượt số dư hiện có.
                </p>
              )}
            </div>
          )}

          <label className="flex flex-col gap-1">
            <span className="font-semibold text-[#142D29]">Lý do điều chỉnh (bắt buộc ghi Audit Log) *</span>
            <input
              type="text"
              required
              maxLength={300}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Ví dụ: Cấp bù sự cố kết nối / Thưởng sự kiện..."
              className="rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs text-[#142D29]"
            />
          </label>

          <button
            type="submit"
            disabled={!selectedUser || busyAdjust || wouldGoNegative || parsedAbsAmount <= 0}
            className="w-full rounded-xl bg-[#103D35] hover:bg-[#087F73] disabled:opacity-45 disabled:cursor-not-allowed px-4 py-2.5 text-xs font-label font-semibold text-white transition-colors"
          >
            {busyAdjust ? 'Đang ghi sổ cái…' : 'Xem lại & Xác nhận điều chỉnh'}
          </button>
        </form>
      </div>

      {/* Credit Transaction Ledger History */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5 space-y-3.5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-headline text-sm font-bold text-[#142D29]">
              Lịch sử giao dịch AI Credit (Immutable Ledger)
            </h2>
            <p className="text-[11px] text-[#64748B]">
              {ledgerFilterUserId
                ? `Đang lọc giao dịch của User #${ledgerFilterUserId} (${txData.totalItems} giao dịch)`
                : `Toàn bộ giao dịch trên hệ thống (${txData.totalItems} giao dịch)`}
            </p>
          </div>
          {ledgerFilterUserId && (
            <button
              type="button"
              onClick={() => {
                setLedgerFilterUserId('');
                setTxPage(0);
              }}
              className="rounded-full border border-[#087F73]/30 bg-[#E5F5EF]/60 px-3 py-1 text-xs font-semibold text-[#087F73]"
            >
              Xem tất cả người dùng
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setTxPage(0);
              setTxQuery(txQueryInput.trim());
            }}
            className="flex flex-1 min-w-[220px] gap-2"
          >
            <input
              type="text"
              value={txQueryInput}
              onChange={(e) => setTxQueryInput(e.target.value)}
              placeholder="Tìm theo tên, email hoặc mô tả giao dịch..."
              className="flex-1 rounded-xl border border-[#E2E8F0] px-3 py-1.5 text-xs text-[#142D29]"
            />
            <button type="submit" className="rounded-xl bg-[#103D35] px-3.5 py-1.5 font-semibold text-white">
              Lọc
            </button>
          </form>

          <select
            value={txType}
            onChange={(e) => {
              setTxPage(0);
              setTxType(e.target.value);
            }}
            className="rounded-xl border border-[#E2E8F0] px-3 py-1.5 text-xs text-[#142D29]"
          >
            <option value="ALL">Tất cả loại giao dịch</option>
            <option value="GRANT">Cấp Credit (GRANT)</option>
            <option value="CONSUME">Sử dụng AI (CONSUME)</option>
            <option value="REFUND">Hoàn trả (REFUND)</option>
            <option value="ADJUSTMENT">Điều chỉnh Admin (ADJUSTMENT)</option>
          </select>
        </div>

        {txData.items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8F7F3] p-6 text-center text-xs text-[#64748B]">
            Chưa có giao dịch Credit nào khớp điều kiện lọc.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E2E8F0] text-[#64748B]">
                <tr>
                  <th className="py-2.5 pr-3">Thời gian (GMT+7)</th>
                  <th className="py-2.5 pr-3">Người dùng</th>
                  <th className="py-2.5 pr-3">Loại</th>
                  <th className="py-2.5 pr-3">Biến động</th>
                  <th className="py-2.5 pr-3">Trước → Sau</th>
                  <th className="py-2.5">Nội dung / Lý do</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {txData.items.map((tx) => {
                  const badge = txBadge(tx.transactionType);
                  return (
                    <tr key={tx.id} className="hover:bg-[#F8FAF9]">
                      <td className="py-2.5 pr-3 whitespace-nowrap tm-num text-[#142D29]">
                        {formatAdminDateTimeVn(tx.createdAt)}
                      </td>
                      <td className="py-2.5 pr-3">
                        <button
                          type="button"
                          onClick={() => {
                            setLedgerFilterUserId(String(tx.userId));
                            setTxPage(0);
                          }}
                          className="text-left hover:underline"
                        >
                          <span className="font-semibold text-[#142D29] block">
                            #{tx.userId} · {tx.userName}
                          </span>
                          {tx.userEmail && <span className="text-[11px] text-[#64748B] block">{tx.userEmail}</span>}
                        </button>
                      </td>
                      <td className="py-2.5 pr-3 whitespace-nowrap">
                        <span className={`inline-flex px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${badge.cls}`}>
                          {badge.label}
                        </span>
                      </td>
                      <td
                        className={`py-2.5 pr-3 whitespace-nowrap tm-num font-bold ${
                          tx.amount >= 0 ? 'text-[#087F73]' : 'text-amber-700'
                        }`}
                      >
                        {tx.amount >= 0 ? `+${tx.amount}` : tx.amount} Cr
                      </td>
                      <td className="py-2.5 pr-3 whitespace-nowrap tm-num text-[#475569]">
                        {tx.balanceBefore} → <strong className="text-[#142D29]">{tx.balanceAfter}</strong>
                      </td>
                      <td className="py-2.5 text-[#475569]">{tx.description || '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {txData.totalPages > 1 && (
          <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0] text-xs">
            <span className="text-[#64748B] tm-num">
              Trang {txData.page + 1} / {txData.totalPages}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={txData.page <= 0}
                onClick={() => setTxPage((p) => Math.max(0, p - 1))}
                className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] disabled:opacity-40"
              >
                Trước
              </button>
              <button
                type="button"
                disabled={txData.page + 1 >= txData.totalPages}
                onClick={() => setTxPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] disabled:opacity-40"
              >
                Sau
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Confirm Adjustment Modal */}
      {confirmOpen && selectedUser && (
        <div
          className="fixed inset-0 z-[140] flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Xác nhận điều chỉnh AI Credit"
        >
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#E2E8F0] p-6 shadow-xl space-y-4 text-xs">
            <div>
              <h3 className="font-headline text-base font-extrabold text-[#142D29]">
                Xác nhận điều chỉnh AI Credit
              </h3>
              <p className="text-[#64748B] mt-1">
                Vui lòng kiểm tra kỹ thông tin trước khi ghi vào Sổ cái giao dịch và Audit Log.
              </p>
            </div>

            <div className="rounded-xl bg-[#F8F7F3] border border-[#E2E8F0] p-3.5 space-y-1.5">
              <p>
                Người nhận: <strong className="text-[#142D29]">{selectedUser.name}</strong> (#{selectedUser.id} ·{' '}
                {selectedUser.email})
              </p>
              <p className="tm-num">
                Biến động:{' '}
                <strong className={signedDelta >= 0 ? 'text-[#087F73]' : 'text-amber-700'}>
                  {signedDelta >= 0 ? `+${signedDelta}` : signedDelta} Credit ({effectiveType})
                </strong>
              </p>
              <p className="tm-num">
                Số dư: <strong>{currentBalance} Cr</strong> → <strong className="text-[#087F73]">{previewBalance} Cr</strong>
              </p>
              <p>
                Lý do: <strong className="text-[#142D29]">{reason.trim()}</strong>
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={busyAdjust}
                onClick={() => setConfirmOpen(false)}
                className="rounded-xl border border-[#E2E8F0] px-4 py-2 font-semibold text-[#142D29]"
              >
                Quay lại
              </button>
              <button
                type="button"
                disabled={busyAdjust}
                onClick={executeCreditAdjustment}
                className="rounded-xl bg-[#087F73] hover:bg-[#06695F] disabled:opacity-50 px-4 py-2 font-semibold text-white"
              >
                {busyAdjust ? 'Đang xác nhận…' : 'Xác nhận thực hiện'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
