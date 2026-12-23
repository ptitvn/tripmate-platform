'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import TravelImage from '@/components/ui/TravelImage';
import { adminService } from '@/services/admin.service';
import { formatVnd } from '@/services/finance.service';
import {
  formatAdminDateTimeVn,
  translateViolationCategory,
  VIOLATION_CATEGORIES,
} from '@/lib/admin-navigation';

const QUEUE_TABS = [
  { id: 'ALL_REPORTS', label: 'Tất cả báo cáo' },
  { id: 'PENDING', label: 'Chờ xử lý' },
  { id: 'REVIEWING', label: 'Đang xem xét' },
  { id: 'RESOLVED', label: 'Đã xử lý' },
  { id: 'DISMISSED', label: 'Đã bác bỏ' },
  { id: 'HIDDEN_POSTS', label: 'Bài viết bị ẩn' },
  { id: 'ALL_POSTS', label: 'Tất cả bài viết' },
];

function makeModIdemKey() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return `ui-mod-${crypto.randomUUID()}`;
  return `ui-mod-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function postStatusBadge(status, hiddenSource, removedSource) {
  const s = String(status || 'PUBLISHED').toUpperCase();
  if (s === 'PUBLISHED') {
    return { cls: 'bg-[#DCEDE5] text-[#103D35] border-[#087F73]/25', label: 'Đang công khai' };
  }
  if (s === 'HIDDEN') {
    const sub =
      hiddenSource === 'AUTO_REPORT'
        ? 'Tạm ẩn (Tự động)'
        : hiddenSource === 'ADMIN'
        ? 'Tạm ẩn (Admin)'
        : hiddenSource === 'AUTHOR'
        ? 'Tác giả tự ẩn'
        : 'Đang tạm ẩn';
    return { cls: 'bg-amber-50 text-amber-900 border-amber-300', label: sub };
  }
  if (s === 'REMOVED') {
    const sub = removedSource === 'AUTHOR' ? 'Đã gỡ (Tác giả)' : 'Đã gỡ (Admin)';
    return { cls: 'bg-red-50 text-red-700 border-red-200', label: sub };
  }
  return { cls: 'bg-slate-100 text-slate-700 border-slate-200', label: s };
}

function reportStatusBadge(status) {
  const s = String(status || 'NONE').toUpperCase();
  if (s === 'PENDING') return { cls: 'bg-red-50 text-red-700 border-red-200', label: 'Chờ xử lý' };
  if (s === 'REVIEWING') return { cls: 'bg-amber-50 text-amber-800 border-amber-200', label: 'Đang xem xét' };
  if (s === 'RESOLVED') return { cls: 'bg-[#DCEDE5] text-[#103D35] border-[#087F73]/25', label: 'Đã xử lý' };
  if (s === 'DISMISSED') return { cls: 'bg-slate-100 text-slate-700 border-slate-300', label: 'Đã bác bỏ' };
  return { cls: 'bg-[#F8F7F3] text-[#64748B] border-[#E2E8F0]', label: 'Chưa có báo cáo' };
}

function actionTypeLabel(action) {
  const a = String(action || '').toUpperCase();
  if (a === 'MARK_REVIEWING') return 'Chuyển sang Đang xem xét';
  if (a === 'DISMISS_REPORTS') return 'Bác bỏ báo cáo vi phạm';
  if (a === 'WARN_AUTHOR') return 'Cảnh cáo tác giả';
  if (a === 'HIDE_POST') return 'Tạm ẩn bài viết';
  if (a === 'REMOVE_POST') return 'Gỡ bài viết vi phạm';
  if (a === 'RESTORE_POST') return 'Khôi phục bài viết công khai';
  return a;
}

export default function AdminCommunityModeration() {
  const [subTab, setSubTab] = useState('ALL_REPORTS');
  const [searchDraft, setSearchDraft] = useState({ title: '', postId: '', author: '' });
  const [filters, setFilters] = useState({
    title: '',
    postId: '',
    author: '',
    postStatus: 'ALL',
    violationCategory: 'ALL',
    fromDate: '',
    toDate: '',
    sort: 'date_desc',
  });
  const [page, setPage] = useState(0);
  const pageSize = 15;

  const [stats, setStats] = useState(null);
  const [queue, setQueue] = useState({ items: [], page: 0, size: pageSize, totalItems: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Detail Drawer state
  const [drawerPostId, setDrawerPostId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');

  // Decision Form state inside Drawer
  const [decisionCategory, setDecisionCategory] = useState('MISLEADING_INFO');
  const [publicReason, setPublicReason] = useState('');
  const [internalNote, setInternalNote] = useState('');
  const [restoreAutoHidden, setRestoreAutoHidden] = useState(true);
  const [confirmRemoveOpen, setConfirmRemoveOpen] = useState(false);
  const [busyAction, setBusyAction] = useState(false);
  const actionLockRef = useRef(false);
  const idemKeyRef = useRef(makeModIdemKey());

  const loadStatsAndQueue = useCallback(
    async (activeSubTab = subTab, activeFilters = filters, targetPage = page) => {
      setLoading(true);
      setError('');
      try {
        const parsedPostId =
          activeFilters.postId && /^\d+$/.test(String(activeFilters.postId).trim())
            ? Number(String(activeFilters.postId).trim())
            : undefined;

        const [statsRes, queueRes] = await Promise.all([
          adminService.getModerationStats(),
          adminService.getModerationQueue({
            tab: activeSubTab,
            title: activeFilters.title || undefined,
            postId: parsedPostId,
            author: activeFilters.author || undefined,
            postStatus: activeFilters.postStatus,
            violationCategory: activeFilters.violationCategory,
            fromDate: activeFilters.fromDate || undefined,
            toDate: activeFilters.toDate || undefined,
            sort: activeFilters.sort,
            page: targetPage,
            size: pageSize,
          }),
        ]);

        setStats(statsRes?.data || null);
        const qd = queueRes?.data || {};
        setQueue({
          items: Array.isArray(qd.items) ? qd.items : [],
          page: Number(qd.page ?? targetPage),
          size: Number(qd.size ?? pageSize),
          totalItems: Number(qd.totalItems ?? 0),
          totalPages: Math.max(1, Number(qd.totalPages ?? 1)),
        });
      } catch (err) {
        setError(
          err?.status === 503
            ? 'Hệ thống kiểm duyệt tạm thời chưa khả dụng (HTTP 503).'
            : err?.message || 'Không thể tải danh sách kiểm duyệt cộng đồng.'
        );
      } finally {
        setLoading(false);
      }
    },
    [subTab, filters, page]
  );

  useEffect(() => {
    let active = true;
    const t = setTimeout(() => {
      if (active) loadStatsAndQueue(subTab, filters, page);
    }, 0);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [subTab, filters, page, loadStatsAndQueue]);

  const openInspectionDrawer = useCallback(async (postId) => {
    setDrawerPostId(postId);
    setDetail(null);
    setDetailError('');
    setDetailLoading(true);
    setConfirmRemoveOpen(false);
    idemKeyRef.current = makeModIdemKey();
    try {
      const res = await adminService.getModerationPostDetail(postId);
      const d = res?.data || null;
      setDetail(d);
      if (d?.reports?.length > 0 && d.reports[0].violationCategory) {
        setDecisionCategory(d.reports[0].violationCategory);
      } else {
        setDecisionCategory('OTHER');
      }
    } catch (err) {
      setDetailError(err?.message || 'Không thể tải chi tiết bài viết để kiểm duyệt.');
    } finally {
      setDetailLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!drawerPostId) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (confirmRemoveOpen) setConfirmRemoveOpen(false);
        else setDrawerPostId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerPostId, confirmRemoveOpen]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    setPage(0);
    setFilters((prev) => ({
      ...prev,
      title: searchDraft.title.trim(),
      postId: searchDraft.postId.trim().replace(/^#/, ''),
      author: searchDraft.author.trim(),
    }));
  }

  function updateFilterField(key, val) {
    setPage(0);
    setFilters((prev) => ({ ...prev, [key]: val }));
  }

  function resetAllFilters() {
    setSearchDraft({ title: '', postId: '', author: '' });
    setPage(0);
    setFilters({
      title: '',
      postId: '',
      author: '',
      postStatus: 'ALL',
      violationCategory: 'ALL',
      fromDate: '',
      toDate: '',
      sort: 'date_desc',
    });
  }

  async function submitModerationAction(actionType) {
    if (!drawerPostId || !detail?.post || actionLockRef.current || busyAction) return;
    const cleanReason = publicReason.trim();
    if (cleanReason.length < 5) {
      setDetailError('Vui lòng nhập lý do xử lý thực tế tối thiểu 5 ký tự trước khi xác nhận quyết định.');
      return;
    }

    actionLockRef.current = true;
    setBusyAction(true);
    setDetailError('');
    setNotice('');
    try {
      await adminService.executeModerationAction(drawerPostId, {
        actionType,
        violationCategory: decisionCategory,
        publicReason: cleanReason,
        internalNote: internalNote.trim() || null,
        restoreAutoHidden,
        expectedVersion: detail.post.version,
        idempotencyKey: idemKeyRef.current,
      });
      idemKeyRef.current = makeModIdemKey();
      setPublicReason('');
      setInternalNote('');
      setConfirmRemoveOpen(false);
      setNotice(`Đã thực hiện "${actionTypeLabel(actionType)}" cho bài viết #${drawerPostId} (đã đồng bộ thông báo & Audit Log).`);

      // Reload both the live drawer detail & background queue
      const [freshDetail] = await Promise.all([
        adminService.getModerationPostDetail(drawerPostId).catch(() => null),
        loadStatsAndQueue(subTab, filters, page),
      ]);
      if (freshDetail?.data) setDetail(freshDetail.data);
    } catch (err) {
      setConfirmRemoveOpen(false);
      setDetailError(err?.message || 'Không thể thực hiện thao tác kiểm duyệt.');
    } finally {
      actionLockRef.current = false;
      setBusyAction(false);
    }
  }

  const openReportsInDetail = (detail?.reports || []).filter(
    (r) => r.status === 'PENDING' || r.status === 'REVIEWING'
  );
  const pendingReportsInDetail = (detail?.reports || []).filter((r) => r.status === 'PENDING');

  return (
    <section className="space-y-5" data-testid="admin-community-moderation-module">
      {/* 1. Six Real KPI Cards (distinguishes total reports vs distinct reported posts) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          [
            'Tổng báo cáo',
            stats?.totalReports ?? 0,
            `${stats?.totalReportedPosts ?? 0} bài bị báo cáo`,
            'text-[#142D29]',
            'ALL_REPORTS',
          ],
          [
            'Chờ xử lý',
            stats?.pendingReports ?? 0,
            `${stats?.pendingPosts ?? 0} bài chờ duyệt`,
            'text-red-700',
            'PENDING',
          ],
          [
            'Đang xem xét',
            stats?.reviewingReports ?? 0,
            `${stats?.reviewingPosts ?? 0} bài đang rà soát`,
            'text-amber-700',
            'REVIEWING',
          ],
          [
            'Đã xử lý',
            stats?.resolvedReports ?? 0,
            'Báo cáo đã xác nhận',
            'text-[#087F73]',
            'RESOLVED',
          ],
          [
            'Đã bác bỏ',
            stats?.dismissedReports ?? 0,
            'Không vi phạm',
            'text-slate-700',
            'DISMISSED',
          ],
          [
            'Bài viết bị ẩn',
            stats?.hiddenPosts ?? 0,
            `Đã gỡ: ${stats?.removedPosts ?? 0} · Ngưỡng ẩn: ${stats?.autoHideThreshold ?? 3}`,
            'text-amber-900',
            'HIDDEN_POSTS',
          ],
        ].map(([label, val, sub, colorCls, targetTab]) => (
          <button
            key={label}
            type="button"
            onClick={() => {
              setSubTab(targetTab);
              setPage(0);
            }}
            className={`text-left rounded-2xl border p-4 transition-all shadow-xs ${
              subTab === targetTab
                ? 'border-[#087F73] bg-[#E5F5EF]/40'
                : 'border-[#E2E8F0] bg-white hover:border-[#087F73]/50'
            }`}
          >
            <p className="text-[11px] text-[#64748B] font-medium">{label}</p>
            <p className={`font-headline text-2xl font-extrabold tm-num mt-0.5 ${colorCls}`}>
              {Number(val || 0).toLocaleString('vi-VN')}
            </p>
            <p className="text-[10px] text-[#64748B] mt-0.5 truncate">{sub}</p>
          </button>
        ))}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 flex flex-wrap items-center justify-between gap-2"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => loadStatsAndQueue(subTab, filters, page)}
            className="rounded-full border border-red-300 bg-white px-3 py-1 font-semibold text-red-700"
          >
            Thử lại
          </button>
        </div>
      )}
      {notice && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
          {notice}
        </div>
      )}

      {/* 2. Seven Sub-Tabs + Eight Filter & Sort Controls */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Phân nhóm hàng đợi kiểm duyệt">
            {QUEUE_TABS.map((t) => {
              const active = subTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSubTab(t.id);
                    setPage(0);
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-label font-semibold transition-colors ${
                    active
                      ? 'bg-[#103D35] text-white'
                      : 'bg-[#F8F7F3] text-[#475569] hover:bg-[#E5F5EF] hover:text-[#103D35]'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => loadStatsAndQueue(subTab, filters, page)}
            className="inline-flex items-center gap-1 rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] hover:border-[#087F73] px-3 py-1.5 text-xs font-label font-semibold text-[#142D29]"
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              refresh
            </span>
            <span>Làm mới</span>
          </button>
        </div>

        {/* Search Row: Title, Post ID, Author */}
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 text-xs">
          <input
            type="text"
            value={searchDraft.title}
            onChange={(e) => setSearchDraft((s) => ({ ...s, title: e.target.value }))}
            placeholder="Tìm theo tiêu đề hoặc điểm đến..."
            className="sm:col-span-5 rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs text-[#142D29]"
          />
          <input
            type="text"
            value={searchDraft.postId}
            onChange={(e) => setSearchDraft((s) => ({ ...s, postId: e.target.value }))}
            placeholder="Mã bài (#ID)"
            className="sm:col-span-2 rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs tm-num text-[#142D29]"
          />
          <input
            type="text"
            value={searchDraft.author}
            onChange={(e) => setSearchDraft((s) => ({ ...s, author: e.target.value }))}
            placeholder="Tên hoặc email tác giả..."
            className="sm:col-span-3 rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs text-[#142D29]"
          />
          <div className="sm:col-span-2 flex gap-1.5">
            <button
              type="submit"
              className="flex-1 rounded-xl bg-[#103D35] hover:bg-[#087F73] px-3 py-2 font-label font-semibold text-white transition-colors"
            >
              Tìm
            </button>
            <button
              type="button"
              onClick={resetAllFilters}
              title="Đặt lại toàn bộ bộ lọc"
              className="rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8F7F3] px-2.5 py-2 text-[#64748B]"
            >
              Xóa
            </button>
          </div>
        </form>

        {/* Filter & Sort Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs">
          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold text-[#64748B]">Trạng thái bài viết</span>
            <select
              value={filters.postStatus}
              onChange={(e) => updateFilterField('postStatus', e.target.value)}
              className="rounded-xl border border-[#E2E8F0] px-2.5 py-1.5 text-xs text-[#142D29]"
            >
              <option value="ALL">Tất cả trạng thái bài</option>
              <option value="PUBLISHED">Đang công khai (PUBLISHED)</option>
              <option value="HIDDEN">Đang tạm ẩn (HIDDEN)</option>
              <option value="REMOVED">Đã gỡ (REMOVED)</option>
              <option value="DRAFT">Bản nháp (DRAFT)</option>
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold text-[#64748B]">Loại vi phạm</span>
            <select
              value={filters.violationCategory}
              onChange={(e) => updateFilterField('violationCategory', e.target.value)}
              className="rounded-xl border border-[#E2E8F0] px-2.5 py-1.5 text-xs text-[#142D29]"
            >
              <option value="ALL">Tất cả phân loại</option>
              {VIOLATION_CATEGORIES.map((vc) => (
                <option key={vc.code} value={vc.code}>
                  {vc.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold text-[#64748B]">Từ ngày</span>
            <input
              type="date"
              value={filters.fromDate}
              onChange={(e) => updateFilterField('fromDate', e.target.value)}
              className="rounded-xl border border-[#E2E8F0] px-2.5 py-1.5 text-xs text-[#142D29]"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold text-[#64748B]">Đến ngày</span>
            <input
              type="date"
              value={filters.toDate}
              onChange={(e) => updateFilterField('toDate', e.target.value)}
              className="rounded-xl border border-[#E2E8F0] px-2.5 py-1.5 text-xs text-[#142D29]"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold text-[#64748B]">Sắp xếp theo</span>
            <select
              value={filters.sort}
              onChange={(e) => updateFilterField('sort', e.target.value)}
              className="rounded-xl border border-[#E2E8F0] px-2.5 py-1.5 text-xs text-[#142D29]"
            >
              <option value="date_desc">Ngày mới nhất trước</option>
              <option value="date_asc">Ngày cũ nhất trước</option>
              <option value="reports_desc">Số lượt báo cáo cao → thấp</option>
              <option value="reports_asc">Số lượt báo cáo thấp → cao</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B]">
          <span className="tm-num">
            Hiển thị <strong className="text-[#142D29]">{queue.items.length}</strong> /{' '}
            <strong className="text-[#142D29]">{queue.totalItems}</strong> bài viết (đã gom nhóm báo cáo) · Trang{' '}
            <strong className="text-[#142D29]">{queue.page + 1}</strong>/{queue.totalPages}
          </span>
          <span className="inline-flex items-center gap-1 text-[#103D35] font-medium">
            <span className="material-symbols-outlined text-[14px] text-[#087F73]" aria-hidden="true">
              shield_person
            </span>
            Danh tính người báo cáo được ẩn danh hoàn toàn
          </span>
        </div>
      </div>

      {/* 3. Post-Grouped Moderation Queue (Desktop Table & Mobile Responsive Cards) */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5 shadow-xs space-y-3">
        {loading ? (
          <div className="space-y-2.5 py-4" aria-busy="true">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-14 rounded-xl bg-[#F1F5F3] animate-pulse" />
            ))}
          </div>
        ) : queue.items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8F7F3] p-8 text-center text-xs text-[#64748B] space-y-1.5">
            <p className="font-semibold text-[#142D29]">Không có bài viết hoặc báo cáo nào trong mục này</p>
            <p>Hàng đợi kiểm duyệt hiện sạch hoặc không có kết quả khớp điều kiện lọc.</p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E2E8F0] text-[#64748B]">
                  <tr>
                    <th className="py-2.5 pr-3">Bài viết</th>
                    <th className="py-2.5 pr-3">Tác giả</th>
                    <th className="py-2.5 pr-3">Loại vi phạm</th>
                    <th className="py-2.5 pr-3">Người báo cáo</th>
                    <th className="py-2.5 pr-3">Báo cáo gần nhất</th>
                    <th className="py-2.5 pr-3">Trạng thái bài</th>
                    <th className="py-2.5 pr-3">Xử lý báo cáo</th>
                    <th className="py-2.5 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {queue.items.map((item) => {
                    const pBadge = postStatusBadge(item.postStatus, item.hiddenSource, item.removedSource);
                    const rBadge = reportStatusBadge(item.aggregateReportStatus);
                    return (
                      <tr key={item.postId} className="hover:bg-[#F8FAF9] transition-colors">
                        <td className="py-2.5 pr-3">
                          <div className="flex items-center gap-3 min-w-[230px]">
                            <TravelImage
                              destination={item.destination}
                              imageUrl={item.coverImageUrl}
                              alt={item.title}
                              hoverZoom={false}
                              aspectClass="aspect-[4/3]"
                              className="w-14 h-11 rounded-lg border border-[#E2E8F0] shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-semibold text-[#142D29] truncate max-w-[220px]" title={item.title}>
                                <span className="text-[#64748B] tm-num mr-1">#{item.postId}</span>
                                {item.title}
                              </p>
                              <p className="text-[11px] text-[#64748B] truncate">{item.destination}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 pr-3">
                          <p className="font-semibold text-[#142D29]">{item.authorName}</p>
                          <p className="text-[11px] text-[#64748B] truncate max-w-[160px]">{item.authorEmail}</p>
                        </td>
                        <td className="py-2.5 pr-3">
                          {item.totalReportCount > 0 ? (
                            <div>
                              <span className="font-medium text-[#142D29]">{item.primaryViolationLabel}</span>
                              {item.violationCategories?.length > 1 && (
                                <span className="ml-1 rounded-full bg-[#F1F5F3] px-1.5 py-0.5 text-[10px] text-[#64748B]">
                                  +{item.violationCategories.length - 1}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-[#94A3B8]">—</span>
                          )}
                        </td>
                        <td className="py-2.5 pr-3 tm-num whitespace-nowrap">
                          <strong className="text-[#142D29]">{item.distinctReporterCount} người</strong>
                          <span className="block text-[11px] text-[#64748B]">
                            Đang mở: {item.activeReportCount} / Tổng: {item.totalReportCount}
                          </span>
                        </td>
                        <td className="py-2.5 pr-3 whitespace-nowrap tm-num text-[#475569]">
                          {item.latestReportedAt
                            ? formatAdminDateTimeVn(item.latestReportedAt)
                            : formatAdminDateTimeVn(item.createdAt)}
                        </td>
                        <td className="py-2.5 pr-3 whitespace-nowrap">
                          <span className={`inline-flex px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${pBadge.cls}`}>
                            {pBadge.label}
                          </span>
                        </td>
                        <td className="py-2.5 pr-3 whitespace-nowrap">
                          <span className={`inline-flex px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${rBadge.cls}`}>
                            {rBadge.label}
                          </span>
                        </td>
                        <td className="py-2.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openInspectionDrawer(item.postId)}
                            className="rounded-xl bg-[#103D35] hover:bg-[#087F73] px-3.5 py-1.5 text-[11px] font-label font-semibold text-white transition-colors"
                          >
                            Xem xét
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile & Tablet Responsive Cards */}
            <div className="lg:hidden space-y-3">
              {queue.items.map((item) => {
                const pBadge = postStatusBadge(item.postStatus, item.hiddenSource, item.removedSource);
                const rBadge = reportStatusBadge(item.aggregateReportStatus);
                return (
                  <div key={item.postId} className="rounded-xl border border-[#E2E8F0] p-3.5 text-xs space-y-2.5">
                    <div className="flex items-start gap-3">
                      <TravelImage
                        destination={item.destination}
                        imageUrl={item.coverImageUrl}
                        alt={item.title}
                        hoverZoom={false}
                        aspectClass="aspect-[4/3]"
                        className="w-16 h-12 rounded-lg border border-[#E2E8F0] shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-[#142D29] truncate">
                          #{item.postId} · {item.title}
                        </p>
                        <p className="text-[11px] text-[#64748B] truncate">
                          {item.destination} · Tác giả: {item.authorName}
                        </p>
                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                          <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${pBadge.cls}`}>
                            {pBadge.label}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${rBadge.cls}`}>
                            {rBadge.label}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E2E8F0]/70">
                      <span className="text-[11px] text-[#64748B] tm-num">
                        {item.distinctReporterCount} người báo cáo ·{' '}
                        {item.totalReportCount > 0 ? item.primaryViolationLabel : 'Chưa có báo cáo'}
                      </span>
                      <button
                        type="button"
                        onClick={() => openInspectionDrawer(item.postId)}
                        className="rounded-lg bg-[#103D35] px-3 py-1.5 text-[11px] font-semibold text-white"
                      >
                        Xem xét →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Server-side Pagination */}
        {queue.totalPages > 1 && (
          <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0] text-xs">
            <span className="text-[#64748B] tm-num">
              Trang {queue.page + 1} / {queue.totalPages} ({queue.totalItems} bài viết)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={queue.page <= 0 || loading}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] disabled:opacity-40"
              >
                Trước
              </button>
              <button
                type="button"
                disabled={queue.page + 1 >= queue.totalPages || loading}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] disabled:opacity-40"
              >
                Sau
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 4. Full Right-Side Moderation Inspection & Workflow Drawer */}
      {drawerPostId !== null && (
        <div
          className="fixed inset-0 z-[130] flex justify-end bg-black/50"
          role="dialog"
          aria-modal="true"
          aria-label="Chi tiết kiểm duyệt bài viết cộng đồng"
        >
          <button
            type="button"
            aria-label="Đóng chi tiết kiểm duyệt"
            className="flex-1 cursor-default"
            onClick={() => setDrawerPostId(null)}
          />
          <aside className="relative z-10 w-full max-w-3xl bg-white h-full shadow-2xl border-l border-[#E2E8F0] flex flex-col justify-between overflow-y-auto">
            <div className="p-5 sm:p-6 space-y-6">
              {/* Drawer Header */}
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
                <div>
                  <span className="text-[11px] font-label font-semibold uppercase tracking-wider text-[#087F73]">
                    Hồ sơ kiểm duyệt bài viết #{drawerPostId}
                  </span>
                  <h2 className="font-headline text-lg sm:text-xl font-extrabold text-[#142D29] mt-0.5">
                    {detail?.post?.title || 'Đang tải chi tiết bài viết…'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerPostId(null)}
                  aria-label="Đóng ngăn kiểm duyệt"
                  className="w-9 h-9 rounded-xl border border-[#E2E8F0] flex items-center justify-center text-[#64748B] hover:text-[#142D29]"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>

              {detailError && (
                <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
                  {detailError}
                </div>
              )}

              {detailLoading ? (
                <div className="space-y-3 py-6">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-16 rounded-xl bg-[#F1F5F3] animate-pulse" />
                  ))}
                </div>
              ) : (
                detail?.post && (
                  <>
                    {/* A. Shared Post Content */}
                    <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAF9] p-4 sm:p-5 space-y-3.5 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-headline text-sm font-bold text-[#142D29]">
                          A. Nội dung bài viết đã chia sẻ công khai
                        </h3>
                        <span
                          className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${
                            postStatusBadge(detail.post.status, detail.post.hiddenSource, detail.post.removedSource).cls
                          }`}
                        >
                          {postStatusBadge(detail.post.status, detail.post.hiddenSource, detail.post.removedSource).label}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                        <div className="sm:col-span-5">
                          <TravelImage
                            destination={detail.post.destination}
                            imageUrl={detail.post.coverImageUrl}
                            alt={detail.post.title}
                            hoverZoom={false}
                            aspectClass="aspect-[16/10]"
                            className="w-full rounded-xl border border-[#E2E8F0]"
                          />
                        </div>
                        <div className="sm:col-span-7 space-y-1.5">
                          <p>
                            <span className="text-[#64748B]">Điểm đến:</span>{' '}
                            <strong className="text-[#142D29]">{detail.post.destination}</strong>
                          </p>
                          <p className="tm-num">
                            <span className="text-[#64748B]">Ngày đăng:</span>{' '}
                            <strong className="text-[#142D29]">{formatAdminDateTimeVn(detail.post.createdAt)}</strong>
                          </p>
                          <p>
                            <span className="text-[#64748B]"> Tùy chọn chia sẻ:</span>{' '}
                            {detail.post.allowCopy ? 'Cho phép sao chép lịch trình' : 'Không cho sao chép'} ·{' '}
                            {detail.post.aiAssisted ? 'Hỗ trợ bởi AI' : 'Tự biên soạn'}
                          </p>
                          <p className="text-[#142D29] pt-1 whitespace-pre-wrap">
                            {detail.post.description || 'Không có mô tả chi tiết.'}
                          </p>
                        </div>
                      </div>

                      {/* Shared Snapshot Activities ONLY (no private trip queries) */}
                      <div className="rounded-xl bg-white border border-[#E2E8F0] p-3.5 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B]">
                          <strong className="text-[#142D29]">
                            Bản chụp lịch trình chia sẻ ({detail.post.sharedItinerary?.durationDays || 1} ngày ·{' '}
                            {detail.post.sharedItinerary?.activities?.length || 0} hoạt động)
                          </strong>
                          <span className="tm-num">
                            Dự toán công khai: {formatVnd(detail.post.sharedItinerary?.estimatedTotalCostVnd || 0)}
                          </span>
                        </div>
                        {(detail.post.sharedItinerary?.activities || []).length === 0 ? (
                          <p className="text-[11px] text-[#64748B]">Bản chụp không có hoạt động chi tiết.</p>
                        ) : (
                          <div className="max-h-44 overflow-y-auto divide-y divide-[#E2E8F0]/70">
                            {detail.post.sharedItinerary.activities.map((act, idx) => (
                              <div key={idx} className="py-1.5 flex items-center justify-between gap-2 text-[11px]">
                                <span className="text-[#142D29]">
                                  <strong>Ngày {(act.dayOffset ?? 0) + 1}</strong> · {act.startTime} — {act.title}
                                  {act.place ? ` (${act.place})` : ''}
                                </span>
                                <span className="text-[#64748B] tm-num shrink-0">
                                  {formatVnd(act.estimatedCostVnd || 0)}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* B. Author Profile & Violation History */}
                    {detail.author && (
                      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5 space-y-3 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-headline text-sm font-bold text-[#142D29]">B. Thông tin tác giả</h3>
                          <Link
                            href={`/admin?tab=users&userId=${detail.author.authorId}`}
                            className="inline-flex items-center gap-1 rounded-xl border border-[#087F73]/30 bg-[#E5F5EF]/60 hover:bg-[#E5F5EF] px-3 py-1.5 text-[11px] font-label font-semibold text-[#087F73]"
                          >
                            <span>Xem &amp; Quản lý tài khoản #{detail.author.authorId}</span>
                            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                              open_in_new
                            </span>
                          </Link>
                        </div>

                        <div className="flex flex-wrap items-center gap-4">
                          <div className="w-11 h-11 rounded-full bg-[#103D35] text-[#E5C992] font-headline font-extrabold text-sm flex items-center justify-center shrink-0">
                            {detail.author.avatarInitials}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-bold text-[#142D29]">
                              {detail.author.name}{' '}
                              <span className="text-[11px] font-normal text-[#64748B]">({detail.author.email})</span>
                            </p>
                            <p className="text-[11px] text-[#64748B] tm-num">
                              Ngày tham gia: {formatAdminDateTimeVn(detail.author.joinedAt)} · Trạng thái tài khoản:{' '}
                              <strong>{detail.author.accountStatus}</strong>
                            </p>
                          </div>
                          <div className="flex gap-3 tm-num">
                            <div className="rounded-xl bg-[#F8F7F3] px-3 py-2 text-center">
                              <span className="block text-[10px] text-[#64748B]">Tổng bài viết</span>
                              <strong className="text-sm text-[#142D29]">{detail.author.totalPostsCount}</strong>
                            </div>
                            <div className="rounded-xl bg-red-50 border border-red-100 px-3 py-2 text-center">
                              <span className="block text-[10px] text-red-700">Vi phạm đã xác nhận</span>
                              <strong className="text-sm text-red-700">{detail.author.confirmedViolationCount}</strong>
                            </div>
                          </div>
                        </div>

                        {(detail.author.recentModerationHistory || []).length > 0 && (
                          <div className="pt-2 border-t border-[#E2E8F0] space-y-1.5">
                            <p className="text-[11px] font-semibold text-[#64748B]">
                              Lịch sử xử lý gần đây của tác giả ({detail.author.recentModerationHistory.length})
                            </p>
                            <div className="max-h-28 overflow-y-auto space-y-1">
                              {detail.author.recentModerationHistory.slice(0, 5).map((h) => (
                                <p key={h.id} className="text-[11px] text-[#475569] tm-num">
                                  • {formatAdminDateTimeVn(h.createdAt)} — <strong>{actionTypeLabel(h.actionType)}</strong>{' '}
                                  trên bài #{h.postId}: {h.publicReason}
                                </p>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* C. Anonymized Reports List */}
                    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5 space-y-3 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-headline text-sm font-bold text-[#142D29]">
                          C. Danh sách báo cáo liên quan ({detail.reports?.length || 0})
                        </h3>
                        <span className="text-[11px] text-[#64748B]">Ẩn danh người báo cáo</span>
                      </div>

                      {!detail.reports || detail.reports.length === 0 ? (
                        <p className="text-[#64748B]">Bài viết này hiện chưa có báo cáo từ người dùng.</p>
                      ) : (
                        <div className="max-h-52 overflow-y-auto space-y-2">
                          {detail.reports.map((rep) => {
                            const rb = reportStatusBadge(rep.status);
                            return (
                              <div key={rep.reportId} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAF9] p-3 space-y-1">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="font-semibold text-[#142D29]">
                                    {rep.anonymousReporterLabel} ·{' '}
                                    <span className="text-[#087F73]">{rep.violationCategoryLabel}</span>
                                  </span>
                                  <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${rb.cls}`}>
                                    {rb.label} (Đợt #{rep.moderationCycle})
                                  </span>
                                </div>
                                <p className="text-[#142D29]">{rep.reason}</p>
                                <p className="text-[10px] text-[#64748B] tm-num">
                                  Gửi lúc: {formatAdminDateTimeVn(rep.createdAt)}
                                  {rep.reviewedAt ? ` · Xử lý lúc: ${formatAdminDateTimeVn(rep.reviewedAt)}` : ''}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Workflow Action Panel (Section 05 & 06) */}
                    <div className="rounded-2xl border-2 border-[#103D35]/20 bg-white p-4 sm:p-5 space-y-4 text-xs">
                      <div>
                        <span className="text-[11px] font-label font-semibold uppercase tracking-wider text-[#087F73]">
                          Quyết định kiểm duyệt chính thức
                        </span>
                        <h3 className="font-headline text-sm font-bold text-[#142D29] mt-0.5">
                          Thực hiện xử lý &amp; đồng bộ thông báo
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="flex flex-col gap-1">
                          <span className="font-semibold text-[#142D29]">Phân loại vi phạm áp dụng</span>
                          <select
                            value={decisionCategory}
                            onChange={(e) => setDecisionCategory(e.target.value)}
                            className="rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs text-[#142D29]"
                          >
                            {VIOLATION_CATEGORIES.map((vc) => (
                              <option key={vc.code} value={vc.code}>
                                {vc.label}
                              </option>
                            ))}
                          </select>
                        </label>

                        {detail.post.status === 'HIDDEN' && detail.post.hiddenSource === 'AUTO_REPORT' && (
                          <label className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 cursor-pointer self-end">
                            <input
                              type="checkbox"
                              checked={restoreAutoHidden}
                              onChange={(e) => setRestoreAutoHidden(e.target.checked)}
                              className="rounded border-amber-400 text-[#087F73]"
                            />
                            <span className="text-[11px] text-amber-950 font-medium">
                              Tự khôi phục bài bị ẩn tự động nếu chọn Bác bỏ báo cáo
                            </span>
                          </label>
                        )}
                      </div>

                      <label className="flex flex-col gap-1">
                        <span className="font-semibold text-[#142D29]">
                          Lý do xử lý thực tế (bắt buộc — sẽ gửi thông báo cho tác giả &amp; ghi Audit Log) *
                        </span>
                        <textarea
                          rows={2}
                          required
                          maxLength={400}
                          value={publicReason}
                          onChange={(e) => setPublicReason(e.target.value)}
                          placeholder="Nhập rõ lý do kiểm duyệt (tối thiểu 5 ký tự, ví dụ: Chứa liên kết quảng cáo dịch vụ trái phép)..."
                          className="rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs text-[#142D29]"
                        />
                      </label>

                      <label className="flex flex-col gap-1">
                        <span className="font-semibold text-[#64748B]">
                          Ghi chú nội bộ dành riêng cho Admin (tùy chọn — KHÔNG gửi cho tác giả hoặc người báo cáo)
                        </span>
                        <input
                          type="text"
                          maxLength={500}
                          value={internalNote}
                          onChange={(e) => setInternalNote(e.target.value)}
                          placeholder="Ghi chú đối chiếu nội bộ giữa các quản trị viên..."
                          className="rounded-xl border border-[#E2E8F0] bg-[#F8FAF9] px-3 py-2 text-xs text-[#142D29]"
                        />
                      </label>

                      {/* Action Buttons Matrix */}
                      <div className="flex flex-wrap gap-2 pt-1">
                        {pendingReportsInDetail.length > 0 && (
                          <button
                            type="button"
                            disabled={busyAction}
                            onClick={() => submitModerationAction('MARK_REVIEWING')}
                            className="rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 px-3.5 py-2 font-label font-semibold text-amber-900 disabled:opacity-50"
                          >
                            1. Đang xem xét
                          </button>
                        )}

                        {openReportsInDetail.length > 0 && (
                          <button
                            type="button"
                            disabled={busyAction}
                            onClick={() => submitModerationAction('DISMISS_REPORTS')}
                            className="rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F8F7F3] px-3.5 py-2 font-label font-semibold text-[#142D29] disabled:opacity-50"
                          >
                            2. Bác bỏ báo cáo
                          </button>
                        )}

                        {detail.post.status !== 'REMOVED' && (
                          <button
                            type="button"
                            disabled={busyAction}
                            onClick={() => submitModerationAction('WARN_AUTHOR')}
                            className="rounded-xl border border-orange-300 bg-orange-50 hover:bg-orange-100 px-3.5 py-2 font-label font-semibold text-orange-900 disabled:opacity-50"
                          >
                            3. Cảnh cáo tác giả
                          </button>
                        )}

                        {detail.post.status !== 'REMOVED' &&
                          !(detail.post.status === 'HIDDEN' && detail.post.hiddenSource === 'ADMIN') && (
                            <button
                              type="button"
                              disabled={busyAction}
                              onClick={() => submitModerationAction('HIDE_POST')}
                              className="rounded-xl bg-amber-600 hover:bg-amber-700 px-3.5 py-2 font-label font-semibold text-white disabled:opacity-50"
                            >
                              4. Tạm ẩn bài viết
                            </button>
                          )}

                        {detail.post.status !== 'REMOVED' && (
                          <button
                            type="button"
                            disabled={busyAction}
                            onClick={() => {
                              if (publicReason.trim().length < 5) {
                                setDetailError('Vui lòng nhập lý do xử lý thực tế (≥ 5 ký tự) trước khi gỡ bài viết.');
                                return;
                              }
                              setConfirmRemoveOpen(true);
                            }}
                            className="rounded-xl bg-red-600 hover:bg-red-700 px-3.5 py-2 font-label font-semibold text-white disabled:opacity-50"
                          >
                            5. Gỡ bài viết
                          </button>
                        )}

                        {detail.post.eligibleForRestore && (
                          <button
                            type="button"
                            disabled={busyAction}
                            onClick={() => submitModerationAction('RESTORE_POST')}
                            className="rounded-xl bg-[#087F73] hover:bg-[#06695F] px-3.5 py-2 font-label font-semibold text-white disabled:opacity-50"
                          >
                            6. Khôi phục bài viết
                          </button>
                        )}
                      </div>

                      {(detail.post.removedSource === 'AUTHOR' || detail.post.hiddenSource === 'AUTHOR') && (
                        <p className="text-[11px] text-[#64748B]">
                          Lưu ý: Bài viết này do chính tác giả chủ động tự ẩn/xóa nên hệ thống khóa nút khôi phục công khai để tôn trọng quyền tự quyết của người dùng.
                        </p>
                      )}

                      {/* Two-Step Confirm Box for REMOVE_POST */}
                      {confirmRemoveOpen && (
                        <div className="rounded-xl border border-red-300 bg-red-50 p-3.5 space-y-2.5">
                          <p className="font-bold text-red-900">
                            Xác nhận gỡ bài viết #{detail.post.postId} khỏi cộng đồng?
                          </p>
                          <p className="text-[11px] text-red-800">
                            Bài viết sẽ chuyển sang trạng thái <strong>REMOVED</strong> (không xóa vật lý dữ liệu trong DB để phục vụ tra cứu Audit Log). Tác giả sẽ nhận thông báo kèm lý do bạn đã nhập.
                          </p>
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setConfirmRemoveOpen(false)}
                              className="rounded-lg border border-red-200 bg-white px-3 py-1.5 font-semibold text-[#142D29]"
                            >
                              Hủy
                            </button>
                            <button
                              type="button"
                              disabled={busyAction}
                              onClick={() => submitModerationAction('REMOVE_POST')}
                              className="rounded-lg bg-red-700 hover:bg-red-800 px-3.5 py-1.5 font-semibold text-white disabled:opacity-50"
                            >
                              {busyAction ? 'Đang gỡ bài…' : 'Xác nhận gỡ bài viết'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* D. Post Moderation History */}
                    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5 space-y-3 text-xs">
                      <h3 className="font-headline text-sm font-bold text-[#142D29]">
                        D. Lịch sử kiểm duyệt bài viết này ({detail.moderationHistory?.length || 0})
                      </h3>
                      {!detail.moderationHistory || detail.moderationHistory.length === 0 ? (
                        <p className="text-[#64748B]">Chưa có quyết định kiểm duyệt nào được ghi nhận trên bài viết này.</p>
                      ) : (
                        <div className="space-y-2">
                          {detail.moderationHistory.map((h) => (
                            <div key={h.id} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAF9] p-3 space-y-1">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-bold text-[#142D29]">
                                  {actionTypeLabel(h.actionType)} ·{' '}
                                  <span className="text-[#087F73]">{translateViolationCategory(h.violationCategory)}</span>
                                </span>
                                <span className="text-[11px] text-[#64748B] tm-num">
                                  {formatAdminDateTimeVn(h.createdAt)}
                                </span>
                              </div>
                              <p className="text-[11px] text-[#475569]">
                                Quản trị viên: <strong>{h.adminName}</strong> (#{h.adminUserId}) · Trạng thái bài:{' '}
                                <strong>{h.previousPostStatus}</strong> → <strong>{h.newPostStatus}</strong>
                              </p>
                              <p className="text-[#142D29]">Lý do gửi tác giả: {h.publicReason}</p>
                              {h.internalNote && (
                                <p className="text-[11px] text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1">
                                  Ghi chú nội bộ Admin: {h.internalNote}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                )
              )}
            </div>

            <div className="p-4 border-t border-[#E2E8F0] bg-[#F8F7F3] flex justify-end">
              <button
                type="button"
                onClick={() => setDrawerPostId(null)}
                className="rounded-xl bg-[#103D35] px-5 py-2 text-xs font-label font-semibold text-white"
              >
                Đóng
              </button>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}
