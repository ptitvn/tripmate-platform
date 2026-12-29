'use client';
import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import WorkspaceLayout from '@/components/layouts/WorkspaceLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { AnimatedNumber } from '@/components/ui/MotionPrimitives';
import { errorText, money } from '@/lib/api';
import {
  getCreditPolicy,
  getCreditWallet,
  listCreditTransactions,
} from '@/services/ai-phase05.service';
import {
  confirmSandboxOrder,
  createSandboxOrder,
  getBillingConfig,
  listCreditPackages,
  listMyOrders,
} from '@/services/billing.service';

const CHECKOUT_METHODS = [
  { id: 'SANDBOX_QR', label: 'Chuyển khoản VietQR', desc: 'Mô phỏng quét mã QR xác nhận nhanh' },
  { id: 'SANDBOX_CARD', label: 'Thẻ nội địa / Quốc tế', desc: 'Mô phỏng thanh toán qua cổng thẻ' },
  { id: 'SANDBOX_WALLET', label: 'Ví điện tử', desc: 'Mô phỏng thanh toán qua ví điện tử' },
];

const ORDER_STATUS_META = {
  PAID: { label: 'Thành công', cls: 'bg-success/15 text-success border-success/30' },
  PENDING: { label: 'Đang chờ xác nhận', cls: 'bg-warning/15 text-warning border-warning/30' },
  FAILED: { label: 'Thất bại', cls: 'bg-error/15 text-error border-error/30' },
  CANCELLED: { label: 'Đã hủy', cls: 'bg-background text-on-surface-muted border-border' },
};

const TX_TYPE_LABELS = {
  INITIAL_GRANT: 'Cấp miễn phí ban đầu',
  TOPUP: 'Nạp thêm Credits',
  PURCHASE: 'Mua gói Credits',
  CONSUME: 'Sử dụng AI Planner',
  DEDUCT: 'Sử dụng AI Planner',
  REFUND: 'Hoàn lại Credits',
  ADMIN_ADJUST: 'Điều chỉnh từ hệ thống',
};

