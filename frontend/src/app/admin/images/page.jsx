'use client';
import { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import AdminLayout from '@/components/layouts/AdminLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import MediaReplaceModal from '@/components/admin/MediaReplaceModal';
import TravelImage from '@/components/ui/TravelImage';
import { api, errorText } from '@/lib/api';
import { sanitizeAdminReturnTo } from '@/lib/admin-navigation';
import {
  formatFileSize,
  getImageSourceLabel,
  getImageStatusLabel,
} from '@/lib/travel-images';

const STATUS_BADGE = {
  VERIFIED: 'bg-[#E6F7F7] text-[#0B253B] border-[#007F7B]/25',
  PENDING: 'bg-amber-50 text-amber-800 border-amber-200',
  IMPORTED_CANDIDATE: 'bg-amber-50 text-amber-800 border-amber-200',
  CANDIDATE_IMPORTED: 'bg-amber-50 text-amber-800 border-amber-200',
  REJECTED: 'bg-red-50 text-red-700 border-red-200',
  BROKEN: 'bg-red-50 text-red-700 border-red-200',
  MISSING: 'bg-slate-100 text-slate-600 border-slate-200',
};

function AdminImagesContent() {
  const searchParams = useSearchParams();
  const destinationIdParam = searchParams.get('destinationId');
  const rawReturnTo = searchParams.get('returnTo') || '';
  const safeReturnTo = sanitizeAdminReturnTo(rawReturnTo);

  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Filters & view state
  const [q, setQ] = useState('');
  const [province, setProvince] = useState('ALL');
  const [category, setCategory] = useState('ALL');
  const [status, setStatus] = useState('ALL');
  const [source, setSource] = useState('ALL');
  const [missingOnly, setMissingOnly] = useState(false);
  const [sort, setSort] = useState('updated_desc');
  const [viewMode, setViewMode] = useState('grid');
  const [page, setPage] = useState(0);
  const pageSize = 18;

  // Modal state
  const [modalDest, setModalDest] = useState(null);
  const [modalTab, setModalTab] = useState('upload');
  const [lightboxDest, setLightboxDest] = useState(null);

  const loadOverview = useCallback(async (opts = {}) => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({
        page: String(opts.page ?? page),
        size: String(pageSize),
        sort: opts.sort ?? sort,
        missingOnly: String(opts.missingOnly ?? missingOnly),
      });
      const qVal = (opts.q ?? q).trim();
      if (destinationIdParam && /^\d+$/.test(destinationIdParam)) {
        params.set('destinationId', destinationIdParam);
      }
      if (qVal) params.set('q', qVal);
      if ((opts.province ?? province) !== 'ALL') params.set('province', opts.province ?? province);
      if ((opts.category ?? category) !== 'ALL') params.set('category', opts.category ?? category);
      if ((opts.status ?? status) !== 'ALL') params.set('status', opts.status ?? status);
      if ((opts.source ?? source) !== 'ALL') params.set('source', opts.source ?? source);

      const res = await api(`/admin/destinations/images/overview?${params.toString()}`);
      setOverview(res?.data || null);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setLoading(false);
    }
  }, [page, sort, missingOnly, q, province, category, status, source, destinationIdParam]);

  useEffect(() => {
    const id = setTimeout(() => {
      loadOverview();
    }, 120);
    return () => clearTimeout(id);
  }, [loadOverview]);

  function openModal(destCard, tab = 'upload') {
    setModalDest(destCard);
    setModalTab(tab);
  }

  async function quickVerify(destCard) {
    if (!destCard.activeCoverImageId) return;
    setError('');
    try {
      await api(`/admin/destinations/images/${destCard.activeCoverImageId}/verify`, {
        method: 'PATCH',
        body: JSON.stringify({ verificationStatus: 'VERIFIED' }),
      });
      setNotice(`Đã xác minh ảnh bìa của "${destCard.name}".`);
      loadOverview();
    } catch (err) {
      setError(errorText(err));
    }
  }

  async function quickDeleteCover(destCard) {
    if (!destCard.activeCoverImageId) return;
    if (!window.confirm(`Đưa ảnh bìa hiện tại của "${destCard.name}" vào lưu trữ? (Có thể khôi phục trong mục Thư viện.)`)) return;
    setError('');
    try {
      await api(`/admin/destinations/images/${destCard.activeCoverImageId}`, { method: 'DELETE' });
      setNotice(`Đã chuyển ảnh bìa của "${destCard.name}" vào lưu trữ.`);
      loadOverview();
    } catch (err) {
      setError(errorText(err));
    }
  }

  const stats = overview?.stats;
  const items = overview?.items || [];
  const provinces = overview?.provinces || [];
  const categories = overview?.categories || [];

  return (
    <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-5">
      {/* Header */}
      {safeReturnTo && (
        <div className="rounded-xl border border-[#007F7B]/25 bg-[#E6F7F7]/50 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#0B253B]">
          <span>
            Đang lọc theo địa điểm <strong>#{destinationIdParam || '—'}</strong> từ Quản lý địa điểm.
          </span>
          <div className="flex items-center gap-2">
            <Link
              href={safeReturnTo}
              className="inline-flex items-center gap-1 rounded-lg bg-[#0B253B] px-3 py-1.5 font-semibold text-white hover:bg-[#007F7B]"
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">arrow_back</span>
              <span>Quay lại Quản lý địa điểm</span>
            </Link>
          </div>
        </div>
      )}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#007F7B]">
            Kho phương tiện · Dữ liệu từ PostgreSQL
          </span>
          <h1 className="font-headline text-xl sm:text-2xl font-extrabold text-[#102F43] mt-0.5">
            Quản lý hình ảnh địa điểm
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            Tải ảnh lên trực tiếp từ máy tính, tìm ảnh Wikimedia Commons có giấy phép mở và quản lý thư viện đa ảnh cho từng địa điểm.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={items.length === 0}
            onClick={() => items[0] && openModal(items[0], 'upload')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B253B] hover:bg-[#007F7B] text-white text-xs font-label font-semibold disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">cloud_upload</span>
            <span>Tải ảnh lên</span>
          </button>
          <button
            type="button"
            onClick={() => loadOverview()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] hover:border-[#007F7B] text-[#102F43] text-xs font-label font-semibold"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">refresh</span>
            <span>Làm mới dữ liệu</span>
          </button>
        </div>
      </section>

      {/* Real-Data KPI Row */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Tổng địa điểm', val: stats ? stats.totalDestinations : '—', tone: 'text-[#102F43]' },
          { label: 'Tổng hình ảnh', val: stats ? stats.activeImages : '—', tone: 'text-[#0B253B]' },
          { label: 'Chưa có ảnh', val: stats ? stats.destinationsMissingCover : '—', tone: stats?.destinationsMissingCover > 0 ? 'text-amber-700' : 'text-[#007F7B]' },
          { label: 'Ảnh lỗi / từ chối', val: stats ? stats.brokenOrRejectedImages : '—', tone: stats?.brokenOrRejectedImages > 0 ? 'text-red-700' : 'text-[#64748B]' },
          { label: 'Chờ kiểm duyệt', val: stats ? stats.pendingImages : '—', tone: stats?.pendingImages > 0 ? 'text-amber-700' : 'text-[#64748B]' },
          { label: 'Dung lượng lưu trữ', val: stats ? formatFileSize(stats.storageBytes) : '—', tone: 'text-[#0B253B]' },
        ].map(kpi => (
          <div key={kpi.label} className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 shadow-xs">
            <p className="text-[11px] font-label text-[#64748B]">{kpi.label}</p>
            <p className={`font-headline text-xl font-extrabold mt-0.5 tm-num ${kpi.tone}`}>{kpi.val}</p>
          </div>
        ))}
      </section>

      {notice && (
        <div role="status" className="rounded-xl border border-[#007F7B]/30 bg-[#E6F7F7]/60 px-4 py-2.5 text-xs text-[#0B253B] flex items-center justify-between gap-2">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice('')} className="font-bold">×</button>
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700 flex items-center justify-between gap-2">
          <span>{error}</span>
          <button type="button" onClick={() => setError('')} className="font-bold">×</button>
        </div>
      )}

      {/* Filter Bar */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs flex flex-col gap-3 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
          <input
            value={q}
            onChange={e => { setQ(e.target.value); setPage(0); }}
            placeholder="Tìm theo tên địa điểm…"
            className="lg:col-span-2 rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2 text-xs"
          />
          <select value={province} onChange={e => { setProvince(e.target.value); setPage(0); }} className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3 py-2">
            <option value="ALL">Tất cả tỉnh thành</option>
            {provinces.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          <select value={category} onChange={e => { setCategory(e.target.value); setPage(0); }} className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3 py-2">
            <option value="ALL">Tất cả danh mục</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={status} onChange={e => { setStatus(e.target.value); setPage(0); }} className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3 py-2">
            <option value="ALL">Mọi trạng thái</option>
            <option value="VERIFIED">Đã xác minh</option>
            <option value="PENDING">Chờ kiểm duyệt</option>
            <option value="REJECTED">Bị từ chối / Lỗi</option>
            <option value="MISSING">Chưa có ảnh</option>
          </select>
          <select value={source} onChange={e => { setSource(e.target.value); setPage(0); }} className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3 py-2">
            <option value="ALL">Mọi nguồn ảnh</option>
            <option value="UPLOAD">Tải lên nội bộ</option>
            <option value="WIKIMEDIA">Wikimedia Commons</option>
            <option value="SEED">Kho ảnh cục bộ</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E2E8F0]">
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-1.5 font-medium text-[#102F43] cursor-pointer">
              <input type="checkbox" checked={missingOnly} onChange={e => { setMissingOnly(e.target.checked); setPage(0); }} />
              <span>Chỉ địa điểm chưa có ảnh</span>
            </label>
            <select value={sort} onChange={e => { setSort(e.target.value); setPage(0); }} className="rounded-lg border border-[#E2E8F0] bg-[#F8F7F3] px-2.5 py-1.5">
              <option value="updated_desc">Mới cập nhật nhất</option>
              <option value="name_asc">Tên A → Z</option>
              <option value="province">Theo tỉnh thành</option>
              <option value="count_desc">Nhiều ảnh nhất</option>
            </select>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[#64748B] mr-1">Hiển thị {overview?.totalItems ?? 0} địa điểm</span>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`px-2.5 py-1.5 rounded-lg border font-semibold ${viewMode === 'grid' ? 'bg-[#0B253B] text-white border-[#0B253B]' : 'bg-white border-[#E2E8F0]'}`}
            >
              Lưới
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`px-2.5 py-1.5 rounded-lg border font-semibold ${viewMode === 'list' ? 'bg-[#0B253B] text-white border-[#0B253B]' : 'bg-white border-[#E2E8F0]'}`}
            >
              Danh sách
            </button>
          </div>
        </div>
      </section>

      {/* Content Grid / List */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-72 rounded-2xl border border-[#E2E8F0] bg-white animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center text-sm text-[#64748B]">
          Không tìm thấy địa điểm nào khớp bộ lọc hiện tại.
        </div>
      ) : viewMode === 'grid' ? (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map(card => (
            <article key={card.destinationId} className="rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden shadow-xs hover:border-[#007F7B]/50 transition-colors flex flex-col">
              <div className="relative cursor-pointer" onClick={() => setLightboxDest(card)}>
                <TravelImage
                  slug={card.slug}
                  province={card.province}
                  name={card.name}
                  imageUrl={card.coverImageUrl}
                  license={card.activeLicense}
                  aspectClass="aspect-[16/10]"
                />
                <span className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full border text-[10px] font-semibold backdrop-blur-sm ${STATUS_BADGE[card.activeImageStatus] || 'bg-white/90 text-[#102F43] border-white'}`}>
                  {getImageStatusLabel(card.activeImageStatus)}
                </span>
                <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-black/60 text-white text-[10px] font-semibold tm-num">
                  {card.imageCount} ảnh
                </span>
              </div>

              <div className="p-4 flex flex-col gap-2 text-xs flex-1">
                <div>
                  <span className="text-[11px] font-semibold text-[#007F7B]">{card.province} · #{card.destinationId}</span>
                  <h3 className="font-headline text-sm font-bold text-[#102F43] line-clamp-1">{card.name}</h3>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-[#64748B]">
                  <span>{getImageSourceLabel(card.activeSourceType, card.coverImageUrl)}</span>
                  <span className="font-mono">{card.updatedAt ? new Date(card.updatedAt).toLocaleDateString('vi-VN') : '—'}</span>
                </div>
                <div className="mt-auto pt-2.5 border-t border-[#E2E8F0] flex flex-wrap gap-1.5">
                  <button type="button" onClick={() => openModal(card, 'upload')} className="flex-1 min-w-[92px] py-1.5 px-2.5 rounded-lg bg-[#0B253B] hover:bg-[#007F7B] text-white font-semibold">
                    Thay ảnh
                  </button>
                  <button type="button" onClick={() => openModal(card, 'gallery')} className="py-1.5 px-2.5 rounded-lg border border-[#E2E8F0] bg-[#F8F7F3] hover:border-[#007F7B] text-[#102F43] font-semibold">
                    Thư viện
                  </button>
                  <button type="button" onClick={() => setLightboxDest(card)} className="py-1.5 px-2 rounded-lg border border-[#E2E8F0] bg-white text-[#64748B]" title="Xem ảnh">
                    Xem
                  </button>
                  {card.activeCoverImageId && (
                    <>
                      <button type="button" onClick={() => quickVerify(card)} className="py-1.5 px-2 rounded-lg border border-[#007F7B]/30 bg-white text-[#007F7B]" title="Kiểm duyệt">
                        Duyệt
                      </button>
                      <button type="button" onClick={() => quickDeleteCover(card)} className="py-1.5 px-2 rounded-lg border border-red-200 bg-white text-red-700" title="Xóa mềm ảnh bìa">
                        Xóa
                      </button>
                    </>
                  )}
                </div>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <section className="rounded-2xl border border-[#E2E8F0] bg-white overflow-x-auto shadow-xs">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F8F7F3] border-b border-[#E2E8F0] text-[#64748B]">
              <tr>
                <th className="p-3">Địa điểm</th>
                <th className="p-3">Tỉnh thành</th>
                <th className="p-3">Nguồn ảnh</th>
                <th className="p-3">Trạng thái</th>
                <th className="p-3">Số ảnh</th>
                <th className="p-3">Cập nhật</th>
                <th className="p-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {items.map(card => (
                <tr key={card.destinationId} className="hover:bg-[#F8F7F3]/60">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-11 rounded-lg overflow-hidden shrink-0 cursor-pointer" onClick={() => setLightboxDest(card)}>
                        <TravelImage slug={card.slug} name={card.name} imageUrl={card.coverImageUrl} aspectClass="w-full h-full" hoverZoom={false} />
                      </div>
                      <span className="font-semibold text-[#102F43]">{card.name}</span>
                    </div>
                  </td>
                  <td className="p-3 text-[#64748B]">{card.province}</td>
                  <td className="p-3 text-[#64748B]">{getImageSourceLabel(card.activeSourceType, card.coverImageUrl)}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded-full border text-[10px] font-semibold ${STATUS_BADGE[card.activeImageStatus] || 'bg-slate-100'}`}>
                      {getImageStatusLabel(card.activeImageStatus)}
                    </span>
                  </td>
                  <td className="p-3 tm-num">{card.imageCount}</td>
                  <td className="p-3 font-mono text-[#64748B]">{card.updatedAt ? new Date(card.updatedAt).toLocaleDateString('vi-VN') : '—'}</td>
                  <td className="p-3">
                    <div className="flex justify-end gap-1.5">
                      <button type="button" onClick={() => openModal(card, 'upload')} className="px-2.5 py-1 rounded-lg bg-[#0B253B] text-white font-semibold">Thay ảnh</button>
                      <button type="button" onClick={() => openModal(card, 'gallery')} className="px-2.5 py-1 rounded-lg border border-[#E2E8F0] bg-white font-semibold">Thư viện</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* Pagination */}
      {overview && overview.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 text-xs pt-2">
          <button
            type="button"
            disabled={page <= 0}
            onClick={() => setPage(p => Math.max(0, p - 1))}
            className="px-3.5 py-1.5 rounded-lg border border-[#E2E8F0] bg-white disabled:opacity-40"
          >
            ← Trang trước
          </button>
          <span className="font-mono text-[#64748B]">Trang {page + 1} / {overview.totalPages}</span>
          <button
            type="button"
            disabled={page + 1 >= overview.totalPages}
            onClick={() => setPage(p => p + 1)}
            className="px-3.5 py-1.5 rounded-lg border border-[#E2E8F0] bg-white disabled:opacity-40"
          >
            Trang sau →
          </button>
        </div>
      )}

      {/* Replace / Upload / Wikimedia / Gallery Modal */}
      {modalDest && (
        <MediaReplaceModal
          destination={modalDest}
          initialTab={modalTab}
          onClose={() => setModalDest(null)}
          onSaved={() => {
            loadOverview();
          }}
        />
      )}

      {/* Simple Preview Lightbox */}
      {lightboxDest && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setLightboxDest(null)}
        >
          <div className="max-w-3xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl" onClick={e => e.stopPropagation()}>
            <TravelImage
              slug={lightboxDest.slug}
              name={lightboxDest.name}
              imageUrl={lightboxDest.coverImageUrl}
              aspectClass="aspect-[16/10] max-h-[70vh] w-full"
              hoverZoom={false}
            />
            <div className="p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <p className="font-headline font-bold text-sm text-[#102F43]">{lightboxDest.name}</p>
                <p className="text-[#64748B]">
                  {getImageSourceLabel(lightboxDest.activeSourceType, lightboxDest.coverImageUrl)} · {lightboxDest.activeLicense || '—'} · {getImageStatusLabel(lightboxDest.activeImageStatus)}
                </p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => { const d = lightboxDest; setLightboxDest(null); openModal(d, 'upload'); }} className="px-3.5 py-1.5 rounded-lg bg-[#0B253B] text-white font-semibold">
                  Thay ảnh
                </button>
                <button type="button" onClick={() => setLightboxDest(null)} className="px-3.5 py-1.5 rounded-lg border border-[#E2E8F0] bg-white">
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default function AdminImagesPage() {
  return (
    <ProtectedRoute requiredRole="ADMIN">
      <AdminLayout title="Quản lý hình ảnh">
        <Suspense fallback={<div className="p-6 text-xs text-[#64748B]">Đang tải kho hình ảnh...</div>}>
          <AdminImagesContent />
        </Suspense>
      </AdminLayout>
    </ProtectedRoute>
  );
}
