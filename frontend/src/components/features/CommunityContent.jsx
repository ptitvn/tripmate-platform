'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import TravelImage from '@/components/ui/TravelImage';
import Modal from '@/components/ui/Modal';
import { useAuth } from '@/context/AuthContext';
import { apiClient } from '@/lib/api-client';
import { utilitiesService } from '@/services/utilities.service';
import { formatVnd } from '@/services/finance.service';
import { formatAdminDateTimeVn, VIOLATION_CATEGORIES } from '@/lib/admin-navigation';

function reportStatusBadge(status) {
  const s = String(status || 'PENDING').toUpperCase();
  if (s === 'RESOLVED') return { cls: 'bg-[#E6F7F7] text-[#0B253B] border-[#007F7B]/25', label: 'Đã xử lý' };
  if (s === 'DISMISSED') return { cls: 'bg-slate-100 text-slate-700 border-slate-300', label: 'Đã bác bỏ' };
  if (s === 'REVIEWING') return { cls: 'bg-sky-50 text-sky-800 border-sky-200', label: 'Đang xem xét' };
  return { cls: 'bg-amber-50 text-amber-800 border-amber-200', label: 'Chờ xử lý' };
}

export default function CommunityContent({ inWorkspace = false } = {}) {
  const router = useRouter();
  const { user } = useAuth();
  const [activeView, setActiveView] = useState('FEED'); // 'FEED' | 'MY_REPORTS'
  const [posts, setPosts] = useState([]);
  const [selectedPost, setSelectedPost] = useState(null);
  const [myTrips, setMyTrips] = useState([]);
  const [q, setQ] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Three-dot menu & Report Modal
  const [openMenuKey, setOpenMenuKey] = useState(null);
  const [reportTarget, setReportTarget] = useState(null);
  const [reportCategory, setReportCategory] = useState('SPAM_ADS');
  const [reportReason, setReportReason] = useState('');
  const [reportError, setReportError] = useState('');
  const [reportBusy, setReportBusy] = useState(false);

  // My Reports history
  const [myReports, setMyReports] = useState([]);
  const [myReportsLoading, setMyReportsLoading] = useState(false);
  const [myReportsError, setMyReportsError] = useState('');

  // Publish form
  const [showPublish, setShowPublish] = useState(false);
  const [sourceTripId, setSourceTripId] = useState('');
  const [postTitle, setPostTitle] = useState('');
  const [postDesc, setPostDesc] = useState('');
  const [allowCopy, setAllowCopy] = useState(true);

  async function loadPosts(search = q, onlySaved = savedOnly) {
    setLoading(true);
    try {
      const res = await utilitiesService.listCommunityPosts({ q: search, savedOnly: onlySaved, size: 20 });
      setPosts(res?.data?.items || []);
    } catch (err) {
      setError(err?.message || 'Không thể tải danh sách lịch trình cộng đồng.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await utilitiesService.listCommunityPosts({ size: 20 });
        if (!active) return;
        setPosts(res?.data?.items || []);
      } catch (err) {
        if (!active) return;
        setError(err?.message || 'Không thể tải cộng đồng du lịch.');
      } finally {
        if (active) setLoading(false);
      }

      // Optional: load user trips if signed in
      try {
        const tripRes = await apiClient.get('/api/trips/workspace?filter=ALL');
        const list = tripRes?.data || [];
        if (active && list.length > 0) {
          setMyTrips(list);
          setSourceTripId(String(list[0].id));
        }
      } catch {
        // Guest user
      }
    }
    init();
    return () => { active = false; };
  }, []);

  async function handlePublish(e) {
    e.preventDefault();
    if (!sourceTripId || !postTitle.trim()) return;
    setError('');
    setNotice('');
    try {
      await utilitiesService.createCommunityPost({
        sourceTripId: Number(sourceTripId),
        title: postTitle.trim(),
        description: postDesc.trim(),
        allowCopy,
        status: 'PUBLISHED',
      });
      setPostTitle('');
      setPostDesc('');
      setShowPublish(false);
      setNotice('Đã xuất bản bản chụp (snapshot) lịch trình công khai. Dữ liệu riêng tư đã được lọc an toàn.');
      await loadPosts();
    } catch (err) {
      setError(err?.message || 'Không thể xuất bản bài viết.');
    }
  }

  async function handleOpenDetail(postId) {
    setError('');
    try {
      const res = await utilitiesService.getCommunityPost(postId);
      setSelectedPost(res?.data || null);
    } catch (err) {
      setError(err?.message || 'Không thể xem chi tiết bài viết.');
    }
  }

  async function handleToggleSave(post) {
    setError('');
    try {
      if (post.savedByMe) {
        await utilitiesService.unsaveCommunityPost(post.id);
      } else {
        await utilitiesService.saveCommunityPost(post.id);
      }
      await loadPosts();
      if (selectedPost?.id === post.id) {
        await handleOpenDetail(post.id);
      }
    } catch (err) {
      setError(err?.message || 'Vui lòng đăng nhập để lưu bài viết.');
    }
  }

  async function handleCopyTrip(postId) {
    setError('');
    setNotice('');
    try {
      const res = await utilitiesService.copyCommunityTrip(postId);
      setNotice(res?.data?.privacyNote || 'Đã sao chép lịch trình thành chuyến đi mới (0 Credit).');
    } catch (err) {
      setError(err?.message || 'Vui lòng đăng nhập để sao chép lịch trình.');
    }
  }

  const loadMyReports = useCallback(async () => {
    if (!user) return;
    setMyReportsLoading(true);
    setMyReportsError('');
    try {
      const res = await utilitiesService.listMyCommunityReports();
      setMyReports(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      setMyReportsError(err?.message || 'Không thể tải lịch sử báo cáo của bạn.');
    } finally {
      setMyReportsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!openMenuKey) return undefined;
    const onDocClick = () => setOpenMenuKey(null);
    const onKey = (e) => {
      if (e.key === 'Escape') setOpenMenuKey(null);
    };
    window.addEventListener('click', onDocClick);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('click', onDocClick);
      window.removeEventListener('keydown', onKey);
    };
  }, [openMenuKey]);

  function openReportModal(post) {
    setOpenMenuKey(null);
    if (!user) {
      const next = inWorkspace ? '/app/community' : '/community';
      router.push(`/login?next=${encodeURIComponent(next)}`);
      return;
    }
    if (String(user.id) === String(post.authorId)) {
      setError('Bạn không thể tự báo cáo bài viết của chính mình.');
      return;
    }
    setReportTarget(post);
    setReportCategory('SPAM_ADS');
    setReportReason('');
    setReportError('');
  }

  async function handleReportSubmit(e) {
    e.preventDefault();
    if (!reportTarget) return;
    const trimmed = reportReason.trim();
    if (!trimmed) {
      setReportError('Vui lòng nhập mô tả chi tiết dấu hiệu vi phạm.');
      return;
    }
    setReportBusy(true);
    setReportError('');
    setError('');
    try {
      const res = await utilitiesService.reportCommunityPost(reportTarget.id, trimmed, reportCategory);
      setReportTarget(null);
      setReportReason('');
      setNotice(res?.message || 'Đã gửi báo cáo bài viết tới hàng đợi kiểm duyệt.');
      if (activeView === 'MY_REPORTS') {
        await loadMyReports();
      }
    } catch (err) {
      setReportError(err?.message || 'Không thể gửi báo cáo. Vui lòng thử lại.');
    } finally {
      setReportBusy(false);
    }
  }

  async function handleDeletePost(postId) {
    if (!window.confirm('Gỡ vĩnh viễn bài chia sẻ lịch trình này khỏi cộng đồng? Chuyến đi gốc của bạn không bị ảnh hưởng.')) return;
    setError('');
    try {
      await utilitiesService.deleteCommunityPost(postId);
      setSelectedPost(null);
      setNotice('Đã gỡ bài chia sẻ khỏi cộng đồng.');
      await loadPosts();
    } catch (err) {
      setError(err?.message || 'Không thể gỡ bài viết.');
    }
  }

  function handleSharePost(post) {
    if (typeof window === 'undefined' || !post) return;
    const url = `${window.location.origin}${inWorkspace ? '/app/community' : '/community'}?post=${post.id}`;
    navigator.clipboard?.writeText(url)
      .then(() => setNotice('Đã sao chép liên kết bài chia sẻ.'))
      .catch(() => setNotice(`Liên kết chia sẻ: ${url}`));
  }

  return (
    <>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 lg:py-8 space-y-6 tm-tab-panel">
        <div className="rounded-[24px] border border-white/35 bg-[linear-gradient(115deg,#07525F_0%,#007D7A_55%,#07877F_100%)] text-white p-6 sm:p-8 shadow-[0_12px_32px_rgba(0,125,122,0.16)] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#A7F3E8]">
              Cộng đồng TripMate AI • Chia sẻ lịch trình thực tế
            </p>
            <h1 className="font-headline text-2xl sm:text-3xl font-extrabold text-white mt-1">
              Khám phá lịch trình từ cộng đồng
            </h1>
            <p className="text-xs sm:text-sm text-white/80 mt-1 max-w-2xl">
              Tham khảo các lịch trình công khai đã lọc hoàn toàn dữ liệu riêng tư và sao chép miễn phí (0 AI Credit).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {myTrips.length > 0 && (
              <button
                type="button"
                onClick={() => setShowPublish((v) => !v)}
                className="rounded-full bg-white text-[#0B253B] hover:bg-[#E6F7F7] px-4 py-2.5 text-xs font-label font-bold transition-colors"
              >
                {showPublish ? 'Đóng form' : '+ Chia sẻ chuyến đi'}
              </button>
            )}
            <Link
              href={inWorkspace ? '/app/ai-planner' : '/ai-planner'}
              className="rounded-full bg-[#007F7B] hover:bg-[#006C69] px-5 py-2.5 text-xs font-label font-semibold text-white transition-colors"
            >
              Tạo lịch trình AI
            </Link>
          </div>
        </div>

        {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        {notice && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}

        {showPublish && (
          <form onSubmit={handlePublish} className="rounded-2xl border border-border bg-surface p-5 space-y-3">
            <h2 className="text-base font-semibold text-on-surface">Xuất bản lịch trình công khai (Snapshot)</h2>
            <div className="rounded-xl border border-[#007F7B]/25 bg-[#E6F7F7]/40 p-3 text-xs text-[#0B253B] space-y-1">
              <p className="font-semibold">Kiểm soát quyền riêng tư trước khi công khai:</p>
              <p>✓ Công khai: điểm đến, số ngày, phong cách, hoạt động &amp; chi phí dự toán tham khảo.</p>
              <p>✕ Luôn loại bỏ: email, mã đặt phòng, thành viên nhóm, chi tiêu cá nhân, công nợ, ghi chú riêng, lời mời và lịch sử chat.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={sourceTripId}
                onChange={(e) => setSourceTripId(e.target.value)}
                className="rounded-lg border border-border px-3 py-2 text-xs"
              >
                {myTrips.map((t) => (
                  <option key={t.id} value={t.id}>{t.title} ({t.destination})</option>
                ))}
              </select>
              <input
                required
                type="text"
                placeholder="Tiêu đề bài chia sẻ..."
                value={postTitle}
                onChange={(e) => setPostTitle(e.target.value)}
                className="rounded-lg border border-border px-3 py-2 text-xs"
              />
            </div>
            <textarea
              rows={2}
              placeholder="Mô tả ngắn gọn về chuyến đi..."
              value={postDesc}
              onChange={(e) => setPostDesc(e.target.value)}
              className="w-full rounded-lg border border-border px-3 py-2 text-xs"
            />
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs text-on-surface">
                <input type="checkbox" checked={allowCopy} onChange={(e) => setAllowCopy(e.target.checked)} />
                Cho phép người khác sao chép lịch trình này
              </label>
              <button type="submit" className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-on-primary">
                Xuất bản ngay
              </button>
            </div>
          </form>
        )}

        {/* View Switcher + Search & Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl border border-[#E2E8F0] bg-white p-1 text-xs">
            <button
              type="button"
              onClick={() => setActiveView('FEED')}
              className={`rounded-lg px-3.5 py-1.5 font-label font-semibold transition-colors ${
                activeView === 'FEED' ? 'bg-[#0B253B] text-white' : 'text-[#64748B] hover:text-[#102F43]'
              }`}
            >
              Khám phá lịch trình
            </button>
            {user && (
              <button
                type="button"
                onClick={() => {
                  setActiveView('MY_REPORTS');
                  loadMyReports();
                }}
                className={`rounded-lg px-3.5 py-1.5 font-label font-semibold transition-colors ${
                  activeView === 'MY_REPORTS' ? 'bg-[#0B253B] text-white' : 'text-[#64748B] hover:text-[#102F43]'
                }`}
              >
                Báo cáo của tôi
              </button>
            )}
          </div>
        </div>

        {activeView === 'MY_REPORTS' ? (
          <section aria-label="Lịch sử báo cáo của tôi" className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-headline text-base font-extrabold text-[#102F43]">Báo cáo của tôi</h2>
                <p className="text-xs text-[#64748B]">
                  Theo dõi trạng thái xử lý và kết quả kiểm duyệt công khai cho các bài viết bạn đã báo cáo.
                </p>
              </div>
              <button
                type="button"
                onClick={loadMyReports}
                disabled={myReportsLoading}
                className="rounded-xl border border-[#E2E8F0] px-3.5 py-1.5 text-xs font-semibold text-[#102F43] hover:bg-[#F8F7F3]"
              >
                {myReportsLoading ? 'Đang tải…' : 'Làm mới'}
              </button>
            </div>

            {myReportsError && (
              <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                {myReportsError}
              </div>
            )}

            {myReportsLoading ? (
              <div className="space-y-2.5">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-20 rounded-xl bg-[#F1F5F3] animate-pulse" />
                ))}
              </div>
            ) : myReports.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#E2E8F0] p-8 text-center text-xs text-[#64748B]">
                Bạn chưa gửi báo cáo vi phạm nào.
              </div>
            ) : (
              <div className="space-y-3">
                {myReports.map((r) => {
                  const badge = reportStatusBadge(r.status);
                  return (
                    <article
                      key={r.id}
                      className="rounded-xl border border-[#E2E8F0] p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${badge.cls}`}>
                            {r.statusLabel || badge.label}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-[#F8F7F3] text-[#102F43] font-semibold text-[11px]">
                            {r.categoryLabel}
                          </span>
                          <span className="text-[11px] text-[#64748B] tm-num">
                            {formatAdminDateTimeVn(r.createdAt)}
                          </span>
                        </div>
                        <h3 className="font-headline text-sm font-bold text-[#102F43]">
                          {r.postTitle} <span className="font-normal text-[#64748B]">· Tác giả: {r.authorName}</span>
                        </h3>
                        <p className="text-[#475569] break-words">
                          <strong className="text-[#102F43]">Nội dung báo cáo:</strong> {r.reason}
                        </p>
                        {r.publicModerationResult && (
                          <div className="rounded-lg bg-[#E5F5EF]/60 border border-[#007F7B]/20 px-3 py-2 text-[#0B253B]">
                            <strong>Kết quả kiểm duyệt:</strong> {r.publicModerationResult}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        ) : (
        <>
        {/* Search & Filter */}
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            placeholder="Tìm theo điểm đến hoặc tiêu đề..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="flex-1 min-w-[200px] rounded-lg border border-border bg-surface px-3 py-2 text-xs"
          />
          <label className="flex items-center gap-1.5 text-xs text-on-surface px-2">
            <input
              type="checkbox"
              checked={savedOnly}
              onChange={(e) => {
                setSavedOnly(e.target.checked);
                loadPosts(q, e.target.checked);
              }}
            />
            Chỉ xem bài đã lưu
          </label>
          <button
            type="button"
            onClick={() => loadPosts(q, savedOnly)}
            className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-on-primary"
          >
            Tìm kiếm
          </button>
        </div>

        {/* Feed + Detail */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 h-fit">
            {loading ? (
              <p className="text-xs text-on-surface-muted">Đang tải lịch trình cộng đồng...</p>
            ) : posts.length === 0 ? (
              <div className="sm:col-span-2 rounded-2xl border border-border bg-surface p-8 text-center text-xs text-on-surface-muted">
                Chưa có bài chia sẻ lịch trình nào phù hợp.
              </div>
            ) : (
              posts.map((p) => {
                const isOwn = user?.id && String(user.id) === String(p.authorId);
                const cardMenuKey = `card-${p.id}`;
                return (
                <article
                  key={p.id}
                  className="group relative rounded-[22px] border border-[#E2E8F0] bg-white overflow-visible shadow-xs hover:border-[#007F7B]/60 tm-card-hover flex flex-col justify-between"
                >
                  <div>
                    <div className="overflow-hidden rounded-t-[21px]">
                      <TravelImage
                        imageUrl={p.coverImageUrl}
                        destination={p.destination}
                        province={p.destination}
                        name={p.title}
                        allowRegionalFallback
                        variantIndex={0}
                        aspectClass="aspect-[16/9]"
                      >
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0B253B]/75 via-transparent to-black/15" />
                        <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-white/95 text-[#0B253B] text-[11px] font-label font-bold">
                          {p.destination}
                        </span>
                        {p.aiAssisted && (
                          <span className="absolute top-3 right-3 rounded-full bg-[#0B253B]/85 backdrop-blur-sm px-2.5 py-0.5 text-[10px] text-[#A7F3E8] font-label font-semibold">
                            Hỗ trợ bởi AI
                          </span>
                        )}
                      </TravelImage>
                    </div>
                    <div className="p-4 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-headline text-base font-bold text-[#102F43] group-hover:text-[#007F7B] transition-colors">
                          {p.title}
                        </h3>
                        <div className="relative shrink-0" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            aria-label={`Tùy chọn bài viết ${p.title}`}
                            aria-expanded={openMenuKey === cardMenuKey}
                            onClick={() => setOpenMenuKey((k) => (k === cardMenuKey ? null : cardMenuKey))}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#64748B] hover:text-[#102F43] hover:bg-[#F8F7F3] transition-colors"
                          >
                            <span className="material-symbols-outlined text-[18px]">more_horiz</span>
                          </button>
                          {openMenuKey === cardMenuKey && (
                            <div
                              role="menu"
                              className="absolute right-0 top-9 z-30 w-48 rounded-xl border border-[#E2E8F0] bg-white shadow-lg py-1.5 text-xs"
                            >
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  setOpenMenuKey(null);
                                  handleSharePost(p);
                                }}
                                className="w-full px-3.5 py-2 text-left flex items-center gap-2 text-[#102F43] hover:bg-[#F8F7F3]"
                              >
                                <span className="material-symbols-outlined text-[16px] text-[#64748B]">share</span>
                                <span>Chia sẻ liên kết</span>
                              </button>
                              {!isOwn && (
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => openReportModal(p)}
                                  className="w-full px-3.5 py-2 text-left flex items-center gap-2 text-red-600 hover:bg-red-50 font-semibold"
                                >
                                  <span className="material-symbols-outlined text-[16px]">flag</span>
                                  <span>Báo cáo bài viết</span>
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                      {p.description && <p className="text-xs text-[#64748B] line-clamp-2">{p.description}</p>}
                      <p className="text-[11px] text-[#64748B] tm-num">
                        Bởi <strong className="text-[#102F43]">{p.authorName}</strong> · {p.durationDays} ngày · {p.activityCount} hoạt động
                      </p>
                    </div>
                  </div>
                  <div className="px-4 pb-4 pt-2.5 border-t border-[#E2E8F0] flex items-center justify-between gap-2 text-xs">
                    <button type="button" onClick={() => handleOpenDetail(p.id)} className="font-label font-semibold text-[#007F7B] hover:underline">
                      Xem lịch trình →
                    </button>
                    <button type="button" onClick={() => handleToggleSave(p)} className="font-label font-semibold text-[#64748B] hover:text-[#102F43]">
                      {p.savedByMe ? '♥ Đã lưu' : '♡ Lưu bài'}
                    </button>
                  </div>
                </article>
                );
              })
            )}
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5 space-y-3 h-fit">
            {!selectedPost ? (
              <p className="text-xs text-on-surface-muted text-center py-6">
                Chọn một bài viết để xem bản chụp lịch trình chi tiết và sao chép về chuyến đi của bạn.
              </p>
            ) : (
              <>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="text-base font-bold text-on-surface">{selectedPost.title}</h2>
                    <p className="text-xs text-on-surface-muted">
                      {selectedPost.destination} · {selectedPost.snapshot?.durationDays} ngày · Dự kiến:{' '}
                      {formatVnd(selectedPost.snapshot?.estimatedTotalCostVnd || 0)}
                    </p>
                  </div>
                  <div className="relative shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      aria-label="Tùy chọn chi tiết bài viết"
                      aria-expanded={openMenuKey === 'detail'}
                      onClick={() => setOpenMenuKey((k) => (k === 'detail' ? null : 'detail'))}
                      className="w-8 h-8 rounded-lg border border-border flex items-center justify-center text-[#64748B] hover:text-[#102F43]"
                    >
                      <span className="material-symbols-outlined text-[18px]">more_horiz</span>
                    </button>
                    {openMenuKey === 'detail' && (
                      <div
                        role="menu"
                        className="absolute right-0 top-9 z-30 w-48 rounded-xl border border-[#E2E8F0] bg-white shadow-lg py-1.5 text-xs"
                      >
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setOpenMenuKey(null);
                            handleSharePost(selectedPost);
                          }}
                          className="w-full px-3.5 py-2 text-left flex items-center gap-2 text-[#102F43] hover:bg-[#F8F7F3]"
                        >
                          <span className="material-symbols-outlined text-[16px] text-[#64748B]">share</span>
                          <span>Chia sẻ liên kết</span>
                        </button>
                        {!(user?.id && String(user.id) === String(selectedPost.authorId)) && (
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => openReportModal(selectedPost)}
                            className="w-full px-3.5 py-2 text-left flex items-center gap-2 text-red-600 hover:bg-red-50 font-semibold"
                          >
                            <span className="material-symbols-outlined text-[16px]">flag</span>
                            <span>Báo cáo bài viết</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                <div className="space-y-1.5 max-h-64 overflow-y-auto border-y border-border py-2">
                  {(selectedPost.snapshot?.activities || []).map((a, idx) => (
                    <div key={idx} className="text-xs flex justify-between gap-2">
                      <span>Ngày {a.dayOffset + 1} · {a.startTime} — {a.title}</span>
                      <span className="text-on-surface-muted shrink-0">{formatVnd(a.estimatedCostVnd)}</span>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-on-surface-muted">{selectedPost.disclaimer}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {selectedPost.allowCopy && (
                    <button
                      type="button"
                      onClick={() => handleCopyTrip(selectedPost.id)}
                      className="flex-1 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-on-primary"
                    >
                      Sao chép thành chuyến đi (0 Credit)
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleSharePost(selectedPost)}
                    className="rounded-lg border border-border px-3 py-2 text-xs font-medium text-on-surface"
                  >
                    Chia sẻ
                  </button>
                  {user?.id && String(user.id) === String(selectedPost.authorId) ? (
                    <button
                      type="button"
                      onClick={() => handleDeletePost(selectedPost.id)}
                      className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600"
                    >
                      Gỡ bài
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openReportModal(selectedPost)}
                      className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 inline-flex items-center gap-1"
                    >
                      <span className="material-symbols-outlined text-[15px]">flag</span>
                      <span>Báo cáo</span>
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
        </>
        )}

        {/* Professional Report Modal (Portal + Scroll Lock + 9 Reasons + 1000 chars) */}
        <Modal
          open={Boolean(reportTarget)}
          onClose={() => !reportBusy && setReportTarget(null)}
          ariaLabel="Báo cáo bài viết vi phạm"
          maxWidthClass="max-w-lg"
          closeOnBackdrop={!reportBusy}
        >
          {reportTarget && (
            <form onSubmit={handleReportSubmit} className="flex flex-col">
              <div className="flex items-start justify-between gap-3 px-6 py-4 border-b border-[#E2E8F0]">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-red-50 border border-red-200 text-red-600 flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[19px]">flag</span>
                  </span>
                  <div>
                    <h3 className="font-headline text-base font-extrabold text-[#102F43]">Báo cáo bài viết</h3>
                    <p className="text-[11px] text-[#64748B]">Gửi phản ánh nội dung vi phạm tới Quản trị viên</p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={reportBusy}
                  onClick={() => setReportTarget(null)}
                  aria-label="Đóng"
                  className="w-8 h-8 rounded-lg border border-[#E2E8F0] flex items-center justify-center text-[#64748B] hover:text-[#102F43]"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>

              <div className="p-6 space-y-4 text-xs">
                {/* Target Post Preview */}
                <div className="flex items-center gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] p-3">
                  <div className="w-20 shrink-0 rounded-lg overflow-hidden">
                    <TravelImage
                      imageUrl={reportTarget.coverImageUrl}
                      destination={reportTarget.destination}
                      province={reportTarget.destination}
                      name={reportTarget.title}
                      allowRegionalFallback
                      aspectClass="aspect-[4/3]"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="font-headline font-bold text-sm text-[#102F43] line-clamp-1">{reportTarget.title}</p>
                    <p className="text-[11px] text-[#64748B] mt-0.5">
                      Tác giả: <strong className="text-[#102F43]">{reportTarget.authorName}</strong>
                    </p>
                  </div>
                </div>

                {/* 9 Violation Categories */}
                <div className="space-y-2">
                  <label className="block font-semibold text-[#102F43]">Chọn lý do vi phạm *</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {VIOLATION_CATEGORIES.map((vc) => {
                      const active = reportCategory === vc.code;
                      return (
                        <label
                          key={vc.code}
                          className={`flex items-center gap-2 rounded-xl border px-3 py-2 cursor-pointer transition-colors ${
                            active
                              ? 'border-[#007F7B] bg-[#E5F5EF]/60 text-[#0B253B] font-semibold'
                              : 'border-[#E2E8F0] bg-white text-[#102F43] hover:bg-[#F8F7F3]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="reportCategory"
                            value={vc.code}
                            checked={active}
                            onChange={() => setReportCategory(vc.code)}
                            className="accent-[#007F7B]"
                          />
                          <span>{vc.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Detailed Description (max 1000 chars) */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label htmlFor="community-report-reason" className="font-semibold text-[#102F43]">
                      Mô tả chi tiết *
                    </label>
                    <span className="text-[11px] text-[#64748B] tm-num">{reportReason.length}/1000 ký tự</span>
                  </div>
                  <textarea
                    id="community-report-reason"
                    required
                    rows={3}
                    maxLength={1000}
                    placeholder="Nêu rõ dấu hiệu vi phạm để quản trị viên xử lý nhanh và chính xác..."
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2.5 text-xs text-[#102F43] focus:outline-none focus:border-[#007F7B]"
                  />
                </div>

                {/* Privacy Assurance */}
                <div className="rounded-xl border border-[#007F7B]/25 bg-[#E5F5EF]/50 px-3.5 py-2.5 text-[11px] text-[#0B253B] flex items-start gap-2">
                  <span className="material-symbols-outlined text-[16px] shrink-0 mt-0.5">shield_lock</span>
                  <span>
                    Danh tính của bạn được bảo mật tuyệt đối và không hiển thị cho tác giả bài viết.
                  </span>
                </div>

                {reportError && (
                  <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                    {reportError}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-[#E2E8F0] bg-[#F8F7F3]">
                <button
                  type="button"
                  disabled={reportBusy}
                  onClick={() => setReportTarget(null)}
                  className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#102F43]"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={reportBusy || !reportReason.trim()}
                  className="rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-50 px-4 py-2 text-xs font-semibold text-white"
                >
                  {reportBusy ? 'Đang gửi…' : 'Gửi báo cáo'}
                </button>
              </div>
            </form>
          )}
        </Modal>
      </div>
    </>
  );
}
