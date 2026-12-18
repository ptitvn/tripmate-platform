'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import AdminLayout from '@/components/layouts/AdminLayout';
import { adminService } from '@/services/admin.service';

const VALID_TABS = new Set(['dashboard', 'users', 'destinations', 'moderation', 'ai', 'credits', 'system', 'audit']);

function AdminConsoleInner() {
  const searchParams = useSearchParams();
  const urlTab = searchParams.get('tab');
  const [authState, setAuthState] = useState('checking'); // checking | authorized | unauthenticated | forbidden
  const [tab, setTab] = useState(() => (urlTab && VALID_TABS.has(urlTab) ? (urlTab === 'credits' ? 'users' : urlTab === 'audit' ? 'system' : urlTab) : 'dashboard'));
  const [days, setDays] = useState(30);

  useEffect(() => {
    if (urlTab && VALID_TABS.has(urlTab)) {
      const id = setTimeout(() => {
        setTab(urlTab === 'credits' ? 'users' : urlTab === 'audit' ? 'system' : urlTab);
      }, 0);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [urlTab]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Data states
  const [summary, setSummary] = useState(null);
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [destinations, setDestinations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [reports, setReports] = useState([]);
  const [aiConfig, setAiConfig] = useState(null);
  const [aiUsage, setAiUsage] = useState(null);
  const [health, setHealth] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);

  // Credit adjustment form
  const [adjUserId, setAdjUserId] = useState('');
  const [adjAmount, setAdjAmount] = useState('5');
  const [adjType, setAdjType] = useState('GRANT');
  const [adjReason, setAdjReason] = useState('');

  // New destination form
  const [destName, setDestName] = useState('');
  const [destProvince, setDestProvince] = useState('Đà Lạt');
  const [destRegion, setDestRegion] = useState('Tây Nguyên');
  const [destCategory, setDestCategory] = useState('Thiên nhiên');
  const [destShortDesc, setDestShortDesc] = useState('');

  async function refreshAdminData(periodDays = days, q = userSearch) {
    try {
      const [sumRes, userRes, destRes, catRes, repRes, cfgRes, usageRes, healthRes, auditRes] = await Promise.all([
        adminService.getDashboardSummary(periodDays),
        adminService.listUsers({ q, size: 30 }),
        adminService.listDestinations({}),
        adminService.listCategories(),
        adminService.listModerationReports(''),
        adminService.getAiConfig(),
        adminService.getAiUsageSummary(periodDays),
        adminService.getSystemHealth(),
        adminService.listAuditLogs(''),
      ]);
      setSummary(sumRes?.data || null);
      setUsers(userRes?.data?.items || []);
      setDestinations(destRes?.data || []);
      setCategories(catRes?.data || []);
      setReports(repRes?.data || []);
      setAiConfig(cfgRes?.data || null);
      setAiUsage(usageRes?.data || null);
      setHealth(healthRes?.data || null);
      setAuditLogs(auditRes?.data || []);
      setAuthState('authorized');
    } catch (err) {
      const status = err?.status;
      if (status === 401) {
        setAuthState('unauthenticated');
      } else if (status === 403) {
        setAuthState('forbidden');
      } else {
        setError(err?.message || 'Không thể tải dữ liệu quản trị.');
        setAuthState('forbidden');
      }
    }
  }

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const [sumRes, userRes, destRes, catRes, repRes, cfgRes, usageRes, healthRes, auditRes] = await Promise.all([
          adminService.getDashboardSummary(days),
          adminService.listUsers({ size: 30 }),
          adminService.listDestinations({}),
          adminService.listCategories(),
          adminService.listModerationReports(''),
          adminService.getAiConfig(),
          adminService.getAiUsageSummary(days),
          adminService.getSystemHealth(),
          adminService.listAuditLogs(''),
        ]);
        if (!active) return;
        setSummary(sumRes?.data || null);
        setUsers(userRes?.data?.items || []);
        setDestinations(destRes?.data || []);
        setCategories(catRes?.data || []);
        setReports(repRes?.data || []);
        setAiConfig(cfgRes?.data || null);
        setAiUsage(usageRes?.data || null);
        setHealth(healthRes?.data || null);
        setAuditLogs(auditRes?.data || []);
        setAuthState('authorized');
      } catch (err) {
        if (!active) return;
        if (err?.status === 401) {
          setAuthState('unauthenticated');
        } else {
          setAuthState('forbidden');
        }
      }
    }
    init();
    return () => { active = false; };
  }, [days]);

  async function handleToggleUserStatus(u) {
    const next = u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    const actionLabel = next === 'SUSPENDED' ? 'tạm khóa' : 'mở khóa';
    if (!window.confirm(`Xác nhận ${actionLabel} tài khoản ${u.fullName || u.email} (#${u.id})? Thao tác sẽ được ghi vào Audit Log.`)) {
      return;
    }
    setError('');
    setNotice('');
    try {
      await adminService.updateUserStatus(u.id, next, next === 'SUSPENDED' ? 'Tạm khóa từ Admin Console' : 'Mở khóa từ Admin Console');
      setNotice(`Đã chuyển tài khoản #${u.id} sang trạng thái ${next} (đã ghi Audit Log).`);
      await refreshAdminData();
    } catch (err) {
      setError(err?.message || 'Không thể thay đổi trạng thái tài khoản.');
    }
  }

  async function handleAdjustCredits(e) {
    e.preventDefault();
    if (!adjUserId || !adjReason.trim()) return;
    setError('');
    setNotice('');
    try {
      const res = await adminService.adjustCredits({
        userId: Number(adjUserId),
        adjustmentAmount: Number(adjAmount),
        adjustmentType: adjType,
        reason: adjReason.trim(),
        idempotencyKey: `ui-adm-cr-${Date.now()}`,
      });
      setAdjReason('');
      setNotice(`Đã điều chỉnh Credit cho User #${adjUserId}: ${res?.data?.balanceBefore} → ${res?.data?.balanceAfter}.`);
      await refreshAdminData();
    } catch (err) {
      setError(err?.message || 'Không thể điều chỉnh AI Credit.');
    }
  }

  async function handleCreateDestination(e) {
    e.preventDefault();
    if (!destName.trim()) return;
    setError('');
    setNotice('');
    try {
      await adminService.createDestination({
        name: destName.trim(),
        province: destProvince,
        region: destRegion,
        category: destCategory,
        shortDescription: destShortDesc.trim() || destName.trim(),
        description: destShortDesc.trim() || destName.trim(),
      });
      setDestName('');
      setDestShortDesc('');
      setNotice('Đã thêm địa điểm mới (mặc định UNVERIFIED).');
      await refreshAdminData();
    } catch (err) {
      setError(err?.message || 'Không thể thêm địa điểm.');
    }
  }

  async function handleToggleAiEmergency() {
    if (!aiConfig) return;
    const next = !aiConfig.aiEnabled;
    setError('');
    setNotice('');
    try {
      await adminService.patchAiConfig({
        aiEnabled: next,
        reason: next ? 'Kích hoạt lại AI từ Admin Console' : 'Tạm dừng khẩn cấp AI (Emergency Disable)',
      });
      setNotice(next ? 'Đã kích hoạt lại hệ thống AI.' : 'Đã tạm dừng khẩn cấp AI (Emergency Disable).');
      await refreshAdminData();
    } catch (err) {
      setError(err?.message || 'Không thể cập nhật trạng thái AI.');
    }
  }

  async function handleDecideReport(reportId, reportStatus, postStatus) {
    setError('');
    setNotice('');
    try {
      await adminService.decideModerationReport(reportId, {
        reportStatus,
        postStatus,
        resolution: `Xử lý từ Admin Console: ${reportStatus}`,
      });
      setNotice(`Đã xử lý báo cáo #${reportId}.`);
      await refreshAdminData();
    } catch (err) {
      setError(err?.message || 'Không thể xử lý báo cáo.');
    }
  }

  if (authState === 'checking') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-sm text-on-surface-muted">
        Đang xác thực quyền Quản trị viên...
      </div>
    );
  }

  if (authState === 'unauthenticated') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <div className="max-w-md w-full rounded-2xl border border-border bg-surface p-6 text-center space-y-3">
          <h1 className="text-lg font-bold text-on-surface">Yêu cầu đăng nhập Quản trị viên</h1>
          <p className="text-xs text-on-surface-muted">Vui lòng đăng nhập bằng tài khoản có quyền ADMIN.</p>
          <Link href="/login" className="inline-block rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-on-primary">
            Đi tới trang Đăng nhập
          </Link>
        </div>
      </div>
    );
  }

  if (authState === 'forbidden') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <div className="max-w-md w-full rounded-2xl border border-red-200 bg-surface p-6 text-center space-y-3">
          <h1 className="text-lg font-bold text-red-700">403 — Không có quyền truy cập</h1>
          <p className="text-xs text-on-surface-muted">
            Tài khoản hiện tại không có vai trò ADMIN. Mọi truy cập trái phép vào Admin API đều bị chặn ở Backend.
          </p>
          <Link href="/app/dashboard" className="inline-block rounded-full bg-[#103D35] px-5 py-2 text-xs font-semibold text-white">
            Quay về Workspace người dùng
          </Link>
        </div>
      </div>
    );
  }

  return (
    <AdminLayout title="Quản trị hệ thống TripMate AI">
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 space-y-6 tm-tab-panel">
        <div className="rounded-[24px] bg-[#103D35] text-white p-6 shadow-[0_14px_38px_-16px_rgba(16,61,53,0.4)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#E5C992]">
              Admin Control Center • PostgreSQL &amp; Audit Log
            </span>
            <h1 className="font-headline text-2xl font-extrabold text-white mt-0.5">
              Quản trị hệ thống TripMate AI
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/admin/analytics"
              className="px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-label font-semibold transition-colors"
            >
              Product Analytics
            </Link>
            <Link
              href="/admin/images"
              className="px-4 py-2 rounded-full bg-[#087F73] hover:bg-[#06665D] text-white text-xs font-label font-semibold transition-colors"
            >
              Kiểm duyệt ảnh
            </Link>
            <select
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className="rounded-full border border-white/25 bg-white/15 px-3.5 py-2 text-xs text-white font-semibold"
              aria-label="Khoảng thời gian thống kê"
            >
              <option value={7} className="text-[#142D29]">7 ngày gần nhất</option>
              <option value={30} className="text-[#142D29]">30 ngày gần nhất</option>
              <option value={90} className="text-[#142D29]">90 ngày gần nhất</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'dashboard', label: 'Tổng quan' },
            { id: 'users', label: `Người dùng & Credits (${users.length})` },
            { id: 'destinations', label: `Địa điểm (${destinations.length})` },
            { id: 'moderation', label: `Kiểm duyệt (${reports.length})` },
            { id: 'ai', label: 'Quản trị AI & Prompt' },
            { id: 'system', label: 'Hệ thống & Audit Log' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-full px-4 py-2 text-xs font-label font-semibold border transition-all ${
                tab === t.id
                  ? 'border-[#103D35] bg-[#103D35] text-white shadow-xs'
                  : 'border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#087F73] hover:text-[#142D29]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</div>}
        {notice && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">{notice}</div>}

        {/* TAB 1: DASHBOARD */}
        {tab === 'dashboard' && summary && (
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-900">
              {summary.aiStatusNote}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                ['Tổng người dùng', summary.totalUsers, `Mới (${summary.periodDays}d): ${summary.newUsersInPeriod} · Khóa: ${summary.suspendedUsers}`],
                ['Chuyến đi & Địa điểm', `${summary.totalTrips} trips`, `${summary.totalDestinations} địa điểm · ${summary.totalAiItineraries} lịch trình AI`],
                ['Yêu cầu AI & Credits', `${summary.totalAiRequests} req`, `Thành công: ${summary.succeededAiRequests} · Lỗi: ${summary.failedAiRequests} · ${summary.totalCreditsConsumed} Cr`],
                ['Tokens & Cộng đồng', `${summary.totalTokens} tokens`, `${summary.totalCommunityPosts} bài viết · ${summary.pendingModerationReports} báo cáo chờ`],
              ].map(([label, value, sub], i) => (
                <div key={i} className="rounded-2xl border border-border bg-surface p-4">
                  <p className="text-xs text-on-surface-muted">{label}</p>
                  <p className="text-xl font-bold text-on-surface mt-1">{value}</p>
                  <p className="text-[11px] text-on-surface-muted mt-1">{sub}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: USERS & CREDITS */}
        {tab === 'users' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 rounded-2xl border border-border bg-surface p-4 space-y-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Tìm theo tên hoặc email..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="flex-1 rounded-lg border border-border px-3 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => refreshAdminData(days, userSearch)}
                  className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-on-primary"
                >
                  Tìm
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-border text-on-surface-muted">
                    <tr>
                      <th className="py-2 pr-2">ID</th>
                      <th className="py-2 pr-2">Họ tên / Email</th>
                      <th className="py-2 pr-2">Role</th>
                      <th className="py-2 pr-2">Credits</th>
                      <th className="py-2 pr-2">Trạng thái</th>
                      <th className="py-2 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td className="py-2 pr-2">#{u.id}</td>
                        <td className="py-2 pr-2">
                          <p className="font-semibold text-on-surface">{u.name}</p>
                          <p className="text-[11px] text-on-surface-muted">{u.email}</p>
                        </td>
                        <td className="py-2 pr-2">{u.role}</td>
                        <td className="py-2 pr-2">{u.creditsRemaining} (dùng {u.totalCreditsUsed})</td>
                        <td className="py-2 pr-2">{u.status}</td>
                        <td className="py-2 text-right">
                          <button
                            type="button"
                            onClick={() => handleToggleUserStatus(u)}
                            className="text-primary hover:underline font-medium"
                          >
                            {u.status === 'ACTIVE' ? 'Khóa' : 'Mở khóa'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <form onSubmit={handleAdjustCredits} className="rounded-2xl border border-border bg-surface p-5 space-y-3 h-fit">
              <h2 className="text-sm font-bold text-on-surface">Điều chỉnh AI Credit (Ledger)</h2>
              <input
                required
                type="number"
                placeholder="User ID"
                value={adjUserId}
                onChange={(e) => setAdjUserId(e.target.value)}
                className="w-full rounded-lg border border-border px-3 py-1.5 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  type="number"
                  placeholder="Số Credit (+/-)"
                  value={adjAmount}
                  onChange={(e) => setAdjAmount(e.target.value)}
                  className="rounded-lg border border-border px-3 py-1.5 text-xs"
                />
                <select
                  value={adjType}
                  onChange={(e) => setAdjType(e.target.value)}
                  className="rounded-lg border border-border px-2 py-1.5 text-xs"
                >
                  <option value="GRANT">GRANT</option>
                  <option value="ADJUSTMENT">ADJUSTMENT</option>
                  <option value="REFUND">REFUND</option>
                </select>
              </div>
              <input
                required
                type="text"
                placeholder="Lý do điều chỉnh (ghi Audit Log)..."
                value={adjReason}
                onChange={(e) => setAdjReason(e.target.value)}
                className="w-full rounded-lg border border-border px-3 py-1.5 text-xs"
              />
              <button type="submit" className="w-full rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-on-primary">
                Xác nhận điều chỉnh Credit
              </button>
            </form>
          </div>
        )}

        {/* TAB 3: DESTINATIONS & CATEGORIES */}
        {tab === 'destinations' && (
          <div className="space-y-5">
            <form onSubmit={handleCreateDestination} className="rounded-2xl border border-border bg-surface p-4 grid grid-cols-1 sm:grid-cols-6 gap-2.5">
              <input
                required
                type="text"
                placeholder="Tên địa điểm mới..."
                value={destName}
                onChange={(e) => setDestName(e.target.value)}
                className="sm:col-span-2 rounded-lg border border-border px-3 py-2 text-xs"
              />
              <input
                required
                type="text"
                placeholder="Tỉnh/Thành"
                value={destProvince}
                onChange={(e) => setDestProvince(e.target.value)}
                className="rounded-lg border border-border px-3 py-2 text-xs"
              />
              <input
                required
                type="text"
                placeholder="Vùng miền"
                value={destRegion}
                onChange={(e) => setDestRegion(e.target.value)}
                className="rounded-lg border border-border px-3 py-2 text-xs"
              />
              <select
                value={destCategory}
                onChange={(e) => setDestCategory(e.target.value)}
                className="rounded-lg border border-border px-2.5 py-2 text-xs"
              >
                {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
              <button type="submit" className="rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-on-primary">
                + Thêm (UNVERIFIED)
              </button>
            </form>

            <div className="rounded-2xl border border-border bg-surface p-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border text-on-surface-muted">
                  <tr>
                    <th className="py-2 pr-2">Địa điểm</th>
                    <th className="py-2 pr-2">Tỉnh/Thành</th>
                    <th className="py-2 pr-2">Danh mục</th>
                    <th className="py-2 pr-2">Xác minh</th>
                    <th className="py-2">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {destinations.slice(0, 40).map((d) => (
                    <tr key={d.id}>
                      <td className="py-2 pr-2 font-semibold text-on-surface">{d.name}</td>
                      <td className="py-2 pr-2">{d.province}</td>
                      <td className="py-2 pr-2">{d.category}</td>
                      <td className="py-2 pr-2">{d.verificationStatus}</td>
                      <td className="py-2">{d.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: COMMUNITY MODERATION */}
        {tab === 'moderation' && (
          <div className="rounded-2xl border border-border bg-surface p-4 space-y-3">
            <h2 className="text-sm font-bold text-on-surface">Báo cáo nội dung cộng đồng (ẩn danh người báo cáo)</h2>
            {reports.length === 0 ? (
              <p className="text-xs text-on-surface-muted py-4 text-center">Không có báo cáo nào đang chờ xử lý.</p>
            ) : (
              reports.map((r) => (
                <div key={r.reportId} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border p-3 text-xs">
                  <div>
                    <p className="font-semibold text-on-surface">Bài #{r.postId}: {r.postTitle} ({r.postStatus})</p>
                    <p className="text-on-surface-muted">Lý do: {r.reason} · Trạng thái: {r.status}</p>
                  </div>
                  {r.status === 'PENDING' && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleDecideReport(r.reportId, 'RESOLVED', 'HIDDEN')}
                        className="rounded-md bg-red-600 px-2.5 py-1 text-[11px] font-semibold text-white"
                      >
                        Ẩn bài viết
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDecideReport(r.reportId, 'DISMISSED', null)}
                        className="rounded-md border border-border px-2.5 py-1 text-[11px]"
                      >
                        Bỏ qua
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 5: AI CONFIG & PROMPTS */}
        {tab === 'ai' && aiConfig && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-border bg-surface p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1 text-xs">
                <p className="text-sm font-bold text-on-surface">
                  AI Provider: {aiConfig.provider} / {aiConfig.model}
                </p>
                <p className="text-on-surface-muted">
                  API Key: <strong>{aiConfig.apiKeyStatus}</strong> (không bao giờ hiển thị khóa bí mật) ·
                  Giới hạn ngày: {aiConfig.dailyRequestLimit}/user · Toàn hệ thống: {aiConfig.globalDailyLimit}/ngày · Max Output: {aiConfig.maxOutputTokens} tokens
                </p>
              </div>
              <button
                type="button"
                onClick={handleToggleAiEmergency}
                className={`rounded-lg px-4 py-2 text-xs font-semibold text-white ${
                  aiConfig.aiEnabled ? 'bg-red-600' : 'bg-emerald-600'
                }`}
              >
                {aiConfig.aiEnabled ? 'Tạm dừng khẩn cấp AI (Emergency Disable)' : 'Kích hoạt lại AI'}
              </button>
            </div>

            {aiUsage && (
              <div className="space-y-4">
                {aiUsage.freeTierQuota && (
                  <div className="rounded-2xl border border-[#087F73]/30 bg-white p-5 space-y-4 shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-label font-semibold uppercase tracking-wider text-[#087F73]">
                          Gemini Developer API · Free Tier Guard
                        </span>
                        <h3 className="text-sm font-bold text-[#142D29]">
                          Hạn mức &amp; Tối ưu chi phí AI thời gian thực ({aiUsage.freeTierQuota.model})
                        </h3>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-[11px] font-semibold ${
                        aiUsage.freeTierQuota.cooldownActive
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-[#DCEDE5] text-[#103D35]'
                      }`}>
                        {aiUsage.freeTierQuota.cooldownActive ? 'Đang tạm nghỉ (Cooldown 429)' : 'Free Tier ổn định'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                      <div className="rounded-xl bg-[#F8F7F3] border border-[#E2E8F0] p-3.5">
                        <p className="text-[#64748B]">Request hôm nay (gồm retry)</p>
                        <p className="text-lg font-extrabold text-[#103D35] tm-num mt-0.5">
                          {aiUsage.freeTierQuota.globalDailyUsed} / {aiUsage.freeTierQuota.globalDailyLimit}
                        </p>
                        <p className="text-[11px] text-[#087F73] tm-num">
                          Còn lại: {aiUsage.freeTierQuota.globalDailyRemaining} lượt
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#F8F7F3] border border-[#E2E8F0] p-3.5">
                        <p className="text-[#64748B]">Tốc độ phút hiện tại</p>
                        <p className="text-lg font-extrabold text-[#103D35] tm-num mt-0.5">
                          {aiUsage.freeTierQuota.globalRpmUsed} / {aiUsage.freeTierQuota.globalRpmLimit} RPM
                        </p>
                        <p className="text-[11px] text-[#087F73] tm-num">
                          Còn lại: {aiUsage.freeTierQuota.globalRpmRemaining} lượt/phút
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#F8F7F3] border border-[#E2E8F0] p-3.5">
                        <p className="text-[#64748B]">Chat AI thông thường</p>
                        <p className="text-lg font-extrabold text-[#103D35] tm-num mt-0.5">
                          {aiUsage.freeTierQuota.chatDailyLimitPerUser} tin/người/ngày
                        </p>
                        <p className="text-[11px] text-[#64748B] tm-num">
                          Cache hit riêng tư: {aiUsage.freeTierQuota.privateCacheHits}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#F8F7F3] border border-[#E2E8F0] p-3.5">
                        <p className="text-[#64748B]">Mốc reset Google ({aiUsage.freeTierQuota.resetZone})</p>
                        <p className="text-sm font-bold text-[#142D29] tm-num mt-1">
                          {aiUsage.freeTierQuota.nextDailyResetAt
                            ? new Date(aiUsage.freeTierQuota.nextDailyResetAt).toLocaleString('vi-VN')
                            : '00:00 PT'}
                        </p>
                        <p className="text-[11px] text-[#64748B] tm-num">
                          Lỗi 429 ghi nhận: {aiUsage.freeTierQuota.provider429Count}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="rounded-2xl border border-border bg-surface p-5 space-y-2 text-xs">
                  <h3 className="text-sm font-bold text-on-surface">Thống kê AI Usage &amp; Token ({days} ngày)</h3>
                  <p className="tm-num">
                    Tổng request: <strong>{aiUsage.totalRequests}</strong> · Thành công: <strong>{aiUsage.succeededRequests}</strong> · Tỷ lệ lỗi: <strong>{aiUsage.errorRatePercent}%</strong> ·
                    Input: <strong>{Number(aiUsage.totalInputTokens || 0).toLocaleString('vi-VN')}</strong> · Output: <strong>{Number(aiUsage.totalOutputTokens || 0).toLocaleString('vi-VN')}</strong> ·
                    Tổng Token: <strong>{Number(aiUsage.totalTokens || 0).toLocaleString('vi-VN')}</strong> ·
                    Độ trễ TB: <strong>{aiUsage.averageLatencyMs} ms</strong>
                  </p>
                  <p className="text-[11px] text-on-surface-muted">{aiUsage.costDisclaimer}</p>
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
              <h3 className="text-sm font-bold text-on-surface">Quản lý phiên bản Prompt (Version Control)</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-border text-on-surface-muted">
                    <tr>
                      <th className="py-2 pr-2">Loại Prompt</th>
                      <th className="py-2 pr-2">Phiên bản</th>
                      <th className="py-2 pr-2">Mô tả</th>
                      <th className="py-2">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {aiConfig.promptVersions.map((pv) => (
                      <tr key={pv.promptType}>
                        <td className="py-2 pr-2 font-semibold">{pv.promptType}</td>
                        <td className="py-2 pr-2">{pv.version}</td>
                        <td className="py-2 pr-2 text-on-surface-muted">{pv.description}</td>
                        <td className="py-2 text-emerald-700 font-medium">{pv.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: SYSTEM HEALTH & AUDIT LOG */}
        {tab === 'system' && (
          <div className="space-y-5">
            {health && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-xl border border-border bg-surface p-4 text-xs">
                  <p className="text-on-surface-muted">Backend / Database</p>
                  <p className="text-base font-bold text-emerald-700 mt-1">{health.backendStatus} / {health.databaseStatus}</p>
                </div>
                <div className="rounded-xl border border-border bg-surface p-4 text-xs">
                  <p className="text-on-surface-muted">JVM Memory</p>
                  <p className="text-base font-bold text-on-surface mt-1">{health.jvmUsedMemoryMb} MB / {health.jvmMaxMemoryMb} MB</p>
                </div>
                <div className="rounded-xl border border-border bg-surface p-4 text-xs">
                  <p className="text-on-surface-muted">Uptime</p>
                  <p className="text-base font-bold text-on-surface mt-1">{health.uptimeSeconds} giây</p>
                </div>
                <div className="rounded-xl border border-border bg-surface p-4 text-xs">
                  <p className="text-on-surface-muted">AI Provider State</p>
                  <p className="text-base font-bold text-on-surface mt-1">{health.aiProviderHealthState}</p>
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
              <h3 className="text-sm font-bold text-on-surface">Nhật ký quản trị (Immutable Audit Log)</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-border text-on-surface-muted">
                    <tr>
                      <th className="py-2 pr-2">Hành động</th>
                      <th className="py-2 pr-2">Tài nguyên</th>
                      <th className="py-2 pr-2">Admin ID</th>
                      <th className="py-2 pr-2">Lý do</th>
                      <th className="py-2">Thời gian</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {auditLogs.map((a) => (
                      <tr key={a.id}>
                        <td className="py-2 pr-2 font-semibold">{a.actionType}</td>
                        <td className="py-2 pr-2">{a.resourceType} #{a.resourceId}</td>
                        <td className="py-2 pr-2">#{a.actorUserId}</td>
                        <td className="py-2 pr-2 text-on-surface-muted">{a.reason || '—'}</td>
                        <td className="py-2 whitespace-nowrap">{a.createdAt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export default function AdminConsolePage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-sm text-[#64748B]">Đang tải trang quản trị…</div>}>
      <AdminConsoleInner />
    </Suspense>
  );
}
