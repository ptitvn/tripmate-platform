'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import AdminLayout from '@/components/layouts/AdminLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import AdminUserManagement from '@/components/admin/AdminUserManagement';
import AdminCreditManagement from '@/components/admin/AdminCreditManagement';
import AdminSystemHealth from '@/components/admin/AdminSystemHealth';
import AdminAuditLog from '@/components/admin/AdminAuditLog';
import AdminNotificationManagement from '@/components/admin/AdminNotificationManagement';
import AdminCommunityModeration from '@/components/admin/AdminCommunityModeration';
import AdminDestinationsManager from '@/components/admin/AdminDestinationsManager';
import { adminService } from '@/services/admin.service';
import { ADMIN_SECTION_META, resolveAdminTabFromUrl } from '@/lib/admin-navigation';

function MiniBarChart({ title, subtitle, items = [], valueKey = 'count', labelKey = 'date', color = '#007F7B' }) {
  const safeItems = Array.isArray(items) ? items.slice(-14) : [];
  const maxVal = Math.max(1, ...safeItems.map((i) => Number(i?.[valueKey] || 0)));

  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs flex flex-col gap-3">
      <div>
        <h3 className="font-headline text-sm font-bold text-[#102F43]">{title}</h3>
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
  const tab = resolveAdminTabFromUrl(urlTab);
  const activeMeta = ADMIN_SECTION_META[tab] || ADMIN_SECTION_META.dashboard;

  const isDedicatedModuleTab =
    tab === 'users' ||
    tab === 'credits' ||
    tab === 'system' ||
    tab === 'audit' ||
    tab === 'moderation' ||
    tab === 'destinations';

  const [days, setDays] = useState(30);
  const [tabLoading, setTabLoading] = useState(false);
  const [tabError, setTabError] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Scoped states for dashboard / ai
  const [summary, setSummary] = useState(null);
  const [userGrowth, setUserGrowth] = useState([]);
  const [aiTrend, setAiTrend] = useState([]);

  const [aiConfig, setAiConfig] = useState(null);
  const [aiUsage, setAiUsage] = useState(null);
  const [aiToggleBusy, setAiToggleBusy] = useState(false);
  const requestSeqRef = useRef(0);

  /**
   * Per-tab scoped API loader: uses requestSeqRef + Promise.allSettled so
   * stale responses from fast period switches are discarded and one failed API
   * does not wipe out the remaining cards.
   */
  const loadActiveTabData = useCallback(
    async (activeTab = tab, periodDays = days) => {
      if (
        activeTab === 'users' ||
        activeTab === 'credits' ||
        activeTab === 'system' ||
        activeTab === 'audit' ||
        activeTab === 'notifications' ||
        activeTab === 'moderation' ||
        activeTab === 'destinations'
      ) {
        return;
      }
      const seq = ++requestSeqRef.current;
      setTabLoading(true);
      setTabError('');
      try {
        if (activeTab === 'dashboard') {
          const [sumRes, ugRes, aiRes] = await Promise.allSettled([
            adminService.getDashboardSummary(periodDays),
            adminService.getUserGrowth(periodDays),
            adminService.getAiUsageTrend(periodDays),
          ]);
          if (seq !== requestSeqRef.current) return;
          const errs = [];
          if (sumRes.status === 'fulfilled') setSummary(sumRes.value?.data || null);
          else errs.push(sumRes.reason?.message || 'Tổng quan');
          if (ugRes.status === 'fulfilled') setUserGrowth(ugRes.value?.data?.points || ugRes.value?.data || []);
          else errs.push(ugRes.reason?.message || 'Tăng trưởng người dùng');
          if (aiRes.status === 'fulfilled') setAiTrend(aiRes.value?.data?.points || aiRes.value?.data || []);
          else errs.push(aiRes.reason?.message || 'Lưu lượng AI');
          if (errs.length > 0) {
            setTabError(`Một số dữ liệu Dashboard chưa tải được: ${errs.join(' · ')}`);
          }
        } else if (activeTab === 'ai') {
          const [cfgRes, usageRes] = await Promise.allSettled([
            adminService.getAiConfig(),
            adminService.getAiUsageSummary(periodDays),
          ]);
          if (seq !== requestSeqRef.current) return;
          const errs = [];
          if (cfgRes.status === 'fulfilled') setAiConfig(cfgRes.value?.data || null);
          else errs.push(cfgRes.reason?.message || 'Cấu hình AI');
          if (usageRes.status === 'fulfilled') setAiUsage(usageRes.value?.data || null);
          else errs.push(usageRes.reason?.message || 'Thống kê AI');
          if (errs.length > 0) {
            setTabError(`Một số dữ liệu AI chưa tải được: ${errs.join(' · ')}`);
          }
        }
      } catch (err) {
        if (seq !== requestSeqRef.current) return;
        setTabError(
          err?.status === 503
            ? 'Dịch vụ quản trị tạm thời chưa khả dụng (HTTP 503).'
            : err?.message || 'Không thể tải dữ liệu cho phân hệ này.'
        );
      } finally {
        if (seq === requestSeqRef.current) {
          setTabLoading(false);
        }
      }
    },
    [tab, days]
  );

  useEffect(() => {
    let active = true;
    const t = setTimeout(() => {
      if (!active) return;
      setError('');
      setNotice('');
      loadActiveTabData(tab, days);
    }, 0);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [tab, days, loadActiveTabData]);

  async function handleToggleAiEmergency() {
    if (!aiConfig || aiToggleBusy) return;
    const next = !aiConfig.aiEnabled;
    const reason = window.prompt(
      next
        ? 'Xác nhận KÍCH HOẠT LẠI hệ thống AI.\nVui lòng nhập lý do để ghi Audit Log:'
        : 'Xác nhận TẠM DỪNG KHẨN CẤP toàn bộ AI (chặn trước khi trừ Credit).\nVui lòng nhập lý do để ghi Audit Log:',
      next ? 'Kích hoạt lại AI sau khi kiểm tra ổn định' : 'Tạm dừng khẩn cấp AI để kiểm tra vận hành'
    );
    if (reason === null) return;
    if (reason.trim().length < 3) {
      setError('Vui lòng nhập lý do tối thiểu 3 ký tự trước khi thay đổi trạng thái AI.');
      return;
    }
    setAiToggleBusy(true);
    setError('');
    setNotice('');
    try {
      await adminService.patchAiConfig({
        aiEnabled: next,
        reason: reason.trim(),
      });
      await loadActiveTabData('ai', days);
      setNotice(
        next
          ? 'Đã kích hoạt lại hệ thống AI và đồng bộ trạng thái từ máy chủ.'
          : 'Đã tạm dừng khẩn cấp AI (lưu bền trong PostgreSQL và ghi Audit Log).'
      );
    } catch (err) {
      setError(err?.message || 'Không thể cập nhật trạng thái AI.');
    } finally {
      setAiToggleBusy(false);
    }
  }

  return (
    <AdminLayout title={activeMeta.breadcrumb || activeMeta.title}>
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 space-y-6 tm-tab-panel">
        {/* Unique Module Header (Ocean Glass · Phase 17.1J.2) */}
        <div
          className="rounded-[24px] border border-white/35 text-white p-6 shadow-[0_12px_32px_rgba(0,125,122,0.16)] flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          style={{
            background: 'linear-gradient(115deg, #07525F 0%, #007D7A 55%, #07877F 100%)',
          }}
        >
          <div>
            <span className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#A7F3E8]">
              Admin Control Center • Múi giờ Asia/Ho_Chi_Minh
            </span>
            <h1 className="font-headline text-2xl font-extrabold text-white mt-0.5">{activeMeta.title}</h1>
            <p className="text-xs text-white/80 mt-1">{activeMeta.desc}</p>
          </div>

          {!isDedicatedModuleTab && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {activeMeta.usesPeriodFilter && (
                <select
                  value={days}
                  onChange={(e) => setDays(Number(e.target.value))}
                  className="rounded-full border border-white/25 bg-white/15 px-3.5 py-2 text-xs text-white font-semibold"
                  aria-label="Khoảng thời gian thống kê"
                >
                  <option value={7} className="text-[#102F43]">Kỳ 7 ngày</option>
                  <option value={30} className="text-[#102F43]">Kỳ 30 ngày</option>
                  <option value={90} className="text-[#102F43]">Kỳ 90 ngày</option>
                </select>
              )}
              <button
                type="button"
                disabled={tabLoading}
                onClick={() => loadActiveTabData(tab, days)}
                className="px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 disabled:opacity-50 border border-white/20 text-white text-xs font-label font-semibold transition-colors"
              >
                {tabLoading ? 'Đang tải…' : 'Làm mới'}
              </button>
            </div>
          )}
        </div>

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
        {!isDedicatedModuleTab && tabError && (
          <div
            role="alert"
            className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2"
          >
            <span>{tabError}</span>
            <button
              type="button"
              onClick={() => loadActiveTabData(tab, days)}
              className="rounded-full border border-amber-400 bg-white px-3 py-1 text-[11px] font-label font-semibold text-amber-900 hover:bg-amber-100"
            >
              Thử lại
            </button>
          </div>
        )}

        {/* 1. DASHBOARD OVERVIEW */}
        {tab === 'dashboard' && (
          <div className="space-y-5">
            {tabLoading && !summary ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-28 rounded-2xl border border-[#E2E8F0] bg-white p-5 animate-pulse" />
                ))}
              </div>
            ) : (
              summary && (
                <>
                  <div className="rounded-2xl border border-[#007F7B]/20 bg-white/85 backdrop-blur-sm px-4 py-3 text-xs text-[#102F43] flex flex-wrap items-center justify-between gap-2 shadow-xs">
                    <span>{summary.aiStatusNote}</span>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-semibold text-[#0B253B]">Kỳ biểu đồ: {summary.periodDays} ngày · Số tổng là toàn thời gian</span>
                      <Link
                        href="/admin/analytics"
                        className="underline font-semibold text-[#007F7B] hover:text-[#0B253B]"
                      >
                        Xem DAU/WAU/MAU &amp; Phễu tại Analytics →
                      </Link>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      [
                        'Tổng người dùng',
                        summary.totalUsers,
                        `Mới (${summary.periodDays} ngày): ${summary.newUsersInPeriod} · Khóa: ${summary.suspendedUsers}`,
                        '/admin?tab=users',
                      ],
                      [
                        'Chuyến đi & Địa điểm',
                        `${summary.totalTrips} chuyến`,
                        `${summary.totalDestinations} địa điểm · ${summary.totalAiItineraries} lịch trình AI`,
                        '/admin?tab=destinations',
                      ],
                      [
                        'Yêu cầu AI (toàn thời gian)',
                        `${summary.totalAiRequests} req`,
                        `OK: ${summary.succeededAiRequests} · Lỗi: ${summary.failedAiRequests} · ${summary.totalCreditsConsumed} Cr`,
                        '/admin?tab=ai',
                      ],
                      [
                        'Kiểm duyệt cộng đồng',
                        `${summary.pendingModerationReports} chờ duyệt`,
                        `${summary.totalCommunityPosts} bài viết · ${Number(summary.totalTokens || 0).toLocaleString('vi-VN')} tokens`,
                        '/admin?tab=moderation',
                      ],
                    ].map(([label, value, sub, href]) => (
                      <Link
                        key={label}
                        href={href}
                        className="rounded-2xl border border-[#E2E8F0] bg-white p-5 hover:border-[#007F7B]/50 transition-colors shadow-xs"
                      >
                        <p className="text-xs text-[#64748B]">{label}</p>
                        <p className="font-headline text-2xl font-extrabold text-[#102F43] tm-num mt-1">{value}</p>
                        <p className="text-[11px] text-[#64748B] mt-1 tm-num">{sub}</p>
                      </Link>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    <MiniBarChart
                      title="Người dùng đăng ký mới"
                      subtitle={`Theo ngày trong kỳ ${days} ngày gần nhất (dữ liệu thật)`}
                      items={userGrowth}
                      valueKey="count"
                      labelKey="date"
                      color="#0B253B"
                    />
                    <MiniBarChart
                      title="Lượt gọi AI theo ngày"
                      subtitle={`Theo ngày trong kỳ ${days} ngày gần nhất (dữ liệu thật)`}
                      items={aiTrend}
                      valueKey="count"
                      labelKey="date"
                      color="#007F7B"
                    />
                  </div>
                </>
              )
            )}
          </div>
        )}

        {/* 2. DEDICATED USER MANAGEMENT (No embedded Credit Adjustment form) */}
        {tab === 'users' && <AdminUserManagement />}

        {/* 3. DEDICATED CREDIT MANAGEMENT */}
        {tab === 'credits' && <AdminCreditManagement />}

        {/* 4. DESTINATIONS & CATEGORIES (Phase 17.1D) */}
        {tab === 'destinations' && <AdminDestinationsManager />}

        {/* 5. DEDICATED COMMUNITY MODERATION (Phase 17.1C) */}
        {tab === 'moderation' && <AdminCommunityModeration />}

        {/* 6. AI CONFIG & USAGE */}
        {tab === 'ai' && (
          <div className="space-y-5">
            {tabLoading && !aiConfig ? (
              <div className="h-32 rounded-2xl border border-[#E2E8F0] bg-white animate-pulse" />
            ) : (
              aiConfig && (
                <>
                  <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 flex flex-wrap items-center justify-between gap-4 shadow-xs">
                    <div className="space-y-1 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-headline text-sm font-bold text-[#102F43]">
                          AI Provider: {aiConfig.provider} / {aiConfig.model}
                        </p>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                            aiConfig.aiEnabled
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-red-50 text-red-700 border-red-200'
                          }`}
                        >
                          {aiConfig.aiEnabled ? 'Đang hoạt động' : 'Đang tạm dừng khẩn cấp'}
                        </span>
                      </div>
                      <p className="text-[#64748B]">
                        API Key: <strong>{aiConfig.apiKeyStatus}</strong> (không bao giờ hiển thị khóa bí mật) · Hạn mức
                        nội bộ: {aiConfig.dailyRequestLimit}/user · Toàn hệ thống: {aiConfig.globalDailyLimit}/ngày · Max
                        Output: {aiConfig.maxOutputTokens} tokens
                      </p>
                      <p className="text-[11px] text-amber-800">
                        Lưu ý: TripMate không tự gọi Gemini định kỳ để đo health. Các bộ đếm dưới đây theo dõi nội bộ, không đại diện quota tài khoản Google Cloud bên ngoài.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={aiToggleBusy}
                      onClick={handleToggleAiEmergency}
                      className={`rounded-xl px-4 py-2 text-xs font-semibold text-white disabled:opacity-50 ${
                        aiConfig.aiEnabled ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-700'
                      }`}
                    >
                      {aiToggleBusy ? 'Đang cập nhật…' : aiConfig.aiEnabled ? 'Tạm dừng khẩn cấp AI' : 'Kích hoạt lại AI'}
                    </button>
                  </div>

                  {aiUsage && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
                          <p className="text-[11px] text-[#64748B]">Yêu cầu AI ({days} ngày)</p>
                          <p className="font-headline text-xl font-extrabold text-[#102F43] tm-num mt-0.5">
                            {aiUsage.totalRequests > 0 ? aiUsage.totalRequests : 'Chưa có dữ liệu'}
                          </p>
                          <p className="text-[11px] text-[#64748B] tm-num mt-0.5">
                            Thành công: {aiUsage.succeededRequests} · Lỗi: {aiUsage.failedRequests} ({aiUsage.errorRatePercent}%)
                          </p>
                        </div>
                        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
                          <p className="text-[11px] text-[#64748B]">Độ trễ trung bình</p>
                          <p className="font-headline text-xl font-extrabold text-[#102F43] tm-num mt-0.5">
                            {aiUsage.totalRequests > 0 ? `${aiUsage.averageLatencyMs} ms` : 'Chưa có dữ liệu'}
                          </p>
                          <p className="text-[11px] text-[#64748B] mt-0.5">Theo log thực tế trong DB</p>
                        </div>
                        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
                          <p className="text-[11px] text-[#64748B]">AI Credit nội bộ đã dùng</p>
                          <p className="font-headline text-xl font-extrabold text-[#007F7B] tm-num mt-0.5">
                            {aiUsage.totalRequests > 0 ? `${aiUsage.totalCreditsConsumed} Cr` : 'Chưa có dữ liệu'}
                          </p>
                          <p className="text-[11px] text-[#64748B] mt-0.5">Quy ước ví Credit TripMate</p>
                        </div>
                        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
                          <p className="text-[11px] text-[#64748B]">Tổng Token ghi nhận</p>
                          <p className="font-headline text-xl font-extrabold text-[#102F43] tm-num mt-0.5">
                            {aiUsage.totalTokens > 0 ? Number(aiUsage.totalTokens).toLocaleString('vi-VN') : 'Chưa có dữ liệu'}
                          </p>
                          <p className="text-[11px] text-[#64748B] tm-num mt-0.5">
                            In: {Number(aiUsage.totalInputTokens || 0).toLocaleString('vi-VN')} · Out: {Number(aiUsage.totalOutputTokens || 0).toLocaleString('vi-VN')}
                          </p>
                        </div>
                      </div>

                      {aiUsage.freeTierQuota && (
                        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-2 text-xs shadow-xs">
                          <h3 className="font-headline text-sm font-bold text-[#102F43]">
                            Phân tách hạn mức nội bộ (Free Tier Guard) vs Quota nhà cung cấp
                          </h3>
                          <p className="tm-num text-[#102F43]">
                            Lượt gọi hôm nay (nội bộ): <strong>{aiUsage.freeTierQuota.globalDailyUsed}</strong> /{' '}
                            <strong>{aiUsage.freeTierQuota.globalDailyLimit}</strong> (còn{' '}
                            <strong>{aiUsage.freeTierQuota.globalDailyRemaining}</strong>) · RPM hiện tại:{' '}
                            <strong>{aiUsage.freeTierQuota.globalRpmUsed}</strong> /{' '}
                            <strong>{aiUsage.freeTierQuota.globalRpmLimit}</strong> · Chat/user/ngày:{' '}
                            <strong>{aiUsage.freeTierQuota.chatDailyLimitPerUser}</strong>
                          </p>
                          <p className="tm-num text-[#64748B]">
                            Cache nội bộ tiết kiệm: <strong>{aiUsage.freeTierQuota.privateCacheHits}</strong> lượt · Lỗi 429 từ nhà cung cấp:{' '}
                            <strong>{aiUsage.freeTierQuota.provider429Count}</strong> · Cooldown:{' '}
                            <strong>{aiUsage.freeTierQuota.cooldownActive ? 'Đang kích hoạt' : 'Không'}</strong> · Múi giờ reset:{' '}
                            <strong>{aiUsage.freeTierQuota.resetZone}</strong>
                          </p>
                          <p className="text-[11px] text-[#64748B]">{aiUsage.costDisclaimer}</p>
                        </div>
                      )}

                      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-2 text-xs shadow-xs">
                        <h3 className="font-headline text-sm font-bold text-[#102F43]">Phân bổ theo loại tác vụ AI ({days} ngày)</h3>
                        {Object.keys(aiUsage.byOperationType || {}).length === 0 ? (
                          <p className="text-[#64748B]">Chưa có dữ liệu tác vụ AI trong kỳ này.</p>
                        ) : (
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                            {Object.entries(aiUsage.byOperationType).map(([op, cnt]) => (
                              <div key={op} className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3 py-2 flex items-center justify-between gap-2">
                                <span className="font-mono text-[11px] text-[#102F43] truncate">{op}</span>
                                <strong className="tm-num text-[#007F7B]">{cnt}</strong>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-3 shadow-xs">
                    <h3 className="font-headline text-sm font-bold text-[#102F43]">
                      Danh sách phiên bản Prompt (chỉ đọc)
                    </h3>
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
                </>
              )
            )}
          </div>
        )}

        {/* 7. DEDICATED SYSTEM HEALTH (No Audit Log table) */}
        {tab === 'system' && <AdminSystemHealth />}

        {/* 8. DEDICATED AUDIT LOG (No JVM / CPU / RAM / System Health) */}
        {tab === 'audit' && <AdminAuditLog />}

        {/* 9. DEDICATED NOTIFICATION CAMPAIGNS */}
        {tab === 'notifications' && <AdminNotificationManagement />}
      </div>
    </AdminLayout>
  );
}

export default function AdminConsolePage() {
  return (
    <ProtectedRoute requiredRole="ADMIN">
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center text-sm text-[#64748B]">
            Đang tải trang quản trị…
          </div>
        }
      >
        <AdminConsoleInner />
      </Suspense>
    </ProtectedRoute>
  );
}
