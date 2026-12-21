'use client';
import { useState } from 'react';
import { errorText, money, viDate } from '@/lib/api';
import { findVerifiedActivityImage } from '@/lib/travel-images';
import TravelImage from '@/components/ui/TravelImage';
import {
  addItineraryActivity,
  applyActivitySuggestion,
  applyDayRegeneration,
  applyNaturalLanguageAdjustment,
  deleteItineraryActivity,
  listItineraryVersions,
  mixAndMatchActivity,
  proposeActivityReplacement,
  proposeDayRegeneration,
  proposeNaturalLanguageAdjustment,
  reorderItineraryActivity,
  restoreItineraryVersion,
  updateItineraryActivity,
} from '@/services/ai-planner.service';
import dynamic from 'next/dynamic';
const AiItineraryMap = dynamic(() => import('./AiItineraryMap'), {
  ssr: false,
  loading: () => (
    <div
      className="h-[300px] w-full rounded-2xl border border-[#E2E8F0] bg-[#F8F7F3] animate-pulse"
      aria-label="Đang tải bản đồ…"
    />
  ),
});
import ActivityEditorModal from './ActivityEditorModal';
import {
  NaturalLanguageAdjustDialog,
  RegenerateDayDialog,
  ReplaceActivityDialog,
} from './AiCustomizationDialogs';
import MixAndMatchModal from './MixAndMatchModal';
import VersionHistoryDrawer from './VersionHistoryDrawer';
import ApplyToTripModal from './ApplyToTripModal';

const COST_BASIS_LABELS = {
  PER_PERSON: 'Theo người',
  PER_GROUP: 'Theo nhóm',
  PER_ROOM: 'Theo phòng',
  PER_NIGHT: 'Theo đêm',
  FIXED: 'Cố định',
};

const CATEGORY_COLORS = {
  'Tham quan': 'bg-primary-container text-primary',
  'Ăn uống': 'bg-amber-100 text-amber-800',
  'Di chuyển': 'bg-sky-100 text-sky-800',
  'Nghỉ ngơi': 'bg-emerald-100 text-emerald-800',
  'Lưu trú': 'bg-indigo-100 text-indigo-800',
  'Mua sắm': 'bg-pink-100 text-pink-800',
  'Giải trí': 'bg-purple-100 text-purple-800',
  'Hoạt động ngoài trời': 'bg-teal-100 text-teal-800',
  'Hoạt động văn hóa': 'bg-orange-100 text-orange-800',
  'Hoạt động khác': 'bg-slate-100 text-slate-700',
};

function verificationBadge(status) {
  if (status === 'VERIFIED') {
    return { label: 'Đã xác minh', cls: 'bg-success-container text-success' };
  }
  if (status === 'NEEDS_CHECK') {
    return { label: 'Cần kiểm tra thực tế', cls: 'bg-warning-container text-on-warning-container' };
  }
  return { label: 'Gợi ý AI • Chưa xác minh', cls: 'bg-background border border-border text-on-surface-muted' };
}

const DONUT_COLORS = ['#103D35', '#087F73', '#C5A46D', '#2A9D8F', '#457B9D', '#E9C46A', '#E76F51', '#64748B', '#94A3B8'];

