'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Heart } from 'lucide-react';
import { api, ApiError, errorText } from '@/lib/api';

export function FavoriteButton({ slug }) {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api('/favorites')
      .then(v => {
        if (active) setSaved(v.includes(slug));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [slug]);

  async function toggle() {
    setBusy(true);
    setError('');
    try {
      await api(`/favorites/${slug}`, { method: saved ? 'DELETE' : 'PUT' });
      setSaved(!saved);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) router.push('/login');
      else setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button disabled={busy} onClick={toggle} className="button primary full">
        <Heart size={18} fill={saved ? 'currentColor' : 'none'} />
        {saved ? 'Đã lưu – bỏ yêu thích' : 'Lưu yêu thích'}
      </button>
      {error && <p role="alert" className="error">{error}</p>}
    </>
  );
}
