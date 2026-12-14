'use client';
import { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import WorkspaceLayout from '@/components/layouts/WorkspaceLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { errorText, money, viDate } from '@/lib/api';
import {
  addTripActivity,
  archiveTrip,
  createInvitation,
  createShareLink,
  deleteTrip,
  deleteTripActivity,
  duplicateTrip,
  getTripItinerary,
  leaveTrip,
  listCollaborators,
  listInvitations,
  removeCollaborator,
  revokeInvitation,
  revokeShareLink,
  suggestActiveTripActivity,
  updateCollaboratorRole,
  updateTripActivity,
  updateTripMetadata,
} from '@/services/trip-management.service';

function TripWorkspaceContent({ tripId }) {
  const router = useRouter();
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('itinerary'); // itinerary | budget | members | share | settings
  const [selectedDay, setSelectedDay] = useState(1);
  const [collaborators, setCollaborators] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [shareToken, setShareToken] = useState('');
  const [lastInviteToken, setLastInviteToken] = useState('');
  const [aiSuggestions, setAiSuggestions] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [banner, setBanner] = useState('');

  // Quick Add Activity Form
  const [showAddAct, setShowAddAct] = useState(false);
  const [actForm, setActForm] = useState({ title: '', placeName: '', startTime: '09:00', endTime: '10:30', category: 'Tham quan', estimatedCostVnd: 0, notes: '' });

  // Invite Form
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('EDITOR');

  // Settings Form
  const [metaForm, setMetaForm] = useState({ title: '', description: '', plannedBudgetVnd: 0, status: 'PLANNED' });

  const loadAll = useCallback(async () => {
    setError('');
    try {
      const view = await getTripItinerary(tripId);
      setData(view);
      setMetaForm({
        title: view.trip.title || '',
        description: view.trip.description || '',
        plannedBudgetVnd: view.trip.plannedBudgetVnd || 0,
        status: view.trip.status || 'PLANNED',
      });
      const collabs = await listCollaborators(tripId);
      setCollaborators(Array.isArray(collabs) ? collabs : []);
      if (view.trip.myRole === 'OWNER') {
        const invs = await listInvitations(tripId);
        setInvitations(Array.isArray(invs) ? invs : []);
      }
    } catch (e) {
      setError(errorText(e));
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    let active = true;
    getTripItinerary(tripId)
      .then(async view => {
        if (!active) return;
        setData(view);
        setMetaForm({
          title: view.trip.title || '',
          description: view.trip.description || '',
          plannedBudgetVnd: view.trip.plannedBudgetVnd || 0,
          status: view.trip.status || 'PLANNED',
        });
        const collabs = await listCollaborators(tripId).catch(() => []);
        if (active) setCollaborators(Array.isArray(collabs) ? collabs : []);
        if (view.trip.myRole === 'OWNER') {
          const invs = await listInvitations(tripId).catch(() => []);
          if (active) setInvitations(Array.isArray(invs) ? invs : []);
        }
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
  }, [tripId]);

  if (loading) {
    return (
      <main className="flex-1 w-full max-w-[1280px] mx-auto p-gutter-lg">
        <div className="h-48 rounded-xl border border-border bg-surface animate-pulse" />
      </main>
    );
  }

  if (!data) {
    return (
      <main className="flex-1 w-full max-w-[1280px] mx-auto p-gutter-lg flex flex-col gap-4">
        <div role="alert" className="rounded-xl border border-error bg-error-container p-4 text-sm text-on-error-container">
          {error || 'Không tìm thấy chuyến đi hoặc bạn không có quyền truy cập.'}
        </div>
        <Link href="/trips" className="text-xs font-label text-primary hover:underline">← Quay lại Chuyến đi của tôi</Link>
      </main>
    );
  }

  const { trip, days } = data;
  const canEdit = trip.myRole === 'OWNER' || trip.myRole === 'EDITOR';
  const isOwner = trip.myRole === 'OWNER';
  const activeDay = days.find(d => d.dayNumber === selectedDay) || days[0];

  async function handleAddActivity(e) {
    e.preventDefault();
    setError('');
    try {
      const updated = await addTripActivity(trip.id, activeDay.dayNumber, {
        date: activeDay.date,
        title: actForm.title.trim(),
        placeName: actForm.placeName.trim(),
        startTime: actForm.startTime,
        endTime: actForm.endTime,
        category: actForm.category,
        estimatedCostVnd: Math.max(0, Number(actForm.estimatedCostVnd) || 0),
        notes: actForm.notes.trim(),
        expectedVersion: trip.version,
      });
      setData(updated);
      setShowAddAct(false);
      setActForm({ title: '', placeName: '', startTime: '09:00', endTime: '10:30', category: 'Tham quan', estimatedCostVnd: 0, notes: '' });
      setBanner('Đã thêm hoạt động mới vào chuyến đi.');
    } catch (err) {
      setError(errorText(err));
    }
  }

  async function handleToggleDone(act) {
    setError('');
    try {
      const updated = await updateTripActivity(trip.id, act.id, {
        date: act.date,
        startTime: act.startTime,
        endTime: act.endTime || undefined,
        title: act.title,
        placeName: act.placeName,
        category: act.category,
        estimatedCostVnd: act.estimatedCostVnd,
        notes: act.notes,
        locked: act.locked,
        status: act.status === 'DONE' ? 'PLANNED' : 'DONE',
        expectedVersion: trip.version,
      });
      setData(updated);
    } catch (err) {
      setError(errorText(err));
    }
  }

  async function handleToggleLock(act) {
    setError('');
    try {
      const updated = await updateTripActivity(trip.id, act.id, {
        date: act.date,
        startTime: act.startTime,
        endTime: act.endTime || undefined,
        title: act.title,
        placeName: act.placeName,
        category: act.category,
        estimatedCostVnd: act.estimatedCostVnd,
        notes: act.notes,
        locked: !act.locked,
        status: act.status,
        expectedVersion: trip.version,
      });
      setData(updated);
    } catch (err) {
      setError(errorText(err));
    }
  }

  async function handleDeleteAct(actId) {
    setError('');
    try {
      const updated = await deleteTripActivity(trip.id, actId);
      setData(updated);
      setBanner('Đã xóa hoạt động.');
    } catch (err) {
      setError(errorText(err));
    }
  }

  async function handleAiSuggest(act) {
    setError('');
    try {
      const res = await suggestActiveTripActivity(trip.id, {
        activityId: act.id,
        reason: 'Tìm phương án phù hợp hơn cho chuyến đi hiện tại',
      });
      setAiSuggestions({ activity: act, items: res.suggestions || [] });
    } catch (err) {
      setError(errorText(err));
    }
  }

  async function handleApplyAiSuggestionToTrip(act, sug) {
    setError('');
    try {
      const updated = await updateTripActivity(trip.id, act.id, {
        date: act.date,
        startTime: act.startTime,
        endTime: act.endTime || undefined,
        title: sug.activityName,
        placeName: sug.placeName,
        category: sug.category,
        estimatedCostVnd: sug.estimatedCost,
        notes: sug.recommendationReason,
        locked: false,
        status: 'PLANNED',
        expectedVersion: trip.version,
      });
      setData(updated);
      setAiSuggestions(null);
      setBanner(`Đã áp dụng gợi ý AI "${sug.activityName}" vào chuyến đi (0 Credit).`);
    } catch (err) {
      setError(errorText(err));
    }
  }

  return (
    <main className="flex-1 w-full max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-gutter-lg flex flex-col gap-6">
      {/* Unified Trip Header */}
      <section className="rounded-xl border border-border bg-surface p-gutter-lg shadow-sm flex flex-col gap-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Link href="/trips" className="text-xs font-label text-primary hover:underline">← Chuyến đi của tôi</Link>
              <span className="px-2 py-0.5 rounded-full bg-secondary text-on-secondary text-[11px] font-label">{trip.status}</span>
              <span className="px-2 py-0.5 rounded-full bg-background border border-border text-[11px] font-mono">
                Quyền: {trip.myRole} • {trip.visibility}
              </span>
              {trip.sourceType === 'AI_GENERATED' && (
                <span className="px-2 py-0.5 rounded-full bg-primary-container text-primary text-[11px] font-label">
                  Tạo từ AI Travel Planner
                </span>
              )}
            </div>
            <h1 className="font-headline text-headline-md text-on-surface">{trip.title}</h1>
            <p className="text-sm text-on-surface-muted">
              {trip.destination} • {viDate(trip.startDate)} → {viDate(trip.endDate)} ({trip.durationDays} ngày) •{' '}
              {trip.travelerCount} người • Ngân sách <strong className="font-mono text-primary">{money(trip.plannedBudgetVnd)}</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={async () => {
                const copy = await duplicateTrip(trip.id);
                router.push(`/trips/${copy.id}`);
              }}
              className="px-3 py-2 rounded-lg border border-border bg-surface text-xs font-label hover:border-primary"
            >
              Sao chép chuyến đi (0 Cr)
            </button>
          </div>
        </div>

        {/* Trip Workspace Tabs */}
        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border">
          {[
            ['itinerary', 'Lịch trình'],
            ['budget', 'Ngân sách dự toán'],
            ['members', `Thành viên (${collaborators.length})`],
            ['share', 'Chia sẻ'],
            ...(isOwner ? [['settings', 'Cài đặt']] : []),
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`px-3.5 py-1.5 rounded-md text-xs font-label transition-colors ${
                tab === key ? 'bg-primary text-on-primary' : 'bg-background text-on-surface hover:text-primary'
              }`}
            >
              {label}
            </button>
          ))}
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

      {/* TAB: ITINERARY */}
      {tab === 'itinerary' && activeDay && (
        <section className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {days.map(d => (
                <button
                  key={d.dayNumber}
                  type="button"
                  onClick={() => setSelectedDay(d.dayNumber)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-label ${
                    d.dayNumber === activeDay.dayNumber
                      ? 'border-primary bg-primary text-on-primary'
                      : 'border-border bg-surface text-on-surface'
                  }`}
                >
                  Ngày {d.dayNumber} ({viDate(d.date)})
                </button>
              ))}
            </div>
            {canEdit && (
              <button
                type="button"
                onClick={() => setShowAddAct(v => !v)}
                className="px-3.5 py-2 rounded-lg bg-primary text-on-primary text-xs font-label font-semibold"
              >
                + Thêm hoạt động (0 Cr)
              </button>
            )}
          </div>

          {showAddAct && canEdit && (
            <form onSubmit={handleAddActivity} className="rounded-xl border border-primary/40 bg-surface p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              <input required placeholder="Tên hoạt động *" value={actForm.title} onChange={e => setActForm(f => ({ ...f, title: e.target.value }))} className="rounded border border-border bg-background px-3 py-2" />
              <input required placeholder="Địa điểm *" value={actForm.placeName} onChange={e => setActForm(f => ({ ...f, placeName: e.target.value }))} className="rounded border border-border bg-background px-3 py-2" />
              <input type="time" value={actForm.startTime} onChange={e => setActForm(f => ({ ...f, startTime: e.target.value }))} className="rounded border border-border bg-background px-3 py-2 font-mono" />
              <input type="time" value={actForm.endTime} onChange={e => setActForm(f => ({ ...f, endTime: e.target.value }))} className="rounded border border-border bg-background px-3 py-2 font-mono" />
              <input type="number" min={0} step={10000} placeholder="Chi phí VND" value={actForm.estimatedCostVnd} onChange={e => setActForm(f => ({ ...f, estimatedCostVnd: e.target.value }))} className="rounded border border-border bg-background px-3 py-2 font-mono" />
              <div className="flex items-center gap-2">
                <button type="submit" className="px-4 py-2 rounded bg-primary text-on-primary font-semibold">Lưu</button>
                <button type="button" onClick={() => setShowAddAct(false)} className="px-3 py-2 rounded border border-border">Hủy</button>
              </div>
            </form>
          )}

          {aiSuggestions && (
            <div className="rounded-xl border-2 border-primary bg-secondary/40 p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <strong className="font-title text-sm text-primary">
                  Đề xuất AI thay thế cho &ldquo;{aiSuggestions.activity.title}&rdquo; (Áp dụng: 0 Credit)
                </strong>
                <button type="button" onClick={() => setAiSuggestions(null)} className="text-xs font-bold">Đóng ×</button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {aiSuggestions.items.map(sug => (
                  <div key={sug.suggestionId} className="rounded-lg border border-border bg-surface p-3 flex flex-col justify-between gap-2 text-xs">
                    <div>
                      <strong className="text-on-surface">{sug.activityName}</strong>
                      <p className="text-on-surface-muted mt-0.5">{sug.placeName} • {money(sug.estimatedCost)}</p>
                      <p className="text-on-surface mt-1">{sug.recommendationReason}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleApplyAiSuggestionToTrip(aiSuggestions.activity, sug)}
                      className="px-3 py-1.5 rounded bg-primary text-on-primary font-label font-semibold"
                    >
                      Áp dụng vào chuyến đi
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-3">
            {(activeDay.activities || []).length === 0 ? (
              <p className="rounded-xl border border-dashed border-border bg-surface p-6 text-center text-xs text-on-surface-muted">
                Chưa có hoạt động nào trong Ngày {activeDay.dayNumber}.
              </p>
            ) : (
              activeDay.activities.map(act => (
                <div key={act.id} className="rounded-xl border border-border bg-surface p-4 flex flex-col gap-2 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-primary bg-secondary px-2 py-0.5 rounded">
                        {act.startTime}{act.endTime ? ` – ${act.endTime}` : ''}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-background border border-border text-[11px]">{act.category}</span>
                      {act.locked && <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px]">🔒 Khóa</span>}
                      {act.status === 'DONE' && <span className="px-2 py-0.5 rounded-full bg-success-container text-success text-[10px]">✓ Đã hoàn thành</span>}
                    </div>
                    <span className="font-mono text-xs font-semibold text-on-surface">{money(act.estimatedCostVnd)}</span>
                  </div>
                  <div>
                    <h3 className={`font-title text-base ${act.status === 'DONE' ? 'line-through text-on-surface-muted' : 'text-on-surface'}`}>
                      {act.title}
                    </h3>
                    <p className="text-xs text-on-surface-muted">{act.placeName}{act.notes ? ` • ${act.notes}` : ''}</p>
                  </div>
                  {canEdit && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-border text-[11px]">
                      <button type="button" onClick={() => handleToggleDone(act)} className="px-2.5 py-1 rounded border border-border bg-background">
                        {act.status === 'DONE' ? 'Bỏ hoàn thành' : 'Đánh dấu xong'}
                      </button>
                      <button type="button" onClick={() => handleToggleLock(act)} className="px-2.5 py-1 rounded border border-border bg-background">
                        {act.locked ? 'Mở khóa' : 'Khóa'}
                      </button>
                      <button type="button" disabled={act.locked} onClick={() => handleAiSuggest(act)} className="px-2.5 py-1 rounded border border-primary/40 bg-secondary/50 text-primary disabled:opacity-40">
                        AI gợi ý thay thế (1 Cr)
                      </button>
                      <button type="button" disabled={act.locked} onClick={() => handleDeleteAct(act.id)} className="px-2.5 py-1 rounded border border-error/40 text-error disabled:opacity-40 ml-auto">
                        Xóa
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* TAB: BUDGET */}
      {tab === 'budget' && (
        <section className="rounded-xl border border-border bg-surface p-gutter-lg shadow-sm flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-lg bg-background border border-border p-4">
              <span className="text-xs text-on-surface-muted">Ngân sách kế hoạch</span>
              <p className="font-mono text-title-lg font-bold text-on-surface">{money(trip.plannedBudgetVnd)}</p>
            </div>
            <div className="rounded-lg bg-background border border-border p-4">
              <span className="text-xs text-on-surface-muted">Tổng dự toán hoạt động</span>
              <p className="font-mono text-title-lg font-bold text-primary">{money(data.totalActivitiesCostVnd)}</p>
            </div>
            <div className="rounded-lg bg-background border border-border p-4">
              <span className="text-xs text-on-surface-muted">Còn lại dự kiến</span>
              <p className={`font-mono text-title-lg font-bold ${data.remainingBudgetVnd < 0 ? 'text-error' : 'text-success'}`}>
                {money(data.remainingBudgetVnd)}
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-2 text-xs">
            {Object.entries(data.categoryBreakdown || {}).map(([cat, amt]) => (
              <div key={cat} className="flex justify-between py-1.5 border-b border-border">
                <span>{cat}</span>
                <span className="font-mono font-semibold">{money(amt)}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB: MEMBERS & COLLABORATION */}
      {tab === 'members' && (
        <section className="flex flex-col gap-4">
          <div className="rounded-xl border border-border bg-surface p-gutter-lg shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-title-lg text-on-surface">Thành viên chuyến đi</h2>
              {!isOwner && (
                <button
                  type="button"
                  onClick={async () => {
                    await leaveTrip(trip.id);
                    router.push('/trips');
                  }}
                  className="px-3 py-1.5 rounded border border-error text-error text-xs font-label"
                >
                  Rời chuyến đi
                </button>
              )}
            </div>
            <div className="flex flex-col gap-2">
              {collaborators.map(c => (
                <div key={c.userId} className="rounded-lg border border-border bg-background p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <strong className="text-on-surface">{c.fullName}</strong>
                    <span className="ml-2 text-on-surface-muted">{c.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {isOwner && c.role !== 'OWNER' ? (
                      <>
                        <select
                          value={c.role}
                          onChange={async e => {
                            await updateCollaboratorRole(trip.id, c.id, e.target.value);
                            loadAll();
                          }}
                          className="rounded border border-border bg-surface px-2 py-1"
                        >
                          <option value="EDITOR">EDITOR</option>
                          <option value="VIEWER">VIEWER</option>
                        </select>
                        <button
                          type="button"
                          onClick={async () => {
                            await removeCollaborator(trip.id, c.id);
                            loadAll();
                          }}
                          className="text-error hover:underline"
                        >
                          Xóa
                        </button>
                      </>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-mono">{c.role}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {isOwner && (
            <div className="rounded-xl border border-border bg-surface p-gutter-lg shadow-sm flex flex-col gap-3">
              <h3 className="font-headline text-title-md text-on-surface">Mời thành viên mới (0 Credit)</h3>
              <form
                onSubmit={async e => {
                  e.preventDefault();
                  const created = await createInvitation(trip.id, {
                    targetEmail: inviteEmail.trim() || null,
                    intendedRole: inviteRole,
                    expiresInDays: 7,
                  });
                  setLastInviteToken(created.inviteToken);
                  setInviteEmail('');
                  loadAll();
                }}
                className="flex flex-wrap gap-2 text-xs"
              >
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={e => setInviteEmail(e.target.value)}
                  placeholder="Email người nhận (để trống nếu muốn mời bất kỳ ai có mã)"
                  className="flex-1 min-w-[220px] rounded border border-border bg-background px-3 py-2"
                />
                <select value={inviteRole} onChange={e => setInviteRole(e.target.value)} className="rounded border border-border bg-background px-3 py-2">
                  <option value="EDITOR">EDITOR (Được sửa lịch trình)</option>
                  <option value="VIEWER">VIEWER (Chỉ xem)</option>
                </select>
                <button type="submit" className="px-4 py-2 rounded bg-primary text-on-primary font-semibold">Tạo mã mời</button>
              </form>

              {lastInviteToken && (
                <div className="rounded-lg border border-primary/40 bg-secondary/50 p-3 text-xs flex flex-col gap-1">
                  <strong className="text-primary">Mã lời mời (chỉ hiển thị 1 lần):</strong>
                  <code className="font-mono break-all bg-surface p-2 rounded border border-border">{lastInviteToken}</code>
                </div>
              )}

              {invitations.length > 0 && (
                <div className="flex flex-col gap-1.5 pt-2 border-t border-border text-xs">
                  {invitations.map(inv => (
                    <div key={inv.invitationId} className="flex items-center justify-between py-1">
                      <span>{inv.targetEmail || 'Mời qua mã'} • <strong>{inv.intendedRole}</strong> • {inv.status}</span>
                      {inv.status === 'PENDING' && (
                        <button
                          type="button"
                          onClick={async () => {
                            await revokeInvitation(trip.id, inv.invitationId);
                            loadAll();
                          }}
                          className="text-error hover:underline"
                        >
                          Thu hồi
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* TAB: SHARING */}
      {tab === 'share' && (
        <section className="rounded-xl border border-border bg-surface p-gutter-lg shadow-sm flex flex-col gap-3 text-sm">
          <h2 className="font-headline text-title-lg text-on-surface">Chia sẻ lịch trình chỉ đọc (Read-Only)</h2>
          <p className="text-xs text-on-surface-muted">
            Liên kết chia sẻ chỉ hiển thị tên chuyến đi, ngày đi và hoạt động công khai — không bao giờ lộ email, tài khoản hay ghi chú riêng tư.
          </p>
          {isOwner ? (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={async () => {
                  const res = await createShareLink(trip.id);
                  setShareToken(res.shareToken);
                  setBanner('Đã bật chia sẻ chỉ đọc.');
                  loadAll();
                }}
                className="px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-label font-semibold"
              >
                Tạo liên kết chia sẻ mới
              </button>
              {data.hasActiveShareLink && (
                <button
                  type="button"
                  onClick={async () => {
                    await revokeShareLink(trip.id);
                    setShareToken('');
                    setBanner('Đã thu hồi liên kết chia sẻ và đưa chuyến đi về Riêng tư.');
                    loadAll();
                  }}
                  className="px-4 py-2 rounded-lg border border-error text-error text-xs font-label"
                >
                  Tắt chia sẻ (PRIVATE)
                </button>
              )}
            </div>
          ) : (
            <p className="text-xs text-on-surface-muted">Chỉ Chủ sở hữu mới có quyền bật hoặc thu hồi liên kết chia sẻ.</p>
          )}
          {shareToken && (
            <div className="rounded-lg border border-primary/40 bg-secondary/40 p-3 text-xs flex flex-col gap-1">
              <strong className="text-primary">Đường dẫn chia sẻ chỉ đọc:</strong>
              <Link href={`/share/${shareToken}`} className="font-mono text-primary underline break-all">
                /share/{shareToken}
              </Link>
            </div>
          )}
        </section>
      )}

      {/* TAB: SETTINGS (OWNER ONLY) */}
      {tab === 'settings' && isOwner && (
        <section className="rounded-xl border border-border bg-surface p-gutter-lg shadow-sm flex flex-col gap-4 text-sm">
          <h2 className="font-headline text-title-lg text-on-surface">Cài đặt chuyến đi</h2>
          <form
            onSubmit={async e => {
              e.preventDefault();
              await updateTripMetadata(trip.id, {
                title: metaForm.title,
                description: metaForm.description,
                plannedBudgetVnd: Number(metaForm.plannedBudgetVnd) || 0,
                status: metaForm.status,
                expectedVersion: trip.version,
              });
              setBanner('Đã lưu cài đặt chuyến đi.');
              loadAll();
            }}
            className="flex flex-col gap-3 max-w-xl"
          >
            <label className="flex flex-col gap-1 text-xs">
              <span>Tên chuyến đi</span>
              <input value={metaForm.title} onChange={e => setMetaForm(m => ({ ...m, title: e.target.value }))} className="rounded border border-border bg-background px-3 py-2 text-sm" />
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span>Mô tả</span>
              <textarea rows={2} value={metaForm.description} onChange={e => setMetaForm(m => ({ ...m, description: e.target.value }))} className="rounded border border-border bg-background px-3 py-2 text-sm" />
            </label>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="flex flex-col gap-1">
                <span>Ngân sách kế hoạch (VND)</span>
                <input type="number" min={0} value={metaForm.plannedBudgetVnd} onChange={e => setMetaForm(m => ({ ...m, plannedBudgetVnd: e.target.value }))} className="rounded border border-border bg-background px-3 py-2 font-mono text-sm" />
              </label>
              <label className="flex flex-col gap-1">
                <span>Trạng thái</span>
                <select value={metaForm.status} onChange={e => setMetaForm(m => ({ ...m, status: e.target.value }))} className="rounded border border-border bg-background px-3 py-2 text-sm">
                  {['DRAFT', 'PLANNED', 'ONGOING', 'COMPLETED', 'CANCELLED', 'ARCHIVED'].map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <button type="submit" className="px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-semibold">Lưu cài đặt</button>
              <button
                type="button"
                onClick={async () => {
                  await archiveTrip(trip.id);
                  router.push('/trips');
                }}
                className="px-4 py-2 rounded-lg border border-border text-xs"
              >
                Lưu trữ (Archive)
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!window.confirm('Xóa vĩnh viễn chuyến đi này?')) return;
                  await deleteTrip(trip.id);
                  router.push('/trips');
                }}
                className="px-4 py-2 rounded-lg border border-error text-error text-xs ml-auto"
              >
                Xóa vĩnh viễn
              </button>
            </div>
          </form>
        </section>
      )}
    </main>
  );
}

export default function TripWorkspacePage() {
  const params = useParams();
  return (
    <ProtectedRoute>
      <WorkspaceLayout title="Chi tiết chuyến đi">
        <TripWorkspaceContent tripId={params.tripId} />
      </WorkspaceLayout>
    </ProtectedRoute>
  );
}