function formatDateTime(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function OrderStatusBadge({ status }) {
  const meta = ORDER_STATUS_META[status] || ORDER_STATUS_META.CANCELLED;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-xs font-label font-semibold ${meta.cls}`}>
      {meta.label}
    </span>
  );
}

function AiCreditsHub() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const activeTab = useMemo(() => {
    const t = (searchParams.get('tab') || '').toLowerCase();
    if (['overview', 'buy', 'history'].includes(t)) return t;
    if (searchParams.get('package')) return 'buy';
    return 'overview';
  }, [searchParams]);

  const [historyFilter, setHistoryFilter] = useState('ALL');
  const [wallet, setWallet] = useState(null);
  const [policy, setPolicy] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [packages, setPackages] = useState([]);
  const [orders, setOrders] = useState([]);
  const [sandboxEnabled, setSandboxEnabled] = useState(null);

  const [selectedPkgCode, setSelectedPkgCode] = useState(() => {
    const p = searchParams.get('package');
    return p ? p.toUpperCase() : 'PACK_STANDARD';
  });
  const [paymentMethod, setPaymentMethod] = useState('SANDBOX_QR');
  const [activeOrder, setActiveOrder] = useState(null);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [checkoutFeedback, setCheckoutFeedback] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  function switchTab(nextTab) {
    const params = new URLSearchParams(searchParams.toString());
    if (nextTab === 'overview') {
      params.delete('tab');
    } else {
      params.set('tab', nextTab);
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  const loadAll = useCallback(async () => {
    try {
      const [w, pol, txs, pkgs, ords, cfg] = await Promise.all([
        getCreditWallet(),
        getCreditPolicy(),
        listCreditTransactions(),
        listCreditPackages(),
        listMyOrders(),
        getBillingConfig().catch(() => ({ sandboxEnabled: false })),
      ]);
      setWallet(w);
      setPolicy(pol);
      setTransactions(Array.isArray(txs) ? txs : []);
      setPackages(Array.isArray(pkgs) ? pkgs : []);
      setOrders(Array.isArray(ords) ? ords : []);
      setSandboxEnabled(Boolean(cfg?.sandboxEnabled));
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
      const idempotencyKey = `tm-order-${selectedPkgCode}-${Date.now()}`;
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
          `Giao dịch thử nghiệm thành công (${updated.orderCode}). Đã cộng +${updated.credits} Credits vào ví của bạn.`
        );
      } else {
        setCheckoutFeedback(`Đơn hàng ${updated.orderCode} đã chuyển sang trạng thái ${ORDER_STATUS_META[updated.status]?.label || updated.status}.`);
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
  const dailyUsed = wallet?.dailyRequestsUsed ?? 0;
  const dailyLimit = wallet?.dailyRequestLimit ?? 10;
  const dailyPercent = Math.min(100, Math.round((dailyUsed / Math.max(1, dailyLimit)) * 100));

  const filteredTransactions = useMemo(() => {
    if (historyFilter === 'ALL') return transactions;
    if (historyFilter === 'CREDIT_IN') return transactions.filter(t => (t.amount ?? 0) > 0);
    if (historyFilter === 'CREDIT_OUT') return transactions.filter(t => (t.amount ?? 0) < 0);
    if (historyFilter === 'REFUND') return transactions.filter(t => String(t.transactionType || '').includes('REFUND'));
    return transactions;
  }, [transactions, historyFilter]);

  return (
    <main className="flex-1 w-full max-w-[1200px] mx-auto px-gutter-md lg:px-gutter-lg py-gutter-lg flex flex-col gap-6 tm-fade-in">
      {/* Page Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-md text-on-surface">Quản lý AI Credits</h1>
          <p className="text-sm text-on-surface-muted mt-1">
            Theo dõi số dư Credits, chọn gói phù hợp nhu cầu chuyến đi và xem toàn bộ lịch sử giao dịch.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/app/pricing"
            className="px-3.5 py-2 rounded-lg border border-border bg-surface text-xs font-label font-semibold text-on-surface hover:border-primary transition-colors"
          >
            So sánh gói dịch vụ
          </Link>
          <Link
            href="/app/ai-planner"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-label font-semibold hover:bg-primary-hover transition-colors shadow-sm"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">auto_awesome</span>
            <span>Mở AI Planner</span>
          </Link>
        </div>
      </section>

      {/* Unified 3-Tab Switcher */}
      <div
        role="tablist"
        aria-label="Mục quản lý AI Credits"
        className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-surface border border-border w-fit shadow-xs"
      >
        {[
          { id: 'overview', label: 'Tổng quan', icon: 'account_balance_wallet' },
          { id: 'buy', label: 'Gói Credits', icon: 'add_circle' },
          { id: 'history', label: 'Lịch sử giao dịch', icon: 'receipt_long', badge: transactions.length + orders.length },
        ].map(tab => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => switchTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-label font-semibold transition-all duration-150 ${
                active
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'text-on-surface-muted hover:text-on-surface hover:bg-background'
              }`}
            >
              <span className="material-symbols-outlined text-[17px]" aria-hidden="true">{tab.icon}</span>
              <span>{tab.label}</span>
              {tab.badge > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] tm-num ${
                    active ? 'bg-white/20 text-white' : 'bg-secondary text-primary'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-error bg-error-container p-4 text-sm text-on-error-container flex items-center gap-2.5">
          <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">error</span>
          <span>{error}</span>
        </div>
      )}

      {checkoutFeedback && (
        <div role="status" className="rounded-xl border border-primary/40 bg-secondary/70 p-4 text-sm text-on-surface flex items-center gap-2.5 tm-slide-up">
          <span className="material-symbols-outlined text-[18px] text-primary shrink-0" aria-hidden="true">check_circle</span>
          <span>{checkoutFeedback}</span>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-28 rounded-xl border border-border bg-surface animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          {/* TAB 1: TỔNG QUAN */}
          {activeTab === 'overview' && (
            <div role="tabpanel" className="flex flex-col gap-6 tm-tab-panel">
              {/* Featured Credit Wallet Card (Forest Green Stripe-style Wallet) */}
              <section className="rounded-[24px] bg-gradient-to-br from-[#0B253B] to-[#007F7B] text-white p-6 lg:p-8 shadow-[0_14px_38px_-16px_rgba(11,37,59,0.45)] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="flex flex-col gap-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 w-fit text-xs font-label font-semibold text-[#A7F3E8]">
                    <span className="material-symbols-outlined text-[15px]" aria-hidden="true">workspace_premium</span>
                    <span>Gói hiện tại: {wallet?.planCode || 'FREE'}</span>
                  </div>
                  <p className="text-sm text-white/80 mt-1">Số dư AI Credits khả dụng</p>
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-headline text-4xl lg:text-5xl font-extrabold tracking-tight tm-num">
                      <AnimatedNumber value={wallet?.availableCredits ?? 0} />
                    </span>
                    <span className="text-base font-label text-white/90">Credits</span>
                  </div>
                  <p className="text-xs text-white/80 max-w-md leading-relaxed">
                    Đủ để tạo khoảng{' '}
                    <strong className="text-white tm-num">
                      {Math.floor((wallet?.availableCredits ?? 0) / 3)}
                    </strong>{' '}
                    lịch trình chi tiết hoàn chỉnh (3 Credits / chuyến đi trọn gói). Chỉnh sửa thủ công và lưu chuyến đi luôn miễn phí.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => switchTab('buy')}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-primary font-label text-sm font-bold hover:bg-secondary transition-colors shadow-sm"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add_circle</span>
                    <span>Nạp thêm Credits</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => switchTab('history')}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white/15 text-white border border-white/25 font-label text-xs font-semibold hover:bg-white/25 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">receipt_long</span>
                    <span>Xem lịch sử giao dịch</span>
                  </button>
                </div>
              </section>

              {/* 4 Clean User KPIs (Tabular Sans-Serif, No Technical Jargon) */}
              <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-xl border border-border bg-surface p-5 shadow-xs tm-card-hover flex flex-col gap-1.5">
                  <span className="text-xs font-label text-on-surface-muted">Credits khả dụng</span>
                  <p className="font-headline text-2xl font-bold text-primary tm-num">
                    {wallet?.availableCredits ?? 0}
                  </p>
                  <span className="text-xs text-on-surface-muted">Sẵn sàng lập lịch trình</span>
                </div>
                <div className="rounded-xl border border-border bg-surface p-5 shadow-xs tm-card-hover flex flex-col gap-1.5">
                  <span className="text-xs font-label text-on-surface-muted">Credits đã sử dụng</span>
                  <p className="font-headline text-2xl font-bold text-on-surface tm-num">
                    {wallet?.totalCreditsUsed ?? 0}
                  </p>
                  <span className="text-xs text-on-surface-muted">Tổng tích lũy từ trước đến nay</span>
                </div>
                <div className="rounded-xl border border-border bg-surface p-5 shadow-xs tm-card-hover flex flex-col gap-1.5">
                  <span className="text-xs font-label text-on-surface-muted">Credits đã nạp thêm</span>
                  <p className="font-headline text-2xl font-bold text-success tm-num">
                    +{totalPurchasedCredits}
                  </p>
                  <span className="text-xs text-on-surface-muted">Từ các đơn hàng thành công</span>
                </div>
                <div className="rounded-xl border border-border bg-surface p-5 shadow-xs tm-card-hover flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-label text-on-surface-muted">Lượt AI hôm nay</span>
                    <span className="text-xs font-label font-semibold text-primary tm-num">
                      {dailyUsed}/{dailyLimit}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-background overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-300"
                      style={{ width: `${dailyPercent}%` }}
                    />
                  </div>
                  <span className="text-xs text-on-surface-muted">Tự động làm mới sau 24 giờ</span>
                </div>
              </section>

              {/* Credit Usage Policy Guide */}
              {policy && (
                <section className="rounded-xl border border-border bg-surface p-6 shadow-xs flex flex-col gap-4">
                  <div>
                    <h2 className="font-headline text-title-lg text-on-surface">Hướng dẫn sử dụng AI Credits</h2>
                    <p className="text-xs text-on-surface-muted mt-0.5">
                      Minh bạch chi phí Credit cho từng thao tác. Các thao tác chỉnh sửa và quản lý chuyến đi luôn miễn phí.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                    {[
                      ['Gợi ý 3 phương án du lịch AI', `${policy.generateThreeOptions} Credit`, false],
                      ['Tạo lịch trình chi tiết từng ngày', `${policy.generateDetailedItinerary} Credits`, false],
                      ['Nhờ AI thay thế 1 hoạt động', `${policy.replaceActivity} Credit`, false],
                      ['Nhờ AI tạo lại 1 ngày lịch trình', `${policy.regenerateSingleDay} Credit`, false],
                      ['Chỉnh sửa lịch trình thủ công', 'Miễn phí', true],
                      ['Lưu thành chuyến đi & Chia sẻ', 'Miễn phí', true],
                    ].map(([label, cost, isFree]) => (
                      <div
                        key={label}
                        className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background/70 px-4 py-3"
                      >
                        <span className="text-on-surface font-medium">{label}</span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-label font-semibold tm-num shrink-0 ${
                            isFree
                              ? 'bg-secondary text-primary'
                              : 'bg-surface border border-border text-on-surface'
                          }`}
                        >
                          {cost}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}

          {/* TAB 2: MUA CREDITS */}
          {activeTab === 'buy' && (
            <div role="tabpanel" className="flex flex-col gap-6 tm-tab-panel">
              <div className="rounded-xl border border-warning/35 bg-warning/10 p-4 flex items-start gap-3 text-xs text-on-surface">
                <span className="material-symbols-outlined text-[20px] text-warning shrink-0 mt-0.5" aria-hidden="true">info</span>
                <div className="leading-relaxed">
                  {sandboxEnabled === false ? (
                    <>
                      <strong className="font-label text-sm block mb-0.5">Cổng thanh toán hiện đang tạm đóng</strong>
                      <span>
                        Tính năng nạp thêm Credits đang tạm tắt trên môi trường này. Bạn vẫn có thể sử dụng AI Credits hiện có và quản lý chuyến đi miễn phí.
                      </span>
                    </>
                  ) : (
                    <>
                      <strong className="font-label text-sm block mb-0.5">Chế độ thanh toán thử nghiệm (Không thu tiền thật)</strong>
                      <span>
                        Cổng thanh toán trực tuyến bằng tiền thật đang tạm hoãn. Bạn có thể trải nghiệm luồng chọn gói và nạp Credit thử nghiệm để kiểm tra AI Travel Planner.
                      </span>
                    </>
                  )}
                </div>
              </div>

              <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {packages.map((pkg, idx) => {
                  const selected = pkg.code === selectedPkgCode;
                  const isPopular = pkg.code === 'PACK_STANDARD' || idx === 1;
                  const estimatedTrips = Math.max(1, Math.floor((pkg.credits || 0) / 3));
                  return (
                    <button
                      key={pkg.code}
                      type="button"
                      onClick={() => {
                        setSelectedPkgCode(pkg.code);
                        setActiveOrder(null);
                      }}
                      className={`relative rounded-2xl border p-6 text-left flex flex-col justify-between gap-4 transition-all tm-card-hover ${
                        selected
                          ? 'border-primary bg-secondary/45 ring-2 ring-primary/25 shadow-sm'
                          : 'border-border bg-surface hover:border-primary/60'
                      }`}
                    >
                      {isPopular && (
                        <span className="absolute -top-2.5 right-4 px-2.5 py-0.5 rounded-full bg-accent text-white text-[11px] font-label font-bold shadow-xs">
                          Phổ biến nhất
                        </span>
                      )}
                      <div className="flex flex-col gap-3">
                        <div className="flex items-center justify-between gap-2">
                          <strong className="font-headline text-lg text-on-surface">{pkg.name}</strong>
                          <span className="px-2.5 py-1 rounded-full bg-primary text-on-primary text-xs font-label font-bold tm-num">
                            +{pkg.credits} Credits
                          </span>
                        </div>
                        <div className="flex items-baseline gap-1.5">
                          <span className="font-headline text-3xl font-extrabold text-primary tm-num">
                            {money(pkg.priceVnd)}
                          </span>
                        </div>
                        <p className="text-xs text-on-surface-muted leading-relaxed">
                          Chỉ khoảng <strong className="text-on-surface tm-num">{money(pkg.avgPricePerCreditVnd)}</strong> / Credit • Tạo được khoảng{' '}
                          <strong className="text-on-surface tm-num">{estimatedTrips}</strong> lịch trình chi tiết hoàn chỉnh.
                        </p>
                      </div>

                      <ul className="border-t border-border/70 pt-3 flex flex-col gap-1.5 text-xs text-on-surface-muted">
                        <li className="flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-[15px] text-primary" aria-hidden="true">check_circle</span>
                          <span>Không giới hạn thời hạn sử dụng</span>
                        </li>
                        <li className="flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-[15px] text-primary" aria-hidden="true">check_circle</span>
                          <span>Dùng cho gợi ý, lịch trình & tùy chỉnh AI</span>
                        </li>
                      </ul>
                    </button>
                  );
                })}
              </section>

              {selectedPkg && (
                <section className="rounded-2xl border border-border bg-surface p-6 shadow-xs flex flex-col gap-5">
                  <h2 className="font-headline text-title-lg text-on-surface">Xác nhận đơn hàng thử nghiệm</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {CHECKOUT_METHODS.map(m => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPaymentMethod(m.id)}
                        className={`rounded-xl border p-4 text-left transition-colors ${
                          paymentMethod === m.id
                            ? 'border-primary bg-secondary/50'
                            : 'border-border bg-background hover:border-primary/50'
                        }`}
                      >
                        <strong className="block text-sm font-label text-on-surface">{m.label}</strong>
                        <span className="text-xs text-on-surface-muted mt-0.5 block">{m.desc}</span>
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-border">
                    <div className="text-sm">
                      <span className="text-on-surface-muted">Gói đã chọn: </span>
                      <strong className="text-on-surface">{selectedPkg.name} (+{selectedPkg.credits} Credits)</strong>
                      <p className="font-headline text-xl font-bold text-primary tm-num mt-0.5">
                        {money(selectedPkg.priceVnd)}{' '}
                        <span className="text-xs font-normal text-on-surface-muted">(Thử nghiệm — 0đ thực tế)</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={checkoutBusy || sandboxEnabled === false}
                      onClick={handleCreateOrder}
                      className="px-6 py-3 rounded-xl bg-primary text-on-primary font-label text-sm font-semibold hover:bg-primary-hover disabled:opacity-50 transition-colors shadow-sm"
                    >
                      {sandboxEnabled === false
                        ? 'Thanh toán đang tạm đóng'
                        : checkoutBusy
                          ? 'Đang tạo đơn…'
                          : 'Tiếp tục thanh toán thử nghiệm'}
                    </button>
                  </div>

                  {activeOrder && (
                    <div className="rounded-xl border-2 border-primary/40 bg-secondary/35 p-5 flex flex-col gap-3 tm-slide-up">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <strong className="font-headline text-base text-on-surface">
                          Đơn hàng {activeOrder.orderCode}
                        </strong>
                        <OrderStatusBadge status={activeOrder.status} />
                      </div>
                      <p className="text-xs text-on-surface-muted">
                        Giá trị thử nghiệm: <strong className="text-on-surface tm-num">{money(activeOrder.amountVnd)}</strong> • Cộng{' '}
                        <strong className="text-primary tm-num">+{activeOrder.credits} Credits</strong> sau khi xác nhận.
                      </p>
                      {activeOrder.status === 'PENDING' && (
                        <div className="flex flex-wrap gap-2.5 pt-1">
                          <button
                            type="button"
                            disabled={checkoutBusy}
                            onClick={() => handleConfirmOrder('PAID')}
                            className="px-4 py-2.5 rounded-lg bg-success text-white font-label text-xs font-semibold hover:opacity-95 disabled:opacity-50"
                          >
                            Xác nhận hoàn tất (Cộng +{activeOrder.credits} Credits)
                          </button>
                          <button
                            type="button"
                            disabled={checkoutBusy}
                            onClick={() => handleConfirmOrder('CANCELLED')}
                            className="px-4 py-2.5 rounded-lg border border-border bg-surface text-on-surface-muted font-label text-xs font-semibold hover:border-error hover:text-error disabled:opacity-50"
                          >
                            Hủy đơn hàng
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </section>
              )}
            </div>
          )}

          {/* TAB 3: LỊCH SỬ GIAO DỊCH */}
          {activeTab === 'history' && (
            <div role="tabpanel" className="flex flex-col gap-6 tm-tab-panel">
              {/* Orders History */}
              <section className="rounded-xl border border-border bg-surface p-6 shadow-xs flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-headline text-title-lg text-on-surface">Lịch sử đơn hàng ({orders.length})</h2>
                  <button
                    type="button"
                    onClick={() => switchTab('buy')}
                    className="text-xs font-label font-semibold text-primary hover:underline"
                  >
                    + Nạp thêm Credits
                  </button>
                </div>

                {orders.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border bg-background/60 p-8 text-center">
                    <span className="material-symbols-outlined text-[32px] text-on-surface-muted mb-2" aria-hidden="true">receipt_long</span>
                    <p className="text-sm font-semibold text-on-surface">Chưa có đơn hàng nào</p>
                    <p className="text-xs text-on-surface-muted mt-1">
                      Khi bạn nạp thêm gói AI Credits, chi tiết đơn hàng sẽ hiển thị đầy đủ tại đây.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-border text-on-surface-muted">
                          <th className="py-2.5 pr-3 font-label">Mã đơn</th>
                          <th className="py-2.5 px-3 font-label">Gói Credits</th>
                          <th className="py-2.5 px-3 font-label">Số tiền</th>
                          <th className="py-2.5 px-3 font-label">Credits</th>
                          <th className="py-2.5 px-3 font-label">Thời gian</th>
                          <th className="py-2.5 pl-3 font-label">Trạng thái</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {orders.map(o => (
                          <tr key={o.orderCode} className="hover:bg-background/50 transition-colors">
                            <td className="py-3 pr-3 font-semibold text-on-surface tm-num">{o.orderCode}</td>
                            <td className="py-3 px-3 text-on-surface">{o.packageName}</td>
                            <td className="py-3 px-3 font-semibold text-on-surface tm-num">{money(o.amountVnd)}</td>
                            <td className="py-3 px-3 font-semibold text-primary tm-num">+{o.credits}</td>
                            <td className="py-3 px-3 text-on-surface-muted tm-num">{formatDateTime(o.createdAt)}</td>
                            <td className="py-3 pl-3">
                              <OrderStatusBadge status={o.status} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              {/* Credit Activity History */}
              <section className="rounded-xl border border-border bg-surface p-6 shadow-xs flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="font-headline text-title-lg text-on-surface">
                    Biến động AI Credits ({filteredTransactions.length})
                  </h2>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'ALL', label: 'Tất cả' },
                      { id: 'CREDIT_IN', label: 'Cộng / Nạp' },
                      { id: 'CREDIT_OUT', label: 'Đã dùng' },
                      { id: 'REFUND', label: 'Hoàn lại' },
                    ].map(f => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setHistoryFilter(f.id)}
                        className={`px-3 py-1 rounded-full text-xs font-label transition-colors ${
                          historyFilter === f.id
                            ? 'bg-primary text-on-primary font-semibold'
                            : 'bg-background border border-border text-on-surface-muted hover:text-on-surface'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredTransactions.length === 0 ? (
                  <p className="text-xs text-on-surface-muted py-4 text-center">
                    Không có giao dịch nào phù hợp với bộ lọc đã chọn.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-border text-on-surface-muted">
                          <th className="py-2.5 pr-3 font-label">Hoạt động</th>
                          <th className="py-2.5 px-3 font-label">Biến động</th>
                          <th className="py-2.5 px-3 font-label">Số dư sau</th>
                          <th className="py-2.5 px-3 font-label">Thời gian</th>
                          <th className="py-2.5 pl-3 font-label">Chi tiết</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {filteredTransactions.slice(0, 30).map((tx, idx) => (
                          <tr
                            key={tx.transactionId || tx.id || `${tx.transactionType}-${tx.createdAt || idx}-${idx}`}
                            className="hover:bg-background/50 transition-colors"
                          >
                            <td className="py-3 pr-3 font-semibold text-on-surface">
                              {TX_TYPE_LABELS[tx.transactionType] || tx.transactionType}
                            </td>
                            <td className={`py-3 px-3 font-bold tm-num ${tx.amount >= 0 ? 'text-success' : 'text-error'}`}>
                              {tx.amount >= 0 ? `+${tx.amount}` : tx.amount}
                            </td>
                            <td className="py-3 px-3 font-semibold text-on-surface tm-num">{tx.balanceAfter}</td>
                            <td className="py-3 px-3 text-on-surface-muted tm-num">{formatDateTime(tx.createdAt)}</td>
                            <td className="py-3 pl-3 text-on-surface-muted">{tx.description}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </div>
          )}
        </>
      )}
    </main>
  );
}

export default function AiCreditsPage() {
  return (
    <ProtectedRoute>
      <WorkspaceLayout title="Quản lý AI Credits">
        <Suspense fallback={<div className="p-8 text-sm text-on-surface-muted">Đang tải dữ liệu AI Credits…</div>}>
          <AiCreditsHub />
        </Suspense>
      </WorkspaceLayout>
    </ProtectedRoute>
  );
}
