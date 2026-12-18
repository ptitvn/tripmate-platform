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

const TYPE_LABELS = {
  OPTIONS: '3 phương án',
  ITINERARY: 'Lịch trình chi tiết',
  ACTIVITY_REPLACEMENT: 'Thay hoạt động',
  DAY_REGENERATION: 'Tạo lại ngày',
  AI_ADJUSTMENT: 'Điều chỉnh AI',
};

const STATUS_LABELS = {
  COMPLETED: 'Hoàn tất',
  APPLIED: 'Đã áp dụng',
  SELECTED: 'Đã chọn',
  SAVED: 'Đã lưu',
  FAILED: 'Lỗi xử lý',
};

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
    <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6 tm-tab-panel">
      <section className="rounded-[24px] bg-[#103D35] text-white p-6 sm:p-8 shadow-[0_14px_38px_-16px_rgba(16,61,53,0.4)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#E5C992]">
            Mở lại miễn phí • 0 AI Credit
          </span>
          <h1 className="font-headline text-2xl sm:text-3xl font-extrabold text-white mt-1">Lịch sử AI Travel Planner</h1>
          <p className="text-xs sm:text-sm text-white/80 mt-1 max-w-2xl">
            Xem lại mọi phương án và lịch trình chi tiết đã lưu hoàn toàn miễn phí mà không gọi lại AI.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Link
            href="/app/billing/credits"
            className="px-4 py-2.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-label font-semibold transition-colors"
          >
            Ví AI Credits
          </Link>
          <Link
            href="/app/ai-planner"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#087F73] hover:bg-[#06665D] text-white text-xs font-label font-semibold shadow-sm transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">auto_awesome</span>
            <span>Tạo lịch trình mới</span>
          </Link>
        </div>
      </section>

      {banner && (
        <div role="status" className="rounded-xl border border-[#087F73]/30 bg-[#DCEDE5]/60 p-3.5 text-xs text-[#103D35] font-medium">
          {banner}
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-xl border border-error bg-error-container p-3.5 text-xs text-on-error-container">
          {error}
        </div>
      )}

      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {TYPES.map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setType(k)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-label font-semibold border transition-colors ${
                type === k
                  ? 'border-[#103D35] bg-[#103D35] text-white'
                  : 'border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#087F73] hover:text-[#142D29]'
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
          className="rounded-full border border-[#E2E8F0] bg-white px-4 py-2 text-xs text-[#142D29] w-full lg:w-64 focus:border-[#087F73]"
        />
      </section>

      {loading ? (
        <div className="flex flex-col gap-3">
          {[0, 1, 2].map(i => (
            <div key={i} className="h-24 rounded-2xl border border-[#E2E8F0] bg-white animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-[22px] border border-dashed border-[#E2E8F0] bg-white p-12 text-center flex flex-col items-center gap-3">
          <span className="w-12 h-12 rounded-2xl bg-[#F8F7F3] text-[#64748B] flex items-center justify-center">
            <span className="material-symbols-outlined text-[26px]">history</span>
          </span>
          <p className="font-headline text-sm font-bold text-[#142D29]">Chưa có bản ghi lịch sử AI nào trong mục này</p>
          <p className="text-xs text-[#64748B]">Bắt đầu một hành trình mới với TripMate AI để kết quả tự động lưu tại đây.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3.5">
          {items.map(item => (
            <article
              key={`${item.operationType}-${item.id}`}
              className="rounded-[20px] border border-[#E2E8F0] bg-white p-5 shadow-[0_6px_22px_-12px_rgba(16,61,53,0.08)] hover:border-[#087F73]/50 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex flex-col gap-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#DCEDE5] text-[#103D35] font-label font-semibold">
                    {TYPE_LABELS[item.operationType] || item.operationType}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F8F7F3] border border-[#E2E8F0] text-[#64748B] font-label">
                    {STATUS_LABELS[item.status] || item.status}
                  </span>
                  <span className="tm-num text-[#087F73] font-bold">{item.creditCost} Credits</span>
                  <span className="text-[#64748B] tm-num">
                    {item.createdAt ? new Date(item.createdAt).toLocaleString('vi-VN') : ''}
                  </span>
                </div>
                <h2 className="font-headline text-base font-bold text-[#142D29]">{item.title}</h2>
                <p className="text-xs text-[#64748B] line-clamp-2">{item.summary}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0 text-xs">
                {item.itineraryId && (
                  <Link
                    href={`/app/ai-planner?itineraryId=${encodeURIComponent(item.itineraryId)}`}
                    className="px-4 py-2 rounded-full bg-[#103D35] hover:bg-[#087F73] text-white font-label font-semibold transition-colors"
                  >
                    Mở lịch trình AI (0 Cr)
                  </Link>
                )}
                {!item.itineraryId && item.generationId && (
                  <Link
                    href={`/app/ai-planner?generationId=${encodeURIComponent(item.generationId)}`}
                    className="px-4 py-2 rounded-full bg-[#103D35] hover:bg-[#087F73] text-white font-label font-semibold transition-colors"
                  >
                    Xem 3 phương án (0 Cr)
                  </Link>
                )}
                {item.linkedTripId && (
                  <Link
                    href={`/app/trips/${item.linkedTripId}`}
                    className="px-4 py-2 rounded-full border border-[#087F73] text-[#087F73] hover:bg-[#DCEDE5]/40 font-label font-semibold transition-colors"
                  >
                    Mở Chuyến đi
                  </Link>
                )}
                {item.operationType === 'OPTIONS' && (
                  <button
                    type="button"
                    onClick={() => handleHide(item.id)}
                    className="px-3 py-2 rounded-full border border-error/40 text-error hover:bg-error-container font-label font-semibold transition-colors"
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
