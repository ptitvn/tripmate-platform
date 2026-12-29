'use client';
import { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import WorkspaceLayout from '@/components/layouts/WorkspaceLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import TravelImage from '@/components/ui/TravelImage';
import TripOverviewTab from '@/components/trips/TripOverviewTab';
import TripNotesTasksTab from '@/components/trips/TripNotesTasksTab';
import { errorText, mapSearchUrl, money, viDate } from '@/lib/api';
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
import { listTripAccommodations } from '@/services/explore.service';
import { utilitiesService } from '@/services/utilities.service';
import { financeService } from '@/services/finance.service';
import { useGlobalAiAssistant } from '@/context/GlobalAiAssistantContext';

const STATUS_LABELS = {
  DRAFT: 'Bản nháp',
  PLANNED: 'Sắp tới',
  ONGOING: 'Đang thực hiện',
  COMPLETED: 'Đã hoàn thành',
  CANCELLED: 'Đã hủy',
  ARCHIVED: 'Đã lưu trữ',
};

const ROLE_LABELS = {
  OWNER: 'Chủ sở hữu',
  EDITOR: 'Người chỉnh sửa',
  VIEWER: 'Người xem',
};

function initialsOf(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'TM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function TripWorkspaceContent({ tripId }) {
  const router = useRouter();
  const { registerTripContext, unregisterTripContext } = useGlobalAiAssistant();
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('overview'); // overview | itinerary | notes | members | budget | share | settings
  const [selectedDay, setSelectedDay] = useState(1);
  const [mobileView, setMobileView] = useState('timeline'); // timeline | map
  const [focusedPlace, setFocusedPlace] = useState('');
  const [collaborators, setCollaborators] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [accommodations, setAccommodations] = useState([]);
  const [checklist, setChecklist] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [notes, setNotes] = useState([]);
  const [shareToken, setShareToken] = useState('');
  const [copiedShare, setCopiedShare] = useState(false);
  const [exportPreview, setExportPreview] = useState(null);
  const [lastInviteToken, setLastInviteToken] = useState('');
  const [aiSuggestions, setAiSuggestions] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [banner, setBanner] = useState('');

  // Add / Edit Activity Form
  const [showAddAct, setShowAddAct] = useState(false);

  // Sync active trip & active day to the single site-wide Global AI Assistant (Phase 11 read-only context)
  useEffect(() => {
    if (data?.trip?.id) {
      registerTripContext({
        tripId: String(data.trip.id),
        title: data.trip.title,
        destination: data.trip.destination,
        activeDayNumber: selectedDay,
      });
      return () => unregisterTripContext(String(data.trip.id));
    }
    return undefined;
  }, [data?.trip?.id, data?.trip?.title, data?.trip?.destination, selectedDay, registerTripContext, unregisterTripContext]);
  const [editingActId, setEditingActId] = useState(null);
  const [actForm, setActForm] = useState({
    title: '',
    placeName: '',
    startTime: '09:00',
    endTime: '10:30',
    category: 'Tham quan',
    estimatedCostVnd: 0,
    notes: '',
  });

  // Invite & Settings Forms
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('EDITOR');
  const [inviteLinkMemberId, setInviteLinkMemberId] = useState('');
  const [guestSplitMembers, setGuestSplitMembers] = useState([]);
  const [metaForm, setMetaForm] = useState({ title: '', description: '', plannedBudgetVnd: 0, status: 'PLANNED' });

  const loadUtilities = useCallback(async () => {
    const [accs, chk, tsk, nts] = await Promise.all([
      listTripAccommodations(tripId).catch(() => []),
      utilitiesService.getChecklist(tripId).then(r => r?.data ?? r).catch(() => null),
      utilitiesService.listTasks(tripId).then(r => r?.data ?? r).catch(() => []),
      utilitiesService.listNotes(tripId).then(r => r?.data ?? r).catch(() => []),
    ]);
    setAccommodations(Array.isArray(accs) ? accs : []);
    setChecklist(chk);
    setTasks(Array.isArray(tsk) ? tsk : []);
    setNotes(Array.isArray(nts) ? nts : []);
  }, [tripId]);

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
      const collabs = await listCollaborators(tripId).catch(() => []);
      setCollaborators(Array.isArray(collabs) ? collabs : []);
      if (view.trip.myRole === 'OWNER') {
        const [invs, balRes] = await Promise.all([
          listInvitations(tripId).catch(() => []),
          financeService.getBalances(tripId).catch(() => null),
        ]);
        setInvitations(Array.isArray(invs) ? invs : []);
        const mems = balRes?.data?.members || [];
        setGuestSplitMembers(mems.filter(m => m.linkedUserId == null));
      }
      await loadUtilities();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setLoading(false);
    }
  }, [tripId, loadUtilities]);

  useEffect(() => {
    let active = true;
    const id = setTimeout(() => {
      if (active) loadAll();
    }, 0);
    const onTripChanged = ev => {
      if (!active) return;
      const changedId = ev?.detail?.tripId;
      if (!changedId || String(changedId) === String(tripId)) {
        loadAll();
      }
    };
    window.addEventListener('tripmate:trip-data-changed', onTripChanged);
    return () => {
      active = false;
      clearTimeout(id);
      window.removeEventListener('tripmate:trip-data-changed', onTripChanged);
    };
  }, [loadAll, tripId]);

  if (loading) {
    return (
      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="h-56 rounded-[24px] border border-[#E2E8F0] bg-white animate-pulse" />
      </main>
    );
  }

  if (!data) {
    return (
      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-4">
        <div role="alert" className="rounded-2xl border border-error bg-error-container p-5 text-sm text-on-error-container">
          {error || 'Không tìm thấy chuyến đi hoặc bạn không có quyền truy cập.'}
        </div>
        <Link href="/app/trips" className="text-xs font-label font-semibold text-[#007F7B] hover:underline">
          ← Quay lại Chuyến đi của tôi
        </Link>
      </main>
    );
  }

  const { trip, days } = data;
  const canEdit = trip.myRole === 'OWNER' || trip.myRole === 'EDITOR';
  const isOwner = trip.myRole === 'OWNER';
  const activeDay = days.find(d => d.dayNumber === selectedDay) || days[0];

  async function handleSaveActivity(e) {
    e.preventDefault();
    setError('');
    try {
      let updated;
      if (editingActId) {
        const existing = (activeDay.activities || []).find(a => a.id === editingActId);
        updated = await updateTripActivity(trip.id, editingActId, {
          date: existing?.date || activeDay.date,
          title: actForm.title.trim(),
          placeName: actForm.placeName.trim(),
          startTime: actForm.startTime,
          endTime: actForm.endTime || undefined,
          category: actForm.category,
          estimatedCostVnd: Math.max(0, Number(actForm.estimatedCostVnd) || 0),
          notes: actForm.notes.trim(),
          locked: existing?.locked || false,
          status: existing?.status || 'PLANNED',
          expectedVersion: trip.version,
        });
        setBanner('Đã cập nhật hoạt động.');
      } else {
        updated = await addTripActivity(trip.id, activeDay.dayNumber, {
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
        setBanner('Đã thêm hoạt động mới vào chuyến đi.');
      }
      setData(updated);
      setShowAddAct(false);
      setEditingActId(null);
      setActForm({ title: '', placeName: '', startTime: '09:00', endTime: '10:30', category: 'Tham quan', estimatedCostVnd: 0, notes: '' });
    } catch (err) {
      setError(errorText(err));
    }
  }

  function startEditActivity(act) {
    setEditingActId(act.id);
    setActForm({
      title: act.title || '',
      placeName: act.placeName || '',
      startTime: act.startTime || '09:00',
      endTime: act.endTime || '10:30',
      category: act.category || 'Tham quan',
      estimatedCostVnd: act.estimatedCostVnd || 0,
      notes: act.notes || '',
    });
    setShowAddAct(true);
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

  async function handleCopyShareUrl() {
    if (!shareToken) return;
    const fullUrl = `${window.location.origin}/share/${shareToken}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    } catch {
      setBanner(`Đường dẫn chia sẻ: ${fullUrl}`);
    }
  }

  async function handleLoadExport() {
    setError('');
    try {
      const res = await utilitiesService.getExportPreview(trip.id, true);
      setExportPreview(res?.data ?? res);
    } catch (e) {
      setError(errorText(e));
    }
  }

  return (
    <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6 tm-tab-panel">
      {/* Shared Trip Header (UI-603) */}
      <section className="rounded-[24px] border border-[#E2E8F0] bg-white overflow-hidden shadow-[0_12px_36px_-16px_rgba(11,37,59,0.14)] flex flex-col">
        <div className="relative h-52 sm:h-60 w-full bg-[#0B253B]">
          <TravelImage
            imageUrl={trip.coverImageUrl}
            destination={trip.destination}
            province={trip.destination}
            name={trip.title}
            allowRegionalFallback
            variantIndex={0}
            alt={trip.title}
            priority
            hoverZoom={false}
            aspectClass="h-52 sm:h-60 w-full"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B253B]/95 via-[#0B253B]/55 to-black/20" />
            <div className="absolute inset-0 p-5 sm:p-7 flex flex-col justify-between text-white">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href="/app/trips"
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-xs font-label font-semibold text-white hover:bg-white/25 transition-colors"
                  >
                    ← Chuyến đi của tôi
                  </Link>
                  <span className="px-3 py-1 rounded-full bg-[#E6F7F7] text-[#0B253B] text-[11px] font-label font-bold">
                    {STATUS_LABELS[trip.status] || trip.status}
                  </span>
                  {trip.sourceType === 'AI_GENERATED' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-md text-[#A7F3E8] text-[11px] font-label font-semibold">
                      <span className="material-symbols-outlined text-[13px]" aria-hidden="true">auto_awesome</span>
                      AI Planner
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => setTab('settings')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white text-xs font-label font-semibold transition-colors"
                    >
                      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">edit</span>
                      <span>Chỉnh sửa</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setTab('share')}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#007F7B] hover:bg-[#006C69] text-white text-xs font-label font-semibold transition-colors"
                  >
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">share</span>
                    <span>Chia sẻ</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const copy = await duplicateTrip(trip.id);
                      router.push(`/app/trips/${copy.id}`);
                    }}
                    className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white text-xs font-label font-semibold transition-colors"
                  >
                    Sao chép
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <h1 className="font-headline text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                    {trip.title}
                  </h1>
                  <p className="text-xs sm:text-sm text-white/90 flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 tm-num">
                    <span className="inline-flex items-center gap-1">
                      <span className="material-symbols-outlined text-[15px]" aria-hidden="true">location_on</span>
                      {trip.destination}
                    </span>
                    <span>• {viDate(trip.startDate)} → {viDate(trip.endDate)} ({trip.durationDays} ngày)</span>
                    <span>• {trip.travelerCount || 1} người dự kiến ({collaborators.length} đã tham gia)</span>
                    <span>• Ngân sách <strong className="text-white">{money(trip.plannedBudgetVnd)}</strong></span>
                  </p>
                  {trip.description && (
                    <p className="text-xs text-white/80 mt-1.5 max-w-2xl line-clamp-2">{trip.description}</p>
                  )}
                </div>

                {/* Member Avatar Stack */}
                {collaborators.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setTab('members')}
                    className="flex items-center -space-x-2 shrink-0 self-start sm:self-end"
                    title="Xem thành viên chuyến đi"
                  >
                    {collaborators.slice(0, 4).map(c => (
                      <span
                        key={c.userId}
                        className="w-8 h-8 rounded-full bg-[#E6F7F7] text-[#0B253B] border-2 border-[#0B253B] text-[11px] font-bold flex items-center justify-center shadow-xs"
                      >
                        {initialsOf(c.fullName)}
                      </span>
                    ))}
                    {collaborators.length > 4 && (
                      <span className="w-8 h-8 rounded-full bg-[#007F7B] text-white border-2 border-[#0B253B] text-[11px] font-bold flex items-center justify-center tm-num">
                        +{collaborators.length - 4}
                      </span>
                    )}
                  </button>
                )}
              </div>
            </div>
          </TravelImage>
        </div>

        {/* Scrollable Unified Tab Bar (UI-603 + UI-609) */}
        <div className="px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2 bg-white border-t border-[#E2E8F0]">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 tm-scroll-thin" role="tablist">
            {[
              ['overview', 'Tổng quan', 'dashboard'],
              ['itinerary', 'Lịch trình & Bản đồ', 'route'],
              ['notes', `Ghi chú & Việc (${tasks.length})`, 'task_alt'],
              ['members', `Thành viên (${collaborators.length})`, 'group'],
              ['budget', 'Ngân sách', 'account_balance_wallet'],
              ['share', 'Chia sẻ & Xuất', 'share'],
              ...(isOwner ? [['settings', 'Cài đặt', 'settings']] : []),
            ].map(([key, label, icon]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-label font-semibold shrink-0 transition-all ${
                  tab === key
                    ? 'bg-[#0B253B] text-white shadow-xs'
                    : 'bg-[#F8F7F3] text-[#64748B] hover:text-[#102F43]'
                }`}
              >
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">{icon}</span>
                <span>{label}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <Link href="/app/stays" className="px-3 py-1.5 rounded-full border border-[#E2E8F0] text-[#64748B] hover:text-[#0B253B] hover:border-[#007F7B] font-label font-semibold transition-colors">
              Chỗ ở
            </Link>
            <Link href="/app/split" className="px-3 py-1.5 rounded-full border border-[#E2E8F0] text-[#64748B] hover:text-[#0B253B] hover:border-[#007F7B] font-label font-semibold transition-colors">
              Chia tiền
            </Link>
            <Link href="/app/checklist" className="px-3 py-1.5 rounded-full border border-[#E2E8F0] text-[#64748B] hover:text-[#0B253B] hover:border-[#007F7B] font-label font-semibold transition-colors">
              Checklist
            </Link>
          </div>
        </div>
      </section>

      {banner && (
        <div role="status" className="rounded-xl border border-[#007F7B]/30 bg-[#E6F7F7]/60 px-4 py-3 text-xs text-[#0B253B] font-medium flex justify-between">
          <span>{banner}</span>
          <button type="button" onClick={() => setBanner('')} className="font-bold">×</button>
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-xl border border-error bg-error-container px-4 py-3 text-xs text-on-error-container flex justify-between">
          <span>{error}</span>
          <button type="button" onClick={() => setError('')} className="font-bold">×</button>
        </div>
      )}

      {/* TAB: OVERVIEW (UI-604) */}
      {tab === 'overview' && (
        <TripOverviewTab
          trip={trip}
          days={days}
          totalActivitiesCostVnd={data.totalActivitiesCostVnd}
          remainingBudgetVnd={data.remainingBudgetVnd}
          collaborators={collaborators}
          accommodations={accommodations}
          checklist={checklist}
          tasks={tasks}
          onSwitchTab={setTab}
        />
      )}

      {/* TAB: ITINERARY & MAP (UI-605) */}
      {tab === 'itinerary' && activeDay && (() => {
        const mapQuery = focusedPlace || activeDay.activities?.[0]?.placeName || trip.destination || 'Việt Nam';
        const embedSrc = `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery + ', ' + (trip.destination || 'Vietnam'))}&t=&z=13&ie=UTF8&iwloc=&output=embed`;
        return (
          <section className="flex flex-col gap-4 tm-tab-panel">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                {days.map(d => (
                  <button
                    key={d.dayNumber}
                    type="button"
                    onClick={() => {
                      setSelectedDay(d.dayNumber);
                      setFocusedPlace('');
                    }}
                    className={`px-4 py-2 rounded-full border text-xs font-label font-semibold transition-all tm-num ${
                      d.dayNumber === activeDay.dayNumber
                        ? 'border-[#0B253B] bg-[#0B253B] text-white shadow-xs'
                        : 'border-[#E2E8F0] bg-white text-[#102F43] hover:border-[#007F7B]'
                    }`}
                  >
                    Ngày {d.dayNumber} ({viDate(d.date)})
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <div className="inline-flex lg:hidden p-0.5 rounded-full bg-[#F8F7F3] border border-[#E2E8F0] text-xs">
                  <button
                    type="button"
                    onClick={() => setMobileView('timeline')}
                    className={`px-3 py-1 rounded-full font-label font-semibold ${mobileView === 'timeline' ? 'bg-[#0B253B] text-white' : 'text-[#64748B]'}`}
                  >
                    Timeline
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobileView('map')}
                    className={`px-3 py-1 rounded-full font-label font-semibold ${mobileView === 'map' ? 'bg-[#0B253B] text-white' : 'text-[#64748B]'}`}
                  >
                    Bản đồ
                  </button>
                </div>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingActId(null);
                      setActForm({ title: '', placeName: '', startTime: '09:00', endTime: '10:30', category: 'Tham quan', estimatedCostVnd: 0, notes: '' });
                      setShowAddAct(v => !v);
                    }}
                    className="px-4 py-2 rounded-full bg-[#007F7B] hover:bg-[#006C69] text-white text-xs font-label font-semibold transition-colors"
                  >
                    + Thêm hoạt động
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className={`lg:col-span-7 flex flex-col gap-4 ${mobileView === 'map' ? 'hidden lg:flex' : 'flex'}`}>
                {showAddAct && canEdit && (
                  <form onSubmit={handleSaveActivity} className="rounded-[20px] border-2 border-[#007F7B]/40 bg-white p-5 flex flex-col gap-3 text-xs shadow-xs tm-tab-panel">
                    <strong className="font-headline text-sm text-[#102F43]">
                      {editingActId ? 'Chỉnh sửa hoạt động' : `Thêm hoạt động cho Ngày ${activeDay.dayNumber}`}
                    </strong>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input required placeholder="Tên hoạt động *" value={actForm.title} onChange={e => setActForm(f => ({ ...f, title: e.target.value }))} className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3 py-2 text-sm" />
                      <input required placeholder="Địa điểm *" value={actForm.placeName} onChange={e => setActForm(f => ({ ...f, placeName: e.target.value }))} className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3 py-2 text-sm" />
                      <input type="time" value={actForm.startTime} onChange={e => setActForm(f => ({ ...f, startTime: e.target.value }))} className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3 py-2 text-sm tm-num" />
                      <input type="time" value={actForm.endTime} onChange={e => setActForm(f => ({ ...f, endTime: e.target.value }))} className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3 py-2 text-sm tm-num" />
                      <input type="number" min={0} step={10000} placeholder="Chi phí dự kiến (VND)" value={actForm.estimatedCostVnd} onChange={e => setActForm(f => ({ ...f, estimatedCostVnd: e.target.value }))} className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3 py-2 text-sm tm-num" />
                      <input placeholder="Ghi chú hoạt động (tùy chọn)" value={actForm.notes} onChange={e => setActForm(f => ({ ...f, notes: e.target.value }))} className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3 py-2 text-sm" />
                    </div>
                    <div className="flex items-center justify-end gap-2">
                      <button type="button" onClick={() => { setShowAddAct(false); setEditingActId(null); }} className="px-4 py-2 rounded-full border border-[#E2E8F0] font-label font-semibold">
                        Hủy
                      </button>
                      <button type="submit" className="px-5 py-2 rounded-full bg-[#0B253B] hover:bg-[#007F7B] text-white font-label font-semibold">
                        {editingActId ? 'Lưu cập nhật' : 'Lưu hoạt động'}
                      </button>
                    </div>
                  </form>
                )}

                {aiSuggestions && (
                  <div className="rounded-[20px] border-2 border-[#007F7B] bg-[#E6F7F7]/40 p-5 flex flex-col gap-3 tm-tab-panel">
                    <div className="flex items-center justify-between">
                      <strong className="font-headline text-sm text-[#0B253B]">
                        Đề xuất AI thay thế cho &ldquo;{aiSuggestions.activity.title}&rdquo; (Áp dụng: 0 Credit)
                      </strong>
                      <button type="button" onClick={() => setAiSuggestions(null)} className="text-xs font-bold">Đóng ×</button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {aiSuggestions.items.map(sug => (
                        <div key={sug.suggestionId} className="rounded-xl border border-[#E2E8F0] bg-white p-3.5 flex flex-col justify-between gap-2 text-xs">
                          <div>
                            <strong className="text-[#102F43]">{sug.activityName}</strong>
                            <p className="text-[#64748B] mt-0.5 tm-num">{sug.placeName} • {money(sug.estimatedCost)}</p>
                            <p className="text-[#102F43] mt-1">{sug.recommendationReason}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleApplyAiSuggestionToTrip(aiSuggestions.activity, sug)}
                            className="px-3 py-1.5 rounded-full bg-[#0B253B] hover:bg-[#007F7B] text-white font-label font-semibold"
                          >
                            Áp dụng
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-col gap-3">
                  {(activeDay.activities || []).length === 0 ? (
                    <p className="rounded-[20px] border border-dashed border-[#E2E8F0] bg-white p-8 text-center text-xs text-[#64748B]">
                      Chưa có hoạt động nào trong Ngày {activeDay.dayNumber}.
                    </p>
                  ) : (
                    activeDay.activities.map(act => (
                      <div key={act.id} className="rounded-[20px] border border-[#E2E8F0] bg-white p-4 sm:p-5 flex flex-col gap-2.5 shadow-xs hover:border-[#007F7B]/50 transition-all">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="tm-num text-xs font-bold text-[#0B253B] bg-[#E6F7F7] px-2.5 py-0.5 rounded-full">
                              {act.startTime}{act.endTime ? ` – ${act.endTime}` : ''}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full bg-[#F8F7F3] border border-[#E2E8F0] text-[11px] text-[#64748B]">
                              {act.category}
                            </span>
                            {act.locked && <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-semibold">Khóa</span>}
                            {act.status === 'DONE' && <span className="px-2 py-0.5 rounded-full bg-[#E6F7F7] text-[#007F7B] text-[10px] font-semibold">✓ Đã xong</span>}
                          </div>
                          <span className="tm-num text-xs font-bold text-[#102F43]">{money(act.estimatedCostVnd)}</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setFocusedPlace(act.placeName || act.title)}
                          className="text-left group"
                        >
                          <h3 className={`font-headline font-bold text-base group-hover:text-[#007F7B] transition-colors ${act.status === 'DONE' ? 'line-through text-[#64748B]' : 'text-[#102F43]'}`}>
                            {act.title}
                          </h3>
                          <p className="text-xs text-[#64748B] flex items-center gap-1 mt-0.5">
                            <span className="material-symbols-outlined text-[14px] text-[#007F7B]" aria-hidden="true">location_on</span>
                            <span>{act.placeName}{act.notes ? ` • ${act.notes}` : ''}</span>
                          </p>
                        </button>

                        {canEdit && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-2.5 border-t border-[#E2E8F0] text-[11px]">
                            <button type="button" onClick={() => startEditActivity(act)} className="px-2.5 py-1 rounded-full border border-[#E2E8F0] bg-[#F8F7F3] hover:border-[#007F7B] font-label font-semibold">
                              Sửa
                            </button>
                            <button type="button" onClick={() => handleToggleDone(act)} className="px-2.5 py-1 rounded-full border border-[#E2E8F0] bg-[#F8F7F3] hover:border-[#007F7B] font-label font-semibold">
                              {act.status === 'DONE' ? 'Bỏ xong' : 'Xong'}
                            </button>
                            <button type="button" onClick={() => handleToggleLock(act)} className="px-2.5 py-1 rounded-full border border-[#E2E8F0] bg-[#F8F7F3] hover:border-[#007F7B] font-label font-semibold">
                              {act.locked ? 'Mở khóa' : 'Khóa'}
                            </button>
                            <button type="button" disabled={act.locked} onClick={() => handleAiSuggest(act)} className="px-2.5 py-1 rounded-full border border-[#007F7B]/40 bg-[#E6F7F7]/50 text-[#0B253B] font-label font-semibold disabled:opacity-40">
                              AI thay thế (1 Cr)
                            </button>
                            <button type="button" disabled={act.locked} onClick={() => handleDeleteAct(act.id)} className="px-2.5 py-1 rounded-full border border-error/40 text-error font-label font-semibold disabled:opacity-40 ml-auto">
                              Xóa
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Sticky Live Map Panel */}
              <aside className={`lg:col-span-5 lg:sticky lg:top-20 rounded-[22px] border border-[#E2E8F0] bg-white overflow-hidden shadow-xs flex flex-col ${mobileView === 'timeline' ? 'hidden lg:flex' : 'flex'}`}>
                <div className="px-4 py-3.5 border-b border-[#E2E8F0] bg-[#F8F7F3] flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-label uppercase tracking-wider text-[#007F7B] font-semibold">
                      Bản đồ ngày {activeDay.dayNumber}
                    </p>
                    <p className="text-xs font-bold text-[#102F43] truncate">{mapQuery}</p>
                  </div>
                  <a
                    href={mapSearchUrl(`${mapQuery}, ${trip.destination || 'Việt Nam'}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#0B253B] text-white text-[11px] font-label font-semibold shrink-0"
                  >
                    <span>Google Maps ↗</span>
                  </a>
                </div>
                <iframe
                  title={`Bản đồ ${mapQuery}`}
                  src={embedSrc}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-[380px] lg:h-[460px] border-0 bg-[#E6F7F7]/30"
                />
                <p className="px-4 py-2.5 text-[11px] text-[#64748B] bg-white border-t border-[#E2E8F0]">
                  Nhấn vào từng hoạt động bên trái để cập nhật vị trí trên bản đồ.
                </p>
              </aside>
            </div>
          </section>
        );
      })()}

      {/* TAB: NOTES & TASKS (UI-607) */}
      {tab === 'notes' && (
        <TripNotesTasksTab
          tripId={trip.id}
          canEdit={canEdit}
          collaborators={collaborators}
          tasks={tasks}
          notes={notes}
          onRefresh={loadUtilities}
        />
      )}

      {/* TAB: BUDGET */}
      {tab === 'budget' && (
        <section className="rounded-[22px] border border-[#E2E8F0] bg-white p-6 shadow-xs flex flex-col gap-5 tm-tab-panel">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-[#F8F7F3] border border-[#E2E8F0] p-4">
              <span className="text-xs text-[#64748B]">Ngân sách kế hoạch</span>
              <p className="font-headline text-2xl font-extrabold text-[#102F43] tm-num mt-1">{money(trip.plannedBudgetVnd)}</p>
            </div>
            <div className="rounded-2xl bg-[#F8F7F3] border border-[#E2E8F0] p-4">
              <span className="text-xs text-[#64748B]">Tổng dự toán hoạt động</span>
              <p className="font-headline text-2xl font-extrabold text-[#007F7B] tm-num mt-1">{money(data.totalActivitiesCostVnd)}</p>
            </div>
            <div className="rounded-2xl bg-[#F8F7F3] border border-[#E2E8F0] p-4">
              <span className="text-xs text-[#64748B]">Còn lại dự kiến</span>
              <p className={`font-headline text-2xl font-extrabold tm-num mt-1 ${data.remainingBudgetVnd < 0 ? 'text-error' : 'text-[#007F7B]'}`}>
                {money(data.remainingBudgetVnd)}
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-2.5 text-xs">
            {Object.entries(data.categoryBreakdown || {}).map(([cat, amt]) => {
              const pct = data.totalActivitiesCostVnd > 0 ? Math.round((amt * 100) / data.totalActivitiesCostVnd) : 0;
              return (
                <div key={cat} className="flex flex-col gap-1">
                  <div className="flex justify-between">
                    <span className="font-semibold text-[#102F43]">{cat}</span>
                    <span className="font-bold tm-num text-[#102F43]">{money(amt)} ({pct}%)</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#F8F7F3] overflow-hidden">
                    <div className="h-full rounded-full bg-[#007F7B]" style={{ width: `${Math.min(100, pct)}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB: MEMBERS & COLLABORATION (UI-606) */}
      {tab === 'members' && (
        <section className="flex flex-col gap-5 tm-tab-panel">
          <div className="rounded-[22px] border border-[#E2E8F0] bg-white p-6 shadow-xs flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
              <div>
                <span className="text-[11px] font-label font-semibold uppercase tracking-[0.14em] text-[#007F7B]">
                  Phân quyền cộng tác
                </span>
                <h2 className="font-headline text-lg font-bold text-[#102F43]">Thành viên chuyến đi ({collaborators.length})</h2>
              </div>
              {!isOwner && (
                <button
                  type="button"
                  onClick={async () => {
                    await leaveTrip(trip.id);
                    router.push('/app/trips');
                  }}
                  className="px-4 py-2 rounded-full border border-error text-error text-xs font-label font-semibold"
                >
                  Rời chuyến đi
                </button>
              )}
            </div>

            <div className="flex flex-col gap-2.5">
              {collaborators.map(c => (
                <div key={c.userId} className="rounded-2xl border border-[#E2E8F0] bg-[#F8F7F3]/60 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-full bg-[#0B253B] text-white font-bold text-xs flex items-center justify-center shrink-0">
                      {initialsOf(c.fullName)}
                    </span>
                    <div>
                      <strong className="font-headline text-sm text-[#102F43] block">{c.fullName}</strong>
                      {isOwner && c.email && <span className="text-[11px] text-[#64748B]">{c.email}</span>}
                    </div>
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
                          className="rounded-full border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#102F43]"
                        >
                          <option value="EDITOR">Người chỉnh sửa</option>
                          <option value="VIEWER">Người xem</option>
                        </select>
                        <button
                          type="button"
                          onClick={async () => {
                            await removeCollaborator(trip.id, c.id);
                            loadAll();
                          }}
                          className="px-3 py-1.5 rounded-full border border-error/40 text-error hover:bg-error-container font-label font-semibold"
                        >
                          Xóa
                        </button>
                      </>
                    ) : (
                      <span className="px-3 py-1 rounded-full bg-[#E6F7F7] text-[#0B253B] font-label font-semibold">
                        {ROLE_LABELS[c.role] || c.role}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {isOwner && (
            <div className="rounded-[22px] border border-[#E2E8F0] bg-white p-6 shadow-xs flex flex-col gap-4">
              <h3 className="font-headline text-base font-bold text-[#102F43]">Mời thành viên mới (0 Credit)</h3>
              <form
                onSubmit={async e => {
                  e.preventDefault();
                  setError('');
                  try {
                    const created = await createInvitation(trip.id, {
                      targetEmail: inviteEmail.trim() || null,
                      intendedRole: inviteRole,
                      expiresInDays: 7,
                      linkMemberId: inviteLinkMemberId ? Number(inviteLinkMemberId) : null,
                    });
                    setLastInviteToken(created.inviteToken);
                    setInviteEmail('');
                    setInviteLinkMemberId('');
                    loadAll();
                  } catch (err) {
                    setError(errorText(err));
                  }
                }}
                className="flex flex-wrap gap-2.5 text-xs"
              >
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={e => setInviteEmail(e.target.value)}
                  placeholder="Email người nhận (hoặc để trống để tạo mã mời chung)"
                  className="flex-1 min-w-[220px] rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2.5 text-sm"
                />
                <select value={inviteRole} onChange={e => setInviteRole(e.target.value)} className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2.5 text-xs font-semibold">
                  <option value="EDITOR">Người chỉnh sửa</option>
                  <option value="VIEWER">Người xem</option>
                </select>
                {guestSplitMembers.length > 0 && (
                  <select
                    value={inviteLinkMemberId}
                    onChange={e => setInviteLinkMemberId(e.target.value)}
                    aria-label="Gán vào thành viên đã có"
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2.5 text-xs font-semibold"
                  >
                    <option value="">Tạo hồ sơ chia tiền mới</option>
                    {guestSplitMembers.map(gm => (
                      <option key={gm.memberId} value={gm.memberId}>
                        Gán vào: {gm.memberName} (Khách)
                      </option>
                    ))}
                  </select>
                )}
                <button type="submit" className="px-5 py-2.5 rounded-full bg-[#0B253B] hover:bg-[#007F7B] text-white font-label font-semibold">
                  Tạo mã mời
                </button>
              </form>

              {lastInviteToken && (
                <div className="rounded-2xl border border-[#007F7B]/30 bg-[#E6F7F7]/45 p-4 text-xs flex flex-col gap-1.5">
                  <strong className="text-[#0B253B]">Mã lời mời (chỉ hiển thị 1 lần):</strong>
                  <code className="break-all bg-white p-2.5 rounded-xl border border-[#E2E8F0] text-[#102F43]">{lastInviteToken}</code>
                </div>
              )}

              {invitations.length > 0 && (
                <div className="flex flex-col gap-2 pt-3 border-t border-[#E2E8F0] text-xs">
                  <span className="font-label font-semibold text-[#64748B]">Lời mời đã gửi</span>
                  {invitations.map(inv => (
                    <div key={inv.invitationId} className="flex items-center justify-between py-1.5 px-3 rounded-xl bg-[#F8F7F3]">
                      <span>
                        {inv.targetEmail || 'Mời qua mã'} • <strong>{ROLE_LABELS[inv.intendedRole] || inv.intendedRole}</strong> • {inv.status}
                      </span>
                      {inv.status === 'PENDING' && (
                        <button
                          type="button"
                          onClick={async () => {
                            await revokeInvitation(trip.id, inv.invitationId);
                            loadAll();
                          }}
                          className="text-error hover:underline font-label font-semibold"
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

      {/* TAB: SHARING & EXPORT (UI-608) */}
      {tab === 'share' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 tm-tab-panel">
          <div className="lg:col-span-7 rounded-[22px] border border-[#E2E8F0] bg-white p-6 shadow-xs flex flex-col gap-4 text-sm">
            <div>
              <span className="text-[11px] font-label font-semibold uppercase tracking-[0.14em] text-[#007F7B]">
                Quyền riêng tư & Chia sẻ
              </span>
              <h2 className="font-headline text-lg font-bold text-[#102F43] mt-0.5">Chia sẻ lịch trình chỉ đọc</h2>
              <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                Liên kết chia sẻ chỉ hiển thị tên chuyến đi, ngày đi và lịch trình công khai — tuyệt đối không công khai ngân sách cá nhân, công nợ, mã đặt phòng, email hay ghi chú riêng tư.
              </p>
            </div>

            {isOwner ? (
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={async () => {
                    const res = await createShareLink(trip.id);
                    setShareToken(res.shareToken);
                    setBanner('Đã tạo liên kết chia sẻ chỉ đọc.');
                    loadAll();
                  }}
                  className="px-5 py-2.5 rounded-full bg-[#0B253B] hover:bg-[#007F7B] text-white text-xs font-label font-semibold transition-colors"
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
                    className="px-4 py-2.5 rounded-full border border-error text-error text-xs font-label font-semibold"
                  >
                    Thu hồi liên kết (Riêng tư)
                  </button>
                )}
              </div>
            ) : (
              <p className="text-xs text-[#64748B]">Chỉ Chủ sở hữu chuyến đi mới có quyền bật hoặc thu hồi liên kết chia sẻ.</p>
            )}

            {shareToken && (
              <div className="rounded-2xl border border-[#007F7B]/30 bg-[#E6F7F7]/45 p-4 text-xs flex flex-col gap-2">
                <strong className="text-[#0B253B]">Đường dẫn chia sẻ chỉ đọc:</strong>
                <div className="flex flex-wrap items-center gap-2">
                  <Link href={`/share/${shareToken}`} className="text-[#007F7B] font-semibold underline break-all flex-1">
                    /share/{shareToken}
                  </Link>
                  <button
                    type="button"
                    onClick={handleCopyShareUrl}
                    className="px-3.5 py-1.5 rounded-full bg-[#0B253B] text-white font-label font-semibold shrink-0"
                  >
                    {copiedShare ? '✓ Đã sao chép' : 'Sao chép liên kết'}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 rounded-[22px] border border-[#E2E8F0] bg-white p-6 shadow-xs flex flex-col gap-4">
            <div>
              <span className="text-[11px] font-label font-semibold uppercase tracking-[0.14em] text-[#007F7B]">
                Xuất lịch trình
              </span>
              <h3 className="font-headline text-lg font-bold text-[#102F43] mt-0.5">Xem trước & In PDF</h3>
              <p className="text-xs text-[#64748B] mt-1">
                Tạo bản tóm tắt lịch trình gọn gàng để in hoặc lưu PDF cho cả nhóm (không bao gồm ghi chú riêng tư).
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleLoadExport}
                className="px-4 py-2 rounded-full border border-[#007F7B] bg-[#E6F7F7]/50 text-[#0B253B] text-xs font-label font-semibold hover:bg-[#E6F7F7]"
              >
                Tạo bản xem trước
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-full bg-[#0B253B] text-white text-xs font-label font-semibold"
              >
                In / Lưu PDF
              </button>
            </div>
            {exportPreview && (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] p-3.5 text-xs text-[#102F43] max-h-48 overflow-y-auto tm-scroll-thin">
                <strong className="block mb-1">{exportPreview.title || trip.title}</strong>
                <p className="text-[#64748B] tm-num">
                  {exportPreview.destination || trip.destination} • {viDate(trip.startDate)} → {viDate(trip.endDate)}
                </p>
                <p className="text-[#64748B] mt-1">
                  Số ngày: {days.length} • Hoạt động công khai đã sẵn sàng in.
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* TAB: SETTINGS (OWNER ONLY) */}
      {tab === 'settings' && isOwner && (
        <section className="rounded-[22px] border border-[#E2E8F0] bg-white p-6 shadow-xs flex flex-col gap-4 text-sm tm-tab-panel">
          <h2 className="font-headline text-lg font-bold text-[#102F43]">Cài đặt chuyến đi</h2>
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
            className="flex flex-col gap-3.5 max-w-xl"
          >
            <label className="flex flex-col gap-1 text-xs">
              <span className="font-label font-semibold text-[#102F43]">Tên chuyến đi</span>
              <input value={metaForm.title} onChange={e => setMetaForm(m => ({ ...m, title: e.target.value }))} className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2.5 text-sm" />
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="font-label font-semibold text-[#102F43]">Mô tả</span>
              <textarea rows={2} value={metaForm.description} onChange={e => setMetaForm(m => ({ ...m, description: e.target.value }))} className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2.5 text-sm" />
            </label>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="flex flex-col gap-1">
                <span className="font-label font-semibold text-[#102F43]">Ngân sách kế hoạch (VND)</span>
                <input type="number" min={0} value={metaForm.plannedBudgetVnd} onChange={e => setMetaForm(m => ({ ...m, plannedBudgetVnd: e.target.value }))} className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2.5 tm-num text-sm" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label font-semibold text-[#102F43]">Trạng thái</span>
                <select value={metaForm.status} onChange={e => setMetaForm(m => ({ ...m, status: e.target.value }))} className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2.5 text-sm">
                  {Object.entries(STATUS_LABELS).map(([k, lbl]) => (
                    <option key={k} value={k}>{lbl}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="flex flex-wrap gap-2.5 pt-2">
              <button type="submit" className="px-5 py-2.5 rounded-full bg-[#0B253B] hover:bg-[#007F7B] text-white text-xs font-label font-semibold">
                Lưu cài đặt
              </button>
              <button
                type="button"
                onClick={async () => {
                  await archiveTrip(trip.id);
                  router.push('/app/trips');
                }}
                className="px-4 py-2.5 rounded-full border border-[#E2E8F0] text-xs font-label font-semibold text-[#102F43]"
              >
                Lưu trữ
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!window.confirm('Xóa vĩnh viễn chuyến đi này?')) return;
                  await deleteTrip(trip.id);
                  router.push('/app/trips');
                }}
                className="px-4 py-2.5 rounded-full border border-error text-error text-xs font-label font-semibold ml-auto"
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
      <WorkspaceLayout title="Không gian chuyến đi">
        <TripWorkspaceContent tripId={params.tripId} />
      </WorkspaceLayout>
    </ProtectedRoute>
  );
}
