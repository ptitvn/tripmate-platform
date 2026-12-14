'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import WorkspaceLayout from '@/components/layouts/WorkspaceLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { AnimatedNumber } from '@/components/ui/MotionPrimitives';
import { errorText, money } from '@/lib/api';
import {
  getCreditPolicy,
  getCreditWallet,
  getMyAiUsage,
  listCreditTransactions,
} from '@/services/ai-phase05.service';
import {
  confirmSandboxOrder,
  createSandboxOrder,
  listCreditPackages,
  listMyOrders,
} from '@/services/billing.service';

const SANDBOX_METHODS = [
  { id: 'SANDBOX_QR', label: 'Chuyển khoản QR (Sandbox)', desc: 'Mô phỏng quét mã VietQR xác nhận tức thì' },
  { id: 'SANDBOX_CARD', label: 'Thẻ nội địa / Quốc tế (Sandbox)', desc: 'Mô phỏng thanh toán cổng thẻ test' },
  { id: 'SANDBOX_WALLET', label: 'Ví điện tử (Sandbox)', desc: 'Mô phỏng thanh toán ví điện tử test' },
];

function StatusBadge({ status }) {
  const map = {
    PAID: 'bg-success/15 text-success border-success/30',
    PENDING: 'bg-warning/15 text-warning border-warning/30',
    FAILED: 'bg-error/15 text-error border-error/30',
    CANCELLED: 'bg-background text-on-surface-muted border-border',
  };
  return (
    <span className={`px-2 py-0.5 rounded-full border text-[11px] font-label font-semibold ${map[status] || map.CANCELLED}`}>
      {status}
    </span>
  );
}

