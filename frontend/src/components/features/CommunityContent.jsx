'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import TravelImage from '@/components/ui/TravelImage';
import { useAuth } from '@/context/AuthContext';
import { apiClient } from '@/lib/api-client';
import { utilitiesService } from '@/services/utilities.service';
import { formatVnd } from '@/services/finance.service';
import { VIOLATION_CATEGORIES } from '@/lib/admin-navigation';

export default function CommunityContent({ inWorkspace = false } = {}) {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [selectedPost, setSelectedPost] = useState(null);
  const [myTrips, setMyTrips] = useState([]);
  const [q, setQ] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportCategory, setReportCategory] = useState('MISLEADING_INFO');
  const [reportReason, setReportReason] = useState('');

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

  async function handleReportSubmit(e) {
    e.preventDefault();
    if (!selectedPost || !reportReason.trim()) return;
    setError('');
    try {
      await utilitiesService.reportCommunityPost(selectedPost.id, reportReason.trim(), reportCategory);
      setShowReportForm(false);
      setReportReason('');
      setNotice('Đã gửi báo cáo bài viết tới hàng đợi kiểm duyệt.');
    } catch (err) {
      setError(err?.message || 'Vui lòng đăng nhập để báo cáo bài viết.');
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
        <div className="rounded-[24px] bg-[#103D35] text-white p-6 sm:p-8 shadow-[0_14px_38px_-16px_rgba(16,61,53,0.4)] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#E5C992]">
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
                className="rounded-full bg-white text-[#103D35] hover:bg-[#DCEDE5] px-4 py-2.5 text-xs font-label font-bold transition-colors"
              >
                {showPublish ? 'Đóng form' : '+ Chia sẻ chuyến đi'}
              </button>
            )}
            <Link
              href={inWorkspace ? '/app/ai-planner' : '/ai-planner'}
              className="rounded-full bg-[#087F73] hover:bg-[#06665D] px-5 py-2.5 text-xs font-label font-semibold text-white transition-colors"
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
            <div className="rounded-xl border border-[#087F73]/25 bg-[#DCEDE5]/40 p-3 text-xs text-[#103D35] space-y-1">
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
              posts.map((p) => (
                <article
                  key={p.id}
                  className="group rounded-[22px] border border-[#E2E8F0] bg-white overflow-hidden shadow-xs hover:border-[#087F73]/60 tm-card-hover flex flex-col justify-between"
                >
                  <div>
                    <TravelImage
                      imageUrl={p.coverImageUrl}
                      destination={p.destination}
                      province={p.destination}
                      name={p.title}
                      allowRegionalFallback
                      variantIndex={0}
                      aspectClass="aspect-[16/9]"
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-[#103D35]/75 via-transparent to-black/15" />
                      <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-white/95 text-[#103D35] text-[11px] font-label font-bold">
                        {p.destination}
                      </span>
                      {p.aiAssisted && (
                        <span className="absolute top-3 right-3 rounded-full bg-[#103D35]/85 backdrop-blur-sm px-2.5 py-0.5 text-[10px] text-[#E5C992] font-label font-semibold">
                          Hỗ trợ bởi AI
                        </span>
                      )}
                    </TravelImage>
                    <div className="p-4 space-y-1.5">
                      <h3 className="font-headline text-base font-bold text-[#142D29] group-hover:text-[#087F73] transition-colors">
                        {p.title}
                      </h3>
                      {p.description && <p className="text-xs text-[#64748B] line-clamp-2">{p.description}</p>}
                      <p className="text-[11px] text-[#64748B] tm-num">
                        Bởi <strong className="text-[#142D29]">{p.authorName}</strong> · {p.durationDays} ngày · {p.activityCount} hoạt động
                      </p>
                    </div>
                  </div>
                  <div className="px-4 pb-4 pt-2.5 border-t border-[#E2E8F0] flex items-center justify-between gap-2 text-xs">
                    <button type="button" onClick={() => handleOpenDetail(p.id)} className="font-label font-semibold text-[#087F73] hover:underline">
                      Xem lịch trình →
                    </button>
                    <button type="button" onClick={() => handleToggleSave(p)} className="font-label font-semibold text-[#64748B] hover:text-[#142D29]">
                      {p.savedByMe ? '♥ Đã lưu' : '♡ Lưu bài'}
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5 space-y-3 h-fit">
            {!selectedPost ? (
              <p className="text-xs text-on-surface-muted text-center py-6">
                Chọn một bài viết để xem bản chụp lịch trình chi tiết và sao chép về chuyến đi của bạn.
              </p>
            ) : (
              <>
                <h2 className="text-base font-bold text-on-surface">{selectedPost.title}</h2>
                <p className="text-xs text-on-surface-muted">
                  {selectedPost.destination} · {selectedPost.snapshot?.durationDays} ngày · Dự kiến:{' '}
                  {formatVnd(selectedPost.snapshot?.estimatedTotalCostVnd || 0)}
                </p>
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
                      onClick={() => setShowReportForm((v) => !v)}
                      className="rounded-lg border border-red-200 px-3 py-2 text-xs text-red-600"
                    >
                      Báo cáo
                    </button>
                  )}
                </div>
                {showReportForm && (
                  <form onSubmit={handleReportSubmit} className="rounded-xl border border-red-200 bg-red-50/70 p-3 space-y-2 text-xs">
                    <label className="block font-semibold text-red-900">Phân loại &amp; lý do báo cáo bài viết</label>
                    <select
                      value={reportCategory}
                      onChange={(e) => setReportCategory(e.target.value)}
                      className="w-full rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs text-on-surface"
                    >
                      {VIOLATION_CATEGORIES.map((vc) => (
                        <option key={vc.code} value={vc.code}>
                          {vc.label}
                        </option>
                      ))}
                    </select>
                    <input
                      required
                      type="text"
                      maxLength={300}
                      placeholder="Mô tả cụ thể dấu hiệu vi phạm..."
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      className="w-full rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs"
                    />
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => setShowReportForm(false)} className="px-2.5 py-1 text-red-700">Hủy</button>
                      <button type="submit" className="rounded-md bg-red-600 px-3 py-1 text-white font-semibold">Gửi báo cáo</button>
                    </div>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
