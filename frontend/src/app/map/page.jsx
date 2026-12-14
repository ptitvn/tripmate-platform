'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import PublicLayout from '@/components/layouts/PublicLayout';
import AiItineraryMap from '@/components/ai/AiItineraryMap';
import { mapSearchUrl } from '@/lib/api';
import { getDestinationCategories, searchDestinations } from '@/services/explore.service';

export default function MapExplorerPage() {
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('ALL');
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    let active = true;
    getDestinationCategories().then(c => { if (active) setCategories(c); }).catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    searchDestinations({ q, category, size: 35 })
      .then(res => {
        if (!active) return;
        const list = res.items || [];
        setItems(list);
        setSelected(prev => (prev && list.some(x => x.id === prev.id) ? prev : list[0] || null));
      })
      .catch(() => {});
    return () => { active = false; };
  }, [q, category]);

  return (
    <PublicLayout>
      <main className="w-full max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-gutter-lg flex flex-col gap-5">
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h1 className="font-headline text-headline-md text-on-surface">Bản đồ du lịch Việt Nam</h1>
            <p className="text-xs text-on-surface-muted">
              Chọn địa điểm ở danh sách bên trái để xem vị trí trên Google Maps Embed hoặc mở chỉ đường trực tiếp (không phát sinh chi phí Places/Routes API).
            </p>
          </div>
          <Link href="/explore" className="px-3.5 py-2 rounded-lg border border-border bg-surface text-xs font-label w-fit">
            Xem dạng danh sách Explore
          </Link>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <aside className="lg:col-span-5 rounded-xl border border-border bg-surface p-4 shadow-sm flex flex-col gap-3">
            <input
              type="text"
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="Tìm địa điểm hoặc tỉnh thành…"
              className="rounded-md border border-border bg-background px-3 py-2 text-xs"
            />
            <select value={category} onChange={e => setCategory(e.target.value)} className="rounded-md border border-border bg-background px-3 py-2 text-xs">
              <option value="ALL">Tất cả danh mục</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <div className="flex flex-col gap-2 max-h-[440px] overflow-y-auto pr-1">
              {items.map(d => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setSelected(d)}
                  className={`p-3 rounded-lg border text-left transition-colors ${
                    selected?.id === d.id ? 'border-primary bg-secondary/60' : 'border-border bg-background hover:border-primary'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-primary font-label">{d.province}</span>
                    <span className="text-on-surface-muted">{d.category}</span>
                  </div>
                  <strong className="font-title text-sm text-on-surface block mt-0.5">{d.name}</strong>
                </button>
              ))}
            </div>
          </aside>

          <section className="lg:col-span-7 flex flex-col gap-4">
            <AiItineraryMap
              activity={
                selected
                  ? {
                      title: selected.name,
                      placeName: selected.name,
                      address: selected.address,
                      latitude: selected.latitude,
                      longitude: selected.longitude,
                      verificationStatus: selected.verificationStatus,
                    }
                  : null
              }
              destination={selected?.province || 'Việt Nam'}
            />

            {selected && (
              <div className="rounded-xl border border-border bg-surface p-5 shadow-sm flex flex-col gap-2.5">
                <h2 className="font-headline text-title-lg text-on-surface">{selected.name}</h2>
                <p className="text-xs text-on-surface-muted">{selected.shortDescription}</p>
                <div className="flex flex-wrap gap-2 pt-2 border-t border-border text-xs">
                  <Link href={`/explore/${selected.slug}`} className="px-3.5 py-2 rounded-md bg-primary text-on-primary font-label font-semibold">
                    Xem chi tiết
                  </Link>
                  <a
                    href={mapSearchUrl(`${selected.name}, ${selected.province}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-md border border-border bg-background font-label"
                  >
                    Mở chỉ đường Google Maps ↗
                  </a>
                  <Link href={`/ai-planner?destination=${encodeURIComponent(selected.province)}`} className="px-3.5 py-2 rounded-md border border-primary/50 text-primary font-label">
                    Lập lịch trình AI
                  </Link>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </PublicLayout>
  );
}
