'use client';
import { useEffect, useState } from 'react';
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

  useEffect(() => {
    let active = true;
    const t = setTimeout(() => {
      setLoading(true);
      setError('');
      Promise.all([
        api(`/admin/analytics/overview?days=${days}`),
        api('/admin/analytics/active-users'),
        api(`/admin/analytics/user-growth?days=${days}`),
        api(`/admin/analytics/conversion-funnel?days=${days}`),
      ])
        .then(([ov, act, ser, fun]) => {
          if (!active) return;
          setOverview(ov?.data || null);
          setActiveUsers(act?.data || null);
          setSeries(Array.isArray(ser?.data) ? ser.data : []);
          setFunnel(fun?.data || null);
        })
        .catch(e => {
          if (active) setError(errorText(e));
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 0);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [days]);

  return (
    <main className="flex-1 w-full max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-gutter-lg flex flex-col gap-6 tm-fade-in">
      <section className="rounded-xl border border-border bg-surface p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-sm text-on-surface">Phân tích &amp; Thống kê (Real-Time Analytics)</h1>
          <p className="text-xs text-on-surface-muted mt-1">
            Số liệu tổng hợp trực tiếp từ PostgreSQL (Users, Active Heartbeat, Trips, AI Usage, Credit Ledger &amp; Product Events — không có KPI giả).
          </p>
        </div>
        <div className="inline-flex rounded-lg border border-border bg-background p-1 text-xs">
          {RANGE_OPTIONS.map(opt => (
            <button
              key={opt.days}
              type="button"
              onClick={() => setDays(opt.days)}
              className={`px-3 py-1.5 rounded-md font-label transition-colors ${
                days === opt.days ? 'bg-primary text-on-primary font-semibold' : 'text-on-surface-muted hover:text-on-surface'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </section>

      {error && (
        <div role="alert" className="rounded-xl border border-error bg-error-container p-4 text-xs text-on-error-container">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <div key={i} className="h-24 rounded-xl border border-border bg-surface animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          {/* Real-Time Active Users & Core KPIs */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
              <span className="text-xs text-on-surface-muted">Đang hoạt động (5 phút gần nhất)</span>
              <p className="font-mono text-headline-sm font-bold text-primary mt-1">{activeUsers?.onlineLast5Minutes ?? 0}</p>
              <span className="text-[11px] text-on-surface-muted">Tài khoản đăng nhập có heartbeat</span>
            </div>
            <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
              <span className="text-xs text-on-surface-muted">DAU / WAU / MAU</span>
              <p className="font-mono text-headline-sm font-bold text-on-surface mt-1">
                {activeUsers?.activeTodayDau ?? 0} / {activeUsers?.activeLast7DaysWau ?? 0} / {activeUsers?.activeLast30DaysMau ?? 0}
              </p>
              <span className="text-[11px] text-on-surface-muted">Phiên khách ẩn danh hôm nay: {activeUsers?.anonymousVisitorSessionsToday ?? 0}</span>
            </div>
            <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
              <span className="text-xs text-on-surface-muted">Tổng tài khoản / Mới hôm nay</span>
              <p className="font-mono text-headline-sm font-bold text-on-surface mt-1">
                {overview?.totalUsers ?? 0} / +{overview?.newUsersToday ?? 0}
              </p>
              <span className="text-[11px] text-on-surface-muted">Mới trong {days} ngày: +{overview?.newUsersInRange ?? 0}</span>
            </div>
            <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
              <span className="text-xs text-on-surface-muted">Tổng Chuyến đi / Mới ({days}d)</span>
              <p className="font-mono text-headline-sm font-bold text-on-surface mt-1">
                {overview?.totalTrips ?? 0} / +{overview?.newTripsInRange ?? 0}
              </p>
              <span className="text-[11px] text-on-surface-muted">Lịch trình AI đã tạo: {overview?.totalAiItineraries ?? 0}</span>
            </div>
            <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
              <span className="text-xs text-on-surface-muted">Lượt AI Thành công / Thất bại</span>
              <p className="font-mono text-headline-sm font-bold text-on-surface mt-1">
                {overview?.aiSuccessCount ?? 0} / {overview?.aiFailedCount ?? 0}
              </p>
              <span className="text-[11px] text-on-surface-muted">Trong {days} ngày gần nhất</span>
            </div>
            <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
              <span className="text-xs text-on-surface-muted">AI Credits đã tiêu hao</span>
              <p className="font-mono text-headline-sm font-bold text-primary mt-1">{overview?.creditsUsedInRange ?? 0} Cr</p>
              <span className="text-[11px] text-on-surface-muted">Theo sổ Credit Ledger</span>
            </div>
            <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
              <span className="text-xs text-on-surface-muted">Tổng Token AI</span>
              <p className="font-mono text-headline-sm font-bold text-on-surface mt-1">
                {(overview?.totalTokensInRange ?? 0).toLocaleString('vi-VN')}
              </p>
              <span className="text-[11px] text-on-surface-muted">Ước tính: ${overview?.estimatedAiCostUsd ?? 0}</span>
            </div>
            <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
              <span className="text-xs text-on-surface-muted">Phiên khách ẩn danh ({days}d)</span>
              <p className="font-mono text-headline-sm font-bold text-on-surface mt-1">{overview?.anonymousSessionsInRange ?? 0}</p>
              <span className="text-[11px] text-on-surface-muted">Không gom chung với tài khoản</span>
            </div>
          </section>

          {/* Charts */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <MiniBarChart title="Người dùng mới theo ngày" subtitle="Đăng ký tài khoản thực tế (14 ngày gần nhất)" data={series} valueKey="newUsers" colorClass="bg-primary" />
            <MiniBarChart title="Tài khoản hoạt động theo ngày (DAU)" subtitle="Số tài khoản duy nhất có sự kiện" data={series} valueKey="activeUsers" colorClass="bg-emerald-600" />
            <MiniBarChart title="Lượt gọi AI theo ngày" subtitle="Tổng lượt gọi từ bảng ai_usage_logs" data={series} valueKey="aiCalls" colorClass="bg-teal-600" />
            <MiniBarChart title="Chuyến đi mới & Credits tiêu hao" subtitle="Số chuyến đi mới tạo theo ngày" data={series} valueKey="tripsCreated" colorClass="bg-amber-600" />
          </section>

          {/* Conversion Funnel */}
          {funnel && (
            <section className="rounded-xl border border-border bg-surface p-6 shadow-sm flex flex-col gap-4">
              <div>
                <h2 className="font-headline text-base font-bold text-on-surface">Phễu chuyển đổi (Conversion Funnel — {days} ngày)</h2>
                <p className="text-xs text-on-surface-muted">{funnel.definition}</p>
              </div>
              <div className="flex flex-col gap-2.5">
                {funnel.steps.map(step => (
                  <div key={step.stepKey} className="rounded-lg border border-border bg-background p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-3 min-w-0">
                      <strong className="text-on-surface">{step.label}</strong>
                      <span className="font-mono font-bold text-primary">{step.uniqueCount} người dùng</span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] font-mono shrink-0">
                      <span className="text-success">Chuyển đổi: {step.conversionFromPrevPct}%</span>
                      <span className="text-on-surface-muted">Bỏ dở: {step.dropOffPct}%</span>
                    </div>
                  </div>
                ))}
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
              <h3 className="font-headline text-sm font-bold text-on-surface">Nguồn truy cập, Thiết bị &amp; Quốc gia</h3>
              <p className="text-on-surface-muted leading-relaxed">
                Dữ liệu thiết bị, trình duyệt, nguồn giới thiệu (referrer) và vị trí địa lý khách truy cập được thu thập trực tiếp bởi <strong>Vercel Web Analytics</strong> và <strong>Google Analytics 4</strong> (khi cấu hình `NEXT_PUBLIC_GA_MEASUREMENT_ID`). Hệ thống không giả lập số liệu này.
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
