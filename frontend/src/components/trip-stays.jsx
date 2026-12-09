'use client';
import { useEffect, useState } from 'react';
import { BedDouble, Edit3, Trash2 } from 'lucide-react';
import { api, errorText, money, addDaysIso } from '@/lib/api';
import { StaySearchForm } from './stay-search';
import { GoogleMap } from './google-map';

const providers = {
  BOOKING: 'Booking.com',
  AGODA: 'Agoda',
  TRAVELOKA: 'Traveloka',
  OTHER: 'Khác',
};

export function TripStays({ trip }) {
  const url = `/trips/${trip.id}/stays`;
  const defaultOut = trip.endDate > trip.startDate ? trip.endDate : addDaysIso(trip.startDate, 1);
  const empty = () => ({
    name: '',
    address: trip.destination,
    checkIn: trip.startDate,
    checkOut: defaultOut,
    provider: 'BOOKING',
    status: 'PLANNED',
    costVnd: 0,
  });

  const [items, setItems] = useState([]);
  const [input, setInput] = useState(empty);
  const [edit, setEdit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [map, setMap] = useState(null);

  useEffect(() => {
    let active = true;
    api(url)
      .then(v => {
        if (active) setItems(v);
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
  }, [url]);

  const change = v => setInput(old => ({ ...old, ...v }));

  async function save(e) {
    e.preventDefault();
    setError('');
    if (input.checkOut <= input.checkIn) {
      setError('Ngày trả phòng phải sau ngày nhận phòng.');
      return;
    }
    setBusy(true);
    try {
      const v = await api(edit === null ? url : `${url}/${edit}`, {
        method: edit === null ? 'POST' : 'PUT',
        body: JSON.stringify(input),
      });
      setItems(old => [...old.filter(x => x.id !== v.id), v].sort((a, b) => a.checkIn.localeCompare(b.checkIn)));
      setInput(empty());
      setEdit(null);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  async function remove(id) {
    if (!window.confirm('Xóa ghi chú chỗ ở khỏi TripMate? Việc này không hủy phòng đã đặt.')) return;
    setBusy(true);
    setError('');
    try {
      await api(`${url}/${id}`, { method: 'DELETE' });
      setItems(old => old.filter(x => x.id !== id));
      if (edit === id) {
        setEdit(null);
        setInput(empty());
      }
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  const total = items.reduce((s, x) => s + x.costVnd, 0);
  const booked = items.filter(x => x.status === 'USER_BOOKED').reduce((s, x) => s + x.costVnd, 0);

  return (
    <div className="stay-stack">
      <StaySearchForm initialDestination={trip.destination} initialIn={trip.startDate} initialOut={defaultOut} />
      <section className="panel stay-stack">
        <div className="stay-heading">
          <span className="round-icon"><BedDouble /></span>
          <div>
            <h2>Chỗ ở đã lưu</h2>
            <p className="muted">Ghi chú cá nhân, không phải xác nhận của nhà cung cấp.</p>
          </div>
        </div>
        <div className="stats-grid">
          <div className="stat-card">
            <div>
              <p>Tổng chi phí chỗ ở dự kiến</p>
              <strong>{money(total)}</strong>
            </div>
          </div>
          <div className="stat-card">
            <div>
              <p>Người dùng ghi nhận đã đặt</p>
              <strong>{money(booked)}</strong>
            </div>
          </div>
          <div className="stat-card">
            <div>
              <p>Ngân sách trừ chỗ ở dự kiến</p>
              <strong>{money(trip.budgetVnd - total)}</strong>
            </div>
          </div>
        </div>
        <p className="micro">
          Ghi chú lưu trú độc lập với danh sách khoản chi nhóm ở tab Chi phí & chia tiền (tránh ghi trùng nếu bạn nhập thêm khoản tiền phòng để chia tiền).
        </p>
        {loading ? (
          <p>Đang tải…</p>
        ) : items.length === 0 ? (
          <p className="muted">Bạn chưa lưu chỗ ở nào.</p>
        ) : (
          items.map(s => (
            <article className="stay-provider" key={s.id}>
              <span className="tag">
                {s.status === 'USER_BOOKED' ? 'Tự ghi nhận đã đặt' : 'Dự kiến'} · {providers[s.provider] ?? s.provider}
              </span>
              <h3>{s.name}</h3>
              <p>{s.address}</p>
              <p className="muted">
                {s.checkIn} → {s.checkOut} · {money(s.costVnd)}
              </p>
              <div className="stay-actions">
                <button
                  className="button secondary"
                  disabled={busy}
                  onClick={() => {
                    const { id, ...v } = s;
                    setInput(v);
                    setEdit(id);
                  }}
                >
                  <Edit3 size={16} /> Sửa
                </button>
                <button className="button danger" disabled={busy} onClick={() => remove(s.id)}>
                  <Trash2 size={16} /> Xóa
                </button>
                <button className="button ghost" onClick={() => setMap(map === s.id ? null : s.id)}>
                  Bản đồ
                </button>
              </div>
              {map === s.id && <GoogleMap destination={`${s.name}, ${s.address}`} />}
            </article>
          ))
        )}
      </section>

      <form className="panel form-stack" onSubmit={save}>
        <h2>{edit === null ? 'Lưu thông tin chỗ ở' : 'Chỉnh sửa chỗ ở'}</h2>
        <label>
          Tên chỗ ở
          <input required maxLength={160} value={input.name} onChange={e => change({ name: e.target.value })} />
        </label>
        <label>
          Địa chỉ
          <input required maxLength={200} value={input.address} onChange={e => change({ address: e.target.value })} />
        </label>
        <div className="form-row">
          <label>
            Nhận phòng
            <input required type="date" value={input.checkIn} onChange={e => change({ checkIn: e.target.value })} />
          </label>
          <label>
            Trả phòng
            <input required type="date" value={input.checkOut} onChange={e => change({ checkOut: e.target.value })} />
          </label>
        </div>
        <div className="form-row">
          <label>
            Nền tảng
            <select className="select-input" value={input.provider} onChange={e => change({ provider: e.target.value })}>
              {Object.entries(providers).map(([k, v]) => (
                <option value={k} key={k}>{v}</option>
              ))}
            </select>
          </label>
          <label>
            Trạng thái
            <select className="select-input" value={input.status} onChange={e => change({ status: e.target.value })}>
              <option value="PLANNED">Dự kiến</option>
              <option value="USER_BOOKED">Tôi đã đặt ở website khác</option>
            </select>
          </label>
        </div>
        <label>
          Tổng chi phí lưu trú (VND)
          <input
            required
            type="number"
            min={0}
            max={100000000000}
            step={1}
            value={input.costVnd}
            onChange={e => change({ costVnd: Number(e.target.value) })}
          />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="stay-actions">
          <button className="button primary" disabled={busy || loading}>
            {busy ? 'Đang lưu…' : 'Lưu chỗ ở'}
          </button>
          {edit !== null && (
            <button
              type="button"
              className="button ghost"
              onClick={() => {
                setEdit(null);
                setInput(empty());
              }}
            >
              Hủy sửa
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
