'use client';
import { useState } from 'react';
import { MapPin, Map, Route, Search, ArrowRight, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import places from '@/data/places.json';

const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY;

export function GoogleMap({ destination, origin, mode = 'driving' }) {
  const [consent, setConsent] = useState(false);
  const q = destination.trim();
  if (!q) {
    return (
      <div className="map-empty">
        <MapPin size={32} />
        <strong>Chọn địa điểm để xem bản đồ</strong>
      </div>
    );
  }

  const extUrl = origin
    ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(q)}&travelmode=${mode}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

  if (!consent) {
    return (
      <div className="map-empty">
        <Map size={32} />
        <strong>Xem {origin ? 'đường đi' : 'bản đồ'} ngay tại TripMate</strong>
        <p className="muted">
          Khi mở bản đồ, tên địa điểm và thông tin kết nối sẽ được gửi tới Google Maps (miễn phí, không bắt buộc API key).
        </p>
        <div className="row-actions" style={{ justifyContent: 'center' }}>
          <button type="button" className="button primary" onClick={() => setConsent(true)}>
            Hiển thị bản đồ
          </button>
          <a href={extUrl} target="_blank" rel="noopener noreferrer" className="button secondary">
            Mở tab Google Maps <ExternalLink size={16} />
          </a>
        </div>
      </div>
    );
  }

  const useApiKey =
    !!key &&
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  let embedSrc;
  if (useApiKey) {
    const params = new URLSearchParams({ key, language: 'vi', region: 'VN' });
    if (origin) {
      params.set('origin', origin);
      params.set('destination', q);
      params.set('mode', mode);
    } else {
      params.set('q', q);
    }
    embedSrc = `https://www.google.com/maps/embed/v1/${origin ? 'directions' : 'place'}?${params.toString()}`;
  } else if (origin) {
    const dirFlag = mode === 'walking' ? 'w' : mode === 'transit' ? 'r' : mode === 'bicycling' ? 'b' : 'd';
    const params = new URLSearchParams({ saddr: origin, daddr: q, dirflg: dirFlag, hl: 'vi', output: 'embed' });
    embedSrc = `https://maps.google.com/maps?${params.toString()}`;
  } else {
    const params = new URLSearchParams({ q, hl: 'vi', z: '14', output: 'embed' });
    embedSrc = `https://maps.google.com/maps?${params.toString()}`;
  }

  return (
    <div className="google-map-frame">
      <iframe
        key={`${origin ?? ''}:${q}:${mode}:${useApiKey ? 'api' : 'free'}`}
        title={origin ? `Đường đi từ ${origin} đến ${q}` : `Bản đồ ${q}`}
        src={embedSrc}
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
      <div className="quick-row" style={{ justifyContent: 'space-between' }}>
        <p className="micro">Nguồn bản đồ: Google Maps. Kiểm tra đúng vị trí và tuyến đường trước khi khởi hành.</p>
        <a href={extUrl} target="_blank" rel="noopener noreferrer" className="text-link" style={{ fontSize: 12 }}>
          Mở Google Maps đầy đủ <ExternalLink size={13} />
        </a>
      </div>
    </div>
  );
}

export function DestinationPicker({ value, onChange, onUse }) {
  const [preview, setPreview] = useState(value);
  const [origin, setOrigin] = useState('');
  const [routeFrom, setRouteFrom] = useState('');
  const [mode, setMode] = useState('driving');
  const canUse = preview.trim() !== '' && preview.trim() === value.trim();

  function choose(v) {
    onChange(v);
    setPreview(v);
    setRouteFrom('');
  }

  return (
    <div className="map-picker">
      <div className="map-search-row">
        <label className="map-input">
          Điểm đến
          <input
            name={onUse ? undefined : 'destination'}
            placeholder="Ví dụ: Hồ Xuân Hương, Đà Lạt"
            value={value}
            onChange={e => onChange(e.target.value)}
            maxLength={120}
            required={!onUse}
            onKeyDown={e => {
              if (e.key === 'Enter') {
                e.preventDefault();
                choose(value.trim());
              }
            }}
          />
        </label>
        <button type="button" className="button primary" disabled={!value.trim()} onClick={() => choose(value.trim())}>
          <Search size={17} /> Xem bản đồ
        </button>
      </div>
      <div className="map-suggestions">
        <span className="micro">Gợi ý từ kho địa điểm TripMate</span>
        <div className="map-chips">
          {places.map(p => (
            <button type="button" className="button secondary" key={p.slug} onClick={() => choose(`${p.name}, ${p.city}`)}>
              <MapPin size={14} />
              {p.name}
            </button>
          ))}
        </div>
      </div>
      <GoogleMap destination={preview} origin={routeFrom || undefined} mode={mode} />
      {preview && preview !== value && <p className="micro">Nhấn Xem bản đồ để cập nhật điểm đến vừa nhập.</p>}
      <div className="map-directions">
        <label>
          Điểm xuất phát
          <input
            value={origin}
            onChange={e => setOrigin(e.target.value)}
            placeholder="Nhập điểm xuất phát (không bắt buộc)"
            maxLength={120}
          />
        </label>
        <label>
          Phương tiện
          <select value={mode} onChange={e => setMode(e.target.value)}>
            <option value="driving">Ô tô</option>
            <option value="walking">Đi bộ</option>
            <option value="transit">Công cộng</option>
            <option value="bicycling">Xe đạp</option>
          </select>
        </label>
        <div className="map-actions">
          <button
            type="button"
            className="button secondary"
            disabled={!origin.trim() || !preview.trim()}
            onClick={() => setRouteFrom(origin.trim())}
          >
            <Route size={17} /> Xem đường đi
          </button>
          {routeFrom && (
            <button type="button" className="button ghost" onClick={() => setRouteFrom('')}>
              Về bản đồ điểm đến
            </button>
          )}
        </div>
      </div>
      {onUse && (
        <button type="button" disabled={!canUse} className="button primary full" onClick={() => onUse(preview.trim())}>
          Dùng điểm đến này để tạo chuyến đi <ArrowRight size={18} />
        </button>
      )}
      <p className="micro">
        Bản nhúng chỉ hiển thị bản đồ; thao tác bấm ghim bên trong Google Maps không tự điền địa chỉ. Dùng ô tìm kiếm hoặc chọn gợi ý của TripMate để điền điểm đến.
      </p>
    </div>
  );
}

export function MapExplorer() {
  const [value, setValue] = useState('');
  const [selected, setSelected] = useState('');
  return (
    <section className="panel">
      <DestinationPicker
        value={value}
        onChange={v => {
          setValue(v);
          setSelected('');
        }}
        onUse={setSelected}
      />
      {selected && (
        <div className="map-selected">
          <div>
            <strong>Điểm đến đã chọn</strong>
            <p>{selected}</p>
          </div>
          <Link className="button primary" href={`/trips/new?destination=${encodeURIComponent(selected)}`}>
            Tiếp tục tạo chuyến đi <ArrowRight size={17} />
          </Link>
        </div>
      )}
    </section>
  );
}
