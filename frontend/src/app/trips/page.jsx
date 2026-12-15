'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import WorkspaceLayout from '@/components/layouts/WorkspaceLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { addDaysIso, errorText, money, viDate } from '@/lib/api';
import {
  acceptInvitation,
  archiveTrip,
  createManualTrip,
  deleteTrip,
  duplicateTrip,
  listWorkspaceTrips,
  restoreTrip,
} from '@/services/trip-management.service';

const FILTERS = [
  ['ALL', 'Tất cả'],
  ['UPCOMING', 'Sắp tới'],
  ['ONGOING', 'Đang diễn ra'],
  ['COMPLETED', 'Đã hoàn thành'],
  ['DRAFT', 'Bản nháp'],
  ['ARCHIVED', 'Đã lưu trữ'],
];

function MyTripsContent() {
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [banner, setBanner] = useState('');

  // Modals
  const [showCreate, setShowCreate] = useState(false);
  const [showJoin, setShowJoin] = useState(false);
  const [inviteToken, setInviteToken] = useState('');
  const [creating, setCreating] = useState(false);

  const today = new Date().toISOString().slice(0, 10);
  const [newTrip, setNewTrip] = useState({
    title: '',
    destination: '',
    startDate: addDaysIso(today, 7),
    endDate: addDaysIso(today, 9),
    budgetVnd: 5000000,
  });

  const refresh = useCallback(async (f = filter, q = search) => {
    setLoading(true);
    setError('');
    try {
      const list = await listWorkspaceTrips({ filter: f, q });
      setTrips(Array.isArray(list) ? list : []);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setLoading(false);
    }
  }, [filter, search]);

  useEffect(() => {
    let active = true;
    listWorkspaceTrips({ filter, q: search })
      .then(list => {
        if (active) setTrips(Array.isArray(list) ? list : []);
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
  }, [filter, search]);

  async function handleCreateManual(e) {
    e.preventDefault();
    setCreating(true);
    setError('');
    try {
      await createManualTrip({
        title: newTrip.title.trim(),
        destination: newTrip.destination.trim(),
        startDate: newTrip.startDate,
        endDate: newTrip.endDate,
        budgetVnd: Math.max(0, Number(newTrip.budgetVnd) || 0),
      });
      setShowCreate(false);
      setNewTrip({ title: '', destination: '', startDate: addDaysIso(today, 7), endDate: addDaysIso(today, 9), budgetVnd: 5000000 });
      setBanner('Đã tạo chuyến đi mới thành công.');
      refresh();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setCreating(false);
    }
  }

  async function handleJoinByToken(e) {
    e.preventDefault();
    if (!inviteToken.trim()) return;
    setError('');
    try {
      await acceptInvitation(inviteToken.trim());
      setShowJoin(false);
      setInviteToken('');
      setBanner('Đã tham gia chuyến đi thành công!');
      refresh();
    } catch (err) {
      setError(errorText(err));
    }
  }

  async function handleDuplicate(tripId) {
    setError('');
    try {
      const copy = await duplicateTrip(tripId);
      setBanner(`Đã sao chép thành "${copy.title}" (Bản nháp riêng tư, 0 Credit).`);
      refresh();
    } catch (e) {
      setError(errorText(e));
    }
  }

  async function handleArchiveToggle(trip) {
    setError('');
    try {
      if (trip.status === 'ARCHIVED') {
        await restoreTrip(trip.id);
        setBanner(`Đã khôi phục "${trip.title}".`);
      } else {
        await archiveTrip(trip.id);
        setBanner(`Đã lưu trữ "${trip.title}".`);
      }
      refresh();
    } catch (e) {
      setError(errorText(e));
    }
  }

  async function handleDelete(trip) {
    if (!window.confirm(`Xóa vĩnh viễn chuyến đi "${trip.title}"? Thao tác không thể hoàn tác.`)) return;
    setError('');
    try {
      await deleteTrip(trip.id);
      setBanner(`Đã xóa chuyến đi "${trip.title}".`);
      refresh();
    } catch (e) {
      setError(errorText(e));
    }
  }

  return (
    <main className="flex-1 w-full max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-gutter-lg flex flex-col gap-6">
      {/* Header */}
      <section className="rounded-xl border border-border bg-surface p-gutter-lg shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-md text-on-surface">Chuyến đi của tôi</h1>
          <p className="text-sm text-on-surface-muted mt-0.5">
            Quản lý toàn bộ chuyến đi tạo từ AI Travel Planner, tạo thủ công hoặc được mời cộng tác.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowJoin(true)}
            className="px-3.5 py-2 rounded-lg border border-border bg-surface text-xs font-label hover:border-primary"
          >
            Nhập mã lời mời
          </button>
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="px-3.5 py-2 rounded-lg border border-primary/50 bg-secondary/60 text-primary text-xs font-label font-semibold"
          >
            + Tạo chuyến đi thủ công
          </button>
          <Link
            href="/ai-planner"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-label font-semibold"
          >
            <span className="material-symbols-outlined text-[16px]">auto_awesome</span>
            <span>Tạo bằng AI</span>
          </Link>
        </div>
      </section>

      {banner && (
        <div role="status" className="rounded-lg border border-success/40 bg-success-container px-4 py-2.5 text-xs text-on-success-container flex justify-between">
          <span>{banner}</span>
          <button type="button" onClick={() => setBanner('')} className="font-bold">×</button>
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-lg border border-error bg-error-container px-4 py-2.5 text-xs text-on-error-container flex justify-between">
          <span>{error}</span>
          <button type="button" onClick={() => setError('')} className="font-bold">×</button>
        </div>
      )}

      {/* Filters & Search & View Toggle */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-3 py-1.5 rounded-full text-xs font-label border transition-colors ${
                filter === key ? 'border-primary bg-primary text-on-primary' : 'border-border bg-surface text-on-surface hover:border-primary'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Tìm theo tên hoặc điểm đến…"
            className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs w-56"
          />
          <div className="inline-flex rounded-lg border border-border bg-surface p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`px-2.5 py-1 rounded text-xs ${viewMode === 'grid' ? 'bg-primary text-on-primary' : 'text-on-surface-muted'}`}
            >
              Lưới
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`px-2.5 py-1 rounded text-xs ${viewMode === 'list' ? 'bg-primary text-on-primary' : 'text-on-surface-muted'}`}
            >
              Danh sách
            </button>
          </div>
        </div>
      </section>

      {/* Trips Grid / List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-44 rounded-xl border border-border bg-surface animate-pulse" />
          ))}
        </div>
      ) : trips.length === 0 ? (
        <section className="rounded-xl border border-dashed border-border bg-surface p-10 text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-[36px] text-primary">luggage</span>
          <p className="font-title text-base text-on-surface">Chưa có chuyến đi nào trong mục này</p>
          <p className="text-xs text-on-surface-muted">Bạn có thể tạo chuyến đi bằng AI Travel Planner hoặc tạo thủ công.</p>
        </section>
      ) : (
        <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4' : 'flex flex-col gap-3'}>
          {trips.map(trip => (
            <article
              key={trip.id}
              className="rounded-xl border border-border bg-surface p-4 shadow-sm flex flex-col justify-between gap-3 hover:border-primary/60 transition-colors"
            >
              <div className="flex flex-col gap-1.5">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-full bg-secondary text-on-secondary text-[11px] font-label">
                      {trip.status}
                    </span>
                    {trip.sourceType === 'AI_GENERATED' && (
                      <span className="px-2 py-0.5 rounded-full bg-primary-container text-primary text-[10px] font-label">
                        AI
                      </span>
                    )}
                  </div>
                  <span className="font-label text-[11px] text-on-surface-muted">
                    {trip.myRole} • {trip.visibility}
                  </span>
                </div>

                <Link href={`/app/trips/${trip.id}`} className="font-headline text-title-lg text-on-surface hover:text-primary truncate">
                  {trip.title}
                </Link>
                <p className="text-xs text-on-surface-muted tm-num">
                  {trip.destination} • {viDate(trip.startDate)} → {viDate(trip.endDate)} ({trip.durationDays} ngày)
                </p>
                <p className="text-xs text-on-surface-muted tm-num">
                  {trip.travelerCount} người • {trip.activityCount} hoạt động • Dự toán{' '}
                  <strong className="font-headline font-bold text-primary tm-num">{money(trip.plannedBudgetVnd)}</strong>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-2.5 border-t border-border text-[11px]">
                <Link
                  href={`/app/trips/${trip.id}`}
                  className="px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label font-semibold hover:bg-primary-hover transition-colors"
                >
                  Mở chuyến đi
                </Link>
                <button
                  type="button"
                  onClick={() => handleDuplicate(trip.id)}
                  className="px-2.5 py-1 rounded border border-border bg-background hover:border-primary font-label"
                >
                  Sao chép
                </button>
                {trip.myRole === 'OWNER' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleArchiveToggle(trip)}
                      className="px-2.5 py-1 rounded border border-border bg-background hover:border-primary font-label"
                    >
                      {trip.status === 'ARCHIVED' ? 'Khôi phục' : 'Lưu trữ'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(trip)}
                      className="px-2.5 py-1 rounded border border-error/40 text-error hover:bg-error-container font-label ml-auto"
                    >
                      Xóa
                    </button>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Create Manual Trip Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <form onSubmit={handleCreateManual} className="w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-xl flex flex-col gap-3.5 text-sm">
            <h3 className="font-headline text-title-lg text-on-surface">Tạo chuyến đi thủ công</h3>
            <label className="flex flex-col gap-1">
              <span className="text-xs text-on-surface-muted">Tên chuyến đi *</span>
              <input required value={newTrip.title} onChange={e => setNewTrip(s => ({ ...s, title: e.target.value }))} className="rounded-md border border-border bg-background px-3 py-2" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs text-on-surface-muted">Điểm đến *</span>
              <input required value={newTrip.destination} onChange={e => setNewTrip(s => ({ ...s, destination: e.target.value }))} className="rounded-md border border-border bg-background px-3 py-2" />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-xs text-on-surface-muted">Ngày bắt đầu</span>
                <input type="date" required value={newTrip.startDate} onChange={e => setNewTrip(s => ({ ...s, startDate: e.target.value }))} className="rounded-md border border-border bg-background px-3 py-2" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs text-on-surface-muted">Ngày kết thúc</span>
                <input type="date" required value={newTrip.endDate} onChange={e => setNewTrip(s => ({ ...s, endDate: e.target.value }))} className="rounded-md border border-border bg-background px-3 py-2" />
              </label>
            </div>
            <label className="flex flex-col gap-1">
              <span className="text-xs text-on-surface-muted">Ngân sách dự kiến (VND)</span>
              <input type="number" min={0} step={100000} value={newTrip.budgetVnd} onChange={e => setNewTrip(s => ({ ...s, budgetVnd: e.target.value }))} className="rounded-md border border-border bg-background px-3 py-2 font-mono" />
            </label>
            <div className="flex justify-end gap-2 pt-2 border-t border-border">
              <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 rounded-md border border-border text-xs">Hủy</button>
              <button type="submit" disabled={creating} className="px-4 py-2 rounded-md bg-primary text-on-primary text-xs font-semibold">
                {creating ? 'Đang tạo…' : 'Tạo chuyến đi'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Join by Invitation Token Modal */}
      {showJoin && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <form onSubmit={handleJoinByToken} className="w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-xl flex flex-col gap-3.5 text-sm">
            <h3 className="font-headline text-title-lg text-on-surface">Tham gia chuyến đi qua mã mời</h3>
            <input
              required
              value={inviteToken}
              onChange={e => setInviteToken(e.target.value)}
              placeholder="Dán mã mời (inviteToken) do chủ chuyến đi gửi…"
              className="rounded-md border border-border bg-background px-3 py-2 font-mono text-xs"
            />
            <div className="flex justify-end gap-2 pt-2 border-t border-border">
              <button type="button" onClick={() => setShowJoin(false)} className="px-4 py-2 rounded-md border border-border text-xs">Hủy</button>
              <button type="submit" className="px-4 py-2 rounded-md bg-primary text-on-primary text-xs font-semibold">Tham gia</button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}

export default function MyTripsPage() {
  return (
    <ProtectedRoute>
      <WorkspaceLayout title="Chuyến đi của tôi">
        <MyTripsContent />
      </WorkspaceLayout>
    </ProtectedRoute>
  );
}