function BudgetDonutChart({ entries, total }) {
  const positive = entries.filter(([, amt]) => Number(amt) > 0);
  if (positive.length === 0 || total <= 0) {
    return (
      <div className="h-44 flex items-center justify-center text-xs text-[#64748B] bg-[#F8F7F3] rounded-2xl border border-[#E2E8F0]">
        Chưa có dữ liệu phân bổ ngân sách
      </div>
    );
  }
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const segments = positive.reduce((acc, [label, amount], idx) => {
    const prevOffset = acc.length > 0 ? acc[acc.length - 1].nextOffset : 0;
    const ratio = Number(amount) / total;
    const dash = ratio * circumference;
    acc.push({
      label,
      amount: Number(amount),
      pct: Math.round(ratio * 100),
      color: DONUT_COLORS[idx % DONUT_COLORS.length],
      dash,
      offset: prevOffset,
      nextOffset: prevOffset + dash,
    });
    return acc;
  }, []);

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative w-40 h-40 shrink-0">
        <svg viewBox="0 0 144 144" className="w-full h-full -rotate-90" role="img" aria-label="Biểu đồ phân bổ ngân sách dự kiến">
          <circle cx="72" cy="72" r={radius} fill="none" stroke="#E2E8F0" strokeWidth="18" />
          {segments.map(seg => (
            <circle
              key={seg.label}
              cx="72"
              cy="72"
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth="18"
              strokeDasharray={`${seg.dash} ${circumference - seg.dash}`}
              strokeDashoffset={-seg.offset}
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
          <span className="text-[10px] font-label uppercase text-[#64748B]">Dự toán</span>
          <span className="tm-num text-xs font-extrabold text-[#142D29] leading-tight mt-0.5">
            {money(total)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 flex-1 w-full">
        {segments.map(seg => (
          <div key={seg.label} className="flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-2 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: seg.color }} />
              <span className="text-[#142D29] truncate">{seg.label}</span>
            </span>
            <span className="tm-num font-semibold text-[#64748B] shrink-0">{seg.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AiItineraryView({
  itinerary,
  generation = null,
  onItineraryUpdated,
  onQuotaChanged,
  onBackToOptions,
  onEditPreferences,
}) {
  const [activeTab, setActiveTab] = useState('timeline'); // 'timeline' | 'budget' | 'map'
  const [selectedDayNum, setSelectedDayNum] = useState(1);
  const [selectedActivityId, setSelectedActivityId] = useState(null);
  const [phase04Notice, setPhase04Notice] = useState('');
  const [actionBanner, setActionBanner] = useState('');
  const [actionError, setActionError] = useState('');
  const [busyAction, setBusyAction] = useState(false);

  // Modals & Drawers
  const [editorState, setEditorState] = useState(null); // { mode: 'add'|'edit'|'duplicate', activity }
  const [replaceTarget, setReplaceTarget] = useState(null);
  const [showRegenDay, setShowRegenDay] = useState(false);
  const [showNlAdjust, setShowNlAdjust] = useState(false);
  const [showMixMatch, setShowMixMatch] = useState(false);
  const [showVersions, setShowVersions] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [versions, setVersions] = useState([]);
  const [draggedActivityId, setDraggedActivityId] = useState(null);

  function syncUpdated(nextItinerary, bannerText) {
    if (onItineraryUpdated) onItineraryUpdated(nextItinerary);
    setActionError('');
    if (bannerText) setActionBanner(bannerText);
  }

  async function handleToggleLock(act) {
    if (busyAction) return;
    setBusyAction(true);
    setActionError('');
    try {
      const updated = await updateItineraryActivity(itinerary.itineraryId, act.activityId, {
        dayNumber: activeDay.dayNumber,
        title: act.title,
        category: act.category,
        placeName: act.placeName,
        address: act.address || '',
        description: act.description || '',
        startTime: act.startTime || '09:00',
        endTime: act.endTime || '10:30',
        estimatedCost: act.estimatedCost || 0,
        transportationSuggestion: act.transportationSuggestion || '',
        preparationNotes: act.preparationNotes || '',
        locked: !act.locked,
        expectedVersion: itinerary.version,
      });
      syncUpdated(updated, !act.locked ? `Đã khóa hoạt động "${act.title}".` : `Đã mở khóa "${act.title}".`);
    } catch (e) {
      setActionError(errorText(e));
    } finally {
      setBusyAction(false);
    }
  }

  async function handleDeleteActivity(act) {
    if (busyAction) return;
    if (act.locked) {
      setActionError('Hoạt động đang được khóa. Hãy mở khóa trước khi xóa.');
      return;
    }
    setBusyAction(true);
    setActionError('');
    try {
      const updated = await deleteItineraryActivity(itinerary.itineraryId, act.activityId, itinerary.version);
      syncUpdated(updated, `Đã xóa "${act.title}" và tính lại ngân sách (0 Credit).`);
    } catch (e) {
      setActionError(errorText(e));
    } finally {
      setBusyAction(false);
    }
  }

  async function handleReorder(activityId, targetDayNumber, targetIndex) {
    if (busyAction) return;
    setBusyAction(true);
    setActionError('');
    try {
      const updated = await reorderItineraryActivity(itinerary.itineraryId, {
        activityId,
        targetDayNumber,
        targetIndex,
        expectedVersion: itinerary.version,
      });
      syncUpdated(updated, 'Đã sắp xếp lại thứ tự hoạt động (0 Credit).');
    } catch (e) {
      setActionError(errorText(e));
    } finally {
      setBusyAction(false);
    }
  }

  async function openVersionDrawer() {
    setShowVersions(true);
    try {
      const list = await listItineraryVersions(itinerary.itineraryId);
      setVersions(Array.isArray(list) ? list : []);
    } catch (e) {
      setActionError(errorText(e));
    }
  }

  async function handleUndoQuick() {
    if (busyAction || !itinerary.version || itinerary.version <= 1) return;
    setBusyAction(true);
    setActionError('');
    try {
      const updated = await restoreItineraryVersion(itinerary.itineraryId, itinerary.version - 1);
      syncUpdated(updated, `Đã hoàn tác về phiên bản v${itinerary.version - 1} (0 Credit).`);
    } catch (e) {
      setActionError(errorText(e));
    } finally {
      setBusyAction(false);
    }
  }

  const days = itinerary?.days || [];
  const activeDay = days.find(d => d.dayNumber === selectedDayNum) || days[0] || null;
  const selectedActivity = activeDay?.activities?.length
    ? activeDay.activities.find(a => a.activityId === selectedActivityId) || activeDay.activities[0]
    : null;
  const totalActivities = days.reduce((sum, d) => sum + (d.activities?.length || 0), 0);

  if (!itinerary) return null;

  const budget = itinerary.budgetBreakdown;
  const warnings = itinerary.warnings || [];
  const criticalWarnings = warnings.filter(w => w.severity === 'ERROR' || w.severity === 'WARNING');
  const maxDailyCost = Math.max(1, ...(budget?.dailyTotals || []).map(d => d.estimatedCost || 0));

  return (
    <div className="flex flex-col gap-6 tm-tab-panel">
      {/* Editorial Trip Cover Header (UI-404) */}
      <section className="rounded-[24px] border border-[#E2E8F0] bg-white overflow-hidden shadow-[0_12px_36px_-16px_rgba(16,61,53,0.14)] flex flex-col">
        <div className="relative">
          <TravelImage
            destination={itinerary.destination}
            name={itinerary.title}
            allowRegionalFallback
            hoverZoom={false}
            aspectClass="h-[220px] sm:h-[250px] w-full"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-[#103D35]/95 via-[#103D35]/60 to-[#103D35]/20" />
            <div className="absolute inset-0 p-6 sm:p-8 flex flex-col justify-between">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-white/95 text-[#103D35] font-label text-xs font-bold shadow-xs">
                    {itinerary.destination}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white tm-num text-xs font-semibold">
                    {viDate(itinerary.startDate)} → {viDate(itinerary.endDate)} ({itinerary.durationDays} ngày)
                  </span>
                  <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white text-xs font-label">
                    {itinerary.travelerCount} người • {itinerary.pace || 'Cân bằng'}
                  </span>
                  {itinerary.reusedExisting && (
                    <span className="px-3 py-1 rounded-full bg-[#DCEDE5] text-[#103D35] font-label text-xs font-semibold">
                      Đã lưu sẵn • 0 Credit
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={onBackToOptions}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white font-label text-xs font-semibold transition-colors"
                  >
                    <span className="material-symbols-outlined text-[15px]" aria-hidden="true">arrow_back</span>
                    <span>3 phương án</span>
                  </button>
                  <button
                    type="button"
                    onClick={onEditPreferences}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white font-label text-xs font-semibold transition-colors"
                  >
                    <span className="material-symbols-outlined text-[15px]" aria-hidden="true">tune</span>
                    <span>Khảo sát mới</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                <div>
                  <h2 className="font-headline text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
                    {itinerary.title}
                  </h2>
                  {itinerary.description && (
                    <p className="font-body text-xs sm:text-sm text-white/85 max-w-3xl mt-1.5 line-clamp-2">
                      {itinerary.description}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setShowApplyModal(true)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#087F73] hover:bg-[#06665D] text-white text-xs sm:text-sm font-label font-bold shadow-lg transition-all shrink-0"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">luggage</span>
                  <span>Lưu thành Chuyến đi (0 Credit)</span>
                </button>
              </div>
            </div>
          </TravelImage>
        </div>

        <div className="p-5 sm:p-6 flex flex-col gap-4">
          {/* KPI strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-2xl bg-[#F8F7F3] border border-[#E2E8F0] p-3.5">
              <p className="text-[11px] font-label uppercase tracking-wider text-[#64748B]">Tổng chi phí dự kiến</p>
              <p className={`tm-num text-lg font-extrabold mt-0.5 ${budget?.overBudget ? 'text-error' : 'text-[#087F73]'}`}>
                {money(itinerary.estimatedTotalCost)}
              </p>
            </div>
            <div className="rounded-2xl bg-[#F8F7F3] border border-[#E2E8F0] p-3.5">
              <p className="text-[11px] font-label uppercase tracking-wider text-[#64748B]">Bình quân mỗi người</p>
              <p className="tm-num text-lg font-extrabold text-[#142D29] mt-0.5">
                {money(itinerary.estimatedCostPerPerson)}
              </p>
            </div>
            <div className="rounded-2xl bg-[#F8F7F3] border border-[#E2E8F0] p-3.5">
              <p className="text-[11px] font-label uppercase tracking-wider text-[#64748B]">Số lượng hoạt động</p>
              <p className="tm-num text-lg font-extrabold text-[#142D29] mt-0.5">
                {totalActivities} hoạt động / {itinerary.durationDays} ngày
              </p>
            </div>
            <div className="rounded-2xl bg-[#F8F7F3] border border-[#E2E8F0] p-3.5">
              <p className="text-[11px] font-label uppercase tracking-wider text-[#64748B]">Kiểm tra lịch trình</p>
              <p className={`tm-num text-lg font-extrabold mt-0.5 ${criticalWarnings.length > 0 ? 'text-amber-600' : 'text-[#087F73]'}`}>
                {criticalWarnings.length === 0 ? 'Hợp lý' : `${criticalWarnings.length} lưu ý`}
              </p>
            </div>
          </div>

          {/* Sub-navigation Tabs & Version Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E2E8F0]">
            <div className="inline-flex rounded-full border border-[#E2E8F0] bg-[#F8F7F3] p-1">
              {[
                ['timeline', 'Lịch trình từng ngày', 'calendar_month'],
                ['budget', 'Dự toán ngân sách', 'pie_chart'],
                ['map', 'Bản đồ địa điểm', 'map'],
              ].map(([key, label, icon]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveTab(key)}
                  className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full font-label text-xs font-semibold transition-all ${
                    activeTab === key ? 'bg-[#103D35] text-white shadow-xs' : 'text-[#64748B] hover:text-[#142D29]'
                  }`}
                >
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">{icon}</span>
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={busyAction || !itinerary.version || itinerary.version <= 1}
                onClick={handleUndoQuick}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#E2E8F0] bg-white text-xs font-label font-semibold text-[#142D29] hover:border-[#087F73] disabled:opacity-40 transition-colors"
              >
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">undo</span>
                <span>Hoàn tác</span>
              </button>
              <button
                type="button"
                onClick={openVersionDrawer}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#E2E8F0] bg-white text-xs font-label font-semibold text-[#142D29] hover:border-[#087F73] transition-colors"
              >
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">history</span>
                <span className="tm-num">Phiên bản (v{itinerary.version || 1})</span>
              </button>
              {generation && (
                <button
                  type="button"
                  onClick={() => setShowMixMatch(true)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#E2E8F0] bg-white text-xs font-label font-semibold text-[#142D29] hover:border-[#087F73] transition-colors"
                >
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">merge_type</span>
                  <span>Kết hợp phương án (0 Cr)</span>
                </button>
              )}
            </div>
          </div>

          {actionBanner && (
            <div role="status" className="rounded-xl border border-[#087F73]/30 bg-[#DCEDE5]/60 px-4 py-2.5 text-xs text-[#103D35] font-medium flex items-center justify-between gap-2">
              <span>{actionBanner}</span>
              <button type="button" onClick={() => setActionBanner('')} className="font-bold">×</button>
            </div>
          )}
          {actionError && (
            <div role="alert" className="rounded-xl border border-error bg-error-container px-4 py-2.5 text-xs text-on-error-container flex items-center justify-between gap-2">
              <span>{actionError}</span>
              <button type="button" onClick={() => setActionError('')} className="font-bold">×</button>
            </div>
          )}
          {phase04Notice && (
            <div role="status" className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-4 py-2.5 text-xs text-[#64748B] flex items-center justify-between gap-2">
              <span>{phase04Notice}</span>
              <button type="button" onClick={() => setPhase04Notice('')} className="font-bold">×</button>
            </div>
          )}
        </div>
      </section>

      {/* Warnings Panel */}
      {criticalWarnings.length > 0 && (
        <section className="rounded-xl border border-warning bg-warning-container p-4 flex flex-col gap-2 text-on-warning-container text-sm">
          <div className="flex items-center gap-2 font-title font-semibold">
            <span className="material-symbols-outlined text-[20px]">warning</span>
            <span>Các cảnh báo cần lưu ý trước khi sử dụng lịch trình</span>
          </div>
          <ul className="flex flex-col gap-1.5 text-xs">
            {criticalWarnings.map((w, idx) => (
              <li key={idx} className="flex flex-col">
                <span>• <strong>{w.dayNumber ? `Ngày ${w.dayNumber}: ` : ''}</strong>{w.message}</span>
                {w.suggestion && <span className="opacity-85 pl-3">Gợi ý: {w.suggestion}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* TAB 1: DAY-BY-DAY TIMELINE */}
      {activeTab === 'timeline' && activeDay && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 flex flex-col gap-4">
            {/* Day Tabs */}
            <div className="flex flex-wrap gap-2">
              {days.map(d => {
                const isActive = d.dayNumber === activeDay.dayNumber;
                return (
                  <button
                    key={d.dayNumber}
                    type="button"
                    onClick={() => {
                      setSelectedDayNum(d.dayNumber);
                      setSelectedActivityId(d.activities?.[0]?.activityId || null);
                    }}
                    className={`px-3.5 py-2 rounded-lg border text-left transition-colors ${
                      isActive
                        ? 'border-primary bg-primary text-on-primary'
                        : 'border-border bg-surface text-on-surface hover:border-primary'
                    }`}
                  >
                    <div className="font-label text-xs font-semibold">Ngày {d.dayNumber}</div>
                    <div className={`text-[11px] tm-num ${isActive ? 'opacity-90' : 'text-on-surface-muted'}`}>
                      {viDate(d.date)} • {money(d.estimatedDailyCost)}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Day Summary */}
            <div className="rounded-xl border border-border bg-surface p-4 flex flex-col gap-2 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-headline text-title-lg text-on-surface">
                  Ngày {activeDay.dayNumber}: {activeDay.title}
                </h3>
                <span className="tm-num text-xs font-semibold text-primary">
                  Hoạt động trong ngày: {money(activeDay.estimatedDailyCost)}
                </span>
              </div>
              {activeDay.description && <p className="text-sm text-on-surface-muted">{activeDay.description}</p>}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-border text-xs text-on-surface-muted">
                <div><strong>Lưu trú gợi ý:</strong> {activeDay.accommodationSuggestion}</div>
                <div><strong>Di chuyển:</strong> {activeDay.transportationSummary}</div>
              </div>
              {/* Phase 03 Day-level Customization Toolbar */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setEditorState({ mode: 'add', activity: null })}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-primary text-on-primary text-xs font-label font-semibold"
                >
                  <span className="material-symbols-outlined text-[15px]">add</span>
                  <span>Thêm hoạt động (0 Cr)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowRegenDay(true)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-primary/50 bg-secondary/60 text-primary text-xs font-label font-semibold hover:bg-secondary"
                >
                  <span className="material-symbols-outlined text-[15px]">autorenew</span>
                  <span>Tạo lại ngày này (1 Cr)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowNlAdjust(true)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-border bg-background text-on-surface text-xs font-label hover:border-primary"
                >
                  <span className="material-symbols-outlined text-[15px]">auto_fix_high</span>
                  <span>Điều chỉnh bằng AI (1 Cr)</span>
                </button>
              </div>
            </div>

            {/* Activity Timeline List (Drag & Drop + Accessible Up/Down + Lock + Edit/Replace/Delete) */}
            <div className="flex flex-col gap-3">
              {(activeDay.activities || []).map((act, idx) => {
                const isSelected = selectedActivity?.activityId === act.activityId;
                const badgeCls = CATEGORY_COLORS[act.category] || CATEGORY_COLORS['Hoạt động khác'];
                const ver = verificationBadge(act.verificationStatus);
                return (
                  <div
                    key={act.activityId}
                    draggable
                    onDragStart={() => setDraggedActivityId(act.activityId)}
                    onDragOver={e => e.preventDefault()}
                    onDrop={() => {
                      if (draggedActivityId && draggedActivityId !== act.activityId) {
                        handleReorder(draggedActivityId, activeDay.dayNumber, idx);
                      }
                      setDraggedActivityId(null);
                    }}
                    onClick={() => setSelectedActivityId(act.activityId)}
                    className={`w-full text-left rounded-xl p-4 transition-all flex flex-col gap-2 cursor-pointer ${
                      isSelected
                        ? 'border-2 border-primary bg-surface shadow-md'
                        : 'border border-border bg-surface hover:border-primary/60 shadow-sm'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="tm-num text-xs font-bold text-primary bg-secondary px-2 py-0.5 rounded">
                          {act.startTime || '--:--'} – {act.endTime || '--:--'}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full font-label text-[11px] ${badgeCls}`}>
                          {act.category}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-label ${ver.cls}`}>
                          {ver.label}
                        </span>
                        {act.locked && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-label">
                            🔒 Đã khóa
                          </span>
                        )}
                      </div>
                      <span className="tm-num text-xs font-semibold text-on-surface tabular-nums">
                        {act.estimatedCost > 0 ? money(act.estimatedCost) : '0 ₫ / Đã tính chung'}
                      </span>
                    </div>

                    <div className="flex items-start gap-3">
                      {(() => {
                        const verifiedImg = findVerifiedActivityImage(act.placeName || act.title);
                        if (!verifiedImg) return null;
                        return (
                          <img
                            src={verifiedImg.localUrl}
                            alt={verifiedImg.name}
                            loading="lazy"
                            className="w-16 h-16 rounded-xl object-cover shrink-0 border border-[#E2E8F0]"
                          />
                        );
                      })()}
                      <div className="min-w-0 flex-1">
                        <h4 className="font-headline text-base font-bold text-[#142D29]">{act.title}</h4>
                        <p className="text-xs text-[#64748B] mt-0.5">
                          Địa điểm: <strong className="text-[#142D29]">{act.placeName}</strong>
                          {act.durationMinutes ? ` • ${act.durationMinutes} phút` : ''}
                          {act.travelTimeMinutes ? ` • Di chuyển ~${act.travelTimeMinutes} phút` : ''}
                        </p>
                        {act.description && <p className="text-xs sm:text-sm text-[#64748B] line-clamp-2 mt-1">{act.description}</p>}
                      </div>
                    </div>

                    {/* Activity Quick Actions Bar */}
                    <div
                      className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-border text-[11px]"
                      onClick={e => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        disabled={busyAction || idx === 0}
                        onClick={() => handleReorder(act.activityId, activeDay.dayNumber, idx - 1)}
                        aria-label="Đưa hoạt động lên"
                        className="px-2 py-1 rounded border border-border bg-background hover:border-primary disabled:opacity-40"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        disabled={busyAction || idx === activeDay.activities.length - 1}
                        onClick={() => handleReorder(act.activityId, activeDay.dayNumber, idx + 1)}
                        aria-label="Đưa hoạt động xuống"
                        className="px-2 py-1 rounded border border-border bg-background hover:border-primary disabled:opacity-40"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditorState({ mode: 'edit', activity: act })}
                        className="px-2.5 py-1 rounded border border-border bg-background hover:border-primary font-label"
                      >
                        Sửa
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditorState({ mode: 'duplicate', activity: act })}
                        className="px-2.5 py-1 rounded border border-border bg-background hover:border-primary font-label"
                      >
                        Sao chép
                      </button>
                      <button
                        type="button"
                        disabled={act.locked}
                        onClick={() => setReplaceTarget(act)}
                        className="px-2.5 py-1 rounded border border-primary/40 bg-secondary/50 text-primary font-label disabled:opacity-40"
                      >
                        AI thay thế (1 Cr)
                      </button>
                      <button
                        type="button"
                        disabled={busyAction}
                        onClick={() => handleToggleLock(act)}
                        className="px-2.5 py-1 rounded border border-border bg-background hover:border-primary font-label"
                      >
                        {act.locked ? 'Mở khóa' : 'Khóa'}
                      </button>
                      <button
                        type="button"
                        disabled={busyAction || act.locked}
                        onClick={() => handleDeleteActivity(act)}
                        className="px-2.5 py-1 rounded border border-error/40 text-error hover:bg-error-container font-label disabled:opacity-40 ml-auto"
                      >
                        Xóa
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Activity Details + Map */}
          <aside className="lg:col-span-5 flex flex-col gap-4 lg:sticky lg:top-20">
            {selectedActivity && (
              <div className="rounded-xl border border-border bg-surface p-5 flex flex-col gap-3 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-label uppercase text-primary">Chi tiết hoạt động</span>
                    <h3 className="font-headline text-title-lg text-on-surface mt-0.5">{selectedActivity.title}</h3>
                  </div>
                  <span className="tm-num text-xs font-bold text-primary shrink-0">
                    {selectedActivity.startTime} – {selectedActivity.endTime}
                  </span>
                </div>

                <p className="text-sm text-on-surface-muted">{selectedActivity.description}</p>

                <div className="grid grid-cols-2 gap-2.5 text-xs bg-background border border-border rounded-lg p-3">
                  <div>
                    <span className="text-on-surface-muted block">Địa điểm</span>
                    <strong className="text-on-surface">{selectedActivity.placeName}</strong>
                  </div>
                  <div>
                    <span className="text-on-surface-muted block">Chi phí dự kiến</span>
                    <strong className="tm-num text-primary">
                      {money(selectedActivity.estimatedCost)} ({COST_BASIS_LABELS[selectedActivity.costBasis] || 'Theo nhóm'})
                    </strong>
                  </div>
                  <div>
                    <span className="text-on-surface-muted block">Phương tiện gợi ý</span>
                    <strong className="text-on-surface">{selectedActivity.transportationSuggestion || 'Linh hoạt'}</strong>
                  </div>
                  <div>
                    <span className="text-on-surface-muted block">Trạng thái thông tin</span>
                    <strong className="text-on-surface">{verificationBadge(selectedActivity.verificationStatus).label}</strong>
                  </div>
                </div>

                {selectedActivity.recommendationReason && (
                  <div className="text-xs bg-secondary/50 rounded-lg p-3">
                    <strong className="text-primary block mb-0.5">Vì sao AI đề xuất:</strong>
                    <span className="text-on-surface">{selectedActivity.recommendationReason}</span>
                  </div>
                )}

                {selectedActivity.preparationNotes && (
                  <div className="text-xs bg-background border border-border rounded-lg p-3">
                    <strong className="text-on-surface block mb-0.5">Lưu ý chuẩn bị:</strong>
                    <span className="text-on-surface-muted">{selectedActivity.preparationNotes}</span>
                  </div>
                )}

                {selectedActivity.alternativeSuggestions?.length > 0 && (
                  <div className="text-xs">
                    <strong className="text-on-surface-muted block mb-1">Gợi ý thay thế:</strong>
                    <ul className="list-disc pl-4 text-on-surface-muted space-y-0.5">
                      {selectedActivity.alternativeSuggestions.map((alt, i) => (
                        <li key={i}>{alt}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            <AiItineraryMap activity={selectedActivity} destination={itinerary.destination} />
          </aside>
        </div>
      )}

      {/* TAB 2: BUDGET PANEL (UI-406 Real SVG Donut + Bar Chart) */}
      {activeTab === 'budget' && budget && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 tm-tab-panel">
          <div className="lg:col-span-7 rounded-[22px] border border-[#E2E8F0] bg-white p-6 flex flex-col gap-5 shadow-[0_8px_28px_-14px_rgba(16,61,53,0.08)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#C5A46D]">
                  Phân tích chi phí thực tế
                </span>
                <h3 className="font-headline text-lg font-bold text-[#142D29]">Phân bổ dự toán theo danh mục</h3>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#F8F7F3] border border-[#E2E8F0] text-[11px] font-label text-[#64748B]">
                Giá chỉ là dự toán tham khảo (VND)
              </span>
            </div>

            {budget.overBudget && (
              <div className="rounded-xl border border-error/40 bg-error-container p-3.5 text-xs text-on-error-container">
                Tổng dự toán ({money(budget.estimatedTotalCost)}) vượt ngân sách mục tiêu ({money(budget.requestedBudget)}) khoảng{' '}
                <strong className="tm-num">{money(budget.estimatedTotalCost - budget.requestedBudget)}</strong>.
              </div>
            )}

            <BudgetDonutChart
              entries={Object.entries(budget.categoryBreakdown || {})}
              total={Number(budget.estimatedTotalCost || 0)}
            />

            <div className="flex flex-col gap-2.5 pt-3 border-t border-[#E2E8F0]">
              {Object.entries(budget.categoryBreakdown || {}).map(([label, amount], idx) => {
                const pct = budget.estimatedTotalCost > 0 ? Math.round((amount * 100) / budget.estimatedTotalCost) : 0;
                return (
                  <div key={label} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#142D29] font-medium">{label}</span>
                      <span className="tm-num text-[#142D29] font-semibold">
                        {money(amount)} <span className="text-[#64748B] font-normal">({pct}%)</span>
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#F8F7F3] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.min(100, pct)}%`,
                          backgroundColor: DONUT_COLORS[idx % DONUT_COLORS.length],
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-5">
            <div className="rounded-[22px] border border-[#E2E8F0] bg-white p-6 flex flex-col gap-3 shadow-[0_8px_28px_-14px_rgba(16,61,53,0.08)]">
              <h3 className="font-headline text-lg font-bold text-[#142D29]">Tổng hợp ngân sách</h3>
              <dl className="flex flex-col gap-2.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[#64748B]">Ngân sách yêu cầu</dt>
                  <dd className="tm-num font-semibold text-[#142D29]">{budget.requestedBudget > 0 ? money(budget.requestedBudget) : 'Linh hoạt'}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#64748B]">Tổng chi phí dự kiến</dt>
                  <dd className="tm-num font-extrabold text-[#087F73]">{money(budget.estimatedTotalCost)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#64748B]">Chi phí mỗi người</dt>
                  <dd className="tm-num font-semibold text-[#142D29]">{money(budget.estimatedCostPerPerson)}</dd>
                </div>
                {budget.requestedBudget > 0 && (
                  <>
                    <div className="flex justify-between pt-2.5 border-t border-[#E2E8F0]">
                      <dt className="text-[#64748B]">Ngân sách còn lại</dt>
                      <dd className={`tm-num font-extrabold ${budget.remainingBudget < 0 ? 'text-error' : 'text-[#087F73]'}`}>
                        {money(budget.remainingBudget)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#64748B]">Tỷ lệ sử dụng</dt>
                      <dd className="tm-num font-bold text-[#142D29]">{budget.budgetUsagePercent}%</dd>
                    </div>
                  </>
                )}
              </dl>
            </div>

            <div className="rounded-[22px] border border-[#E2E8F0] bg-white p-6 flex flex-col gap-3 shadow-[0_8px_28px_-14px_rgba(16,61,53,0.08)]">
              <h3 className="font-headline text-lg font-bold text-[#142D29]">Chi phí theo ngày</h3>
              <div className="flex flex-col gap-3">
                {(budget.dailyTotals || []).map(item => {
                  const pct = Math.round(((item.estimatedCost || 0) * 100) / maxDailyCost);
                  return (
                    <div key={item.dayNumber} className="flex flex-col gap-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="font-semibold text-[#142D29]">Ngày {item.dayNumber} <span className="font-normal text-[#64748B]">({viDate(item.date)})</span></span>
                        <span className="tm-num font-bold text-[#087F73]">{money(item.estimatedCost)}</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-[#F8F7F3] overflow-hidden">
                        <div className="h-full rounded-full bg-[#C5A46D] transition-all duration-500" style={{ width: `${Math.min(100, pct)}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
              {budget.costBasisNotes?.length > 0 && (
                <ul className="pt-3 border-t border-[#E2E8F0] text-[11px] text-[#64748B] space-y-1">
                  {budget.costBasisNotes.map((n, i) => (
                    <li key={i}>• {n}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: FULL MAP VIEW */}
      {activeTab === 'map' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 rounded-xl border border-border bg-surface p-4 flex flex-col gap-2 max-h-[460px] overflow-y-auto">
            <h3 className="font-title text-sm text-on-surface mb-1">Chọn hoạt động để xem vị trí</h3>
            {days.map(d => (
              <div key={d.dayNumber} className="flex flex-col gap-1.5 mb-2">
                <p className="text-[11px] font-label uppercase text-primary">Ngày {d.dayNumber} • {viDate(d.date)}</p>
                {(d.activities || []).map(act => (
                  <button
                    key={act.activityId}
                    type="button"
                    onClick={() => {
                      setSelectedDayNum(d.dayNumber);
                      setSelectedActivityId(act.activityId);
                    }}
                    className={`p-2.5 rounded-lg border text-left text-xs transition-colors ${
                      selectedActivity?.activityId === act.activityId
                        ? 'border-primary bg-secondary/60'
                        : 'border-border bg-background hover:border-primary'
                    }`}
                  >
                    <div className="font-semibold text-on-surface">{act.placeName || act.title}</div>
                    <div className="text-[11px] text-on-surface-muted">{act.startTime} – {act.endTime} • {act.category}</div>
                  </button>
                ))}
              </div>
            ))}
          </div>
          <div className="lg:col-span-7">
            <AiItineraryMap activity={selectedActivity} destination={itinerary.destination} />
          </div>
        </section>
      )}

      {/* General Info Warnings Footer */}
      {warnings.filter(w => w.severity === 'INFO').length > 0 && (
        <section className="rounded-xl border border-border bg-surface p-4 text-xs text-on-surface-muted flex flex-col gap-1">
          <strong className="text-on-surface">Thông tin minh bạch về dữ liệu AI:</strong>
          {warnings
            .filter(w => w.severity === 'INFO')
            .map((w, i) => (
              <p key={i}>• {w.message}</p>
            ))}
        </section>
      )}

      {/* PHASE 03 MODALS & DRAWERS */}
      {editorState && activeDay && (
        <ActivityEditorModal
          mode={editorState.mode}
          initialDayNumber={activeDay.dayNumber}
          totalDays={days.length}
          activity={editorState.activity}
          onClose={() => setEditorState(null)}
          onSave={async payload => {
            const withVer = { ...payload, expectedVersion: itinerary.version };
            const updated =
              editorState.mode === 'edit' && editorState.activity
                ? await updateItineraryActivity(itinerary.itineraryId, editorState.activity.activityId, withVer)
                : await addItineraryActivity(itinerary.itineraryId, withVer);
            syncUpdated(updated, 'Đã lưu thay đổi thủ công và cập nhật lại ngân sách (0 Credit).');
          }}
        />
      )}

      {replaceTarget && (
        <ReplaceActivityDialog
          activity={replaceTarget}
          onClose={() => setReplaceTarget(null)}
          onPropose={async payload => {
            const res = await proposeActivityReplacement(itinerary.itineraryId, replaceTarget.activityId, payload);
            if (onQuotaChanged) onQuotaChanged();
            return res;
          }}
          onApply={async ({ proposalId, suggestionId }) => {
            const updated = await applyActivitySuggestion(itinerary.itineraryId, replaceTarget.activityId, {
              proposalId,
              suggestionId,
              expectedVersion: itinerary.version,
            });
            syncUpdated(updated, 'Đã áp dụng hoạt động thay thế từ AI (0 Credit).');
          }}
        />
      )}

      {showRegenDay && activeDay && (
        <RegenerateDayDialog
          day={activeDay}
          onClose={() => setShowRegenDay(false)}
          onPropose={async payload => {
            const res = await proposeDayRegeneration(itinerary.itineraryId, activeDay.dayNumber, payload);
            if (onQuotaChanged) onQuotaChanged();
            return res;
          }}
          onApply={async ({ proposalId }) => {
            const updated = await applyDayRegeneration(itinerary.itineraryId, activeDay.dayNumber, {
              proposalId,
              expectedVersion: itinerary.version,
            });
            syncUpdated(updated, `Đã áp dụng lịch trình mới cho Ngày ${activeDay.dayNumber} (0 Credit).`);
          }}
        />
      )}

      {showNlAdjust && activeDay && (
        <NaturalLanguageAdjustDialog
          dayNumber={activeDay.dayNumber}
          onClose={() => setShowNlAdjust(false)}
          onPropose={async payload => {
            const res = await proposeNaturalLanguageAdjustment(itinerary.itineraryId, payload);
            if (onQuotaChanged) onQuotaChanged();
            return res;
          }}
          onApply={async proposalId => {
            const updated = await applyNaturalLanguageAdjustment(itinerary.itineraryId, proposalId, itinerary.version);
            syncUpdated(updated, 'Đã áp dụng điều chỉnh AI vào lịch trình (0 Credit).');
          }}
        />
      )}

      {showMixMatch && generation && (
        <MixAndMatchModal
          generation={generation}
          totalDays={days.length}
          defaultDay={activeDay?.dayNumber || 1}
          onClose={() => setShowMixMatch(false)}
          onImport={async payload => {
            const updated = await mixAndMatchActivity(itinerary.itineraryId, {
              ...payload,
              expectedVersion: itinerary.version,
            });
            syncUpdated(updated, 'Đã kết hợp hoạt động từ phương án khác vào lịch trình (0 Credit).');
          }}
        />
      )}

      {showVersions && (
        <VersionHistoryDrawer
          versions={versions}
          currentVersion={itinerary.version || 1}
          restoring={busyAction}
          onClose={() => setShowVersions(false)}
          onRestore={async versionNumber => {
            setBusyAction(true);
            try {
              const updated = await restoreItineraryVersion(itinerary.itineraryId, versionNumber);
              syncUpdated(updated, `Đã khôi phục lịch trình về phiên bản v${versionNumber} (0 Credit).`);
              setShowVersions(false);
            } catch (e) {
              setActionError(errorText(e));
            } finally {
              setBusyAction(false);
            }
          }}
        />
      )}

      {showApplyModal && (
        <ApplyToTripModal itinerary={itinerary} onClose={() => setShowApplyModal(false)} />
      )}
    </div>
  );
}
