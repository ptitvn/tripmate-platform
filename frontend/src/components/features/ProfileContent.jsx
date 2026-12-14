'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import UserAvatar from '@/components/auth/UserAvatar';
import { errorText } from '@/lib/api';
import { getMyProfile, updateMyProfile } from '@/services/user.service';

export default function ProfileContent() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    name: '',
    city: '',
    bio: '',
    language: 'vi',
    currency: 'VND',
    profilePublic: false,
  });
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('USER');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getMyProfile()
      .then(profile => {
        if (!active || !profile) return;
        setEmail(profile.email || '');
        setRole(profile.role || 'USER');
        setForm({
          name: profile.name || profile.fullName || '',
          city: profile.city || '',
          bio: profile.bio || '',
          language: profile.language || 'vi',
          currency: profile.currency || 'VND',
          profilePublic: Boolean(profile.profilePublic),
        });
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
  }, [user?.id]);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const updated = await updateMyProfile(form);
      setForm({
        name: updated.name || '',
        city: updated.city || '',
        bio: updated.bio || '',
        language: updated.language || 'vi',
        currency: updated.currency || 'VND',
        profilePublic: Boolean(updated.profilePublic),
      });
      await refreshUser();
      setNotice('Đã lưu thay đổi hồ sơ cá nhân thành công vào cơ sở dữ liệu.');
    } catch (e) {
      setError(errorText(e));
    } finally {
      setSaving(false);
    }
  }

  const displayName = form.name || user?.name || 'Tài khoản TripMate';
  const initials = displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase() || '')
    .join('');

  return (
    <main className="flex-1 w-full max-w-[960px] mx-auto px-gutter-md lg:px-gutter-lg py-gutter-lg flex flex-col gap-6 tm-fade-in">
      <section className="rounded-xl border border-border bg-surface p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <UserAvatar user={{ ...user, name: displayName }} sizeClass="w-14 h-14" textClass="text-xl" />
          <div>
            <h1 className="font-headline text-headline-sm text-on-surface">{displayName}</h1>
            <p className="text-xs text-on-surface-muted">{email || user?.email || 'Đang tải…'}</p>
            <div className="flex flex-wrap gap-2 mt-1">
              <span className="px-2 py-0.5 rounded-full bg-secondary text-primary text-[11px] font-label font-semibold">
                Vai trò: {role}
              </span>
              {user?.authProvider && (
                <span className="px-2 py-0.5 rounded-full bg-background border border-border text-[11px] text-on-surface-muted">
                  Đăng nhập: {user.authProvider === 'GOOGLE' ? 'Google' : user.authProvider === 'LOCAL+GOOGLE' ? 'Email + Google' : 'Email & Mật khẩu'}
                </span>
              )}
              {form.city && (
                <span className="px-2 py-0.5 rounded-full bg-background border border-border text-[11px] text-on-surface-muted">
                  {form.city}
                </span>
              )}
            </div>
          </div>
        </div>
        <Link
          href="/app/settings"
          className="px-4 py-2 rounded-lg border border-border bg-background text-xs font-label hover:border-primary w-fit"
        >
          Cài đặt bảo mật &amp; Thông báo
        </Link>
      </section>

      {error && (
        <div role="alert" className="rounded-xl border border-error bg-error-container p-4 text-xs text-on-error-container">
          {error}
        </div>
      )}
      {notice && (
        <div role="status" className="rounded-xl border border-primary/40 bg-secondary/70 p-4 text-xs text-on-surface">
          {notice}
        </div>
      )}

      {loading ? (
        <div className="h-56 rounded-xl border border-border bg-surface animate-pulse" />
      ) : (
        <form onSubmit={handleSave} className="rounded-xl border border-border bg-surface p-6 shadow-sm flex flex-col gap-4">
          <div>
            <h2 className="font-headline text-base font-bold text-on-surface">Chỉnh sửa thông tin cá nhân</h2>
            <p className="text-xs text-on-surface-muted">
              Mọi thay đổi sẽ được đồng bộ ngay với Sidebar, Topbar, PublicHeader và lưu vĩnh viễn trong Database.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <label className="flex flex-col gap-1.5">
              <span className="font-label font-semibold text-on-surface">Họ và tên *</span>
              <input
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-on-surface"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label font-semibold text-on-surface">Email đăng nhập (không tự ý đổi)</span>
              <input
                type="email"
                readOnly
                disabled
                value={email}
                className="rounded-lg border border-border bg-background/60 px-3 py-2 text-sm text-on-surface-muted cursor-not-allowed"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label font-semibold text-on-surface">Thành phố hiện tại</span>
              <input
                type="text"
                maxLength={100}
                placeholder="VD: Hà Nội, Đà Nẵng, TP. Hồ Chí Minh"
                value={form.city}
                onChange={e => setForm(f => ({ ...f, city: e.target.value }))}
                className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-on-surface"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1.5">
                <span className="font-label font-semibold text-on-surface">Ngôn ngữ</span>
                <select
                  value={form.language}
                  onChange={e => setForm(f => ({ ...f, language: e.target.value }))}
                  className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-on-surface"
                >
                  <option value="vi">Tiếng Việt</option>
                  <option value="en">English</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label font-semibold text-on-surface">Tiền tệ mặc định</span>
                <select
                  value={form.currency}
                  onChange={e => setForm(f => ({ ...f, currency: e.target.value }))}
                  className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-on-surface"
                >
                  <option value="VND">VND (₫)</option>
                  <option value="USD">USD ($)</option>
                </select>
              </label>
            </div>
          </div>

          <label className="flex flex-col gap-1.5 text-xs">
            <span className="font-label font-semibold text-on-surface">Giới thiệu ngắn</span>
            <textarea
              rows={3}
              maxLength={300}
              placeholder="Chia sẻ đôi nét về phong cách du lịch yêu thích của bạn…"
              value={form.bio}
              onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
              className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-on-surface"
            />
          </label>

          <label className="flex items-center gap-2.5 text-xs text-on-surface cursor-pointer">
            <input
              type="checkbox"
              checked={form.profilePublic}
              onChange={e => setForm(f => ({ ...f, profilePublic: e.target.checked }))}
              className="rounded border-border text-primary"
            />
            <span>Cho phép hiển thị tên và thành phố trên các bài chia sẻ lịch trình cộng đồng</span>
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border">
            <Link href="/preferences" className="text-xs font-label text-primary hover:underline">
              Cập nhật hồ sơ sở thích du lịch AI →
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-lg bg-primary text-on-primary text-xs font-label font-semibold hover:bg-primary-hover disabled:opacity-50"
            >
              {saving ? 'Đang lưu…' : 'Lưu thay đổi hồ sơ'}
            </button>
          </div>
        </form>
      )}
    </main>
  );
}
