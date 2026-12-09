'use client';
import { useState } from 'react';
import { BedDouble, ArrowUpRight, Copy, MapPin } from 'lucide-react';
import { bookingUrl, validSearch } from '@/lib/stay-links';
import { GoogleMap } from './google-map';

function dateString(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function StaySearchForm({ initialDestination = '', initialIn = '', initialOut = '' }) {
  const [criteria, setCriteria] = useState({
    destination: initialDestination,
    checkIn: initialIn,
    checkOut: initialOut,
    adults: 2,
    rooms: 1,
  });
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState('');

  const change = v => {
    setCriteria(old => ({ ...old, ...v }));
    setResult(null);
    setMessage('');
  };

  function search(e) {
    e.preventDefault();
    if (!validSearch(criteria) || criteria.checkIn < dateString(new Date())) {
      setMessage('Kiểm tra ngày nhận/trả phòng, số khách và số phòng.');
      return;
    }
    setResult({ ...criteria, destination: criteria.destination.trim() });
    setMessage('');
  }

  async function copy() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(
        `${result.destination}\nNhận phòng: ${result.checkIn}\nTrả phòng: ${result.checkOut}\n${result.adults} người lớn, ${result.rooms} phòng`
      );
      setMessage('Đã sao chép thông tin tìm kiếm.');
    } catch {
      setMessage('Không thể sao chép tự động; vui lòng chép thông tin hiển thị.');
    }
  }

  return (
    <div className="stay-stack">
      <form className="panel form-stack" onSubmit={search}>
        <div className="stay-heading">
          <span className="round-icon"><BedDouble /></span>
          <div>
            <h2>Tìm nơi lưu trú</h2>
            <p className="muted">Khách sạn, homestay, resort và căn hộ.</p>
          </div>
        </div>
        <label>
          Điểm đến
          <input
            required
            maxLength={120}
            placeholder="Ví dụ: Đà Lạt, Việt Nam"
            value={criteria.destination}
            onChange={e => change({ destination: e.target.value })}
          />
        </label>
        <div className="form-row">
          <label>
            Ngày nhận phòng
            <input
              required
              type="date"
              min={dateString(new Date())}
              value={criteria.checkIn}
              onChange={e => change({ checkIn: e.target.value })}
            />
          </label>
          <label>
            Ngày trả phòng
            <input
              required
              type="date"
              min={criteria.checkIn || dateString(new Date())}
              value={criteria.checkOut}
              onChange={e => change({ checkOut: e.target.value })}
            />
          </label>
        </div>
        <div className="form-row">
          <label>
            Người lớn
            <input
              required
              type="number"
              min={1}
              max={30}
              step={1}
              value={criteria.adults}
              onChange={e => change({ adults: Number(e.target.value) })}
            />
          </label>
          <label>
            Số phòng
            <input
              required
              type="number"
              min={1}
              max={15}
              step={1}
              value={criteria.rooms}
              onChange={e => change({ rooms: Number(e.target.value) })}
            />
          </label>
        </div>
        <button className="button primary">
          Tìm chỗ ở <ArrowUpRight size={18} />
        </button>
        <p className="micro">
          Tìm kiếm miễn phí, không cần tài khoản. Giá, tình trạng phòng và điều kiện đặt do website bên ngoài cung cấp.
        </p>
      </form>

      {result && (
        <section className="panel stay-stack">
          <div className="stay-heading">
            <MapPin />
            <div>
              <h2>{result.destination}</h2>
              <p className="muted">
                {result.checkIn} → {result.checkOut} · {result.adults} người lớn · {result.rooms} phòng
              </p>
            </div>
          </div>
          <div className="stay-provider-grid">
            {[
              {
                name: 'Booking.com',
                desc: 'Chuyển thông tin tìm kiếm sang website đặt phòng.',
                href: bookingUrl(result),
                action: 'Xem phòng trên Booking.com',
              },
              {
                name: 'Agoda',
                desc: 'Mở website chính thức; nhập lại điểm đến và ngày ở.',
                href: 'https://www.agoda.com/vi-vn/',
                action: 'Mở Agoda',
              },
              {
                name: 'Traveloka',
                desc: 'Mở website chính thức; nhập lại thông tin tìm kiếm.',
                href: 'https://www.traveloka.com/vi-vn/hotel',
                action: 'Mở Traveloka',
              },
            ].map(p => (
              <article className="stay-provider" key={p.name}>
                <h3>{p.name}</h3>
                <p className="muted">{p.desc}</p>
                <a className="button secondary" href={p.href} target="_blank" rel="noopener noreferrer">
                  {p.action}
                  <ArrowUpRight size={16} />
                </a>
              </article>
            ))}
          </div>
          <button className="button ghost" onClick={copy}>
            <Copy size={17} /> Sao chép thông tin tìm kiếm
          </button>
          <GoogleMap destination={result.destination} />
          <p className="micro">
            Liên kết ngoài mở tab mới. Kiểm tra lại ngày, số khách, giá, thuế và chính sách hủy trước khi đặt. TripMate không xác nhận phòng, không thu tiền phòng và chưa nhận hoa hồng.
          </p>
        </section>
      )}
      {message && <p role="status" className="muted">{message}</p>}
    </div>
  );
}
