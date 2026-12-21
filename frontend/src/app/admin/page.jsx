'use client';

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import AdminLayout from '@/components/layouts/AdminLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { adminService } from '@/services/admin.service';

const VALID_TABS = new Set(['dashboard', 'users', 'destinations', 'moderation', 'ai', 'credits', 'system', 'audit']);

const SECTION_META = {
  dashboard: { title: 'Tổng quan quản trị', desc: 'Theo dõi hoạt động nền tảng, AI và các việc chờ kiểm duyệt.' },
  users: { title: 'Danh sách người dùng & Credits', desc: 'Tìm kiếm, phân trang phía máy chủ, khóa/mở tài khoản và điều chỉnh AI Credit.' },
  destinations: { title: 'Địa điểm & Danh mục', desc: 'Quản lý danh mục du lịch, trạng thái xác minh và dữ liệu điểm đến.' },
  moderation: { title: 'Kiểm duyệt & Báo cáo', desc: 'Xử lý báo cáo cộng đồng (ẩn danh người báo cáo, mọi quyết định ghi Audit Log).' },
  ai: { title: 'AI Monitoring & Usage', desc: 'Giám sát cấu hình model, hạn mức nội bộ, lỗi 429/503 và bật/tắt khẩn cấp.' },
  system: { title: 'Hệ thống & Audit Log', desc: 'Theo dõi tình trạng Backend/Database, bộ nhớ JVM và nhật ký quản trị bất biến.' },
};

function resolveTabFromUrl(urlTab) {
  if (!urlTab || !VALID_TABS.has(urlTab)) return 'dashboard';
  if (urlTab === 'credits') return 'users';
  if (urlTab === 'audit') return 'system';
  return urlTab;
}

