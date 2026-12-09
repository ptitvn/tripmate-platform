'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { DestinationPicker } from './google-map';
import { api, errorText, addDaysIso } from '@/lib/api';

export function TripForm({ trip, initialDestination = '', onSaved, onCancel }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [destination, setDestination] = useState(trip?.destination ?? initialDestination);

  const today = new Date().toISOString().slice(0, 10);

  async function save(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const input = {
      title: String(data.get('title')).trim(),
      destination: destination.trim(),
      startDate: String(data.get('startDate')),
      endDate: String(data.get('endDate')),
      budgetVnd: Number(data.get('budgetVnd')),
    };
    if (!input.destination) {
      setError('Vui lòng nhập hoặc chọn điểm đến.');
      return;
    }
    if (input.endDate < input.startDate) {
      setError('Ngày kết thúc phải từ ngày bắt đầu trở đi.');
      return;
    }
    if (input.endDate > addDaysIso(input.startDate, 30)) {
      setError('Chuyến đi tối đa 31 ngày.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const out = await api(trip ? `/trips/${trip.id}` : '/trips', {
        method: trip ? 'PUT' : 'POST',
        body: JSON.stringify(input),
      });
      if (onSaved) onSaved(out);
      else router.push(`/trips/${out.id}`);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="panel form-stack form-wide" onSubmit={save}>
      <label>
        Tên chuyến đi
        <input name="title" placeholder="Đà Lạt cùng bạn bè" required maxLength={120} defaultValue={trip?.title} />
      </label>
      <DestinationPicker value={destination} onChange={setDestination} />
      <div className="form-row">
        <label>
          Ngày bắt đầu
          <input name="startDate" type="date" required defaultValue={trip?.startDate ?? today} />
        </label>
        <label>
          Ngày kết thúc
          <input name="endDate" type="date" required defaultValue={trip?.endDate ?? addDaysIso(today, 2)} />
        </label>
      </div>
      <label>
        Ngân sách dự kiến (VNĐ)
        <input name="budgetVnd" type="number" min={0} max={1000000000000} step={1} required defaultValue={trip?.budgetVnd ?? 3000000} />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="form-actions">
        {onCancel ? (
          <button type="button" className="button secondary" onClick={onCancel}>Hủy</button>
        ) : (
          <Link href={trip ? `/trips/${trip.id}` : '/trips'} className="button secondary">Hủy</Link>
        )}
        <button disabled={busy} className="button primary">{busy ? 'Đang lưu…' : 'Lưu chuyến đi'}</button>
      </div>
    </form>
  );
}
