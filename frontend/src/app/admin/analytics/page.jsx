'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import AdminLayout from '@/components/layouts/AdminLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { api, errorText } from '@/lib/api';

const RANGE_OPTIONS = [
  { days: 1, label: 'Hôm nay' },
  { days: 7, label: '7 ngày' },
  { days: 30, label: '30 ngày' },
  { days: 90, label: '90 ngày' },
];

function MiniBarChart({ title, subtitle, data, valueKey, colorClass = 'bg-primary' }) {
  const maxVal = Math.max(1, ...data.map(d => Number(d[valueKey] || 0)));
  const visible = data.slice(-14);
  return (
    <div className="rounded-xl border border-border bg-surface p-5 shadow-sm flex flex-col gap-3">
      <div>
        <h3 className="font-headline text-sm font-bold text-on-surface">{title}</h3>
        <p className="text-[11px] text-on-surface-muted">{subtitle}</p>
      </div>
      {visible.length === 0 ? (
        <p className="text-xs text-on-surface-muted py-6 text-center">Chưa có dữ liệu trong khoảng thời gian này.</p>
      ) : (
        <div className="flex items-end gap-1.5 h-36 pt-2">
          {visible.map(pt => {
            const val = Number(pt[valueKey] || 0);
            const pct = Math.max(val > 0 ? 8 : 2, Math.round((val / maxVal) * 100));
            return (
              <div key={pt.date} className="flex-1 flex flex-col items-center gap-1 min-w-0" title={`${pt.date}: ${val}`}>
                <span className="text-[10px] font-mono text-on-surface-muted">{val > 0 ? val : ''}</span>
                <div className="w-full h-24 flex items-end justify-center">
                  <div className={`w-full max-w-[26px] rounded-t ${colorClass} transition-all`} style={{ height: `${pct}%` }} />
                </div>
                <span className="text-[9px] font-mono text-on-surface-muted truncate w-full text-center">
                  {pt.date.slice(5)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function AdminAnalyticsContent() {
  const [days, setDays] = useState(30);
  const [overview, setOverview] = useState(null);
  const [activeUsers, setActiveUsers] = useState(null);
  const [series, setSeries] = useState([]);
  const [funnel, setFunnel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const requestSeqRef = useRef(0);

  const gaConfigured = Boolean(
    process.env.NEXT_PUBLIC_GA_ENABLED === 'true' && process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID
  );

  const loadAnalytics = useCallback(async (targetDays = days) => {
    const seq = ++requestSeqRef.current;
    setLoading(true);
    setError('');
    const [ov, act, ser, fun] = await Promise.allSettled([
      api(`/admin/analytics/overview?days=${targetDays}`),
      api('/admin/analytics/active-users'),
      api(`/admin/analytics/user-growth?days=${targetDays}`),
      api(`/admin/analytics/conversion-funnel?days=${targetDays}`),
    ]);
    if (seq !== requestSeqRef.current) return;

    const errs = [];
    if (ov.status === 'fulfilled') setOverview(ov.value?.data || null);
    else errs.push(`Tổng quan (${errorText(ov.reason)})`);

    if (act.status === 'fulfilled') setActiveUsers(act.value?.data || null);
    else errs.push(`Hoạt động (${errorText(act.reason)})`);

    if (ser.status === 'fulfilled') setSeries(Array.isArray(ser.value?.data) ? ser.value.data : []);
    else errs.push(`Biểu đồ ngày (${errorText(ser.reason)})`);

    if (fun.status === 'fulfilled') setFunnel(fun.value?.data || null);
    else errs.push(`Phễu (${errorText(fun.reason)})`);

    if (errs.length > 0) {
      setError(errs.join(' · '));
    }
    setLoading(false);
  }, [days]);

  useEffect(() => {
    const t = setTimeout(() => {
      loadAnalytics(days);
    }, 0);
    return () => clearTimeout(t);
  }, [days, loadAnalytics]);

  return (
    <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6 tm-tab-panel">
      <section className="rounded-[24px] bg-[#0B253B] text-white p-6 sm:p-8 shadow-[0_14px_38px_-16px_rgba(11,37,59,0.4)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#A7F3E8]">
            Product Analytics • PostgreSQL Real-Time
          </span>
          <h1 className="font-headline text-2xl sm:text-3xl font-extrabold text-white mt-1">Phân tích &amp; Thống kê hệ thống</h1>
          <p className="text-xs text-white/80 mt-1">
            Phân biệt rõ tài khoản hoạt động (DAU/WAU/MAU), phiên truy cập và khách ẩn danh — không dùng số liệu giả.
          </p>
        </div>
        <div className="inline-flex rounded-full bg-white/15 border border-white/20 p-1 text-xs shrink-0">
          {RANGE_OPTIONS.map(opt => (
            <button
              key={opt.days}
              type="button"
              onClick={() => setDays(opt.days)}
              className={`px-3.5 py-1.5 rounded-full font-label font-semibold transition-all ${
                days === opt.days ? 'bg-white text-[#0B253B] shadow-xs' : 'text-white/85 hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </section>

      {error && (
        <div role="alert" className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900 flex items-center justify-between gap-3">
          <span>Một số chỉ số Analytics chưa tải được: {error}. Các phần đã tải vẫn giữ nguyên dữ liệu thật.</span>
          <button
            type="button"
            onClick={() => loadAnalytics(days)}
            className="px-3.5 py-1.5 rounded-full bg-[#0B253B] text-white font-label font-semibold shrink-0"
          >
            Thử lại
          </button>
        </div>
      )}

      {loading && !overview && !activeUsers ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <div key={i} className="h-24 rounded-2xl border border-[#E2E8F0] bg-white animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          {/* Real-Time Active Users & Core KPIs (UI-904 Tabular Numerals) */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-[20px] border border-[#007F7B]/30 bg-[#E6F7F7]/35 p-4 shadow-xs">
              <span className="text-xs text-[#0B253B] font-medium">Hoạt động (5 phút gần nhất)</span>
              <p className="font-headline text-2xl font-extrabold text-[#007F7B] tm-num mt-1">{activeUsers?.onlineLast5Minutes ?? 0}</p>
              <span className="text-[11px] text-[#64748B]">Cửa sổ heartbeat 5 phút · throttle 60s/tài khoản (không đếm trùng nhiều tab)</span>
            </div>
            <div className="rounded-[20px] border border-[#E2E8F0] bg-white p-4 shadow-xs">
              <span className="text-xs text-[#64748B]">DAU / WAU / MAU</span>
              <p className="font-headline text-2xl font-extrabold text-[#102F43] tm-num mt-1">
                {activeUsers?.activeTodayDau ?? 0} / {activeUsers?.activeLast7DaysWau ?? 0} / {activeUsers?.activeLast30DaysMau ?? 0}
              </p>
              <span className="text-[11px] text-[#64748B] tm-num">Phiên khách ẩn danh hôm nay: {activeUsers?.anonymousVisitorSessionsToday ?? 0}</span>
            </div>
            <div className="rounded-[20px] border border-[#E2E8F0] bg-white p-4 shadow-xs">
              <span className="text-xs text-[#64748B]">Tổng tài khoản / Mới hôm nay</span>
              <p className="font-headline text-2xl font-extrabold text-[#102F43] tm-num mt-1">
                {overview?.totalUsers ?? 0} / +{overview?.newUsersToday ?? 0}
              </p>
              <span className="text-[11px] text-[#64748B] tm-num">Mới trong {days} ngày: +{overview?.newUsersInRange ?? 0}</span>
            </div>
            <div className="rounded-[20px] border border-[#E2E8F0] bg-white p-4 shadow-xs">
              <span className="text-xs text-[#64748B]">Tổng Chuyến đi / Mới ({days}d)</span>
              <p className="font-headline text-2xl font-extrabold text-[#102F43] tm-num mt-1">
                {overview?.totalTrips ?? 0} / +{overview?.newTripsInRange ?? 0}
              </p>
              <span className="text-[11px] text-[#64748B] tm-num">Lịch trình AI đã tạo: {overview?.totalAiItineraries ?? 0}</span>
            </div>
            <div className="rounded-[20px] border border-[#E2E8F0] bg-white p-4 shadow-xs">
              <span className="text-xs text-[#64748B]">Lượt AI Thành công / Thất bại</span>
              <p className="font-headline text-2xl font-extrabold text-[#102F43] tm-num mt-1">
                {overview?.aiSuccessCount ?? 0} / {overview?.aiFailedCount ?? 0}
              </p>
              <span className="text-[11px] text-[#64748B]">Trong {days} ngày gần nhất</span>
            </div>
            <div className="rounded-[20px] border border-[#E2E8F0] bg-white p-4 shadow-xs">
              <span className="text-xs text-[#64748B]">AI Credits đã tiêu hao</span>
              <p className="font-headline text-2xl font-extrabold text-[#007F7B] tm-num mt-1">{overview?.creditsUsedInRange ?? 0} Cr</p>
              <span className="text-[11px] text-[#64748B]">Theo sổ Credit Ledger</span>
            </div>
            <div className="rounded-[20px] border border-[#E2E8F0] bg-white p-4 shadow-xs">
              <span className="text-xs text-[#64748B]">Tổng Token AI</span>
              <p className="font-headline text-2xl font-extrabold text-[#102F43] tm-num mt-1">
                {(overview?.totalTokensInRange ?? 0).toLocaleString('vi-VN')}
              </p>
              <span className="text-[11px] text-[#64748B] tm-num">Ước tính: ${overview?.estimatedAiCostUsd ?? 0}</span>
            </div>
            <div className="rounded-[20px] border border-[#E2E8F0] bg-white p-4 shadow-xs">
              <span className="text-xs text-[#64748B]">Phiên khách ẩn danh ({days}d)</span>
              <p className="font-headline text-2xl font-extrabold text-[#102F43] tm-num mt-1">{overview?.anonymousSessionsInRange ?? 0}</p>
              <span className="text-[11px] text-[#64748B]">Không gom chung với tài khoản</span>
            </div>
          </section>

          {/* Charts */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <MiniBarChart title="Người dùng mới theo ngày" subtitle="Đăng ký tài khoản thực tế (14 ngày gần nhất)" data={series} valueKey="newUsers" colorClass="bg-[#0B253B]" />
            <MiniBarChart title="Tài khoản hoạt động theo ngày (DAU)" subtitle="Số tài khoản duy nhất có sự kiện" data={series} valueKey="activeUsers" colorClass="bg-[#007F7B]" />
            <MiniBarChart title="Lượt gọi AI theo ngày" subtitle="Tổng lượt gọi từ bảng ai_usage_logs" data={series} valueKey="aiCalls" colorClass="bg-[#00958C]" />
            <MiniBarChart title="Chuyến đi mới & Credits tiêu hao" subtitle="Số chuyến đi mới tạo theo ngày" data={series} valueKey="tripsCreated" colorClass="bg-[#14B8A6]" />
          </section>

          {/* Independent Step Funnel */}
          {funnel && (
            <section className="rounded-xl border border-border bg-surface p-6 shadow-sm flex flex-col gap-4">
              <div>
                <h2 className="font-headline text-base font-bold text-on-surface">
                  Thống kê người dùng duy nhất theo bước độc lập ({days} ngày)
                </h2>
                <p className="text-xs text-on-surface-muted mt-0.5">{funnel.definition}</p>
              </div>
              <div className="flex flex-col gap-2.5">
                {funnel.steps.map((step, idx) => {
                  const prevStep = idx > 0 ? funnel.steps[idx - 1] : null;
                  return (
                    <div key={step.stepKey} className="rounded-lg border border-border bg-background p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3 min-w-0">
                        <strong className="text-on-surface">{step.label}</strong>
                        <span className="font-mono font-bold text-primary">{step.uniqueCount} tài khoản duy nhất</span>
                      </div>
                      <div className="flex items-center gap-3 text-[11px] font-mono shrink-0">
                        <span className="text-success">
                          {prevStep
                            ? `Tỷ lệ so với bước trước (${step.uniqueCount}/${prevStep.uniqueCount}): ${prevStep.uniqueCount === 0 ? 'Chưa có mẫu số' : `${step.conversionFromPrevPct}%`}`
                            : 'Bước gốc (mẫu số khởi đầu)'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Feature Usage + Top Destinations + External Analytics Links */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="rounded-xl border border-border bg-surface p-5 shadow-sm flex flex-col gap-3">
              <h3 className="font-headline text-sm font-bold text-on-surface">Chức năng dùng nhiều nhất</h3>
              {(overview?.topFeatures || []).length === 0 ? (
                <p className="text-xs text-on-surface-muted">Chưa có sự kiện nghiệp vụ được ghi nhận.</p>
              ) : (
                <ul className="divide-y divide-border text-xs">
                  {overview.topFeatures.map(f => (
                    <li key={f.key} className="py-2 flex items-center justify-between">
                      <span className="font-mono text-on-surface">{f.key}</span>
                      <strong className="font-mono text-primary">{f.count}</strong>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-xl border border-border bg-surface p-5 shadow-sm flex flex-col gap-3">
              <h3 className="font-headline text-sm font-bold text-on-surface">Địa điểm được quan tâm nhất</h3>
              {(overview?.topDestinations || []).length === 0 ? (
                <p className="text-xs text-on-surface-muted">Chưa có lượt xem chi tiết địa điểm.</p>
              ) : (
                <ul className="divide-y divide-border text-xs">
                  {overview.topDestinations.map(d => (
                    <li key={d.key} className="py-2 flex items-center justify-between">
                      <span className="text-on-surface">{d.key}</span>
                      <strong className="font-mono text-primary">{d.count} lượt</strong>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-xl border border-border bg-surface p-5 shadow-sm flex flex-col gap-3 text-xs">
              <h3 className="font-headline text-sm font-bold text-on-surface">Nguồn truy cập, Thiết bị &amp; GA4</h3>
              <p className="text-on-surface-muted leading-relaxed">
                Số liệu trên trang này lấy trực tiếp từ <strong>PostgreSQL nội bộ</strong>, độc lập hoàn toàn với GA4. Trạng thái Google Analytics 4 hiện tại:{' '}
                <strong>{gaConfigured ? 'Đã cấu hình Measurement ID' : 'Chưa cấu hình (NEXT_PUBLIC_GA_ENABLED=false)'}</strong>.
              </p>
              <div className="flex flex-col gap-2 mt-auto pt-2">
                <a
                  href="https://vercel.com/dashboard"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-lg border border-border bg-background hover:border-primary text-primary font-label font-semibold text-center"
                >
                  Mở Vercel Web Analytics ↗
                </a>
                <a
                  href="https://analytics.google.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-lg border border-border bg-background hover:border-primary text-on-surface font-label font-semibold text-center"
                >
                  Mở Google Analytics 4 ↗
                </a>
              </div>
            </div>
          </section>
        </>
      )}
    </main>
  );
}

export default function AdminAnalyticsPage() {
  return (
    <ProtectedRoute requiredRole="ADMIN">
      <AdminLayout title="Phân tích & Thống kê">
        <AdminAnalyticsContent />
      </AdminLayout>
    </ProtectedRoute>
  );
}