function makeIdemKey() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return `ui-adm-cr-${crypto.randomUUID()}`;
  return `ui-adm-cr-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function MiniBarChart({ title, subtitle, items = [], valueKey = 'count', labelKey = 'date', color = '#087F73' }) {
  const safeItems = Array.isArray(items) ? items.slice(-14) : [];
  const maxVal = Math.max(1, ...safeItems.map((i) => Number(i?.[valueKey] || 0)));

  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs flex flex-col gap-3">
      <div>
        <h3 className="font-headline text-sm font-bold text-[#142D29]">{title}</h3>
        {subtitle && <p className="text-[11px] text-[#64748B] mt-0.5">{subtitle}</p>}
      </div>
      {safeItems.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8F7F3] p-6 text-center text-xs text-[#64748B]">
          Chưa có dữ liệu phát sinh trong kỳ này.
        </div>
      ) : (
        <div className="flex items-end gap-1.5 h-32 pt-2">
          {safeItems.map((it, idx) => {
            const val = Number(it?.[valueKey] || 0);
            const hPct = val > 0 ? Math.max(8, Math.round((val / maxVal) * 100)) : 4;
            const rawDate = String(it?.[labelKey] || '');
            const shortLbl = rawDate.length >= 10 ? rawDate.slice(5) : rawDate || `#${idx + 1}`;
            return (
              <div key={`${shortLbl}-${idx}`} className="flex-1 flex flex-col items-center gap-1 min-w-0 group" title={`${rawDate}: ${val}`}>
                <span className="text-[9px] text-[#64748B] tm-num opacity-0 group-hover:opacity-100 transition-opacity">{val}</span>
                <div className="w-full flex items-end justify-center h-24 bg-[#F8F7F3] rounded-t-md overflow-hidden">
                  <div
                    style={{ height: `${hPct}%`, backgroundColor: val > 0 ? color : '#E2E8F0' }}
                    className="w-full rounded-t-md transition-all duration-300"
                  />
                </div>
                <span className="text-[9px] text-[#64748B] tm-num truncate w-full text-center">{shortLbl}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function AdminConsoleInner() {
  const searchParams = useSearchParams();
  const urlTab = searchParams.get('tab');
  const tab = resolveTabFromUrl(urlTab);
  const activeMeta = SECTION_META[tab] || SECTION_META.dashboard;

  const [authState, setAuthState] = useState('checking'); // checking | authorized | unauthenticated | forbidden
  const [days, setDays] = useState(30);
  const [sectionErrors, setSectionErrors] = useState({});
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Data states
  const [summary, setSummary] = useState(null);
  const [userGrowth, setUserGrowth] = useState([]);
  const [aiTrend, setAiTrend] = useState([]);
  const [users, setUsers] = useState([]);
  const [userMeta, setUserMeta] = useState({ page: 0, totalItems: 0, totalPages: 1 });
  const [userSearch, setUserSearch] = useState('');
  const [userPage, setUserPage] = useState(0);

  const [destinations, setDestinations] = useState([]);
  const [destSearch, setDestSearch] = useState('');
  const [destPage, setDestPage] = useState(0);
  const [categories, setCategories] = useState([]);
  const [reports, setReports] = useState([]);
  const [aiConfig, setAiConfig] = useState(null);
  const [aiUsage, setAiUsage] = useState(null);
  const [health, setHealth] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);

  // Credit adjustment form with idempotency lock
  const [adjUserId, setAdjUserId] = useState('');
  const [adjAmount, setAdjAmount] = useState('5');
  const [adjType, setAdjType] = useState('GRANT');
  const [adjReason, setAdjReason] = useState('');
  const [busyCredit, setBusyCredit] = useState(false);
  const creditIdemRef = useRef(makeIdemKey());
  const creditLockRef = useRef(false);

  // New destination form
  const [destName, setDestName] = useState('');
  const [destProvince, setDestProvince] = useState('Đà Lạt');
  const [destRegion, setDestRegion] = useState('Tây Nguyên');
  const [destCategory, setDestCategory] = useState('Thiên nhiên');
  const [destShortDesc, setDestShortDesc] = useState('');

  const refreshAdminData = useCallback(async (periodDays = days, q = userSearch, uPage = userPage) => {
    const defs = [
      ['summary', () => adminService.getDashboardSummary(periodDays), (r) => setSummary(r?.data || null)],
      ['userGrowth', () => adminService.getUserGrowth(periodDays), (r) => setUserGrowth(r?.data?.points || r?.data || [])],
      ['aiTrend', () => adminService.getAiUsageTrend(periodDays), (r) => setAiTrend(r?.data?.points || r?.data || [])],
      ['users', () => adminService.listUsers({ q, page: uPage, size: 20 }), (r) => {
        const d = r?.data || {};
        setUsers(d.items || []);
        setUserMeta({
          page: Number(d.page ?? uPage),
          totalItems: Number(d.totalItems ?? (d.items || []).length),
          totalPages: Math.max(1, Number(d.totalPages ?? 1)),
        });
      }],
      ['destinations', () => adminService.listDestinations({}), (r) => setDestinations(r?.data || [])],
      ['categories', () => adminService.listCategories(), (r) => setCategories(r?.data || [])],
      ['reports', () => adminService.listModerationReports(''), (r) => setReports(r?.data || [])],
      ['aiConfig', () => adminService.getAiConfig(), (r) => setAiConfig(r?.data || null)],
      ['aiUsage', () => adminService.getAiUsageSummary(periodDays), (r) => setAiUsage(r?.data || null)],
      ['health', () => adminService.getSystemHealth(), (r) => setHealth(r?.data || null)],
      ['audit', () => adminService.listAuditLogs(''), (r) => setAuditLogs(r?.data || [])],
    ];
    const results = await Promise.allSettled(defs.map(([, fn]) => fn()));
    const nextErrors = {};
    let okCount = 0;
    let saw401 = false;
    let count403 = 0;

    results.forEach((res, idx) => {
      const [key, , apply] = defs[idx];
      if (res.status === 'fulfilled') {
        okCount += 1;
        apply(res.value);
      } else {
        const err = res.reason;
        const status = err?.status;
        if (status === 401) saw401 = true;
        if (status === 403) count403 += 1;
        nextErrors[key] = status === 503
          ? 'Dịch vụ tạm thời chưa khả dụng (HTTP 503).'
          : err?.message || `Không thể tải mục ${key} (${status || 'Lỗi mạng'}).`;
      }
    });

    setSectionErrors(nextErrors);
    if (saw401 && okCount === 0) setAuthState('unauthenticated');
    else if (count403 === defs.length) setAuthState('forbidden');
    else setAuthState('authorized');
  }, [days, userSearch, userPage]);

  useEffect(() => {
    let active = true;
    const t = setTimeout(() => {
      if (active) refreshAdminData(days, userSearch, userPage);
    }, 0);
    return () => {
      active = false;
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [days, userPage]);

  async function reloadAuditOnly() {
    setError('');
    try {
      const res = await adminService.listAuditLogs('');
      setAuditLogs(res?.data || []);
      setSectionErrors((prev) => {
        const next = { ...prev };
        delete next.audit;
        return next;
      });
    } catch (err) {
      setSectionErrors((prev) => ({
        ...prev,
        audit: err?.status === 503 ? 'Nhật ký tạm thời chưa khả dụng (HTTP 503).' : (err?.message || 'Không thể tải lại Audit Log.'),
      }));
    }
  }

  async function handleToggleUserStatus(u) {
    const next = u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    const actionLabel = next === 'SUSPENDED' ? 'tạm khóa' : 'mở khóa';
    if (!window.confirm(`Xác nhận ${actionLabel} tài khoản ${u.name || u.email} (#${u.id})? Thao tác sẽ được ghi vào Audit Log.`)) return;
    setError('');
    setNotice('');
    try {
      await adminService.updateUserStatus(u.id, next, next === 'SUSPENDED' ? 'Tạm khóa từ Admin Console' : 'Mở khóa từ Admin Console');
      setNotice(`Đã chuyển tài khoản #${u.id} sang trạng thái ${next} (đã ghi Audit Log).`);
      await refreshAdminData(days, userSearch, userPage);
    } catch (err) {
      setError(err?.message || 'Không thể thay đổi trạng thái tài khoản.');
    }
  }

  const selectedCreditUser = useMemo(
    () => (adjUserId ? users.find((u) => String(u.id) === String(adjUserId)) : null),
    [users, adjUserId]
  );
  const deltaCredits = Number(adjAmount || 0);
  const previewNewBalance = selectedCreditUser && Number.isFinite(deltaCredits)
    ? Number(selectedCreditUser.creditsRemaining || 0) + deltaCredits
    : null;

  async function handleAdjustCredits(e) {
    e.preventDefault();
    if (!adjUserId || !adjReason.trim() || creditLockRef.current) return;
    if (!window.confirm(
      `Xác nhận điều chỉnh ${deltaCredits >= 0 ? '+' : ''}${deltaCredits} AI Credit cho ${selectedCreditUser?.name || `User #${adjUserId}`}${previewNewBalance !== null ? ` (số dư mới: ${previewNewBalance})` : ''}?`
    )) return;
    creditLockRef.current = true;
    setBusyCredit(true);
    setError('');
    setNotice('');
    try {
      const res = await adminService.adjustCredits({
        userId: Number(adjUserId),
        adjustmentAmount: deltaCredits,
        adjustmentType: adjType,
        reason: adjReason.trim(),
        idempotencyKey: creditIdemRef.current,
      });
      creditIdemRef.current = makeIdemKey();
      setAdjReason('');
      setNotice(`Đã điều chỉnh Credit cho User #${adjUserId}: ${res?.data?.balanceBefore} → ${res?.data?.balanceAfter}.`);
      await refreshAdminData(days, userSearch, userPage);
    } catch (err) {
      setError(err?.message || 'Không thể điều chỉnh AI Credit.');
    } finally {
      creditLockRef.current = false;
      setBusyCredit(false);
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
      await refreshAdminData(days, userSearch, userPage);
    } catch (err) {
      setError(err?.message || 'Không thể thêm địa điểm.');
    }
  }

  async function handleToggleAiEmergency() {
    if (!aiConfig) return;
    const next = !aiConfig.aiEnabled;
    if (!window.confirm(next
      ? 'Xác nhận kích hoạt lại hệ thống AI? Thao tác sẽ được ghi vào Audit Log.'
      : 'Xác nhận TẠM DỪNG KHẨN CẤP toàn bộ AI? Các yêu cầu sinh mới sẽ bị chặn trước khi trừ Credit.')) return;
    setError('');
    setNotice('');
    try {
      await adminService.patchAiConfig({
        aiEnabled: next,
        reason: next ? 'Kích hoạt lại AI từ Admin Console' : 'Tạm dừng khẩn cấp AI (Emergency Disable)',
      });
      setNotice(next ? 'Đã kích hoạt lại hệ thống AI.' : 'Đã tạm dừng khẩn cấp AI (trạng thái được lưu bền trong DB).');
      await refreshAdminData(days, userSearch, userPage);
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
      await refreshAdminData(days, userSearch, userPage);
    } catch (err) {
      setError(err?.message || 'Không thể xử lý báo cáo.');
    }
  }

  // Destination client filter & pagination (removes old 40-row cap)
  const filteredDestinations = useMemo(() => {
    const q = destSearch.trim().toLowerCase();
    if (!q) return destinations;
    return destinations.filter((d) =>
      String(d.name || '').toLowerCase().includes(q) ||
      String(d.province || '').toLowerCase().includes(q) ||
      String(d.category || '').toLowerCase().includes(q)
    );
  }, [destinations, destSearch]);
  const DEST_PAGE_SIZE = 20;
  const destTotalPages = Math.max(1, Math.ceil(filteredDestinations.length / DEST_PAGE_SIZE));
  const safeDestPage = Math.min(destPage, destTotalPages - 1);
  const pagedDestinations = filteredDestinations.slice(safeDestPage * DEST_PAGE_SIZE, (safeDestPage + 1) * DEST_PAGE_SIZE);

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
    <AdminLayout title={activeMeta.title}>
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 space-y-6 tm-tab-panel">
        {/* Clean Section Banner — No duplicate horizontal tab row (AdminSidebar is single nav) */}
        <div className="rounded-[24px] bg-[#103D35] text-white p-6 shadow-[0_14px_38px_-16px_rgba(16,61,53,0.4)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#E5C992]">
              Admin Control Center • Múi giờ Asia/Ho_Chi_Minh
            </span>
            <h1 className="font-headline text-2xl font-extrabold text-white mt-0.5">{activeMeta.title}</h1>
            <p className="text-xs text-white/80 mt-1">{activeMeta.desc}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <select
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className="rounded-full border border-white/25 bg-white/15 px-3.5 py-2 text-xs text-white font-semibold"
              aria-label="Khoảng thời gian thống kê"
            >
              <option value={7} className="text-[#142D29]">Kỳ 7 ngày</option>
              <option value={30} className="text-[#142D29]">Kỳ 30 ngày</option>
              <option value={90} className="text-[#142D29]">Kỳ 90 ngày</option>
            </select>
            <button
              type="button"
              onClick={() => refreshAdminData(days, userSearch, userPage)}
              className="px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-label font-semibold transition-colors"
            >
              Làm mới
            </button>
          </div>
        </div>

        {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</div>}
        {notice && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">{notice}</div>}
        {Object.keys(sectionErrors).length > 0 && (
          <div role="alert" className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2">
            <div>
              <strong className="font-semibold">Một số vùng dữ liệu tạm thời chưa tải được:</strong>{' '}
              {Object.entries(sectionErrors).map(([k, msg]) => `${k} (${msg})`).join(' · ')}
            </div>
            <button
              type="button"
              onClick={() => refreshAdminData(days, userSearch, userPage)}
              className="rounded-full border border-amber-400 bg-white px-3 py-1 text-[11px] font-label font-semibold text-amber-900 hover:bg-amber-100"
            >
              Thử lại
            </button>
          </div>
        )}

        {/* DASHBOARD OVERVIEW */}
        {tab === 'dashboard' && summary && (
          <div className="space-y-5">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-900 flex flex-wrap items-center justify-between gap-2">
              <span>{summary.aiStatusNote}</span>
              <span className="font-semibold">Kỳ thống kê: {summary.periodDays} ngày · Các số tổng là toàn thời gian</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                ['Tổng người dùng', summary.totalUsers, `Mới (${summary.periodDays} ngày): ${summary.newUsersInPeriod} · Khóa: ${summary.suspendedUsers}`, '/admin?tab=users'],
                ['Chuyến đi & Địa điểm', `${summary.totalTrips} chuyến`, `${summary.totalDestinations} địa điểm · ${summary.totalAiItineraries} lịch trình AI`, '/admin?tab=destinations'],
                ['Yêu cầu AI (toàn thời gian)', `${summary.totalAiRequests} req`, `OK: ${summary.succeededAiRequests} · Lỗi: ${summary.failedAiRequests} · ${summary.totalCreditsConsumed} Cr`, '/admin?tab=ai'],
                ['Kiểm duyệt cộng đồng', `${summary.pendingModerationReports} chờ duyệt`, `${summary.totalCommunityPosts} bài viết · ${Number(summary.totalTokens || 0).toLocaleString('vi-VN')} tokens`, '/admin?tab=moderation'],
              ].map(([label, value, sub, href]) => (
                <Link key={label} href={href} className="rounded-2xl border border-[#E2E8F0] bg-white p-5 hover:border-[#087F73]/50 transition-colors shadow-xs">
                  <p className="text-xs text-[#64748B]">{label}</p>
                  <p className="font-headline text-2xl font-extrabold text-[#142D29] tm-num mt-1">{value}</p>
                  <p className="text-[11px] text-[#64748B] mt-1 tm-num">{sub}</p>
                </Link>
              ))}
            </div>

            {/* Two lightweight real-data charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <MiniBarChart
                title="Người dùng đăng ký mới"
                subtitle={`Theo ngày trong kỳ ${days} ngày gần nhất (dữ liệu thật)`}
                items={userGrowth}
                valueKey="newUsers"
                labelKey="date"
                color="#103D35"
              />
              <MiniBarChart
                title="Lượt gọi AI theo ngày"
                subtitle={`Theo ngày trong kỳ ${days} ngày gần nhất (dữ liệu thật)`}
                items={aiTrend}
                valueKey="totalRequests"
                labelKey="date"
                color="#087F73"
              />
            </div>
          </div>
        )}

        {/* USERS & CREDITS (Server-side Pagination + Live Credit Preview) */}
        {tab === 'users' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 rounded-2xl border border-[#E2E8F0] bg-white p-4 space-y-3 shadow-xs">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setUserPage(0);
                  refreshAdminData(days, userSearch, 0);
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  placeholder="Tìm theo tên hoặc email..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="flex-1 rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs"
                />
                <button type="submit" className="rounded-xl bg-[#103D35] px-4 py-2 text-xs font-semibold text-white">
                  Tìm
                </button>
              </form>

              <p className="text-[11px] text-[#64748B] tm-num">
                Tổng: <strong>{userMeta.totalItems}</strong> tài khoản · Trang {userMeta.page + 1}/{userMeta.totalPages}
              </p>

              {/* Desktop table */}
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#E2E8F0] text-[#64748B]">
                    <tr>
                      <th className="py-2 pr-2">ID</th>
                      <th className="py-2 pr-2">Họ tên / Email</th>
                      <th className="py-2 pr-2">Role</th>
                      <th className="py-2 pr-2">Credits</th>
                      <th className="py-2 pr-2">Trạng thái</th>
                      <th className="py-2 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td className="py-2 pr-2 tm-num">#{u.id}</td>
                        <td className="py-2 pr-2">
                          <p className="font-semibold text-[#142D29]">{u.name}</p>
                          <p className="text-[11px] text-[#64748B]">{u.email}</p>
                        </td>
                        <td className="py-2 pr-2">{u.role}</td>
                        <td className="py-2 pr-2 tm-num">{u.creditsRemaining} (dùng {u.totalCreditsUsed})</td>
                        <td className="py-2 pr-2">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${u.status === 'ACTIVE' ? 'bg-[#DCEDE5] text-[#103D35]' : 'bg-red-100 text-red-700'}`}>
                            {u.status}
                          </span>
                        </td>
                        <td className="py-2 text-right whitespace-nowrap space-x-2">
                          <button type="button" onClick={() => setAdjUserId(String(u.id))} className="text-[#087F73] hover:underline font-medium">
                            Credit
                          </button>
                          <button type="button" onClick={() => handleToggleUserStatus(u)} className="text-red-600 hover:underline font-medium">
                            {u.status === 'ACTIVE' ? 'Khóa' : 'Mở khóa'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="sm:hidden space-y-2">
                {users.map((u) => (
                  <div key={u.id} className="rounded-xl border border-[#E2E8F0] p-3 text-xs space-y-1.5">
                    <div className="flex justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-[#142D29] truncate">#{u.id} {u.name}</p>
                        <p className="text-[11px] text-[#64748B] truncate">{u.email}</p>
                      </div>
                      <span className="tm-num font-bold text-[#087F73] shrink-0">{u.creditsRemaining} Cr</span>
                    </div>
                    <div className="flex items-center justify-between pt-1.5 border-t border-[#E2E8F0]/70">
                      <span className="text-[11px] text-[#64748B]">{u.role} · {u.status}</span>
                      <div className="space-x-3">
                        <button type="button" onClick={() => setAdjUserId(String(u.id))} className="text-[#087F73] font-semibold">Credit</button>
                        <button type="button" onClick={() => handleToggleUserStatus(u)} className="text-red-600 font-semibold">{u.status === 'ACTIVE' ? 'Khóa' : 'Mở khóa'}</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {userMeta.totalPages > 1 && (
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2E8F0] text-xs">
                  <button
                    type="button"
                    disabled={userMeta.page <= 0}
                    onClick={() => setUserPage((p) => Math.max(0, p - 1))}
                    className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] disabled:opacity-40"
                  >
                    Trước
                  </button>
                  <span className="tm-num">{userMeta.page + 1} / {userMeta.totalPages}</span>
                  <button
                    type="button"
                    disabled={userMeta.page + 1 >= userMeta.totalPages}
                    onClick={() => setUserPage((p) => p + 1)}
                    className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] disabled:opacity-40"
                  >
                    Sau
                  </button>
                </div>
              )}
            </div>

            <form onSubmit={handleAdjustCredits} className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-3 h-fit shadow-xs">
              <h2 className="font-headline text-sm font-bold text-[#142D29]">Điều chỉnh AI Credit (Ledger)</h2>
              <input
                required
                type="number"
                placeholder="User ID"
                value={adjUserId}
                onChange={(e) => { setAdjUserId(e.target.value); creditIdemRef.current = makeIdemKey(); }}
                className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs tm-num"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  type="number"
                  placeholder="Số Credit (+/-)"
                  value={adjAmount}
                  onChange={(e) => { setAdjAmount(e.target.value); creditIdemRef.current = makeIdemKey(); }}
                  className="rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs tm-num"
                />
                <select
                  value={adjType}
                  onChange={(e) => setAdjType(e.target.value)}
                  className="rounded-xl border border-[#E2E8F0] px-2 py-2 text-xs"
                >
                  <option value="GRANT">GRANT</option>
                  <option value="ADJUSTMENT">ADJUSTMENT</option>
                  <option value="REFUND">REFUND</option>
                </select>
              </div>
              {selectedCreditUser && (
                <div className="rounded-xl bg-[#F8F7F3] border border-[#E2E8F0] p-3 text-xs space-y-1 tm-num">
                  <p className="font-semibold text-[#142D29]">{selectedCreditUser.name}</p>
                  <p className="text-[#64748B]">
                    Số dư cũ: <strong>{selectedCreditUser.creditsRemaining}</strong> → Chênh lệch:{' '}
                    <strong>{deltaCredits >= 0 ? `+${deltaCredits}` : deltaCredits}</strong> → Mới:{' '}
                    <strong className={previewNewBalance < 0 ? 'text-red-600' : 'text-[#087F73]'}>{previewNewBalance}</strong>
                  </p>
                </div>
              )}
              <input
                required
                type="text"
                placeholder="Lý do điều chỉnh (ghi Audit Log)..."
                value={adjReason}
                onChange={(e) => setAdjReason(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs"
              />
              <button type="submit" disabled={busyCredit} className="w-full rounded-xl bg-[#103D35] hover:bg-[#087F73] px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-50">
                {busyCredit ? 'Đang xử lý...' : 'Xác nhận điều chỉnh Credit'}
              </button>
            </form>
          </div>
        )}

        {/* DESTINATIONS & CATEGORIES (Full Search + Pagination, no 40-row cap) */}
        {tab === 'destinations' && (
          <div className="space-y-5">
            <form onSubmit={handleCreateDestination} className="rounded-2xl border border-[#E2E8F0] bg-white p-4 grid grid-cols-1 sm:grid-cols-6 gap-2.5 shadow-xs">
              <input required type="text" placeholder="Tên địa điểm mới..." value={destName} onChange={(e) => setDestName(e.target.value)} className="sm:col-span-2 rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs" />
              <input required type="text" placeholder="Tỉnh/Thành" value={destProvince} onChange={(e) => setDestProvince(e.target.value)} className="rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs" />
              <input required type="text" placeholder="Vùng miền" value={destRegion} onChange={(e) => setDestRegion(e.target.value)} className="rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs" />
              <select value={destCategory} onChange={(e) => setDestCategory(e.target.value)} className="rounded-xl border border-[#E2E8F0] px-2.5 py-2 text-xs">
                {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
              <button type="submit" className="rounded-xl bg-[#103D35] px-3 py-2 text-xs font-semibold text-white">+ Thêm (UNVERIFIED)</button>
            </form>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 space-y-3 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <input
                  type="text"
                  placeholder="Tìm địa điểm theo tên, tỉnh thành, danh mục..."
                  value={destSearch}
                  onChange={(e) => { setDestSearch(e.target.value); setDestPage(0); }}
                  className="flex-1 min-w-[200px] rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs"
                />
                <span className="text-[11px] text-[#64748B] tm-num">
                  Tổng: <strong>{filteredDestinations.length}</strong> địa điểm · Trang {safeDestPage + 1}/{destTotalPages}
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#E2E8F0] text-[#64748B]">
                    <tr>
                      <th className="py-2 pr-2">Địa điểm</th>
                      <th className="py-2 pr-2">Tỉnh/Thành</th>
                      <th className="py-2 pr-2">Danh mục</th>
                      <th className="py-2 pr-2">Xác minh</th>
                      <th className="py-2">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {pagedDestinations.map((d) => (
                      <tr key={d.id}>
                        <td className="py-2 pr-2 font-semibold text-[#142D29]">{d.name}</td>
                        <td className="py-2 pr-2">{d.province}</td>
                        <td className="py-2 pr-2">{d.category}</td>
                        <td className="py-2 pr-2">{d.verificationStatus}</td>
                        <td className="py-2">{d.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {destTotalPages > 1 && (
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2E8F0] text-xs">
                  <button type="button" disabled={safeDestPage <= 0} onClick={() => setDestPage((p) => Math.max(0, p - 1))} className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] disabled:opacity-40">Trước</button>
                  <span className="tm-num">{safeDestPage + 1} / {destTotalPages}</span>
                  <button type="button" disabled={safeDestPage + 1 >= destTotalPages} onClick={() => setDestPage((p) => p + 1)} className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] disabled:opacity-40">Sau</button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* COMMUNITY MODERATION */}
        {tab === 'moderation' && (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 space-y-3 shadow-xs">
            <h2 className="font-headline text-sm font-bold text-[#142D29]">Báo cáo nội dung cộng đồng (ẩn danh người báo cáo)</h2>
            {reports.length === 0 ? (
              <p className="text-xs text-[#64748B] py-4 text-center">Không có báo cáo nào đang chờ xử lý.</p>
            ) : (
              reports.map((r) => (
                <div key={r.reportId} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] p-3 text-xs">
                  <div>
                    <p className="font-semibold text-[#142D29]">Bài #{r.postId}: {r.postTitle} ({r.postStatus})</p>
                    <p className="text-[#64748B]">Lý do: {r.reason} · Trạng thái: {r.status}</p>
                  </div>
                  {r.status === 'PENDING' && (
                    <div className="flex gap-2">
                      <button type="button" onClick={() => handleDecideReport(r.reportId, 'RESOLVED', 'HIDDEN')} className="rounded-md bg-red-600 px-2.5 py-1 text-[11px] font-semibold text-white">Ẩn bài viết</button>
                      <button type="button" onClick={() => handleDecideReport(r.reportId, 'DISMISSED', null)} className="rounded-md border border-[#E2E8F0] px-2.5 py-1 text-[11px]">Bỏ qua</button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* AI CONFIG & USAGE */}
        {tab === 'ai' && aiConfig && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 flex flex-wrap items-center justify-between gap-4 shadow-xs">
              <div className="space-y-1 text-xs">
                <p className="font-headline text-sm font-bold text-[#142D29]">AI Provider: {aiConfig.provider} / {aiConfig.model}</p>
                <p className="text-[#64748B]">
                  API Key: <strong>{aiConfig.apiKeyStatus}</strong> (không bao giờ hiển thị khóa bí mật) ·
                  Hạn mức nội bộ: {aiConfig.dailyRequestLimit}/user · Toàn hệ thống: {aiConfig.globalDailyLimit}/ngày · Max Output: {aiConfig.maxOutputTokens} tokens
                </p>
                <p className="text-[11px] text-amber-800">Lưu ý: Các bộ đếm dưới đây theo dõi nội bộ TripMate, không đại diện hạn mức tài khoản Google Cloud bên ngoài.</p>
              </div>
              <button
                type="button"
                onClick={handleToggleAiEmergency}
                className={`rounded-xl px-4 py-2 text-xs font-semibold text-white ${aiConfig.aiEnabled ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-700'}`}
              >
                {aiConfig.aiEnabled ? 'Tạm dừng khẩn cấp AI' : 'Kích hoạt lại AI'}
              </button>
            </div>

            {aiUsage && (
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-2 text-xs shadow-xs">
                <h3 className="font-headline text-sm font-bold text-[#142D29]">Thống kê AI Usage &amp; Token ({days} ngày)</h3>
                <p className="tm-num">
                  Tổng request: <strong>{aiUsage.totalRequests}</strong> · Thành công: <strong>{aiUsage.succeededRequests}</strong> · Tỷ lệ lỗi: <strong>{aiUsage.errorRatePercent}%</strong> ·
                  Input: <strong>{Number(aiUsage.totalInputTokens || 0).toLocaleString('vi-VN')}</strong> · Output: <strong>{Number(aiUsage.totalOutputTokens || 0).toLocaleString('vi-VN')}</strong> ·
                  Tổng Token: <strong>{Number(aiUsage.totalTokens || 0).toLocaleString('vi-VN')}</strong> · Độ trễ TB: <strong>{aiUsage.averageLatencyMs} ms</strong>
                </p>
                <p className="text-[11px] text-[#64748B]">{aiUsage.costDisclaimer}</p>
              </div>
            )}

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-3 shadow-xs">
              <h3 className="font-headline text-sm font-bold text-[#142D29]">Danh sách phiên bản Prompt (chỉ đọc)</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#E2E8F0] text-[#64748B]">
                    <tr>
                      <th className="py-2 pr-2">Loại Prompt</th>
                      <th className="py-2 pr-2">Phiên bản</th>
                      <th className="py-2 pr-2">Mô tả</th>
                      <th className="py-2">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {(aiConfig.promptVersions || []).map((pv) => (
                      <tr key={pv.promptType}>
                        <td className="py-2 pr-2 font-semibold">{pv.promptType}</td>
                        <td className="py-2 pr-2">{pv.version}</td>
                        <td className="py-2 pr-2 text-[#64748B]">{pv.description}</td>
                        <td className="py-2 text-emerald-700 font-medium">{pv.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* SYSTEM HEALTH & AUDIT LOG */}
        {tab === 'system' && (
          <div className="space-y-5">
            {health && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 text-xs shadow-xs">
                  <p className="text-[#64748B]">Backend / Database</p>
                  <p className="text-base font-bold text-emerald-700 mt-1">{health.backendStatus} / {health.databaseStatus}</p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 text-xs shadow-xs">
                  <p className="text-[#64748B]">JVM Memory</p>
                  <p className="text-base font-bold text-[#142D29] mt-1 tm-num">{health.jvmUsedMemoryMb} MB / {health.jvmMaxMemoryMb} MB</p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 text-xs shadow-xs">
                  <p className="text-[#64748B]">Uptime</p>
                  <p className="text-base font-bold text-[#142D29] mt-1 tm-num">{health.uptimeSeconds} giây</p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 text-xs shadow-xs">
                  <p className="text-[#64748B]">AI Provider State</p>
                  <p className="text-base font-bold text-[#142D29] mt-1">{health.aiProviderHealthState}</p>
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-3 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-headline text-sm font-bold text-[#142D29]">Nhật ký quản trị (Immutable Audit Log)</h3>
                <button type="button" onClick={reloadAuditOnly} className="rounded-lg border border-[#E2E8F0] bg-[#F8F7F3] hover:border-[#087F73] px-3 py-1 text-[11px] font-semibold text-[#142D29]">
                  Tải lại nhật ký
                </button>
              </div>
              {sectionErrors.audit ? (
                <div role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900 flex items-center justify-between gap-2">
                  <span>{sectionErrors.audit}</span>
                  <button type="button" onClick={reloadAuditOnly} className="rounded-md bg-white border border-amber-400 px-3 py-1 font-semibold">Thử lại</button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#E2E8F0] text-[#64748B]">
                      <tr>
                        <th className="py-2 pr-2">Hành động</th>
                        <th className="py-2 pr-2">Tài nguyên</th>
                        <th className="py-2 pr-2">Admin ID</th>
                        <th className="py-2 pr-2">Lý do</th>
                        <th className="py-2">Thời gian</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {auditLogs.map((a) => (
                        <tr key={a.id}>
                          <td className="py-2 pr-2 font-semibold">{a.actionType}</td>
                          <td className="py-2 pr-2">{a.resourceType} #{a.resourceId}</td>
                          <td className="py-2 pr-2 tm-num">#{a.actorUserId}</td>
                          <td className="py-2 pr-2 text-[#64748B]">{a.reason || '—'}</td>
                          <td className="py-2 whitespace-nowrap tm-num">{a.createdAt}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export default function AdminConsolePage() {
  return (
    <ProtectedRoute requiredRole="ADMIN">
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-sm text-[#64748B]">Đang tải trang quản trị…</div>}>
        <AdminConsoleInner />
      </Suspense>
    </ProtectedRoute>
  );
}
