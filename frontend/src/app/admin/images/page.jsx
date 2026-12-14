'use client';
import { useEffect, useState } from 'react';
import AdminLayout from '@/components/layouts/AdminLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import TravelImage from '@/components/ui/TravelImage';
import { DESTINATION_IMAGE_MANIFEST } from '@/lib/travel-images';
import { api, errorText } from '@/lib/api';

function AdminImagesContent() {
  const [dbImages, setDbImages] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [filterProvince, setFilterProvince] = useState('ALL');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  // Wikimedia Commons Candidate Finder for new/existing destinations
  const [selectedDestId, setSelectedDestId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [candidates, setCandidates] = useState([]);
  const [searching, setSearching] = useState(false);
  const [savingUrl, setSavingUrl] = useState('');

  useEffect(() => {
    Promise.all([
      api('/admin/destinations/images').catch(() => ({ data: [] })),
      api('/destinations?size=100').catch(() => ({ data: { items: [] } })),
    ]).then(([imgRes, destRes]) => {
      setDbImages(Array.isArray(imgRes?.data) ? imgRes.data : []);
      const list = destRes?.data?.items || [];
      setDestinations(list);
      if (list.length > 0) {
        setSelectedDestId(String(list[0].id));
        setSearchQuery(`${list[0].name} ${list[0].province}`);
      }
    });
  }, []);

  async function handleSearchCandidates(e) {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    setError('');
    setNotice('');
    try {
      const res = await api(`/admin/destinations/images/candidates?q=${encodeURIComponent(searchQuery.trim())}&limit=8`);
      setCandidates(Array.isArray(res?.data) ? res.data : []);
      if (!res?.data?.length) {
        setNotice('Không tìm thấy ảnh ứng viên Wikimedia có giấy phép mở phù hợp. Hãy thử tên tiếng Anh ngắn gọn hơn.');
      }
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSearching(false);
    }
  }

  async function handleSelectCandidate(cand) {
    if (!selectedDestId) {
      setError('Vui lòng chọn địa điểm cần gán ảnh.');
      return;
    }
    setSavingUrl(cand.previewUrl);
    setError('');
    setNotice('');
    try {
      const res = await api(`/admin/destinations/images/${encodeURIComponent(selectedDestId)}/select`, {
        method: 'POST',
        body: JSON.stringify({
          imageUrl: cand.previewUrl,
          sourceUrl: cand.sourceUrl,
          author: cand.author,
          license: cand.license,
          licenseUrl: cand.licenseUrl,
          attribution: cand.attribution,
          imageHash: cand.sha1,
          width: cand.width,
          height: cand.height,
        }),
      });
      if (res?.data) {
        setDbImages(prev => [res.data, ...prev]);
        setNotice(`Đã chọn và đánh dấu VERIFIED ảnh Wikimedia (${cand.license}) cho địa điểm #${selectedDestId}.`);
      }
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSavingUrl('');
    }
  }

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
            Kiểm duyệt & Tìm ảnh địa điểm (Wikimedia Commons — 35 địa điểm)
          </h1>
          <p className="text-xs text-on-surface-muted mt-1">
            Mỗi địa điểm sở hữu 1 file WebP cục bộ từ Wikimedia Commons kèm tác giả, giấy phép mở và SHA-256 duy nhất. Admin có thể tìm ảnh ứng viên mới khi thêm địa điểm.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="px-3 py-1 rounded-full bg-secondary text-primary font-mono font-semibold">
            {DESTINATION_IMAGE_MANIFEST.filter(x => x.localUrl).length}/{DESTINATION_IMAGE_MANIFEST.length} WebP cục bộ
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

      {/* Live Wikimedia Commons Candidate Finder for Admin */}
      <section className="rounded-xl border border-border bg-surface p-5 shadow-sm flex flex-col gap-4">
        <div>
          <h2 className="font-headline text-base font-bold text-on-surface">
            Tìm ảnh ứng viên Wikimedia Commons (Miễn phí • Không cần API Key)
          </h2>
          <p className="text-xs text-on-surface-muted">
            Dùng khi Admin thêm địa điểm mới hoặc muốn thay đổi ảnh đại diện. Hệ thống tự động lọc giấy phép mở (CC0 / Public Domain / CC BY / CC BY-SA).
          </p>
        </div>

        <form onSubmit={handleSearchCandidates} className="grid grid-cols-1 md:grid-cols-12 gap-2.5 text-xs">
          <select
            value={selectedDestId}
            onChange={e => {
              setSelectedDestId(e.target.value);
              const found = destinations.find(d => String(d.id) === e.target.value);
              if (found) setSearchQuery(`${found.name} ${found.province}`);
            }}
            className="md:col-span-4 rounded-lg border border-border bg-background px-3 py-2"
          >
            {destinations.map(d => (
              <option key={d.id} value={d.id}>
                #{d.id} — {d.name} ({d.province})
              </option>
            ))}
          </select>
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Nhập tên địa danh (VD: Thien Mu Pagoda Hue, Hoan Kiem Lake)…"
            className="md:col-span-6 rounded-lg border border-border bg-background px-3 py-2"
          />
          <button
            type="submit"
            disabled={searching}
            className="md:col-span-2 px-4 py-2 rounded-lg bg-primary text-on-primary font-label font-semibold hover:bg-primary-hover disabled:opacity-50"
          >
            {searching ? 'Đang tìm…' : 'Tìm ứng viên'}
          </button>
        </form>

        {candidates.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
            {candidates.map(c => (
              <div key={c.commonsTitle} className="rounded-lg border border-border bg-background overflow-hidden flex flex-col text-xs">
                <div className="aspect-[16/10] bg-secondary/40 overflow-hidden">
                  <img src={c.previewUrl} alt={c.commonsTitle} className="w-full h-full object-cover" loading="lazy" />
                </div>
                <div className="p-3 flex flex-col gap-1 flex-1">
                  <strong className="line-clamp-1 text-on-surface" title={c.commonsTitle}>{c.commonsTitle.replace('File:', '')}</strong>
                  <span className="text-[11px] text-on-surface-muted truncate">Tác giả: {c.author}</span>
                  <span className="text-[11px] text-primary font-semibold">{c.license} • {c.width}×{c.height}</span>
                  <div className="mt-auto pt-2 flex items-center justify-between gap-2">
                    <a href={c.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-[11px] text-on-surface-muted hover:text-primary underline">
                      Nguồn ↗
                    </a>
                    <button
                      type="button"
                      disabled={savingUrl === c.previewUrl}
                      onClick={() => handleSelectCandidate(c)}
                      className="px-2.5 py-1 rounded bg-primary text-on-primary text-[11px] font-label font-semibold disabled:opacity-50"
                    >
                      {savingUrl === c.previewUrl ? 'Đang lưu…' : 'Chọn làm ảnh bìa'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Contact Sheet of all 35 verified local WebP destination images */}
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
