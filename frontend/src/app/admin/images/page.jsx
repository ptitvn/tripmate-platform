'use client';
import { useEffect, useState } from 'react';
import AdminLayout from '@/components/layouts/AdminLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import TravelImage from '@/components/ui/TravelImage';
import { DESTINATION_IMAGE_MANIFEST } from '@/lib/travel-images';
import { api, errorText } from '@/lib/api';

function AdminImagesContent() {
  const [dbImages, setDbImages] = useState([]);
  const [filterProvince, setFilterProvince] = useState('ALL');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api('/admin/destinations/images')
      .then(res => setDbImages(Array.isArray(res?.data) ? res.data : []))
      .catch(() => {});
  }, []);

  async function handleVerify(imageId, status) {
    setError('');
    setNotice('');
    try {
      const res = await api(`/admin/destinations/images/${imageId}/verify`, {
        method: 'PATCH',
        body: JSON.stringify({ verificationStatus: status }),
      });
      const updated = res?.data;
      if (updated) {
        setDbImages(prev => prev.map(x => (x.id === updated.id ? updated : x)));
        setNotice(`Đã cập nhật trạng thái xác minh ảnh #${imageId} → ${status}`);
      }
    } catch (e) {
      setError(errorText(e));
    }
  }

  const provinces = [...new Set(DESTINATION_IMAGE_MANIFEST.map(x => x.province))];
  const hashCounts = new Map();
  for (const item of DESTINATION_IMAGE_MANIFEST) {
    if (item.sha256) hashCounts.set(item.sha256, (hashCounts.get(item.sha256) || 0) + 1);
  }
  const duplicateCount = [...hashCounts.values()].filter(c => c > 1).length;

  const filtered =
    filterProvince === 'ALL'
      ? DESTINATION_IMAGE_MANIFEST
      : DESTINATION_IMAGE_MANIFEST.filter(x => x.province === filterProvince);

  return (
    <main className="flex-1 w-full max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-gutter-lg flex flex-col gap-6">
      <section className="rounded-xl border border-border bg-surface p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-sm text-on-surface">
            Kiểm duyệt hình ảnh địa điểm (Contact Sheet — 35 địa điểm)
          </h1>
          <p className="text-xs text-on-surface-muted mt-1">
            Mỗi địa điểm sở hữu 1 file WebP cục bộ từ Wikimedia Commons kèm tác giả, giấy phép và mã SHA-256 duy nhất.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="px-3 py-1 rounded-full bg-secondary text-primary font-mono font-semibold">
            {DESTINATION_IMAGE_MANIFEST.filter(x => x.localUrl).length}/{DESTINATION_IMAGE_MANIFEST.length} có ảnh
          </span>
          <span className="px-3 py-1 rounded-full bg-background border border-border font-mono">
            Trùng SHA-256: {duplicateCount}
          </span>
          <select
            value={filterProvince}
            onChange={e => setFilterProvince(e.target.value)}
            className="rounded-lg border border-border bg-background px-3 py-1.5"
          >
            <option value="ALL">Tất cả tỉnh thành ({provinces.length})</option>
            {provinces.map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
      </section>

      {notice && <div role="status" className="rounded-lg border border-primary/40 bg-secondary/60 px-4 py-2.5 text-xs">{notice}</div>}
      {error && <div role="alert" className="rounded-lg border border-error bg-error-container px-4 py-2.5 text-xs text-on-error-container">{error}</div>}

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(item => {
          const dbRec = dbImages.find(img => img.imageUrl === item.localUrl);
          return (
            <article key={item.slug} className="rounded-xl border border-border bg-surface overflow-hidden shadow-sm flex flex-col">
              <TravelImage slug={item.slug} name={item.name} aspectClass="aspect-[16/10]" showAttribution />
              <div className="p-4 flex flex-col gap-1.5 text-xs flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-secondary text-primary font-label text-[11px]">{item.province}</span>
                  <span className="font-mono text-[10px] text-on-surface-muted">{dbRec?.verificationStatus || item.verificationStatus}</span>
                </div>
                <strong className="font-headline text-sm text-on-surface">{item.name}</strong>
                <p className="text-[11px] text-on-surface-muted truncate" title={item.commonsTitle}>
                  File: {item.commonsTitle || 'Chưa có'}
                </p>
                <p className="text-[11px] text-on-surface-muted truncate">Tác giả: {item.author || '—'}</p>
                <p className="text-[11px] text-on-surface-muted">
                  Giấy phép: <strong>{item.license || '—'}</strong> • {item.width}×{item.height} ({Math.round((item.bytes || 0) / 1024)} KB)
                </p>
                <div className="mt-auto pt-2.5 border-t border-border flex items-center justify-between gap-2">
                  {item.sourceUrl ? (
                    <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-primary font-label hover:underline">
                      Nguồn Commons ↗
                    </a>
                  ) : (
                    <span className="text-on-surface-muted">Chưa có nguồn</span>
                  )}
                  {dbRec && (
                    <button
                      type="button"
                      onClick={() => handleVerify(dbRec.id, 'VERIFIED')}
                      className="px-2.5 py-1 rounded bg-primary text-on-primary text-[11px] font-label"
                    >
                      Đánh dấu VERIFIED
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </main>
  );
}

export default function AdminImagesPage() {
  return (
    <ProtectedRoute requiredRole="ADMIN">
      <AdminLayout title="Quản lý ảnh địa điểm">
        <AdminImagesContent />
      </AdminLayout>
    </ProtectedRoute>
  );
}
