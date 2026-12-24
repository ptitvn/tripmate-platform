'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { errorText } from '@/lib/api';
import {
  changeMyPassword,
  deleteMyAccount,
  exportMyData,
  getMyProfile,
  updateAnalyticsConsent,
  updateMyProfile,
} from '@/services/user.service';
import { setStoredAnalyticsConsent } from '@/lib/analytics';
import { utilitiesService } from '@/services/utilities.service';

export default function SettingsContent() {
  const router = useRouter();
  const { user, refreshUser, logoutUser } = useAuth();
  const [tab, setTab] = useState('account'); // 'account' | 'security' | 'notifications'

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const requested = new URLSearchParams(window.location.search).get('tab');
    if (requested === 'account' || requested === 'security' || requested === 'notifications') {
      const t = setTimeout(() => setTab(requested), 0);
      return () => clearTimeout(t);
    }
    return undefined;
  }, []);
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    city: '',
    bio: '',
    language: 'vi',
    currency: 'VND',
    profilePublic: false,
    analyticsConsent: 'UNSET',
  });
  const [prefs, setPrefs] = useState({
    tripInvitationsEnabled: true,
    taskRemindersEnabled: true,
    departureRemindersEnabled: true,
    checklistRemindersEnabled: true,
    financeAlertsEnabled: true,
    aiAlertsEnabled: true,
    timezone: 'Asia/Ho_Chi_Minh',
  });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [deleteForm, setDeleteForm] = useState({ confirmPassword: '', confirmPhrase: '', open: false });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([
      getMyProfile().catch(() => null),
      utilitiesService.getNotificationPreferences().catch(() => null),
    ])
      .then(([p, np]) => {
        if (!active) return;
        if (p) {
          setProfile({
            name: p.name || p.fullName || '',
            email: p.email || '',
            city: p.city || '',
            bio: p.bio || '',
            language: p.language || 'vi',
            currency: p.currency || 'VND',
            profilePublic: Boolean(p.profilePublic),
            analyticsConsent: p.analyticsConsent || 'UNSET',
          });
        }
        if (np?.data) {
          setPrefs(prev => ({ ...prev, ...np.data }));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?.id]);

  async function handleSaveAccount(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const updated = await updateMyProfile({
        name: profile.name,
        city: profile.city,
        bio: profile.bio,
        language: profile.language,
        currency: profile.currency,
        profilePublic: profile.profilePublic,
      });
      setProfile(prev => ({ ...prev, ...updated }));
      await refreshUser();
      setNotice('Đã lưu cài đặt tài khoản thành công.');
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setError('Mật khẩu xác nhận không khớp với mật khẩu mới.');
      return;
    }
    setBusy(true);
    try {
      await changeMyPassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setNotice('Đã đổi mật khẩu thành công. Lần đăng nhập tiếp theo hãy sử dụng mật khẩu mới.');
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveNotifAndPrivacy(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await Promise.all([
        utilitiesService.updateNotificationPreferences(prefs),
        updateMyProfile({ profilePublic: profile.profilePublic }),
        updateAnalyticsConsent(profile.analyticsConsent === 'GRANTED' ? 'GRANTED' : 'DENIED'),
      ]);
      setStoredAnalyticsConsent(profile.analyticsConsent === 'GRANTED' ? 'GRANTED' : 'DENIED');
      await refreshUser();
      setNotice('Đã lưu cài đặt thông báo và quyền riêng tư.');
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  async function handleExportData() {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const data = await exportMyData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `tripmate-data-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setNotice('Đã xuất bản sao dữ liệu cá nhân (JSON).');
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteAccount(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await deleteMyAccount({
        confirmPassword: deleteForm.confirmPassword,
        confirmPhrase: deleteForm.confirmPhrase,
      });
      setStoredAnalyticsConsent('DENIED');
      await logoutUser().catch(() => {});
      router.push('/login');
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleLogout() {
    await logoutUser();
    router.push('/login');
  }

  return (
    <main className="flex-1 w-full max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6 tm-tab-panel">
      <section className="rounded-[24px] bg-[#0B253B] text-white p-6 sm:p-8 shadow-[0_14px_38px_-16px_rgba(11,37,59,0.4)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#A7F3E8]">
            Thiết lập cá nhân &amp; Bảo mật
          </span>
          <h1 className="font-headline text-2xl sm:text-3xl font-extrabold text-white mt-1">Cài đặt tài khoản</h1>
          <p className="text-xs text-white/80 mt-1">
            Đang đăng nhập: <strong className="text-white">{profile.name || user?.name}</strong> ({profile.email || user?.email})
          </p>
        </div>
        <div className="inline-flex flex-wrap rounded-full bg-white/15 border border-white/20 p-1 text-xs">
          {[
            ['account', 'Tài khoản'],
            ['security', 'Bảo mật'],
            ['notifications', 'Thông báo & Riêng tư'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setTab(id);
                setError('');
                setNotice('');
              }}
              className={`px-4 py-1.5 rounded-full font-label font-semibold transition-all ${
                tab === id ? 'bg-white text-[#0B253B] shadow-xs' : 'text-white/85 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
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
        <>
          {tab === 'account' && (
            <div className="flex flex-col gap-5">
              <form onSubmit={handleSaveAccount} className="rounded-xl border border-border bg-surface p-6 shadow-sm flex flex-col gap-4 text-xs">
                <h2 className="font-headline text-base font-bold text-on-surface">Thông tin tài khoản &amp; Khu vực</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label font-semibold text-on-surface">Họ và tên *</span>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={80}
                      value={profile.name}
                      onChange={e => setProfile(p => ({ ...p, name: e.target.value }))}
                      className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-on-surface"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label font-semibold text-on-surface">Email đăng nhập</span>
                    <input
                      type="email"
                      disabled
                      value={profile.email}
                      className="rounded-lg border border-border bg-background/60 px-3 py-2 text-sm text-on-surface-muted cursor-not-allowed"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label font-semibold text-on-surface">Thành phố hiện tại</span>
                    <input
                      type="text"
                      value={profile.city}
                      onChange={e => setProfile(p => ({ ...p, city: e.target.value }))}
                      className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-on-surface"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label font-semibold text-on-surface">Ngôn ngữ</span>
                      <select
                        value={profile.language}
                        onChange={e => setProfile(p => ({ ...p, language: e.target.value }))}
                        className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-on-surface"
                      >
                        <option value="vi">Tiếng Việt</option>
                        <option value="en">English</option>
                      </select>
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label font-semibold text-on-surface">Tiền tệ</span>
                      <select
                        value={profile.currency}
                        onChange={e => setProfile(p => ({ ...p, currency: e.target.value }))}
                        className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-on-surface"
                      >
                        <option value="VND">VND</option>
                        <option value="USD">USD</option>
                      </select>
                    </label>
                  </div>
                </div>
                <div className="flex justify-end pt-2 border-t border-border">
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-5 py-2.5 rounded-lg bg-primary text-on-primary font-label font-semibold hover:bg-primary-hover disabled:opacity-50"
                  >
                    {busy ? 'Đang lưu…' : 'Lưu cài đặt tài khoản'}
                  </button>
                </div>
              </form>

              <section className="rounded-xl border border-border bg-surface p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <strong className="text-sm text-on-surface">Xóa tài khoản</strong>
                  <p className="text-on-surface-muted mt-0.5">
                    Chức năng tự xóa tài khoản hiện chưa khả dụng để tránh làm mất dữ liệu công nợ &amp; chia tiền nhóm của các thành viên khác.
                  </p>
                </div>
                <button
                  type="button"
                  disabled
                  className="px-4 py-2 rounded-lg border border-border bg-background text-on-surface-muted cursor-not-allowed shrink-0"
                >
                  Chưa khả dụng
                </button>
              </section>
            </div>
          )}

          {tab === 'security' && (
            <div className="flex flex-col gap-5">
              <form onSubmit={handleChangePassword} className="rounded-xl border border-border bg-surface p-6 shadow-sm flex flex-col gap-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-headline text-base font-bold text-on-surface">
                    {user?.hasPassword === false ? 'Thiết lập mật khẩu TripMate' : 'Đổi mật khẩu'}
                  </h2>
                  <span className="px-2.5 py-1 rounded-full bg-secondary text-primary font-label font-semibold">
                    Phương thức: {user?.authProvider === 'GOOGLE' ? 'Google OAuth2' : user?.authProvider === 'LOCAL+GOOGLE' ? 'Email + Google' : 'Email & Mật khẩu'}
                  </span>
                </div>
                {user?.hasPassword === false && (
                  <p className="text-xs text-on-surface-muted">
                    Tài khoản của bạn được tạo qua Google. Bạn có thể thiết lập thêm mật khẩu riêng để đăng nhập bằng email khi cần.
                  </p>
                )}
                <div className={`grid grid-cols-1 ${user?.hasPassword === false ? 'sm:grid-cols-2' : 'sm:grid-cols-3'} gap-4`}>
                  {user?.hasPassword !== false && (
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label font-semibold text-on-surface">Mật khẩu hiện tại *</span>
                      <input
                        type="password"
                        required
                        value={pwForm.currentPassword}
                        onChange={e => setPwForm(f => ({ ...f, currentPassword: e.target.value }))}
                        className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-on-surface"
                      />
                    </label>
                  )}
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label font-semibold text-on-surface">Mật khẩu mới (≥ 10 ký tự) *</span>
                    <input
                      type="password"
                      required
                      minLength={10}
                      value={pwForm.newPassword}
                      onChange={e => setPwForm(f => ({ ...f, newPassword: e.target.value }))}
                      className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-on-surface"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label font-semibold text-on-surface">Xác nhận mật khẩu mới *</span>
                    <input
                      type="password"
                      required
                      minLength={10}
                      value={pwForm.confirmPassword}
                      onChange={e => setPwForm(f => ({ ...f, confirmPassword: e.target.value }))}
                      className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-on-surface"
                    />
                  </label>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border">
                  <Link href="/forgot-password" className="text-[11px] text-primary hover:underline">
                    Quên mật khẩu? Đi tới trang khôi phục →
                  </Link>
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-5 py-2.5 rounded-lg bg-primary text-on-primary font-label font-semibold hover:bg-primary-hover disabled:opacity-50"
                  >
                    {busy ? 'Đang cập nhật…' : user?.hasPassword === false ? 'Lưu mật khẩu mới' : 'Cập nhật mật khẩu'}
                  </button>
                </div>
              </form>

              {/* Danger Zone (UI-804) */}
              <section className="rounded-[22px] border border-red-200 bg-red-50/40 p-6 flex flex-col gap-4 text-xs">
                <div>
                  <span className="text-[11px] font-label font-semibold uppercase tracking-[0.14em] text-red-700">
                    Danger Zone
                  </span>
                  <h3 className="font-headline text-base font-bold text-red-900 mt-0.5">Thao tác phiên &amp; Tài khoản</h3>
                </div>

                <div className="rounded-xl border border-red-200 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <strong className="text-sm text-[#102F43]">Đăng xuất phiên hiện tại</strong>
                    <p className="text-[#64748B] mt-0.5">Kết thúc phiên đăng nhập trên trình duyệt này.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm('Bạn có chắc chắn muốn đăng xuất khỏi TripMate trên trình duyệt này?')) {
                        handleLogout();
                      }
                    }}
                    className="px-4 py-2 rounded-full border border-red-300 text-red-700 font-label font-semibold hover:bg-red-50 shrink-0"
                  >
                    Đăng xuất
                  </button>
                </div>

                <div className="rounded-xl border border-border bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <strong className="text-sm text-[#102F43]">Xuất dữ liệu cá nhân (JSON)</strong>
                    <p className="text-[#64748B] mt-0.5">
                      Tải về hồ sơ, địa điểm yêu thích, danh sách chuyến đi và lịch sử AI Credit (không bao gồm mật khẩu hay token).
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleExportData}
                    className="px-4 py-2 rounded-full border border-primary text-primary font-label font-semibold hover:bg-secondary shrink-0 disabled:opacity-50"
                  >
                    Tải xuống JSON
                  </button>
                </div>

                <div className="rounded-xl border border-red-200 bg-white p-4 flex flex-col gap-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <strong className="text-sm text-[#102F43]">Xóa / Ẩn danh hóa tài khoản</strong>
                      <p className="text-[#64748B] mt-0.5">
                        Hệ thống sẽ ẩn danh hóa thông tin cá nhân và xóa token/yêu thích. Nếu bạn đang làm chủ chuyến đi chung có thành viên khác, hãy gỡ/chuyển thành viên trước.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDeleteForm(d => ({ ...d, open: !d.open }))}
                      className="px-4 py-2 rounded-full border border-red-300 text-red-700 font-label font-semibold hover:bg-red-50 shrink-0"
                    >
                      {deleteForm.open ? 'Đóng' : 'Xóa tài khoản'}
                    </button>
                  </div>
                  {deleteForm.open && (
                    <form onSubmit={handleDeleteAccount} className="pt-3 border-t border-red-100 flex flex-col gap-3">
                      {user?.hasPassword === false ? (
                        <label className="flex flex-col gap-1">
                          <span className="font-label font-semibold text-red-900">
                            Nhập chính xác <code>XOA TAI KHOAN</code> để xác nhận
                          </span>
                          <input
                            type="text"
                            required
                            value={deleteForm.confirmPhrase}
                            onChange={e => setDeleteForm(d => ({ ...d, confirmPhrase: e.target.value }))}
                            placeholder="XOA TAI KHOAN"
                            className="rounded-lg border border-red-200 bg-background px-3 py-2 text-sm text-on-surface"
                          />
                        </label>
                      ) : (
                        <label className="flex flex-col gap-1">
                          <span className="font-label font-semibold text-red-900">
                            Nhập mật khẩu hiện tại để xác nhận xóa tài khoản
                          </span>
                          <input
                            type="password"
                            required
                            value={deleteForm.confirmPassword}
                            onChange={e => setDeleteForm(d => ({ ...d, confirmPassword: e.target.value }))}
                            placeholder="Mật khẩu hiện tại"
                            className="rounded-lg border border-red-200 bg-background px-3 py-2 text-sm text-on-surface"
                          />
                        </label>
                      )}
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setDeleteForm({ confirmPassword: '', confirmPhrase: '', open: false })}
                          className="px-4 py-2 rounded-lg border border-border text-on-surface font-label"
                        >
                          Hủy
                        </button>
                        <button
                          type="submit"
                          disabled={busy}
                          className="px-4 py-2 rounded-lg bg-red-600 text-white font-label font-semibold hover:bg-red-700 disabled:opacity-50"
                        >
                          {busy ? 'Đang xử lý…' : 'Xác nhận ẩn danh hóa & xóa'}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </section>
            </div>
          )}

          {tab === 'notifications' && (
            <form onSubmit={handleSaveNotifAndPrivacy} className="rounded-xl border border-border bg-surface p-6 shadow-sm flex flex-col gap-5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-headline text-base font-bold text-on-surface">Cài đặt Thông báo &amp; Quyền riêng tư</h2>
                  <p className="text-[11px] text-on-surface-muted mt-0.5">
                    Quản lý nhóm thông báo nhận được, khung giờ yên lặng và thời điểm nhắc lịch cá nhân.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    setError('');
                    try {
                      const res = await utilitiesService.resetNotificationPreferences();
                      if (res?.data) setPrefs(res.data);
                      setNotice('Đã khôi phục cài đặt thông báo mặc định.');
                    } catch (err) {
                      setError(err?.message || 'Không thể khôi phục mặc định.');
                    } finally {
                      setBusy(false);
                    }
                  }}
                  className="rounded-lg border border-border px-3 py-1.5 font-semibold text-on-surface hover:bg-background"
                >
                  Khôi phục mặc định
                </button>
              </div>

              <div className="space-y-2">
                <h3 className="font-semibold text-on-surface">Nhóm thông báo nghiệp vụ</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    ['tripInvitationsEnabled', 'Lời mời & thành viên chuyến đi'],
                    ['taskRemindersEnabled', 'Phân công & nhắc công việc sắp đến hạn'],
                    ['departureRemindersEnabled', 'Nhắc lịch khởi hành, hoạt động & lưu trú'],
                    ['checklistRemindersEnabled', 'Nhắc hoàn thành checklist hành lý'],
                    ['financeAlertsEnabled', 'Khoản chi mới & xác nhận công nợ nhóm'],
                    ['aiAlertsEnabled', 'Kết quả AI & cảnh báo AI Credits'],
                    ['communityEnabled', 'Cộng đồng du lịch & kết quả báo cáo'],
                    ['productUpdatesEnabled', 'Thông báo cập nhật sản phẩm từ quản trị viên'],
                  ].map(([key, label]) => (
                    <label key={key} className="flex items-center gap-2.5 rounded-lg border border-border bg-background p-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(prefs[key] ?? true)}
                        onChange={e => setPrefs(p => ({ ...p, [key]: e.target.checked }))}
                      />
                      <span className="text-on-surface">{label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="font-semibold text-on-surface">Kênh nhận thông báo</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex items-center gap-2.5 rounded-lg border border-border bg-background p-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(prefs.inAppEnabled ?? true)}
                      onChange={e => setPrefs(p => ({ ...p, inAppEnabled: e.target.checked }))}
                    />
                    <span className="text-on-surface">Trong ứng dụng (Trung tâm thông báo &amp; Chuông)</span>
                  </label>
                  <label className={`flex items-start gap-2.5 rounded-lg border border-border bg-background p-3 ${prefs.emailChannelAvailable ? 'cursor-pointer' : 'opacity-70'}`}>
                    <input
                      type="checkbox"
                      disabled={!prefs.emailChannelAvailable}
                      checked={Boolean(prefs.emailChannelAvailable && prefs.emailEnabled)}
                      onChange={e => setPrefs(p => ({ ...p, emailEnabled: e.target.checked }))}
                      className="mt-0.5"
                    />
                    <div>
                      <span className="text-on-surface block">Email</span>
                      {!prefs.emailChannelAvailable && (
                        <span className="text-[11px] text-on-surface-muted block mt-0.5">
                          Chưa khả dụng: hệ thống chưa cấu hình máy chủ SMTP.
                        </span>
                      )}
                    </div>
                  </label>
                </div>
                <p className="text-[11px] text-on-surface-muted">
                  Thông báo đẩy trình duyệt (Web Push) chưa khả dụng trong phiên bản hiện tại; hệ thống sử dụng cập nhật SSE trực tiếp khi mở ứng dụng.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-semibold text-on-surface">Nhắc trước khởi hành (giờ)</span>
                  <input
                    type="number"
                    min={1}
                    max={168}
                    value={prefs.departureHoursBefore ?? 24}
                    onChange={e => setPrefs(p => ({ ...p, departureHoursBefore: Number(e.target.value || 24) }))}
                    className="rounded-lg border border-border bg-background px-3 py-2 text-xs tm-num"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-semibold text-on-surface">Nhắc trước hoạt động (phút)</span>
                  <input
                    type="number"
                    min={5}
                    max={240}
                    value={prefs.activityMinutesBefore ?? 30}
                    onChange={e => setPrefs(p => ({ ...p, activityMinutesBefore: Number(e.target.value || 30) }))}
                    className="rounded-lg border border-border bg-background px-3 py-2 text-xs tm-num"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-semibold text-on-surface">Giờ yên lặng (từ – đến)</span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="time"
                      value={prefs.quietHoursStart || ''}
                      onChange={e => setPrefs(p => ({ ...p, quietHoursStart: e.target.value }))}
                      className="flex-1 rounded-lg border border-border bg-background px-2 py-2 text-xs"
                    />
                    <span>–</span>
                    <input
                      type="time"
                      value={prefs.quietHoursEnd || ''}
                      onChange={e => setPrefs(p => ({ ...p, quietHoursEnd: e.target.value }))}
                      className="flex-1 rounded-lg border border-border bg-background px-2 py-2 text-xs"
                    />
                  </div>
                </label>
              </div>

              <div className="rounded-lg border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-[11px] text-amber-950">
                Các thông báo bảo mật quan trọng (đổi mật khẩu, xác minh email, khóa/mở khóa tài khoản) luôn được bật để bảo vệ tài khoản của bạn.
              </div>

              <label className="flex items-center gap-2.5 rounded-lg border border-border bg-background p-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={profile.profilePublic}
                  onChange={e => setProfile(p => ({ ...p, profilePublic: e.target.checked }))}
                />
                <span className="text-on-surface">Quyền riêng tư: Cho phép hiển thị tên và thành phố trên cộng đồng du lịch</span>
              </label>

              <label className="flex items-center gap-2.5 rounded-lg border border-border bg-background p-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={profile.analyticsConsent === 'GRANTED'}
                  onChange={e => setProfile(p => ({ ...p, analyticsConsent: e.target.checked ? 'GRANTED' : 'DENIED' }))}
                />
                <span className="text-on-surface">
                  Đồng ý phân tích lưu lượng (Google Analytics 4 &amp; Vercel Web Analytics — mặc định tắt, không gửi PII).{' '}
                  <Link href="/privacy" className="text-primary hover:underline font-semibold">Chi tiết</Link>
                </span>
              </label>

              <div className="flex items-center justify-between pt-2 border-t border-border">
                <Link href="/app/notifications" className="text-primary font-label hover:underline">
                  Mở Trung tâm thông báo →
                </Link>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2.5 rounded-lg bg-primary text-on-primary font-label font-semibold hover:bg-primary-hover disabled:opacity-50"
                >
                  {busy ? 'Đang lưu…' : 'Lưu thông báo & quyền riêng tư'}
                </button>
              </div>
            </form>
          )}
        </>
      )}
    </main>
  );
}
