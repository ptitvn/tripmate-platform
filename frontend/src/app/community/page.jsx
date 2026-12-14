'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import PublicLayout from '@/components/layouts/PublicLayout';
import { apiClient } from '@/lib/api-client';
import { utilitiesService } from '@/services/utilities.service';
import { formatVnd } from '@/services/finance.service';

export default function CommunityPage() {
  const [posts, setPosts] = useState([]);
  const [selectedPost, setSelectedPost] = useState(null);
  const [myTrips, setMyTrips] = useState([]);
  const [q, setQ] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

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

  async function handleReport(postId) {
    setError('');
    try {
      await utilitiesService.reportCommunityPost(postId, 'Nội dung không phù hợp');
      setNotice('Đã ghi nhận báo cáo bài viết.');
    } catch (err) {
      setError(err?.message || 'Vui lòng đăng nhập để báo cáo bài viết.');
    }
  }

  return (
    <PublicLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">Cộng đồng TripMate AI</p>
            <h1 className="text-2xl font-bold text-on-surface mt-1">Chia sẻ lịch trình du lịch</h1>
            <p className="text-sm text-on-surface-muted mt-1">
              Tham khảo các lịch trình công khai đã lọc dữ liệu riêng tư và sao chép miễn phí (0 AI Credit).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {myTrips.length > 0 && (
              <button
                type="button"
                onClick={() => setShowPublish((v) => !v)}
                className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-on-primary"
              >
                {showPublish ? 'Đóng form' : '+ Chia sẻ chuyến đi'}
              </button>
            )}
            <Link href="/ai-planner" className="rounded-lg border border-border px-4 py-2 text-xs font-semibold text-on-surface">
              Tạo lịch trình AI
            </Link>
          </div>
        </div>

        {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        {notice && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}

        {showPublish && (
          <form onSubmit={handlePublish} className="rounded-2xl border border-border bg-surface p-5 space-y-3">
            <h2 className="text-base font-semibold text-on-surface">Xuất bản lịch trình công khai (Snapshot)</h2>
            <p className="text-xs text-on-surface-muted">
              Hệ thống chỉ xuất bản bản chụp lịch trình (điểm đến, số ngày, hoạt động dự kiến). Tuyệt đối không công khai thành viên, chi tiêu, công nợ, mã đặt phòng hay ghi chú cá nhân.
            </p>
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
                <div key={p.id} className="rounded-2xl border border-border bg-surface p-4 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-semibold text-primary">{p.destination}</span>
                      {p.aiAssisted && (
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-700 font-medium">
                          Hỗ trợ bởi AI
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-on-surface">{p.title}</h3>
                    {p.description && <p className="text-xs text-on-surface-muted line-clamp-2">{p.description}</p>}
                    <p className="text-[11px] text-on-surface-muted">
                      Bởi {p.authorName} · {p.durationDays} ngày · {p.activityCount} hoạt động
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-border text-xs">
                    <button type="button" onClick={() => handleOpenDetail(p.id)} className="font-semibold text-primary hover:underline">
                      Xem lịch trình
                    </button>
                    <button type="button" onClick={() => handleToggleSave(p)} className="text-on-surface-muted hover:text-on-surface">
                      {p.savedByMe ? 'Đã lưu' : 'Lưu bài'}
                    </button>
                  </div>
                </div>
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
                    onClick={() => handleReport(selectedPost.id)}
                    className="rounded-lg border border-red-200 px-3 py-2 text-xs text-red-600"
                  >
                    Báo cáo
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
