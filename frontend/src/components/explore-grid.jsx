'use client';
import { useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import places from '@/data/places.json';
import { PlaceCard } from './place-card';
import { EmptyState } from './ui';

export function ExploreGrid() {
  const [q, setQ] = useState('');
  const [city, setCity] = useState('');
  const [cat, setCat] = useState('');

  const norm = x =>
    x
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd');

  const filtered = places.filter(
    p =>
      norm(`${p.name} ${p.city} ${p.category}`).includes(norm(q)) &&
      (!city || p.city === city) &&
      (!cat || p.category === cat)
  );

  return (
    <>
      <div className="filter-bar">
        <label className="searchbox">
          <Search size={20} />
          <input
            aria-label="Tìm địa điểm"
            placeholder="Bạn muốn đi đâu?"
            value={q}
            onChange={e => setQ(e.target.value)}
          />
        </label>
        <select aria-label="Khu vực" value={city} onChange={e => setCity(e.target.value)}>
          <option value="">Tất cả khu vực</option>
          {[...new Set(places.map(p => p.city))].map(x => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <label className="filter-select">
          <SlidersHorizontal size={17} />
          <select aria-label="Danh mục" value={cat} onChange={e => setCat(e.target.value)}>
            <option value="">Mọi trải nghiệm</option>
            {[...new Set(places.map(p => p.category))].map(x => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="section-heading compact">
        <h2>{filtered.length} địa điểm</h2>
        <span className="tag">Dữ liệu mẫu • ảnh minh họa</span>
      </div>
      {filtered.length ? (
        <div className="cards-grid">
          {filtered.map(p => (
            <PlaceCard key={p.slug} place={p} />
          ))}
        </div>
      ) : (
        <EmptyState title="Không tìm thấy địa điểm" description="Thử thay đổi từ khóa hoặc bộ lọc." />
      )}
    </>
  );
}
