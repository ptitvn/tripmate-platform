'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { adminService } from '@/services/admin.service';
import { formatAdminDateTimeVn } from '@/lib/admin-navigation';

function authMethodLabel(code) {
  const c = String(code || 'PASSWORD').toUpperCase();
  if (c === 'PASSWORD_AND_GOOGLE') return 'Email + Google';
  if (c === 'GOOGLE') return 'Google OAuth';
  return 'Email & Mật khẩu';
}

function statusBadge(status) {
  const s = String(status || 'ACTIVE').toUpperCase();
  if (s === 'ACTIVE') return { cls: 'bg-[#DCEDE5] text-[#103D35] border-[#087F73]/25', label: 'Đang hoạt động' };
  if (s === 'SUSPENDED') return { cls: 'bg-red-50 text-red-700 border-red-200', label: 'Tạm khóa' };
  return { cls: 'bg-slate-100 text-slate-700 border-slate-300', label: s };
}

export default function AdminUserManagement() {
  const { user: currentUser } = useAuth();
  const searchParams = useSearchParams();
  const deepLinkUserId = searchParams.get('userId') || '';
  const [qInput, setQInput] = useState('');
  const [filters, setFilters] = useState({
    q: '',
    status: 'ALL',
    role: 'ALL',
    authProvider: 'ALL',
  });
  const [page, setPage] = useState(0);
  const pageSize = 15;

  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState({ page: 0, totalItems: 0, totalPages: 1 });
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Account detail drawer & status modal
  const [selectedUser, setSelectedUser] = useState(null);
  const [statusTarget, setStatusTarget] = useState(null);
  const [statusReason, setStatusReason] = useState('');
  const [busyStatus, setBusyStatus] = useState(false);

  const loadUsers = useCallback(
    async (activeFilters = filters, targetPage = page) => {
      setLoading(true);
      setError('');
      try {
        const res = await adminService.listUsers({
          ...activeFilters,
          page: targetPage,
          size: pageSize,
        });
        const d = res?.data || {};
        setUsers(Array.isArray(d.items) ? d.items : []);
        setMeta({
          page: Number(d.page ?? targetPage),
          totalItems: Number(d.totalItems ?? 0),
          totalPages: Math.max(1, Number(d.totalPages ?? 1)),
        });
        if (d.stats) setStats(d.stats);
      } catch (err) {
        setError(err?.message || 'Không thể tải danh sách người dùng.');
      } finally {
        setLoading(false);
      }
    },
    [filters, page]
  );

  useEffect(() => {
    let active = true;
    const t = setTimeout(() => {
      if (active) loadUsers(filters, page);
    }, 0);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [filters, page, loadUsers]);

  // Honor deep link `/admin?tab=users&userId={id}` from Community Moderation (Phase 17.1C Section 05.7)
  useEffect(() => {
    if (!deepLinkUserId) return undefined;
    let active = true;
    const t = setTimeout(() => {
      if (!active) return;
      adminService
        .getUser(deepLinkUserId)
        .then((res) => {
          if (active && res?.data) {
            setSelectedUser(res.data);
          }
        })
        .catch(() => {});
    }, 0);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [deepLinkUserId]);

  useEffect(() => {
    if (!selectedUser && !statusTarget) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setSelectedUser(null);
        setStatusTarget(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedUser, statusTarget]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    setPage(0);
    setFilters((prev) => ({ ...prev, q: qInput.trim() }));
  }

  function updateFilter(key, val) {
    setPage(0);
    setFilters((prev) => ({ ...prev, [key]: val }));
  }

  function openStatusDialog(u) {
    const nextStatus = u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    setStatusTarget({ user: u, nextStatus });
    setStatusReason(
      nextStatus === 'SUSPENDED'
        ? 'Tạm khóa tài khoản để rà soát bảo mật/vi phạm'
        : 'Khôi phục quyền hoạt động tài khoản'
    );
  }

  async function confirmStatusChange(e) {
    e.preventDefault();
    if (!statusTarget || !statusReason.trim() || busyStatus) return;
    setBusyStatus(true);
    setError('');
    setNotice('');
    try {
      const updatedRes = await adminService.updateUserStatus(
        statusTarget.user.id,
        statusTarget.nextStatus,
        statusReason.trim()
      );
      const updatedUser = updatedRes?.data || null;
      setNotice(
        `Đã chuyển tài khoản ${statusTarget.user.name} (#${statusTarget.user.id}) sang trạng thái ${
          statusTarget.nextStatus === 'ACTIVE' ? 'Đang hoạt động' : 'Tạm khóa'
        } (đã ghi Audit Log).`
      );
      if (selectedUser && updatedUser && selectedUser.id === updatedUser.id) {
        setSelectedUser(updatedUser);
      }
      setStatusTarget(null);
      await loadUsers(filters, page);
    } catch (err) {
      setError(err?.message || 'Không thể thay đổi trạng thái tài khoản.');
    } finally {
      setBusyStatus(false);
    }
  }

  return (
    <section className="space-y-4" data-testid="admin-user-management-module">
      {/* User Statistics Row */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {[
            ['Tổng tài khoản', stats.totalUsers, 'Toàn hệ thống'],
            ['Đang hoạt động', stats.activeUsers, 'Trạng thái ACTIVE'],
            ['Bị tạm khóa', stats.suspendedUsers, 'SUSPENDED / DISABLED'],
            ['Quản trị viên', stats.adminUsers, 'Vai trò ADMIN'],
            ['Liên kết Google', stats.googleLinkedUsers, 'OAuth2 Google'],
          ].map(([label, val, sub]) => (
            <div key={label} className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
              <p className="text-[11px] text-[#64748B] font-medium">{label}</p>
              <p className="font-headline text-2xl font-extrabold text-[#142D29] tm-num mt-0.5">
                {Number(val || 0).toLocaleString('vi-VN')}
              </p>
              <p className="text-[10px] text-[#64748B] mt-0.5">{sub}</p>
            </div>
          ))}
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          {error}
        </div>
      )}
      {notice && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
          {notice}
        </div>
      )}

      {/* Search & Filters */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5 space-y-3.5 shadow-xs">
        <form onSubmit={handleSearchSubmit} className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={qInput}
            onChange={(e) => setQInput(e.target.value)}
            placeholder="Tìm theo ID, họ tên hoặc địa chỉ email..."
            className="flex-1 min-w-[220px] rounded-xl border border-[#E2E8F0] px-3.5 py-2 text-xs text-[#142D29]"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#103D35] hover:bg-[#087F73] px-4 py-2 text-xs font-label font-semibold text-white transition-colors"
          >
            Tìm kiếm
          </button>
          <button
            type="button"
            onClick={() => loadUsers(filters, page)}
            className="inline-flex items-center gap-1 rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] hover:border-[#087F73] px-3.5 py-2 text-xs font-label font-semibold text-[#142D29]"
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              refresh
            </span>
            <span>Làm mới</span>
          </button>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold text-[#64748B]">Trạng thái tài khoản</span>
            <select
              value={filters.status}
              onChange={(e) => updateFilter('status', e.target.value)}
              className="rounded-xl border border-[#E2E8F0] px-3 py-1.5 text-xs text-[#142D29]"
            >
              <option value="ALL">Tất cả trạng thái</option>
              <option value="ACTIVE">Đang hoạt động (ACTIVE)</option>
              <option value="SUSPENDED">Tạm khóa (SUSPENDED)</option>
              <option value="DISABLED">Đã vô hiệu hóa / Xóa (DISABLED)</option>
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold text-[#64748B]">Vai trò phân quyền</span>
            <select
              value={filters.role}
              onChange={(e) => updateFilter('role', e.target.value)}
              className="rounded-xl border border-[#E2E8F0] px-3 py-1.5 text-xs text-[#142D29]"
            >
              <option value="ALL">Tất cả vai trò</option>
              <option value="USER">Người dùng (USER)</option>
              <option value="ADMIN">Quản trị viên (ADMIN)</option>
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold text-[#64748B]">Phương thức đăng nhập</span>
            <select
              value={filters.authProvider}
              onChange={(e) => updateFilter('authProvider', e.target.value)}
              className="rounded-xl border border-[#E2E8F0] px-3 py-1.5 text-xs text-[#142D29]"
            >
              <option value="ALL">Tất cả phương thức</option>
              <option value="PASSWORD">Chỉ Email &amp; Mật khẩu</option>
              <option value="GOOGLE">Có liên kết Google OAuth</option>
              <option value="PASSWORD_AND_GOOGLE">Email + Google OAuth</option>
            </select>
          </label>
        </div>

        <p className="text-[11px] text-[#64748B] tm-num">
          Kết quả lọc: <strong className="text-[#142D29]">{meta.totalItems}</strong> tài khoản · Trang{' '}
          <strong className="text-[#142D29]">{meta.page + 1}</strong>/{meta.totalPages}
        </p>
      </div>

      {/* Users Table */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5 shadow-xs space-y-3">
        {loading ? (
          <div className="space-y-2.5 py-4" aria-busy="true">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-10 rounded-xl bg-[#F1F5F3] animate-pulse" />
            ))}
          </div>
        ) : users.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8F7F3] p-8 text-center text-xs text-[#64748B]">
            Không có tài khoản nào khớp bộ lọc hiện tại.
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E2E8F0] text-[#64748B]">
                  <tr>
                    <th className="py-2.5 pr-3">ID</th>
                    <th className="py-2.5 pr-3">Tài khoản</th>
                    <th className="py-2.5 pr-3">Vai trò</th>
                    <th className="py-2.5 pr-3">Đăng nhập</th>
                    <th className="py-2.5 pr-3">Số dư Credit</th>
                    <th className="py-2.5 pr-3">Ngày tạo</th>
                    <th className="py-2.5 pr-3">Trạng thái</th>
                    <th className="py-2.5 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {users.map((u) => {
                    const badge = statusBadge(u.status);
                    const isSelf = currentUser && Number(currentUser.id) === Number(u.id);
                    return (
                      <tr key={u.id} className="hover:bg-[#F8FAF9] transition-colors">
                        <td className="py-2.5 pr-3 tm-num font-semibold text-[#142D29]">#{u.id}</td>
                        <td className="py-2.5 pr-3">
                          <p className="font-semibold text-[#142D29]">
                            {u.name}
                            {isSelf && (
                              <span className="ml-1.5 rounded-full bg-[#E5F5EF] px-2 py-0.5 text-[10px] text-[#087F73]">
                                Bạn
                              </span>
                            )}
                          </p>
                          <p className="text-[11px] text-[#64748B]">{u.email}</p>
                        </td>
                        <td className="py-2.5 pr-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              String(u.role).toUpperCase() === 'ADMIN'
                                ? 'bg-[#103D35] text-[#E5C992]'
                                : 'bg-[#F1F5F3] text-[#142D29]'
                            }`}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td className="py-2.5 pr-3 text-[#475569]">{authMethodLabel(u.authProvider)}</td>
                        <td className="py-2.5 pr-3 tm-num">
                          <strong className="text-[#142D29]">{u.creditsRemaining} Cr</strong>
                          <span className="text-[11px] text-[#64748B] block">Đã dùng: {u.totalCreditsUsed}</span>
                        </td>
                        <td className="py-2.5 pr-3 whitespace-nowrap tm-num text-[#64748B]">
                          {formatAdminDateTimeVn(u.createdAt)}
                        </td>
                        <td className="py-2.5 pr-3 whitespace-nowrap">
                          <span className={`inline-flex px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${badge.cls}`}>
                            {badge.label}
                          </span>
                        </td>
                        <td className="py-2.5 text-right whitespace-nowrap space-x-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedUser(u)}
                            className="rounded-lg border border-[#E2E8F0] bg-white hover:border-[#087F73] px-2.5 py-1 text-[11px] font-semibold text-[#142D29]"
                          >
                            Chi tiết
                          </button>
                          <Link
                            href={`/admin?tab=credits&userId=${u.id}`}
                            className="inline-block rounded-lg border border-[#087F73]/30 bg-[#E5F5EF]/60 hover:bg-[#E5F5EF] px-2.5 py-1 text-[11px] font-semibold text-[#087F73]"
                          >
                            Quản lý Credit
                          </Link>
                          <button
                            type="button"
                            disabled={isSelf && u.status === 'ACTIVE'}
                            title={isSelf ? 'Không thể tự khóa tài khoản quản trị đang đăng nhập' : undefined}
                            onClick={() => openStatusDialog(u)}
                            className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold disabled:opacity-40 disabled:cursor-not-allowed ${
                              u.status === 'ACTIVE'
                                ? 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                                : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                            }`}
                          >
                            {u.status === 'ACTIVE' ? 'Khóa' : 'Mở khóa'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-2.5">
              {users.map((u) => {
                const badge = statusBadge(u.status);
                const isSelf = currentUser && Number(currentUser.id) === Number(u.id);
                return (
                  <div key={u.id} className="rounded-xl border border-[#E2E8F0] p-3 text-xs space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-[#142D29] truncate">
                          #{u.id} · {u.name}
                        </p>
                        <p className="text-[11px] text-[#64748B] truncate">{u.email}</p>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold shrink-0 ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B]">
                      <span>
                        {u.role} · {authMethodLabel(u.authProvider)}
                      </span>
                      <strong className="text-[#087F73] tm-num">{u.creditsRemaining} Cr</strong>
                    </div>
                    <div className="flex flex-wrap items-center justify-end gap-2 pt-1.5 border-t border-[#E2E8F0]/70">
                      <button
                        type="button"
                        onClick={() => setSelectedUser(u)}
                        className="text-[#142D29] font-semibold"
                      >
                        Chi tiết
                      </button>
                      <Link href={`/admin?tab=credits&userId=${u.id}`} className="text-[#087F73] font-semibold">
                        Quản lý Credit
                      </Link>
                      {!isSelf && (
                        <button
                          type="button"
                          onClick={() => openStatusDialog(u)}
                          className={u.status === 'ACTIVE' ? 'text-red-600 font-semibold' : 'text-emerald-700 font-semibold'}
                        >
                          {u.status === 'ACTIVE' ? 'Khóa' : 'Mở khóa'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Pagination */}
        {meta.totalPages > 1 && (
          <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0] text-xs">
            <span className="text-[#64748B] tm-num">
              Trang {meta.page + 1} / {meta.totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={meta.page <= 0 || loading}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] disabled:opacity-40"
              >
                Trước
              </button>
              <button
                type="button"
                disabled={meta.page + 1 >= meta.totalPages || loading}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] disabled:opacity-40"
              >
                Sau
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Account Detail Drawer */}
      {selectedUser && (
        <div
          className="fixed inset-0 z-[130] flex justify-end bg-black/45"
          role="dialog"
          aria-modal="true"
          aria-label="Chi tiết tài khoản người dùng"
        >
          <button
            type="button"
            aria-label="Đóng chi tiết tài khoản"
            className="flex-1 cursor-default"
            onClick={() => setSelectedUser(null)}
          />
          <aside className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl border-l border-[#E2E8F0] flex flex-col justify-between overflow-y-auto">
            <div className="p-6 space-y-5">
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
                <div>
                  <span className="text-[11px] font-label font-semibold uppercase tracking-wider text-[#087F73]">
                    Hồ sơ tài khoản #{selectedUser.id}
                  </span>
                  <h2 className="font-headline text-lg font-extrabold text-[#142D29] mt-0.5">{selectedUser.name}</h2>
                  <p className="text-xs text-[#64748B]">{selectedUser.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedUser(null)}
                  aria-label="Đóng"
                  className="w-8 h-8 rounded-lg border border-[#E2E8F0] flex items-center justify-center text-[#64748B] hover:text-[#142D29]"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>

              <dl className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-[#F8F7F3] p-3">
                  <dt className="text-[#64748B]">Vai trò</dt>
                  <dd className="font-bold text-[#142D29] mt-0.5">{selectedUser.role}</dd>
                </div>
                <div className="rounded-xl bg-[#F8F7F3] p-3">
                  <dt className="text-[#64748B]">Trạng thái</dt>
                  <dd className="font-bold text-[#142D29] mt-0.5">{statusBadge(selectedUser.status).label}</dd>
                </div>
                <div className="rounded-xl bg-[#F8F7F3] p-3">
                  <dt className="text-[#64748B]">Phương thức đăng nhập</dt>
                  <dd className="font-semibold text-[#142D29] mt-0.5">{authMethodLabel(selectedUser.authProvider)}</dd>
                </div>
                <div className="rounded-xl bg-[#F8F7F3] p-3">
                  <dt className="text-[#64748B]">Xác minh email</dt>
                  <dd className="font-semibold text-[#142D29] mt-0.5">
                    {selectedUser.emailVerified ? 'Đã xác minh' : 'Chưa xác minh'}
                  </dd>
                </div>
                <div className="rounded-xl bg-[#F8F7F3] p-3">
                  <dt className="text-[#64748B]">Số chuyến đi sở hữu</dt>
                  <dd className="font-bold text-[#142D29] mt-0.5 tm-num">{selectedUser.tripCount ?? 0} chuyến</dd>
                </div>
                <div className="rounded-xl bg-[#F8F7F3] p-3">
                  <dt className="text-[#64748B]">Số dư AI Credit</dt>
                  <dd className="font-bold text-[#087F73] mt-0.5 tm-num">
                    {selectedUser.creditsRemaining} Cr (đã dùng {selectedUser.totalCreditsUsed})
                  </dd>
                </div>
                <div className="rounded-xl bg-[#F8F7F3] p-3 col-span-2">
                  <dt className="text-[#64748B]">Ngày tạo tài khoản</dt>
                  <dd className="font-semibold text-[#142D29] mt-0.5 tm-num">
                    {formatAdminDateTimeVn(selectedUser.createdAt)}
                  </dd>
                </div>
                <div className="rounded-xl bg-[#F8F7F3] p-3 col-span-2">
                  <dt className="text-[#64748B]">Cập nhật gần nhất</dt>
                  <dd className="font-semibold text-[#142D29] mt-0.5 tm-num">
                    {formatAdminDateTimeVn(selectedUser.updatedAt)}
                  </dd>
                </div>
              </dl>

              <div className="rounded-xl border border-[#087F73]/25 bg-[#E5F5EF]/50 p-4 text-xs space-y-2">
                <p className="font-semibold text-[#103D35]">Quản lý số dư &amp; lịch sử AI Credit</p>
                <p className="text-[#475569]">
                  Chuyển sang module Credit Management chuyên biệt để xem toàn bộ sổ cái giao dịch và cộng/trừ Credit an toàn cho người dùng này.
                </p>
                <Link
                  href={`/admin?tab=credits&userId=${selectedUser.id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#087F73] hover:bg-[#06695F] px-4 py-2 text-xs font-label font-semibold text-white"
                >
                  <span>Mở Quản lý Credit cho #{selectedUser.id}</span>
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </Link>
              </div>
            </div>

            <div className="p-4 border-t border-[#E2E8F0] bg-[#F8F7F3] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#142D29]"
              >
                Đóng
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Confirm Lock / Unlock Modal */}
      {statusTarget && (
        <div
          className="fixed inset-0 z-[140] flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Xác nhận thay đổi trạng thái tài khoản"
        >
          <form
            onSubmit={confirmStatusChange}
            className="w-full max-w-md rounded-2xl bg-white border border-[#E2E8F0] p-6 shadow-xl space-y-4 text-xs"
          >
            <div>
              <h3 className="font-headline text-base font-extrabold text-[#142D29]">
                {statusTarget.nextStatus === 'SUSPENDED' ? 'Tạm khóa tài khoản' : 'Mở khóa tài khoản'} #
                {statusTarget.user.id}
              </h3>
              <p className="text-[#64748B] mt-1">
                Tài khoản: <strong className="text-[#142D29]">{statusTarget.user.name}</strong> (
                {statusTarget.user.email}). Thao tác sẽ có hiệu lực tức thì và ghi vào Audit Log.
              </p>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-semibold text-[#142D29]">Lý do thực hiện (bắt buộc) *</span>
              <input
                type="text"
                required
                maxLength={300}
                value={statusReason}
                onChange={(e) => setStatusReason(e.target.value)}
                className="rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs text-[#142D29]"
              />
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStatusTarget(null)}
                className="rounded-xl border border-[#E2E8F0] px-4 py-2 font-semibold text-[#142D29]"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={busyStatus || !statusReason.trim()}
                className={`rounded-xl px-4 py-2 font-semibold text-white disabled:opacity-50 ${
                  statusTarget.nextStatus === 'SUSPENDED' ? 'bg-red-600 hover:bg-red-700' : 'bg-[#087F73] hover:bg-[#06695F]'
                }`}
              >
                {busyStatus
                  ? 'Đang xử lý…'
                  : statusTarget.nextStatus === 'SUSPENDED'
                  ? 'Xác nhận tạm khóa'
                  : 'Xác nhận mở khóa'}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
