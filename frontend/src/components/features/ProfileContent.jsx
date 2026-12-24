'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import UserAvatar from '@/components/auth/UserAvatar';
import { errorText } from '@/lib/api';
import { getMyProfile, updateMyProfile } from '@/services/user.service';
import { getTravelPreferences } from '@/services/ai-phase05.service';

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
  const [initialForm, setInitialForm] = useState(null);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('USER');
  const [createdAt, setCreatedAt] = useState('');
  const [travelPrefs, setTravelPrefs] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([
      getMyProfile(),
      getTravelPreferences().catch(() => null),
    ])
      .then(([profile, prefs]) => {
        if (!active) return;
        if (profile) {
          setEmail(profile.email || '');
          setRole(profile.role || 'USER');
          setCreatedAt(profile.createdAt || '');
          const next = {
            name: profile.name || profile.fullName || '',
            city: profile.city || '',
            bio: profile.bio || '',
            language: profile.language || 'vi',
            currency: profile.currency || 'VND',
            profilePublic: Boolean(profile.profilePublic),
          };
          setForm(next);
          setInitialForm(next);
        }
        if (prefs) setTravelPrefs(prefs);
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

  const isDirty = Boolean(initialForm && JSON.stringify(form) !== JSON.stringify(initialForm));

  useEffect(() => {
    if (!isDirty) return undefined;
    const onBeforeUnload = e => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [isDirty]);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const updated = await updateMyProfile(form);
      const next = {
        name: updated.name || '',
        city: updated.city || '',
        bio: updated.bio || '',
        language: updated.language || 'vi',
        currency: updated.currency || 'VND',
        profilePublic: Boolean(updated.profilePublic),
      };
      setForm(next);
      setInitialForm(next);
      await refreshUser();
      setNotice('Đã lưu thay đổi hồ sơ cá nhân và đồng bộ trên toàn bộ ứng dụng.');
    } catch (e) {
      setError(errorText(e));
    } finally {
      setSaving(false);
    }
  }

  function handleReset() {
    if (initialForm) setForm(initialForm);
    setError('');
    setNotice('');
  }

  const displayName = form.name || user?.name || 'Tài khoản TripMate';
  const joinedLabel = createdAt
    ? new Date(createdAt).toLocaleDateString('vi-VN', { month: '2-digit', year: 'numeric' })
    : '';

  return (
    <main className="flex-1 w-full max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6 tm-tab-panel">
      {/* Forest Green Profile Header (UI-801) */}
      <section className="rounded-[24px] bg-[#0B253B] text-white p-6 sm:p-8 shadow-[0_14px_38px_-16px_rgba(11,37,59,0.4)] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <UserAvatar user={{ ...user, name: displayName }} sizeClass="w-16 h-16 ring-2 ring-white/30" textClass="text-xl" />
          <div>
            <span className="text-[11px] font-label font-semibold uppercase tracking-[0.14em] text-[#A7F3E8]">
              Hồ sơ thành viên TripMate
            </span>
            <h1 className="font-headline text-2xl font-extrabold text-white mt-0.5">{displayName}</h1>
            <p className="text-xs text-white/80">{email || user?.email || 'Đang tải…'}</p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              <span className="px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 text-[11px] font-label font-semibold text-white">
                {role === 'ADMIN' ? 'Quản trị viên' : 'Thành viên'}
              </span>
              {user?.authProvider && (
                <span className="px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 text-[11px] text-white/90">
                  {user.authProvider === 'GOOGLE'
                    ? 'Google OAuth2'
                    : user.authProvider === 'LOCAL+GOOGLE'
                      ? 'Email + Google'
                      : 'Email & Mật khẩu'}
                </span>
              )}
              {form.city && (
                <span className="px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 text-[11px] text-white/90">
                  {form.city}
                </span>
              )}
              {joinedLabel && (
                <span className="px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 text-[11px] text-white/90 tm-num">
                  Tham gia: {joinedLabel}
                </span>
              )}
            </div>
          </div>
        </div>
        <Link
          href="/app/settings"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-label font-semibold w-fit transition-colors shrink-0"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">settings</span>
          <span>Cài đặt &amp; Bảo mật</span>
        </Link>
      </section>

      {error && (
        <div role="alert" className="rounded-xl border border-error bg-error-container p-4 text-xs text-on-error-container">
          {error}
        </div>
      )}
      {notice && (
        <div role="status" className="rounded-xl border border-[#007F7B]/30 bg-[#E6F7F7]/60 p-4 text-xs text-[#0B253B] font-medium">
          {notice}
        </div>
      )}
      {isDirty && (
        <div role="status" className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-900 flex items-center justify-between gap-2">
          <span>Bạn có thay đổi hồ sơ chưa được lưu.</span>
          <button type="button" onClick={handleReset} className="font-label font-semibold underline">
            Khôi phục
          </button>
        </div>
      )}

      {/* Travel Preferences Summary Card (UI-801) */}
      {travelPrefs?.configured && (
        <section className="rounded-[22px] border border-[#E2E8F0] bg-white p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-2">
            <span className="text-[11px] font-label font-semibold uppercase tracking-[0.14em] text-[#007F7B]">
              Sở thích du lịch cá nhân hóa
            </span>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {travelPrefs.personalityStyle && (
                <span className="px-3 py-1 rounded-full bg-[#0B253B] text-white font-label font-semibold">
                  Phong cách: {travelPrefs.personalityStyle}
                </span>
              )}
              {travelPrefs.pace && (
                <span className="px-3 py-1 rounded-full bg-[#E6F7F7] text-[#0B253B] font-label font-semibold">
                  Nhịp độ: {travelPrefs.pace}
                </span>
              )}
              {(travelPrefs.interests || []).slice(0, 5).map(i => (
                <span key={i} className="px-2.5 py-1 rounded-full bg-[#F8F7F3] border border-[#E2E8F0] text-[#102F43]">
                  {i}
                </span>
              ))}
            </div>
          </div>
          <Link
            href="/preferences"
            className="text-xs font-label font-semibold text-[#007F7B] hover:underline shrink-0"
          >
            Cập nhật sở thích →
          </Link>
        </section>
      )}

      {loading ? (
        <div className="h-56 rounded-[22px] border border-[#E2E8F0] bg-white animate-pulse" />
      ) : (
        <form onSubmit={handleSave} className="rounded-[22px] border border-[#E2E8F0] bg-white p-6 shadow-xs flex flex-col gap-5">
          <div>
            <h2 className="font-headline text-lg font-bold text-[#102F43]">Chỉnh sửa thông tin cá nhân</h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Tên và ảnh đại diện sẽ được cập nhật trên toàn bộ TripMate và không bị ghi đè khi bạn đăng nhập lại bằng Google.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <label className="flex flex-col gap-1.5">
              <span className="font-label font-semibold text-[#102F43]">Họ và tên *</span>
              <input
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2.5 text-sm text-[#102F43] focus:border-[#007F7B] focus:bg-white"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label font-semibold text-[#102F43]">Email đăng nhập</span>
              <input
                type="email"
                readOnly
                disabled
                value={email}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3]/60 px-3.5 py-2.5 text-sm text-[#64748B] cursor-not-allowed"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label font-semibold text-[#102F43]">Thành phố hiện tại</span>
              <input
                type="text"
                maxLength={100}
                placeholder="VD: Hà Nội, Đà Nẵng, TP. Hồ Chí Minh"
                value={form.city}
                onChange={e => setForm(f => ({ ...f, city: e.target.value }))}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2.5 text-sm text-[#102F43] focus:border-[#007F7B] focus:bg-white"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1.5">
                <span className="font-label font-semibold text-[#102F43]">Ngôn ngữ</span>
                <select
                  value={form.language}
                  onChange={e => setForm(f => ({ ...f, language: e.target.value }))}
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3 py-2.5 text-sm text-[#102F43]"
                >
                  <option value="vi">Tiếng Việt</option>
                  <option value="en">English</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label font-semibold text-[#102F43]">Tiền tệ mặc định</span>
                <select
                  value={form.currency}
                  onChange={e => setForm(f => ({ ...f, currency: e.target.value }))}
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3 py-2.5 text-sm text-[#102F43]"
                >
                  <option value="VND">VND (₫)</option>
                  <option value="USD">USD ($)</option>
                </select>
              </label>
            </div>
          </div>

          <label className="flex flex-col gap-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-label font-semibold text-[#102F43]">Giới thiệu ngắn</span>
              <span className="text-[11px] text-[#64748B] tm-num">{form.bio.length}/300</span>
            </div>
            <textarea
              rows={3}
              maxLength={300}
              placeholder="Chia sẻ đôi nét về phong cách du lịch yêu thích của bạn…"
              value={form.bio}
              onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
              className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2.5 text-sm text-[#102F43] focus:border-[#007F7B] focus:bg-white"
            />
          </label>

          <label className="flex items-center gap-2.5 text-xs text-[#102F43] cursor-pointer">
            <input
              type="checkbox"
              checked={form.profilePublic}
              onChange={e => setForm(f => ({ ...f, profilePublic: e.target.checked }))}
              className="rounded border-[#E2E8F0] text-[#007F7B] focus:ring-[#007F7B]"
            />
            <span>Cho phép hiển thị tên và thành phố trên các bài chia sẻ lịch trình cộng đồng</span>
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E2E8F0]">
            <Link href="/preferences" className="text-xs font-label font-semibold text-[#007F7B] hover:underline">
              Cập nhật hồ sơ sở thích du lịch AI →
            </Link>
            <div className="flex items-center gap-2.5">
              {isDirty && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-2.5 rounded-full border border-[#E2E8F0] text-xs font-label font-semibold text-[#102F43] hover:border-[#007F7B]"
                >
                  Hủy thay đổi
                </button>
              )}
              <button
                type="submit"
                disabled={saving || !isDirty}
                className="px-5 py-2.5 rounded-full bg-[#0B253B] hover:bg-[#007F7B] text-white text-xs font-label font-semibold disabled:opacity-50 transition-colors"
              >
                {saving ? 'Đang lưu…' : 'Lưu thay đổi hồ sơ'}
              </button>
            </div>
          </div>
        </form>
      )}
    </main>
  );
}
