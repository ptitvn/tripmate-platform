'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import WorkspaceLayout from '@/components/layouts/WorkspaceLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { errorText } from '@/lib/api';
import {
  getCreditPolicy,
  getCreditWallet,
  getMyAiUsage,
  getServicePlans,
  listCreditTransactions,
} from '@/services/ai-phase05.service';

function AiCreditsContent() {
  const [wallet, setWallet] = useState(null);
  const [policy, setPolicy] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [plans, setPlans] = useState([]);
  const [usage, setUsage] = useState(null);
  const [paymentNotice, setPaymentNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([
      getCreditWallet(),
      getCreditPolicy(),
      listCreditTransactions(),
      getServicePlans(),
      getMyAiUsage(),
    ])
      .then(([w, pol, txs, pls, usg]) => {
        if (!active) return;
        setWallet(w);
        setPolicy(pol);
        setTransactions(Array.isArray(txs) ? txs : []);
        setPlans(Array.isArray(pls) ? pls : []);
        setUsage(usg);
      })
      .catch(e => {
        if (active) setError(errorText(e));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="flex-1 w-full max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-gutter-lg flex flex-col gap-6">
      <section className="rounded-xl border border-border bg-surface p-gutter-lg shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-md text-on-surface">AI Credits, Hạn mức & Gói dịch vụ</h1>
          <p className="text-sm text-on-surface-muted mt-0.5">
            Theo dõi số dư AI Credits, sổ giao dịch đối soát, lượng token đã dùng và chính sách sử dụng minh bạch.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/ai-history" className="px-3.5 py-2 rounded-lg border border-border text-xs font-label">Lịch sử AI</Link>
          <Link href="/ai-planner" className="px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-label font-semibold">Mở AI Planner</Link>
        </div>
      </section>

      {error && <div role="alert" className="rounded-xl border border-error bg-error-container p-4 text-xs text-on-error-container">{error}</div>}

      {loading ? (
        <div className="h-48 rounded-xl border border-border bg-surface animate-pulse" />
      ) : (
        <>
          {/* Wallet KPI Strip */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
              <span className="text-xs text-on-surface-muted">Credits khả dụng</span>
              <p className="font-mono text-headline-sm font-bold text-primary mt-1">{wallet?.availableCredits ?? 0} credits</p>
              <span className="text-[11px] text-on-surface-muted">Gói hiện tại: {wallet?.planCode || 'FREE'}</span>
            </div>
            <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
              <span className="text-xs text-on-surface-muted">Đã sử dụng (tổng)</span>
              <p className="font-mono text-headline-sm font-bold text-on-surface mt-1">{wallet?.totalCreditsUsed ?? 0} credits</p>
              <span className="text-[11px] text-on-surface-muted">Hôm nay: {wallet?.dailyRequestsUsed ?? 0}/{wallet?.dailyRequestLimit ?? 10} lượt</span>
            </div>
            <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
              <span className="text-xs text-on-surface-muted">Tổng Token đã ghi nhận</span>
              <p className="font-mono text-headline-sm font-bold text-on-surface mt-1">{(usage?.totalTokens ?? 0).toLocaleString('vi-VN')}</p>
              <span className="text-[11px] text-on-surface-muted">In: {usage?.totalInputTokens ?? 0} • Out: {usage?.totalOutputTokens ?? 0}</span>
            </div>
            <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
              <span className="text-xs text-on-surface-muted">Chi phí model ước tính</span>
              <p className="font-mono text-headline-sm font-bold text-on-surface mt-1">
                {usage?.estimatedCostUsd != null ? `$${usage.estimatedCostUsd}` : 'Chưa có dữ liệu'}
              </p>
              <span className="text-[11px] text-on-surface-muted">Tham khảo kỹ thuật (không phải hóa đơn)</span>
            </div>
          </section>

          {/* Centralized Credit Policy synced from Backend */}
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
              <p className="text-[11px] text-on-surface-muted">{policy.disclaimer}</p>
            </section>
          )}

          {/* Service Plans (MVP Preview, No Payment Gateway) */}
          <section className="flex flex-col gap-3">
            <h2 className="font-headline text-title-lg text-on-surface">Gói dịch vụ (Cấu hình dự kiến MVP)</h2>
            {paymentNotice && (
              <div role="status" className="rounded-lg border border-border bg-background p-3 text-xs text-on-surface-muted flex justify-between">
                <span>{paymentNotice}</span>
                <button type="button" onClick={() => setPaymentNotice('')} className="font-bold">×</button>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {plans.map(plan => (
                <div
                  key={plan.code}
                  className={`rounded-xl p-5 flex flex-col justify-between gap-4 bg-surface ${
                    plan.currentPlan ? 'border-2 border-primary shadow-md' : 'border border-border shadow-sm'
                  }`}
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-headline text-title-md text-on-surface">{plan.name}</h3>
                      <span className="px-2 py-0.5 rounded-full bg-secondary text-on-secondary text-[11px] font-label">{plan.badge}</span>
                    </div>
                    <p className="font-mono text-title-lg font-bold text-primary">{plan.creditsIncluded} AI Credits</p>
                    <ul className="text-xs text-on-surface-muted space-y-1.5 pt-1">
                      {(plan.features || []).map((f, i) => (
                        <li key={i}>• {f}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex flex-col gap-2 pt-2 border-t border-border">
                    <p className="text-[11px] text-on-surface-muted">{plan.pricingNote}</p>
                    {plan.currentPlan ? (
                      <span className="w-full text-center py-2 rounded-md bg-secondary text-primary text-xs font-label font-semibold">
                        Đang sử dụng
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPaymentNotice(`Gói "${plan.name}" hiện đang ở chế độ cấu hình dự kiến MVP — cổng thanh toán chưa được triển khai trong Phase 05.`)}
                        className="w-full py-2 rounded-md border border-border bg-background text-xs font-label text-on-surface-muted hover:border-primary"
                      >
                        Chưa mở thanh toán (MVP)
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Immutable Credit Transaction Ledger */}
          <section className="rounded-xl border border-border bg-surface p-gutter-lg shadow-sm flex flex-col gap-3">
            <h2 className="font-headline text-title-lg text-on-surface">Sổ giao dịch AI Credits ({transactions.length})</h2>
            {transactions.length === 0 ? (
              <p className="text-xs text-on-surface-muted">Chưa có giao dịch AI Credit nào.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-border text-on-surface-muted">
                      <th className="py-2 pr-3">Thời gian</th>
                      <th className="py-2 pr-3">Loại</th>
                      <th className="py-2 pr-3">Biến động</th>
                      <th className="py-2 pr-3">Số dư</th>
                      <th className="py-2">Mô tả</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map(tx => (
                      <tr key={tx.transactionId} className="border-b border-border/60">
                        <td className="py-2 pr-3 font-mono text-on-surface-muted whitespace-nowrap">
                          {tx.createdAt ? new Date(tx.createdAt).toLocaleString('vi-VN') : ''}
                        </td>
                        <td className="py-2 pr-3 font-mono">{tx.transactionType}</td>
                        <td className={`py-2 pr-3 font-mono font-bold ${tx.amount >= 0 ? 'text-success' : 'text-error'}`}>
                          {tx.amount >= 0 ? `+${tx.amount}` : tx.amount}
                        </td>
                        <td className="py-2 pr-3 font-mono">{tx.balanceBefore} → {tx.balanceAfter}</td>
                        <td className="py-2 text-on-surface">{tx.description}</td>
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
      <WorkspaceLayout title="AI Credits & Hạn mức">
        <AiCreditsContent />
      </WorkspaceLayout>
    </ProtectedRoute>
  );
}
