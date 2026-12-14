'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import WorkspaceLayout from '@/components/layouts/WorkspaceLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { errorText } from '@/lib/api';
import { deleteAiHistoryItem, listUnifiedAiHistory } from '@/services/ai-phase05.service';

const TYPES = [
  ['ALL', 'Tất cả'],
  ['OPTIONS', '3 phương án'],
  ['ITINERARY', 'Lịch trình chi tiết'],
  ['ACTIVITY_REPLACEMENT', 'Thay hoạt động'],
  ['DAY_REGENERATION', 'Tạo lại ngày'],
  ['AI_ADJUSTMENT', 'Điều chỉnh AI'],
];

function AiHistoryContent() {
  const [type, setType] = useState('ALL');
  const [search, setSearch] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [banner, setBanner] = useState('');

  useEffect(() => {
    let active = true;
    listUnifiedAiHistory({ type, q: search })
      .then(list => {
        if (active) setItems(Array.isArray(list) ? list : []);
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
  }, [type, search]);

  async function handleHide(generationId) {
    if (!window.confirm('Ẩn bản ghi này khỏi lịch sử? (Chuyến đi thực tế và sổ Credit không bị ảnh hưởng)')) return;
    setError('');
    try {
      await deleteAiHistoryItem(generationId);
      setItems(prev => prev.filter(it => it.id !== generationId));
      setBanner('Đã ẩn bản ghi khỏi lịch sử AI.');
    } catch (e) {
      setError(errorText(e));
    }
  }

  return (
    <main className="flex-1 w-full max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-gutter-lg flex flex-col gap-6">
      <section className="rounded-xl border border-border bg-surface p-gutter-lg shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-md text-on-surface">Lịch sử sử dụng AI</h1>
          <p className="text-sm text-on-surface-muted mt-0.5">
            Xem lại mọi kết quả AI đã lưu trong Database hoàn toàn miễn phí (0 Credit) mà không gọi lại LLM.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/ai-credits" className="px-3.5 py-2 rounded-lg border border-border text-xs font-label">Ví AI Credits</Link>
          <Link href="/ai-planner" className="px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-label font-semibold">Tạo lịch trình mới</Link>
        </div>
      </section>

      {banner && <div role="status" className="rounded-lg border border-success/40 bg-success-container p-3 text-xs text-on-success-container">{banner}</div>}
      {error && <div role="alert" className="rounded-lg border border-error bg-error-container p-3 text-xs text-on-error-container">{error}</div>}

      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {TYPES.map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setType(k)}
              className={`px-3 py-1.5 rounded-full text-xs border ${
                type === k ? 'border-primary bg-primary text-on-primary' : 'border-border bg-surface text-on-surface'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Tìm theo tên hoặc điểm đến…"
          className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs w-60"
        />
      </section>

      {loading ? (
        <div className="h-48 rounded-xl border border-border bg-surface animate-pulse" />
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface p-10 text-center text-xs text-on-surface-muted">
          Chưa có bản ghi lịch sử AI nào trong mục này.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {items.map(item => (
            <article key={`${item.operationType}-${item.id}`} className="rounded-xl border border-border bg-surface p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-mono">{item.operationType}</span>
                  <span className="px-2 py-0.5 rounded-full bg-background border border-border font-mono">{item.status}</span>
                  <span className="font-mono text-primary font-semibold">{item.creditCost} Cr</span>
                  <span className="text-on-surface-muted">{item.createdAt ? new Date(item.createdAt).toLocaleString('vi-VN') : ''}</span>
                </div>
                <h2 className="font-title text-base text-on-surface">{item.title}</h2>
                <p className="text-xs text-on-surface-muted">{item.summary}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0 text-xs">
                {item.itineraryId && (
                  <Link
                    href={`/ai-planner?itineraryId=${encodeURIComponent(item.itineraryId)}`}
                    className="px-3 py-1.5 rounded-md bg-primary text-on-primary font-label font-semibold"
                  >
                    Mở lịch trình AI (0 Cr)
                  </Link>
                )}
                {!item.itineraryId && item.generationId && (
                  <Link
                    href={`/ai-planner?generationId=${encodeURIComponent(item.generationId)}`}
                    className="px-3 py-1.5 rounded-md bg-primary text-on-primary font-label font-semibold"
                  >
                    Xem 3 phương án (0 Cr)
                  </Link>
                )}
                {item.linkedTripId && (
                  <Link
                    href={`/trips/${item.linkedTripId}`}
                    className="px-3 py-1.5 rounded-md border border-primary/50 text-primary font-label"
                  >
                    Mở Chuyến đi
                  </Link>
                )}
                {item.operationType === 'OPTIONS' && (
                  <button
                    type="button"
                    onClick={() => handleHide(item.id)}
                    className="px-2.5 py-1.5 rounded-md border border-error/40 text-error font-label"
                  >
                    Ẩn
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export default function AiHistoryPage() {
  return (
    <ProtectedRoute>
      <WorkspaceLayout title="Lịch sử AI">
        <AiHistoryContent />
      </WorkspaceLayout>
    </ProtectedRoute>
  );
}
