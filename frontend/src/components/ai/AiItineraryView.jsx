'use client';
import { useState } from 'react';
import { errorText, money, viDate } from '@/lib/api';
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
import AiItineraryMap from './AiItineraryMap';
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
    <div className="flex flex-col gap-6">
      {/* Result Header */}
      <section className="rounded-xl border border-border bg-surface p-gutter-lg shadow-sm flex flex-col gap-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-primary font-label text-xs">
                {itinerary.destination}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-mono text-xs">
                {viDate(itinerary.startDate)} → {viDate(itinerary.endDate)} ({itinerary.durationDays} ngày)
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-background border border-border font-label text-xs text-on-surface-muted">
                {itinerary.travelerCount} người • {itinerary.pace || 'Cân bằng'}
              </span>
              {itinerary.travelStyle && (
                <span className="px-2.5 py-0.5 rounded-full bg-background border border-border font-label text-xs text-on-surface-muted">
                  {itinerary.travelStyle}
                </span>
              )}
              {itinerary.reusedExisting && (
                <span className="px-2.5 py-0.5 rounded-full bg-success-container text-success font-label text-xs">
                  Đã lưu DB • 0 Credit
                </span>
              )}
            </div>
            <h2 className="font-headline text-headline-sm text-on-surface">{itinerary.title}</h2>
            {itinerary.description && (
              <p className="font-body text-body-md text-on-surface-muted max-w-3xl">{itinerary.description}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onBackToOptions}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-border bg-surface text-on-surface hover:border-primary font-label text-xs"
            >
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              <span>Xem lại 3 phương án</span>
            </button>
            <button
              type="button"
              onClick={onEditPreferences}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-border bg-surface text-on-surface hover:border-primary font-label text-xs"
            >
              <span className="material-symbols-outlined text-[16px]">tune</span>
              <span>Khảo sát mới</span>
            </button>
          </div>
        </div>

        {/* KPI strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-border">
          <div className="rounded-lg bg-background border border-border p-3">
            <p className="text-[11px] font-label uppercase text-on-surface-muted">Tổng chi phí dự kiến</p>
            <p className={`font-mono text-title-md font-bold tabular-nums mt-0.5 ${budget?.overBudget ? 'text-error' : 'text-primary'}`}>
              {money(itinerary.estimatedTotalCost)}
            </p>
          </div>
          <div className="rounded-lg bg-background border border-border p-3">
            <p className="text-[11px] font-label uppercase text-on-surface-muted">Bình quân mỗi người</p>
            <p className="font-mono text-title-md font-bold text-on-surface tabular-nums mt-0.5">
              {money(itinerary.estimatedCostPerPerson)}
            </p>
          </div>
          <div className="rounded-lg bg-background border border-border p-3">
            <p className="text-[11px] font-label uppercase text-on-surface-muted">Số lượng hoạt động</p>
            <p className="font-mono text-title-md font-bold text-on-surface tabular-nums mt-0.5">
              {totalActivities} hoạt động / {itinerary.durationDays} ngày
            </p>
          </div>
          <div className="rounded-lg bg-background border border-border p-3">
            <p className="text-[11px] font-label uppercase text-on-surface-muted">Cảnh báo kiểm tra</p>
            <p className={`font-mono text-title-md font-bold tabular-nums mt-0.5 ${criticalWarnings.length > 0 ? 'text-warning' : 'text-success'}`}>
              {criticalWarnings.length} lưu ý • {warnings.length} tổng
            </p>
          </div>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="inline-flex rounded-lg border border-border bg-background p-1">
            {[
              ['timeline', 'Lịch trình từng ngày', 'calendar_month'],
              ['budget', 'Dự toán ngân sách', 'account_balance_wallet'],
              ['map', 'Bản đồ địa điểm', 'map'],
            ].map(([key, label, icon]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md font-label text-xs transition-colors ${
                  activeTab === key ? 'bg-primary text-on-primary' : 'text-on-surface-muted hover:text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">{icon}</span>
                <span>{label}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busyAction || !itinerary.version || itinerary.version <= 1}
              onClick={handleUndoQuick}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-border bg-surface text-xs font-label text-on-surface hover:border-primary disabled:opacity-40"
            >
              <span className="material-symbols-outlined text-[15px]">undo</span>
              <span>Hoàn tác</span>
            </button>
            <button
              type="button"
              onClick={openVersionDrawer}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-border bg-surface text-xs font-label text-on-surface hover:border-primary"
            >
              <span className="material-symbols-outlined text-[15px]">history</span>
              <span>Lịch sử (v{itinerary.version || 1})</span>
            </button>
            {generation && (
              <button
                type="button"
                onClick={() => setShowMixMatch(true)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-border bg-surface text-xs font-label text-on-surface hover:border-primary"
              >
                <span className="material-symbols-outlined text-[15px]">merge_type</span>
                <span>Kết hợp phương án (0 Cr)</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowApplyModal(true)}
              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-md bg-primary text-on-primary text-xs font-label font-semibold hover:opacity-95"
            >
              <span className="material-symbols-outlined text-[15px]">luggage</span>
              <span>Áp dụng thành Chuyến đi (0 Cr)</span>
            </button>
          </div>
        </div>

        {actionBanner && (
          <div role="status" className="rounded-lg border border-success/40 bg-success-container px-4 py-2.5 text-xs text-on-success-container flex items-center justify-between gap-2">
            <span>{actionBanner}</span>
            <button type="button" onClick={() => setActionBanner('')} className="font-bold">×</button>
          </div>
        )}
        {actionError && (
          <div role="alert" className="rounded-lg border border-error bg-error-container px-4 py-2.5 text-xs text-on-error-container flex items-center justify-between gap-2">
            <span>{actionError}</span>
            <button type="button" onClick={() => setActionError('')} className="font-bold">×</button>
          </div>
        )}
        {phase04Notice && (
          <div role="status" className="rounded-lg border border-border bg-background px-4 py-2.5 text-xs text-on-surface-muted flex items-center justify-between gap-2">
            <span>{phase04Notice}</span>
            <button type="button" onClick={() => setPhase04Notice('')} className="font-bold">×</button>
          </div>
        )}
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
                    <div className={`text-[11px] font-mono ${isActive ? 'opacity-90' : 'text-on-surface-muted'}`}>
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
                <span className="font-mono text-xs font-semibold text-primary">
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
                        <span className="font-mono text-xs font-bold text-primary bg-secondary px-2 py-0.5 rounded">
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
                      <span className="font-mono text-xs font-semibold text-on-surface tabular-nums">
                        {act.estimatedCost > 0 ? money(act.estimatedCost) : '0 ₫ / Đã tính chung'}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-title text-base text-on-surface">{act.title}</h4>
                      <p className="text-xs text-on-surface-muted mt-0.5">
                        Địa điểm: <strong className="text-on-surface">{act.placeName}</strong>
                        {act.durationMinutes ? ` • ${act.durationMinutes} phút` : ''}
                        {act.travelTimeMinutes ? ` • Di chuyển ~${act.travelTimeMinutes} phút` : ''}
                      </p>
                    </div>

                    {act.description && <p className="text-sm text-on-surface-muted line-clamp-2">{act.description}</p>}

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
                  <span className="font-mono text-xs font-bold text-primary shrink-0">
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
                    <strong className="font-mono text-primary">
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

      {/* TAB 2: BUDGET PANEL */}
      {activeTab === 'budget' && budget && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-xl border border-border bg-surface p-gutter-lg flex flex-col gap-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-headline text-title-lg text-on-surface">Phân bổ dự toán theo 9 hạng mục</h3>
              <span className="font-mono text-xs text-on-surface-muted">Đơn vị: VND (dự kiến)</span>
            </div>

            {budget.overBudget && (
              <div className="rounded-lg border border-error bg-error-container p-3.5 text-xs text-on-error-container">
                Tổng dự toán ({money(budget.estimatedTotalCost)}) vượt ngân sách mục tiêu ({money(budget.requestedBudget)}) khoảng{' '}
                <strong>{money(budget.estimatedTotalCost - budget.requestedBudget)}</strong>.
              </div>
            )}

            {budget.budgetDifferenceExplanation && (
              <div className="rounded-lg border border-border bg-background p-3.5 text-xs text-on-surface-muted">
                <strong className="text-on-surface">So với phương án tổng quan Phase 01:</strong>{' '}
                {budget.budgetDifferenceExplanation}
              </div>
            )}

            <div className="flex flex-col gap-2.5">
              {Object.entries(budget.categoryBreakdown || {}).map(([label, amount]) => {
                const pct = budget.estimatedTotalCost > 0 ? Math.round((amount * 100) / budget.estimatedTotalCost) : 0;
                return (
                  <div key={label} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-on-surface font-medium">{label}</span>
                      <span className="font-mono tabular-nums text-on-surface">
                        {money(amount)} <span className="text-on-surface-muted">({pct}%)</span>
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-background overflow-hidden">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, pct)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="rounded-xl border border-border bg-surface p-gutter-lg flex flex-col gap-3 shadow-sm">
              <h3 className="font-headline text-title-lg text-on-surface">Tổng hợp ngân sách</h3>
              <dl className="flex flex-col gap-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-on-surface-muted">Ngân sách mục tiêu</dt>
                  <dd className="font-mono font-semibold">{budget.requestedBudget > 0 ? money(budget.requestedBudget) : 'Linh hoạt'}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-on-surface-muted">Tổng chi phí dự kiến</dt>
                  <dd className="font-mono font-bold text-primary">{money(budget.estimatedTotalCost)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-on-surface-muted">Bình quân mỗi người</dt>
                  <dd className="font-mono font-semibold">{money(budget.estimatedCostPerPerson)}</dd>
                </div>
                {budget.requestedBudget > 0 && (
                  <>
                    <div className="flex justify-between pt-2 border-t border-border">
                      <dt className="text-on-surface-muted">Ngân sách còn lại</dt>
                      <dd className={`font-mono font-bold ${budget.remainingBudget < 0 ? 'text-error' : 'text-success'}`}>
                        {money(budget.remainingBudget)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-on-surface-muted">Tỷ lệ sử dụng ngân sách</dt>
                      <dd className="font-mono font-semibold">{budget.budgetUsagePercent}%</dd>
                    </div>
                  </>
                )}
              </dl>
            </div>

            <div className="rounded-xl border border-border bg-surface p-gutter-lg flex flex-col gap-3 shadow-sm">
              <h3 className="font-headline text-title-lg text-on-surface">Chi phí hoạt động theo ngày</h3>
              <div className="flex flex-col gap-2.5">
                {(budget.dailyTotals || []).map(item => {
                  const pct = Math.round(((item.estimatedCost || 0) * 100) / maxDailyCost);
                  return (
                    <div key={item.dayNumber} className="flex flex-col gap-1 text-xs">
                      <div className="flex justify-between">
                        <span>Ngày {item.dayNumber} ({viDate(item.date)})</span>
                        <span className="font-mono font-semibold">{money(item.estimatedCost)}</span>
                      </div>
                      <div className="h-2 rounded-full bg-background overflow-hidden">
                        <div className="h-full rounded-full bg-accent" style={{ width: `${Math.min(100, pct)}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
              {budget.costBasisNotes?.length > 0 && (
                <ul className="pt-2 border-t border-border text-[11px] text-on-surface-muted space-y-1">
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
