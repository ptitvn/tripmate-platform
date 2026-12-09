'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { Plus, Sparkles, Upload } from 'lucide-react';
import { api, errorText } from '@/lib/api';

export function TripQuickActions({ onError }) {
  const router = useRouter();
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(false);

  async function addSample() {
    setBusy(true);
    onError?.('');
    try {
      const created = await api('/trips/sample', { method: 'POST' });
      router.push(`/trips/${created.id}`);
    } catch (e) {
      onError?.(errorText(e));
      setBusy(false);
    }
  }

  async function onImportFile(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 1_000_000) {
      onError?.('File JSON quá lớn (tối đa 1MB).');
      return;
    }
    setBusy(true);
    onError?.('');
    try {
      const text = await file.text();
      JSON.parse(text);
      const imported = await api('/trips/import', {
        method: 'POST',
        body: text,
      });
      router.push(`/trips/${imported.id}`);
    } catch (err) {
      onError?.(err instanceof SyntaxError ? 'File JSON không đúng định dạng.' : errorText(err));
      setBusy(false);
    }
  }

  return (
    <div className="form-actions">
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={onImportFile}
      />
      <button type="button" disabled={busy} className="button secondary" onClick={() => fileRef.current?.click()}>
        <Upload size={17} />Nhập JSON
      </button>
      <button type="button" disabled={busy} className="button secondary" onClick={addSample}>
        <Sparkles size={17} />Chuyến mẫu
      </button>
      <Link href="/trips/new" className="button primary">
        <Plus size={18} />Tạo chuyến đi
      </Link>
    </div>
  );
}
