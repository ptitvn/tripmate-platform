'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { checkSystemHealth } from '@/services/health.service';

const labels = {
  core: 'Trang chính',
  auth: 'Xác thực',
  user: 'Người dùng',
  trip: 'Chuyến đi',
  ai: 'AI Travel Planner',
  fin: 'Ngân sách',
  col: 'Cộng tác',
  check: 'Checklist',
  map: 'Bản đồ',
  exp: 'Khám phá',
  stay: 'Chỗ ở',
  com: 'Cộng đồng',
  pay: 'Thanh toán',
  adm: 'Quản trị',
  sys: 'Trạng thái',
  ui: 'Component',
  mob: 'Mobile Web',
  tab: 'Tablet Web',
  pub: 'Trang công khai',
};

const group = id => (/^\d/.test(id) ? 'core' : id.split('-')[0]);

export default function ScreenIndex({ screens }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [health, setHealth] = useState({ loading: true, ok: false, payload: null, error: '' });

  const runHealthCheck = useCallback(async () => {
    setHealth(prev => ({ ...prev, loading: true, error: '' }));
    try {
      const payload = await checkSystemHealth();
      setHealth({ loading: false, ok: Boolean(payload?.success), payload, error: '' });
    } catch (err) {
      setHealth({
        loading: false,
        ok: false,
        payload: null,
        error: err?.message || 'Không thể kết nối tới Backend API.',
      });
    }
  }, []);

  useEffect(() => {
    let active = true;
    checkSystemHealth()
      .then(payload => {
        if (active) setHealth({ loading: false, ok: Boolean(payload?.success), payload, error: '' });
      })
      .catch(err => {
        if (active) {
          setHealth({
            loading: false,
            ok: false,
            payload: null,
            error: err?.message || 'Không thể kết nối tới Backend API.',
          });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(
    () =>
      screens.filter(
        x =>
          (category === 'all' || group(x.id) === category) &&
          `${x.id} ${x.title} ${x.path}`.toLowerCase().includes(query.toLowerCase())
      ),
    [screens, query, category]
  );

  return (
    <main className="mx-auto max-w-6xl p-6 md:p-10 font-body text-on-background">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="font-label text-label-lg text-primary hover:underline">
          ← Về Trang chủ TripMate AI
        </Link>
        <span className="font-mono text-xs text-on-surface-muted">
          Proxy: Same-origin (/api/*)
        </span>
      </div>

      <h1 className="mt-4 font-headline text-headline-md text-on-surface">
        Danh mục giao diện TripMate AI (JavaScript + JSX)
      </h1>
      <p className="mt-1.5 text-body-md text-on-surface-muted">
        {screens.length} màn hình thiết kế được bảo toàn nguyên vẹn • {filtered.length} kết quả đang hiển thị.
      </p>

      <section className="mt-5 rounded-xl border border-border bg-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <span
            className={`mt-1 sm:mt-0 h-3 w-3 rounded-full shrink-0 ${
              health.loading ? 'bg-warning animate-pulse' : health.ok ? 'bg-success' : 'bg-error'
            }`}
            aria-hidden="true"
          />
          <div className="text-sm">
            <div className="font-label text-on-surface">
              Kết nối Backend Health Check (<code className="font-mono text-xs">GET /api/health</code> qua Next.js Proxy):{' '}
              {health.loading ? (
                <span className="text-on-surface-muted">Đang kiểm tra…</span>
              ) : health.ok ? (
                <span className="text-success">
                  {health.payload?.message || 'TripMate API is running'} ({health.payload?.status || health.payload?.data?.status}
                  {(health.payload?.databaseProduct || health.payload?.data?.databaseProduct)
                    ? ` • DB: ${health.payload?.databaseProduct || health.payload?.data?.databaseProduct}`
                    : ''}
                  )
                </span>
              ) : (
                <span className="text-error">Chưa kết nối ({health.error})</span>
              )}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={runHealthCheck}
          disabled={health.loading}
          className="px-3.5 py-2 rounded-md border border-border bg-background hover:border-primary font-label text-label-md text-on-surface shrink-0 disabled:opacity-50"
        >
          Kiểm tra lại API
        </button>
      </section>

      <div className="my-6 grid gap-3 sm:grid-cols-[1fr_240px]">
        <input
          className="rounded-md border border-border bg-surface px-3.5 py-2.5 text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Tìm mã (vd: 01, ai-p01, fin-06, sys-11), tên hoặc đường dẫn…"
        />
        <select
          className="rounded-md border border-border bg-surface px-3.5 py-2.5 text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20"
          value={category}
          onChange={e => setCategory(e.target.value)}
        >
          <option value="all">Tất cả nhóm ({screens.length})</option>
          {Object.entries(labels).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map(x => (
          <Link
            key={x.id}
            href={x.path}
            className="rounded-xl border border-border bg-surface p-4 transition-colors duration-state-change hover:border-primary"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="font-mono text-xs font-semibold uppercase text-primary">{x.id}</div>
              <span className="rounded-full bg-secondary px-2 py-0.5 font-label text-[11px] text-on-secondary">
                {labels[group(x.id)] || group(x.id)}
              </span>
            </div>
            <div className="mt-1.5 font-title text-title-md text-on-surface">{x.title}</div>
            <div className="mt-2 break-all font-mono text-xs text-on-surface-muted">{x.path}</div>
          </Link>
        ))}
      </div>

      {!filtered.length && (
        <p className="py-16 text-center text-on-surface-muted">Không có giao diện phù hợp với bộ lọc.</p>
      )}
    </main>
  );
}