function AiCreditsContent() {
  const [wallet, setWallet] = useState(null);
  const [policy, setPolicy] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [packages, setPackages] = useState([]);
  const [orders, setOrders] = useState([]);
  const [usage, setUsage] = useState(null);

  const [selectedPkgCode, setSelectedPkgCode] = useState(() => {
    if (typeof window !== 'undefined') {
      const p = new URLSearchParams(window.location.search).get('package');
      if (p) return p.toUpperCase();
    }
    return 'PACK_STANDARD';
  });
  const [paymentMethod, setPaymentMethod] = useState('SANDBOX_QR');
  const [activeOrder, setActiveOrder] = useState(null);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [checkoutFeedback, setCheckoutFeedback] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAll = useCallback(async () => {
    try {
      const [w, pol, txs, pkgs, ords, usg] = await Promise.all([
        getCreditWallet(),
        getCreditPolicy(),
        listCreditTransactions(),
        listCreditPackages(),
        listMyOrders(),
        getMyAiUsage(),
      ]);
      setWallet(w);
      setPolicy(pol);
      setTransactions(Array.isArray(txs) ? txs : []);
      setPackages(Array.isArray(pkgs) ? pkgs : []);
      setOrders(Array.isArray(ords) ? ords : []);
      setUsage(usg);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      loadAll();
    }, 0);
    return () => clearTimeout(id);
  }, [loadAll]);

  async function handleCreateOrder() {
    if (checkoutBusy) return;
    setCheckoutBusy(true);
    setError('');
    setCheckoutFeedback('');
    try {
      const idempotencyKey = `sbx-${selectedPkgCode}-${Date.now()}`;
      const order = await createSandboxOrder({
        packageCode: selectedPkgCode,
        paymentMethod,
        idempotencyKey,
      });
      setActiveOrder(order);
      await loadAll();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setCheckoutBusy(false);
    }
  }

  async function handleConfirmOrder(outcome) {
    if (!activeOrder || checkoutBusy) return;
    setCheckoutBusy(true);
    setError('');
    try {
      const updated = await confirmSandboxOrder(activeOrder.orderCode, {
        outcome,
        signatureHash: activeOrder.signatureHash,
      });
      setActiveOrder(updated);
      if (updated.status === 'PAID') {
        setCheckoutFeedback(
          `[SANDBOX] Thanh toán thành công đơn ${updated.orderCode}! Đã cộng +${updated.credits} Credits vào ví và ghi sổ Credit Ledger.`
        );
      } else {
        setCheckoutFeedback(`[SANDBOX] Đơn ${updated.orderCode} đã chuyển trạng thái ${updated.status}. Không cộng Credit.`);
      }
      await loadAll();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setCheckoutBusy(false);
    }
  }

  const selectedPkg = packages.find(p => p.code === selectedPkgCode) || packages[0] || null;
  const totalPurchasedCredits = orders
    .filter(o => o.status === 'PAID')
    .reduce((sum, o) => sum + (o.credits || 0), 0);

  return (
    <main className="flex-1 w-full max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-gutter-lg flex flex-col gap-6 tm-fade-in">
      <section className="rounded-xl border border-border bg-surface p-gutter-lg shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-md text-on-surface">AI Credits, Thanh toán Sandbox & Đối soát</h1>
          <p className="text-sm text-on-surface-muted mt-0.5">
            Theo dõi số dư AI Credits, mua thêm gói Credit ở chế độ Sandbox thử nghiệm, xem lịch sử đơn hàng và sổ giao dịch Credit Ledger.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/pricing" className="px-3.5 py-2 rounded-lg border border-border text-xs font-label hover:border-primary">
            So sánh gói & Quyền lợi
          </Link>
          <Link href="/ai-history" className="px-3.5 py-2 rounded-lg border border-border text-xs font-label hover:border-primary">
            Lịch sử AI
          </Link>
          <Link href="/ai-planner" className="px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-label font-semibold hover:bg-primary-hover">
            Mở AI Planner
          </Link>
        </div>
      </section>

      {error && (
        <div role="alert" className="rounded-xl border border-error bg-error-container p-4 text-xs text-on-error-container">
          {error}
        </div>
      )}

      {checkoutFeedback && (
        <div role="status" className="rounded-xl border border-primary/40 bg-secondary/70 p-4 text-xs text-on-surface tm-slide-up">
          {checkoutFeedback}
        </div>
      )}

      {loading ? (
        <div className="h-48 rounded-xl border border-border bg-surface animate-pulse" />
      ) : (
        <>
          {/* Wallet KPI Strip */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
              <span className="text-xs text-on-surface-muted">Credits khả dụng</span>
              <p className="font-mono text-headline-sm font-bold text-primary mt-1">
                <AnimatedNumber value={wallet?.availableCredits ?? 0} /> credits
              </p>
              <span className="text-[11px] text-on-surface-muted">Gói hiện tại: {wallet?.planCode || 'FREE'}</span>
            </div>
            <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
              <span className="text-xs text-on-surface-muted">Đã sử dụng / Đã mua (Sandbox)</span>
              <p className="font-mono text-headline-sm font-bold text-on-surface mt-1">
                {wallet?.totalCreditsUsed ?? 0} / +{totalPurchasedCredits}
              </p>
              <span className="text-[11px] text-on-surface-muted">
                Hôm nay: {wallet?.dailyRequestsUsed ?? 0}/{wallet?.dailyRequestLimit ?? 10} lượt AI
              </span>
            </div>
            <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
              <span className="text-xs text-on-surface-muted">Tổng Token đã ghi nhận</span>
              <p className="font-mono text-headline-sm font-bold text-on-surface mt-1">
                <AnimatedNumber value={usage?.totalTokens ?? 0} />
              </p>
              <span className="text-[11px] text-on-surface-muted">
                In: {usage?.totalInputTokens ?? 0} • Out: {usage?.totalOutputTokens ?? 0}
              </span>
            </div>
            <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
              <span className="text-xs text-on-surface-muted">Chi phí model ước tính</span>
              <p className="font-mono text-headline-sm font-bold text-on-surface mt-1">
                {usage?.estimatedCostUsd != null ? `$${usage.estimatedCostUsd}` : 'Chưa có dữ liệu'}
              </p>
              <span className="text-[11px] text-on-surface-muted">Tham khảo kỹ thuật (không phải hóa đơn)</span>
            </div>
          </section>

          {/* Sandbox Checkout Flow (T128) */}
          <section className="rounded-xl border border-border bg-surface p-gutter-lg shadow-sm flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-headline text-title-lg text-on-surface">Mua thêm AI Credits (Sandbox Checkout)</h2>
                <p className="text-xs text-on-surface-muted">
                  Giá tiền và số Credit được xác thực trực tiếp tại Backend kèm chữ ký HMAC-SHA256 & chống cộng trùng (Idempotency).
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-warning/15 text-warning border border-warning/30 text-[11px] font-label font-semibold w-fit">
                SANDBOX TEST MODE — KHÔNG THU TIỀN THẬT
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {packages.map(pkg => {
                const selected = pkg.code === selectedPkgCode;
                return (
                  <button
                    key={pkg.code}
                    type="button"
                    onClick={() => {
                      setSelectedPkgCode(pkg.code);
                      setActiveOrder(null);
                    }}
                    className={`rounded-xl border p-4 text-left flex flex-col gap-2 transition-all tm-card-hover ${
                      selected
                        ? 'border-primary bg-secondary/60 ring-1 ring-primary/30'
                        : 'border-border bg-background hover:border-primary/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <strong className="font-headline text-base text-on-surface">{pkg.name}</strong>
                      <span className="px-2 py-0.5 rounded-full bg-primary text-on-primary text-[11px] font-mono font-semibold">
                        +{pkg.credits} Cr
                      </span>
                    </div>
                    <p className="font-mono text-xl font-bold text-primary">{money(pkg.priceVnd)}</p>
                    <p className="text-[11px] text-on-surface-muted">
                      ~{money(pkg.avgPricePerCreditVnd)} / Credit • {pkg.description}
                    </p>
                  </button>
                );
              })}
            </div>

            {selectedPkg && (
              <div className="rounded-xl border border-border bg-background p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                <div className="lg:col-span-7 flex flex-col gap-2">
                  <span className="text-xs font-label font-semibold text-on-surface">Chọn phương thức thanh toán Sandbox</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {SANDBOX_METHODS.map(m => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPaymentMethod(m.id)}
                        className={`p-2.5 rounded-lg border text-left text-xs transition-colors ${
                          paymentMethod === m.id
                            ? 'border-primary bg-secondary/60 text-on-surface'
                            : 'border-border bg-surface text-on-surface-muted hover:border-primary/50'
                        }`}
                      >
                        <strong className="block text-on-surface">{m.label}</strong>
                        <span className="text-[11px]">{m.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="lg:col-span-5 flex flex-col gap-2 border-t lg:border-t-0 lg:border-l border-border pt-3 lg:pt-0 lg:pl-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-on-surface-muted">Gói đã chọn:</span>
                    <strong className="text-on-surface">{selectedPkg.name} ({selectedPkg.credits} Credits)</strong>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-on-surface-muted">Tổng thanh toán (Sandbox):</span>
                    <strong className="font-mono text-base text-primary">{money(selectedPkg.priceVnd)}</strong>
                  </div>
                  <button
                    type="button"
                    disabled={checkoutBusy}
                    onClick={handleCreateOrder}
                    className="mt-1 w-full py-2.5 px-4 rounded-lg bg-primary text-on-primary text-xs font-label font-semibold hover:bg-primary-hover disabled:opacity-50 transition-colors"
                  >
                    {checkoutBusy ? 'Đang tạo đơn hàng…' : `Tạo đơn hàng Sandbox (${money(selectedPkg.priceVnd)})`}
                  </button>
                </div>
              </div>
            )}

            {/* Active Sandbox Order Gateway Panel */}
            {activeOrder && activeOrder.status === 'PENDING' && (
              <div className="rounded-xl border-2 border-primary bg-secondary/40 p-5 flex flex-col gap-3 tm-slide-up">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-label uppercase tracking-wider text-primary">
                      Cổng xác nhận thanh toán Sandbox
                    </span>
                    <h3 className="font-headline text-base font-bold text-on-surface">
                      Đơn hàng {activeOrder.orderCode} — {activeOrder.packageName} (+{activeOrder.credits} Credits)
                    </h3>
                  </div>
                  <StatusBadge status={activeOrder.status} />
                </div>
                <p className="text-xs text-on-surface-muted">
                  Số tiền: <strong className="font-mono text-on-surface">{money(activeOrder.amountVnd)}</strong> • Phương thức:{' '}
                  <strong>{activeOrder.paymentMethod}</strong> • Chữ ký HMAC đã cấp từ Backend.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    disabled={checkoutBusy}
                    onClick={() => handleConfirmOrder('SUCCESS')}
                    className="px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-label font-semibold hover:bg-primary-hover disabled:opacity-50"
                  >
                    Xác nhận thanh toán thành công (Sandbox)
                  </button>
                  <button
                    type="button"
                    disabled={checkoutBusy}
                    onClick={() => handleConfirmOrder('FAILED')}
                    className="px-4 py-2 rounded-lg border border-error text-error text-xs font-label font-semibold hover:bg-error-container/40 disabled:opacity-50"
                  >
                    Mô phỏng thanh toán thất bại
                  </button>
                  <button
                    type="button"
                    disabled={checkoutBusy}
                    onClick={() => handleConfirmOrder('CANCELLED')}
                    className="px-4 py-2 rounded-lg border border-border bg-surface text-xs font-label hover:border-on-surface disabled:opacity-50"
                  >
                    Hủy giao dịch
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Purchase History (T129) */}
          <section className="rounded-xl border border-border bg-surface p-gutter-lg shadow-sm flex flex-col gap-3">
            <h2 className="font-headline text-title-lg text-on-surface">Lịch sử đơn hàng mua Credit ({orders.length})</h2>
            {orders.length === 0 ? (
              <p className="text-xs text-on-surface-muted">Chưa có đơn hàng mua Credit nào.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-border text-on-surface-muted">
                      <th className="py-2 pr-3 font-label">Mã đơn</th>
                      <th className="py-2 px-3 font-label">Gói</th>
                      <th className="py-2 px-3 font-label">Số tiền</th>
                      <th className="py-2 px-3 font-label">Credits</th>
                      <th className="py-2 px-3 font-label">Chế độ</th>
                      <th className="py-2 px-3 font-label">Trạng thái</th>
                      <th className="py-2 pl-3 font-label">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {orders.map(o => (
                      <tr key={o.id}>
                        <td className="py-2.5 pr-3 font-mono font-semibold text-on-surface">{o.orderCode}</td>
                        <td className="py-2.5 px-3 text-on-surface">{o.packageName}</td>
                        <td className="py-2.5 px-3 font-mono">{money(o.amountVnd)}</td>
                        <td className="py-2.5 px-3 font-mono text-primary font-semibold">+{o.credits}</td>
                        <td className="py-2.5 px-3 text-on-surface-muted">{o.sandboxMode ? 'SANDBOX' : 'LIVE'}</td>
                        <td className="py-2.5 px-3"><StatusBadge status={o.status} /></td>
                        <td className="py-2.5 pl-3">
                          {o.status === 'PENDING' ? (
                            <button
                              type="button"
                              onClick={() => setActiveOrder(o)}
                              className="text-primary font-label font-semibold hover:underline"
                            >
                              Tiếp tục xác nhận
                            </button>
                          ) : (
                            <span className="text-on-surface-muted">
                              {o.creditTransactionId ? `Ledger: ${o.creditTransactionId.slice(0, 8)}…` : o.failureReason || '—'}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Centralized Credit Policy */}
          {policy && (
            <section className="rounded-xl border border-border bg-surface p-gutter-lg shadow-sm flex flex-col gap-3">
              <h2 className="font-headline text-title-lg text-on-surface">Chính sách AI Credits (Đồng bộ từ Backend)</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                {[
                  ['Tạo 3 phương án tổng quan', `${policy.generateThreeOptions} Credit`],
                  ['Tạo lịch trình chi tiết từng ngày', `${policy.generateDetailedItinerary} Credits`],
                  ['AI đề xuất hoạt động thay thế', `${policy.replaceActivity} Credit`],
                  ['AI tạo lại 1 ngày', `${policy.regenerateSingleDay} Credit`],
                  ['AI điều chỉnh ngôn ngữ tự nhiên', `${policy.naturalLanguageAdjustment} Credit`],
                  ['Chỉnh sửa thủ công / Lưu Trip / Xem lại / Undo', `${policy.manualEdit} Credit (Miễn phí)`],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-lg border border-border bg-background p-3 flex items-center justify-between gap-2">
                    <span className="text-on-surface">{k}</span>
                    <strong className="font-mono text-primary shrink-0">{v}</strong>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Credit Ledger */}
          <section className="rounded-xl border border-border bg-surface p-gutter-lg shadow-sm flex flex-col gap-3">
            <h2 className="font-headline text-title-lg text-on-surface">Sổ giao dịch Credit Ledger ({transactions.length})</h2>
            {transactions.length === 0 ? (
              <p className="text-xs text-on-surface-muted">Chưa có giao dịch Credit nào.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-border text-on-surface-muted">
                      <th className="py-2 pr-3 font-label">Loại</th>
                      <th className="py-2 px-3 font-label">Biến động</th>
                      <th className="py-2 px-3 font-label">Số dư sau</th>
                      <th className="py-2 pl-3 font-label">Mô tả</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {transactions.slice(0, 20).map(tx => (
                      <tr key={tx.id}>
                        <td className="py-2 pr-3 font-mono font-semibold text-on-surface">{tx.transactionType}</td>
                        <td className={`py-2 px-3 font-mono font-bold ${tx.amount >= 0 ? 'text-success' : 'text-error'}`}>
                          {tx.amount >= 0 ? `+${tx.amount}` : tx.amount}
                        </td>
                        <td className="py-2 px-3 font-mono">{tx.balanceAfter}</td>
                        <td className="py-2 pl-3 text-on-surface-muted">{tx.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}

export default function AiCreditsPage() {
  return (
    <ProtectedRoute>
      <WorkspaceLayout title="AI Credits & Thanh toán">
        <AiCreditsContent />
      </WorkspaceLayout>
    </ProtectedRoute>
  );
}
