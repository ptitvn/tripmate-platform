'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import WorkspaceLayout from '@/components/layouts/WorkspaceLayout';
import { useGlobalAiAssistant } from '@/context/GlobalAiAssistantContext';
import { apiClient } from '@/lib/api-client';
import { CHECKLIST_CATEGORIES, utilitiesService } from '@/services/utilities.service';
import { formatVnd } from '@/services/finance.service';

function ChecklistAndUtilitiesPageInner() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlTripId = searchParams.get('tripId');
  const { registerTripContext, unregisterTripContext } = useGlobalAiAssistant();

  const [trips, setTrips] = useState([]);
  const [tripsLoaded, setTripsLoaded] = useState(false);
  const [manualTripId, setManualTripId] = useState('');
  const [tab, setTab] = useState('checklist');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Checklist state
  const [board, setBoard] = useState(null);
  const [itemTitle, setItemTitle] = useState('');
  const [itemCategory, setItemCategory] = useState(CHECKLIST_CATEGORIES[0]);
  const [itemQty, setItemQty] = useState('1');
  const [itemPriority, setItemPriority] = useState('RECOMMENDED');
  const [itemVisibility, setItemVisibility] = useState('SHARED');
  const [statusFilter, setStatusFilter] = useState('ALL'); // ALL | PENDING | DONE
  const [aiSuggestions, setAiSuggestions] = useState(null);
  const [selectedAiTitles, setSelectedAiTitles] = useState([]);
  const [aiLoading, setAiLoading] = useState(false);

  // Tasks state
  const [tasks, setTasks] = useState([]);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskPriority, setTaskPriority] = useState('MEDIUM');
  const [taskDue, setTaskDue] = useState('');
  const [taskFilter, setTaskFilter] = useState('ALL'); // ALL | PENDING | OVERDUE | DONE

  // Notes state
  const [notes, setNotes] = useState([]);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteVisibility, setNoteVisibility] = useState('SHARED');

  // Export Preview state
  const [exportPreview, setExportPreview] = useState(null);
  const [includeSharedNotes, setIncludeSharedNotes] = useState(false);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await apiClient.get('/api/trips/workspace?filter=ALL');
        const list = res?.data || [];
        if (!active) return;
        setTrips(list);
        setTripsLoaded(true);
        if (list.length === 0) {
          setLoading(false);
        }
      } catch (err) {
        if (!active) return;
        setError(err?.message || 'Vui lòng đăng nhập để quản lý checklist và tiện ích chuyến đi.');
        setTripsLoaded(true);
        setLoading(false);
      }
    }
    init();
    return () => { active = false; };
  }, []);

  const matchedUrlTrip = urlTripId ? trips.find((t) => String(t.id) === String(urlTripId)) : null;
  const invalidUrlTrip = Boolean(tripsLoaded && urlTripId && !matchedUrlTrip);
  const selectedTripId = !tripsLoaded
    ? ''
    : urlTripId
      ? (matchedUrlTrip ? String(matchedUrlTrip.id) : '')
      : (manualTripId && trips.some((t) => String(t.id) === String(manualTripId))
          ? String(manualTripId)
          : (trips.length > 0 ? String(trips[0].id) : ''));

  const effectiveError = invalidUrlTrip
    ? 'Chuyến đi được chỉ định không tồn tại hoặc bạn không còn quyền truy cập. Vui lòng chọn một chuyến đi khác.'
    : error;
  const effectiveLoading = loading && !invalidUrlTrip && (Boolean(selectedTripId) || !tripsLoaded);

  useEffect(() => {
    if (!selectedTripId) {
      unregisterTripContext();
      return;
    }
    const activeTrip = trips.find((t) => String(t.id) === String(selectedTripId));
    if (activeTrip) {
      registerTripContext({
        tripId: Number(activeTrip.id),
        title: activeTrip.title,
        destination: activeTrip.destination,
      });
    }
    return () => unregisterTripContext();
  }, [selectedTripId, trips, registerTripContext, unregisterTripContext]);

  function handleSelectTrip(nextTripId) {
    setError('');
    setNotice('');
    setAiSuggestions(null);
    setLoading(Boolean(nextTripId));
    setManualTripId(nextTripId);
    const params = new URLSearchParams(searchParams.toString());
    if (nextTripId) {
      params.set('tripId', String(nextTripId));
    } else {
      params.delete('tripId');
    }
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  async function refreshAll(tripId, includeNotes = includeSharedNotes) {
    if (!tripId) return;
    try {
      const [chkRes, taskRes, noteRes, expRes] = await Promise.all([
        utilitiesService.getChecklist(tripId),
        utilitiesService.listTasks(tripId),
        utilitiesService.listNotes(tripId),
        utilitiesService.getExportPreview(tripId, includeNotes),
      ]);
      setBoard(chkRes?.data || null);
      setTasks(taskRes?.data || []);
      setNotes(noteRes?.data || []);
      setExportPreview(expRes?.data || null);
    } catch (err) {
      setError(err?.message || 'Không thể tải dữ liệu tiện ích chuyến đi.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!selectedTripId) return;
    let active = true;
    async function load() {
      try {
        const [chkRes, taskRes, noteRes, expRes] = await Promise.all([
          utilitiesService.getChecklist(selectedTripId),
          utilitiesService.listTasks(selectedTripId),
          utilitiesService.listNotes(selectedTripId),
          utilitiesService.getExportPreview(selectedTripId, includeSharedNotes),
        ]);
        if (!active) return;
        setBoard(chkRes?.data || null);
        setTasks(taskRes?.data || []);
        setNotes(noteRes?.data || []);
        setExportPreview(expRes?.data || null);
      } catch (err) {
        if (!active) return;
        setError(err?.message || 'Không thể tải dữ liệu tiện ích chuyến đi.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    const onTripChanged = ev => {
      if (!active) return;
      const changedId = ev?.detail?.tripId;
      if (!changedId || String(changedId) === String(selectedTripId)) {
        load();
      }
    };
    window.addEventListener('tripmate:trip-data-changed', onTripChanged);
    return () => {
      active = false;
      window.removeEventListener('tripmate:trip-data-changed', onTripChanged);
    };
  }, [selectedTripId, includeSharedNotes]);

  async function handleAddItem(e) {
    e.preventDefault();
    if (!selectedTripId || !itemTitle.trim()) return;
    setError('');
    setNotice('');
    try {
      await utilitiesService.addChecklistItem(selectedTripId, {
        title: itemTitle.trim(),
        category: itemCategory,
        quantity: Math.max(1, Number(itemQty || 1)),
        priority: itemPriority,
        visibility: itemVisibility,
      });
      setItemTitle('');
      setNotice('Đã thêm vật dụng vào checklist (0 AI Credit).');
      await refreshAll(selectedTripId);
    } catch (err) {
      setError(err?.message || 'Không thể thêm vật dụng.');
    }
  }

  async function handleToggleItem(id) {
    setError('');
    try {
      await utilitiesService.toggleChecklistItem(selectedTripId, id);
      await refreshAll(selectedTripId);
    } catch (err) {
      setError(err?.message || 'Không thể cập nhật trạng thái.');
    }
  }

  async function handleDeleteItem(id, titleText) {
    if (!window.confirm(`Xóa vật dụng "${titleText || ''}" khỏi checklist?`)) return;
    setError('');
    try {
      await utilitiesService.deleteChecklistItem(selectedTripId, id);
      await refreshAll(selectedTripId);
    } catch (err) {
      setError(err?.message || 'Không thể xóa vật dụng.');
    }
  }

  async function handleGenerateAiChecklist() {
    if (!selectedTripId) return;
    setAiLoading(true);
    setError('');
    setNotice('');
    try {
      const res = await utilitiesService.generateAiChecklist(selectedTripId, {});
      const data = res?.data || null;
      setAiSuggestions(data);
      const selectable = (data?.suggestions || [])
        .filter((s) => !s.alreadyInChecklist)
        .map((s) => s.title);
      setSelectedAiTitles(selectable);
      setNotice(`AI đã đề xuất ${data?.suggestions?.length || 0} vật dụng (${data?.creditCost || 1} Credit).`);
    } catch (err) {
      setError(err?.message || 'Không thể tạo gợi ý AI Checklist lúc này.');
    } finally {
      setAiLoading(false);
    }
  }

  async function handleApplyAiSuggestions() {
    if (!aiSuggestions || selectedAiTitles.length === 0) return;
    setError('');
    try {
      const chosen = aiSuggestions.suggestions
        .filter((s) => selectedAiTitles.includes(s.title))
        .map((s) => ({
          title: s.title,
          description: s.reason || null,
          category: s.category,
          quantity: s.quantity || 1,
          priority: s.priority || 'RECOMMENDED',
          visibility: 'SHARED',
        }));
      const res = await utilitiesService.applyAiChecklist(selectedTripId, {
        items: chosen,
        visibility: 'SHARED',
      });
      setAiSuggestions(null);
      setSelectedAiTitles([]);
      setNotice(
        `Đã thêm ${res?.data?.addedCount || 0} vật dụng (bỏ qua ${res?.data?.skippedDuplicateCount || 0} mục trùng, 0 Credit).`
      );
      await refreshAll(selectedTripId);
    } catch (err) {
      setError(err?.message || 'Không thể áp dụng danh sách gợi ý.');
    }
  }

  async function handleAddTask(e) {
    e.preventDefault();
    if (!selectedTripId || !taskTitle.trim()) return;
    setError('');
    try {
      await utilitiesService.createTask(selectedTripId, {
        title: taskTitle.trim(),
        priority: taskPriority,
        status: 'TODO',
        dueDate: taskDue || null,
      });
      setTaskTitle('');
      setTaskDue('');
      setNotice('Đã tạo công việc chuẩn bị chuyến đi.');
      await refreshAll(selectedTripId);
    } catch (err) {
      setError(err?.message || 'Không thể tạo công việc.');
    }
  }

  async function handleCycleTaskStatus(t) {
    const next = t.status === 'TODO' ? 'IN_PROGRESS' : t.status === 'IN_PROGRESS' ? 'DONE' : 'TODO';
    try {
      await utilitiesService.updateTask(selectedTripId, t.id, {
        title: t.title,
        description: t.description,
        assignedMemberId: t.assignedMemberId,
        priority: t.priority,
        status: next,
        dueDate: t.dueDate,
      });
      await refreshAll(selectedTripId);
    } catch (err) {
      setError(err?.message || 'Không thể đổi trạng thái công việc.');
    }
  }

  async function handleDeleteTask(taskId, titleText) {
    if (!window.confirm(`Xóa công việc "${titleText || ''}"?`)) return;
    try {
      await utilitiesService.deleteTask(selectedTripId, taskId);
      await refreshAll(selectedTripId);
    } catch (err) {
      setError(err?.message || 'Không thể xóa công việc.');
    }
  }

  async function handleAddNote(e) {
    e.preventDefault();
    if (!selectedTripId || !noteTitle.trim() || !noteContent.trim()) return;
    setError('');
    try {
      await utilitiesService.createNote(selectedTripId, {
        title: noteTitle.trim(),
        content: noteContent.trim(),
        visibility: noteVisibility,
        pinned: false,
      });
      setNoteTitle('');
      setNoteContent('');
      setNotice('Đã lưu ghi chú chuyến đi.');
      await refreshAll(selectedTripId);
    } catch (err) {
      setError(err?.message || 'Không thể lưu ghi chú.');
    }
  }

  async function handleDeleteNote(noteId, titleText) {
    if (!window.confirm(`Xóa ghi chú "${titleText || ''}"?`)) return;
    try {
      await utilitiesService.deleteNote(selectedTripId, noteId);
      await refreshAll(selectedTripId);
    } catch (err) {
      setError(err?.message || 'Không thể xóa ghi chú.');
    }
  }

  return (
    <WorkspaceLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6 tm-tab-panel">
        <div className="rounded-[24px] border border-white/35 bg-[linear-gradient(115deg,#07525F_0%,#007D7A_55%,#07877F_100%)] text-white p-6 sm:p-8 shadow-[0_12px_32px_rgba(0,125,122,0.16)] flex flex-col lg:flex-row lg:items-center justify-between gap-4 print:hidden">
          <div>
            <p className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#A7F3E8]">
              Tiện ích chuyến đi &amp; Chuẩn bị hành lý
            </p>
            <h1 className="font-headline text-2xl sm:text-3xl font-extrabold text-white mt-1">
              Checklist, Công việc &amp; Ghi chú
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {trips.length > 0 && (
              <select
                value={selectedTripId}
                onChange={(e) => handleSelectTrip(e.target.value)}
                className="rounded-full border border-white/25 bg-white/15 backdrop-blur-md px-4 py-2 text-xs sm:text-sm text-white font-medium"
                aria-label="Chọn chuyến đi"
              >
                {!selectedTripId && (
                  <option value="" className="text-[#102F43]">
                    Chọn chuyến đi…
                  </option>
                )}
                {trips.map((t) => (
                  <option key={t.id} value={t.id} className="text-[#102F43]">
                    {t.title} ({t.destination})
                  </option>
                ))}
              </select>
            )}
            <Link href="/app/notifications" className="rounded-full border border-white/25 bg-white/15 hover:bg-white/25 px-4 py-2 text-xs font-label font-semibold text-white transition-colors">
              Thông báo
            </Link>
          </div>
        </div>

        {effectiveError && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 print:hidden">
            {effectiveError}
          </div>
        )}
        {notice && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 print:hidden">
            {notice}
          </div>
        )}

        {!effectiveLoading && trips.length === 0 && (
          <div className="rounded-2xl border border-border bg-surface p-8 text-center space-y-3">
            <h2 className="text-lg font-semibold text-on-surface">Chưa có chuyến đi nào</h2>
            <Link href="/app/trips" className="inline-block rounded-full bg-[#0B253B] px-5 py-2 text-xs font-label font-semibold text-white">
              Đi tới Chuyến đi của tôi
            </Link>
          </div>
        )}

        {!effectiveLoading && !invalidUrlTrip && selectedTripId && (
          <>
            {/* Tabs */}
            <div className="flex flex-wrap gap-2 print:hidden">
              {[
                { id: 'checklist', label: `Checklist (${board?.progress?.completedItems || 0}/${board?.progress?.totalItems || 0})` },
                { id: 'tasks', label: `Công việc (${tasks.length})` },
                { id: 'notes', label: `Ghi chú (${notes.length})` },
                { id: 'export', label: 'Xuất / In lịch trình' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`rounded-lg px-4 py-2 text-xs font-semibold border ${
                    tab === t.id
                      ? 'border-primary bg-primary text-on-primary'
                      : 'border-border bg-surface text-on-surface-muted'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* TAB 1: CHECKLIST */}
            {tab === 'checklist' && (
              <div className="space-y-5">
                {board?.progress && (
                  <div className="rounded-2xl border border-border bg-surface p-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-on-surface">
                        Tiến độ chuẩn bị: {board.progress.completionPercent}% ({board.progress.completedItems}/{board.progress.totalItems} mục)
                      </span>
                      <span className="text-amber-700 font-medium">
                        Còn {board.progress.essentialRemainingItems} vật dụng thiết yếu chưa chuẩn bị
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-surface-muted overflow-hidden">
                      <div className="h-full bg-primary transition-all" style={{ width: `${board.progress.completionPercent}%` }} />
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
                  <div>
                    <p className="text-sm font-semibold text-emerald-950">AI Smart Packing Checklist</p>
                    <p className="text-xs text-emerald-800">
                      Đề xuất hành lý cá nhân hóa theo điểm đến và hoạt động thực tế của chuyến đi (1 Credit · Áp dụng 0 Credit).
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={handleGenerateAiChecklist}
                    className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-on-primary disabled:opacity-50"
                  >
                    {aiLoading ? 'AI đang đề xuất...' : 'Gợi ý hành lý bằng AI (1 Credit)'}
                  </button>
                </div>

                {aiSuggestions && (
                  <div className="rounded-2xl border border-primary/40 bg-surface p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-on-surface">Xem trước gợi ý AI (chọn mục cần thêm)</h3>
                      <button
                        type="button"
                        onClick={handleApplyAiSuggestions}
                        disabled={selectedAiTitles.length === 0}
                        className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-on-primary disabled:opacity-50"
                      >
                        Áp dụng {selectedAiTitles.length} mục (0 Credit)
                      </button>
                    </div>
                    <p className="text-[11px] text-amber-800 bg-amber-50 rounded-lg px-3 py-2">
                      {aiSuggestions.weatherDisclaimer}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {aiSuggestions.suggestions.map((s) => {
                        const checked = selectedAiTitles.includes(s.title);
                        return (
                          <label key={s.title} className="flex items-start gap-2 rounded-lg border border-border p-2.5 text-xs">
                            <input
                              type="checkbox"
                              disabled={s.alreadyInChecklist}
                              checked={checked}
                              onChange={() =>
                                setSelectedAiTitles((prev) =>
                                  prev.includes(s.title) ? prev.filter((x) => x !== s.title) : [...prev, s.title]
                                )
                              }
                            />
                            <div>
                              <p className="font-semibold text-on-surface">
                                {s.title} (x{s.quantity}) {s.alreadyInChecklist && <span className="text-emerald-700">[Đã có]</span>}
                              </p>
                              <p className="text-on-surface-muted">
                                {s.category} · {({ ESSENTIAL: 'Thiết yếu', RECOMMENDED: 'Nên mang', OPTIONAL: 'Tùy chọn' })[s.priority] || s.priority}
                              </p>
                              {s.reason && <p className="text-[11px] text-on-surface-muted mt-0.5">{s.reason}</p>}
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Add Item Form */}
                <form onSubmit={handleAddItem} className="rounded-2xl border border-border bg-surface p-4 grid grid-cols-1 sm:grid-cols-7 gap-2.5">
                  <input
                    required
                    type="text"
                    placeholder="Tên vật dụng (VD: CCCD, áo khoác gió)..."
                    value={itemTitle}
                    onChange={(e) => setItemTitle(e.target.value)}
                    className="sm:col-span-2 rounded-lg border border-border px-3 py-2 text-xs"
                  />
                  <select
                    value={itemCategory}
                    onChange={(e) => setItemCategory(e.target.value)}
                    className="rounded-lg border border-border px-2.5 py-2 text-xs"
                  >
                    {CHECKLIST_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <input
                    type="number"
                    min="1"
                    max="99"
                    value={itemQty}
                    onChange={(e) => setItemQty(e.target.value)}
                    aria-label="Số lượng"
                    className="rounded-lg border border-border px-2.5 py-2 text-xs tm-num"
                  />
                  <select
                    value={itemPriority}
                    onChange={(e) => setItemPriority(e.target.value)}
                    className="rounded-lg border border-border px-2.5 py-2 text-xs"
                  >
                    <option value="ESSENTIAL">Thiết yếu</option>
                    <option value="RECOMMENDED">Nên mang</option>
                    <option value="OPTIONAL">Tùy chọn</option>
                  </select>
                  <select
                    value={itemVisibility}
                    onChange={(e) => setItemVisibility(e.target.value)}
                    className="rounded-lg border border-border px-2.5 py-2 text-xs"
                  >
                    <option value="SHARED">Dùng chung</option>
                    <option value="PERSONAL">Cá nhân</option>
                  </select>
                  <button type="submit" className="rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-on-primary">
                    + Thêm
                  </button>
                </form>

                {/* Status Filter Bar (UI-708) */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex rounded-full border border-[#E2E8F0] bg-[#F8F7F3] p-0.5 text-xs">
                    {[
                      ['ALL', 'Tất cả'],
                      ['PENDING', 'Chưa chuẩn bị'],
                      ['DONE', 'Đã hoàn thành'],
                    ].map(([k, lbl]) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setStatusFilter(k)}
                        className={`px-3.5 py-1.5 rounded-full font-label font-semibold transition-all ${
                          statusFilter === k ? 'bg-[#0B253B] text-white' : 'text-[#64748B] hover:text-[#102F43]'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Items List */}
                <div className="rounded-[22px] border border-[#E2E8F0] bg-white divide-y divide-[#E2E8F0] shadow-xs">
                  {(() => {
                    const filteredItems = (board?.items || []).filter((item) =>
                      statusFilter === 'ALL' ? true : statusFilter === 'DONE' ? item.completed : !item.completed
                    );
                    if (filteredItems.length === 0) {
                      return (
                        <p className="p-8 text-center text-xs text-[#64748B]">
                          Không có vật dụng nào trong mục này. Hãy thêm thủ công hoặc dùng AI Smart Checklist.
                        </p>
                      );
                    }
                    const PRIORITY_LABELS = { ESSENTIAL: 'Thiết yếu', RECOMMENDED: 'Nên mang', OPTIONAL: 'Tùy chọn' };
                    return filteredItems.map((item) => (
                      <div key={item.id} className="flex items-center justify-between gap-3 px-5 py-3.5 text-xs hover:bg-[#F8F7F3]/50 transition-colors">
                        <label className="flex items-center gap-3 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={item.completed}
                            onChange={() => handleToggleItem(item.id)}
                            className="rounded border-[#E2E8F0] text-[#007F7B] focus:ring-[#007F7B]"
                          />
                          <div>
                            <p className={`font-semibold ${item.completed ? 'line-through text-[#64748B]' : 'text-[#102F43]'}`}>
                              {item.title} <span className="font-normal text-[#64748B] tm-num">×{item.quantity}</span>
                            </p>
                            <p className="text-[11px] text-[#64748B]">
                              {item.category} · {PRIORITY_LABELS[item.priority] || item.priority} · {item.visibility === 'PERSONAL' ? 'Cá nhân' : 'Dùng chung'}
                            </p>
                          </div>
                        </label>
                        <button type="button" onClick={() => handleDeleteItem(item.id, item.title)} className="text-red-600 hover:underline font-label font-semibold">
                          Xóa
                        </button>
                      </div>
                    ));
                  })()}
                </div>
              </div>
            )}

            {/* TAB 2: TASKS */}
            {tab === 'tasks' && (
              <div className="space-y-4">
                <form onSubmit={handleAddTask} className="rounded-2xl border border-border bg-surface p-4 grid grid-cols-1 sm:grid-cols-5 gap-2.5">
                  <input
                    required
                    type="text"
                    placeholder="Tên công việc chuẩn bị (VD: Đặt vé tàu)..."
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    className="sm:col-span-2 rounded-lg border border-border px-3 py-2 text-xs"
                  />
                  <select
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value)}
                    className="rounded-lg border border-border px-2.5 py-2 text-xs"
                  >
                    <option value="HIGH">Ưu tiên cao</option>
                    <option value="MEDIUM">Trung bình</option>
                    <option value="LOW">Thấp</option>
                  </select>
                  <input
                    type="date"
                    value={taskDue}
                    onChange={(e) => setTaskDue(e.target.value)}
                    className="rounded-lg border border-border px-2.5 py-2 text-xs"
                  />
                  <button type="submit" className="rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-on-primary">
                    + Tạo công việc
                  </button>
                </form>

                <div className="inline-flex flex-wrap rounded-full border border-[#E2E8F0] bg-[#F8F7F3] p-0.5 text-xs">
                  {[
                    ['ALL', 'Tất cả'],
                    ['PENDING', 'Chưa xong'],
                    ['OVERDUE', 'Quá hạn'],
                    ['DONE', 'Đã xong'],
                  ].map(([k, lbl]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setTaskFilter(k)}
                      className={`px-3.5 py-1.5 rounded-full font-label font-semibold transition-all ${
                        taskFilter === k ? 'bg-[#0B253B] text-white' : 'text-[#64748B] hover:text-[#102F43]'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>

                <div className="rounded-2xl border border-border bg-surface divide-y divide-border">
                  {(() => {
                    const todayStr = new Date().toISOString().slice(0, 10);
                    const STATUS_VI = { TODO: 'Chưa làm', IN_PROGRESS: 'Đang làm', DONE: 'Hoàn thành' };
                    const PRIO_VI = { HIGH: 'Cao', MEDIUM: 'Trung bình', LOW: 'Thấp' };
                    const filteredTasks = tasks.filter((t) => {
                      const overdue = Boolean(t.dueDate && t.dueDate < todayStr && t.status !== 'DONE');
                      if (taskFilter === 'PENDING') return t.status !== 'DONE';
                      if (taskFilter === 'OVERDUE') return overdue;
                      if (taskFilter === 'DONE') return t.status === 'DONE';
                      return true;
                    });
                    if (filteredTasks.length === 0) {
                      return <p className="p-6 text-center text-xs text-on-surface-muted">Không có công việc nào trong mục này.</p>;
                    }
                    return filteredTasks.map((t) => {
                      const isOverdue = Boolean(t.dueDate && t.dueDate < todayStr && t.status !== 'DONE');
                      return (
                        <div key={t.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
                          <div>
                            <p className={`font-semibold flex flex-wrap items-center gap-1.5 ${t.status === 'DONE' ? 'line-through text-on-surface-muted' : 'text-on-surface'}`}>
                              <span>{t.title}</span>
                              {isOverdue && (
                                <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700 no-underline">
                                  Quá hạn
                                </span>
                              )}
                            </p>
                            <p className="text-[11px] text-on-surface-muted tm-num">
                              Ưu tiên: {PRIO_VI[t.priority] || t.priority} {t.dueDate ? `· Hạn: ${t.dueDate}` : ''}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleCycleTaskStatus(t)}
                              className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${
                                t.status === 'DONE'
                                  ? 'border-[#007F7B]/30 bg-[#E6F7F7] text-[#0B253B]'
                                  : t.status === 'IN_PROGRESS'
                                    ? 'border-amber-300 bg-amber-50 text-amber-800'
                                    : 'border-border bg-white text-[#102F43]'
                              }`}
                            >
                              {STATUS_VI[t.status] || t.status}
                            </button>
                            <button type="button" onClick={() => handleDeleteTask(t.id, t.title)} className="text-red-600 hover:underline font-medium">
                              Xóa
                            </button>
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            )}

            {/* TAB 3: NOTES */}
            {tab === 'notes' && (
              <div className="space-y-4">
                <form onSubmit={handleAddNote} className="rounded-2xl border border-border bg-surface p-4 space-y-3">
                  <p className="text-[11px] text-amber-800">
                    Lưu ý bảo mật: Không lưu mật khẩu, mã OTP hay thông tin thẻ ngân hàng trong ghi chú.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      required
                      type="text"
                      placeholder="Tiêu đề ghi chú..."
                      value={noteTitle}
                      onChange={(e) => setNoteTitle(e.target.value)}
                      className="sm:col-span-2 rounded-lg border border-border px-3 py-2 text-xs"
                    />
                    <select
                      value={noteVisibility}
                      onChange={(e) => setNoteVisibility(e.target.value)}
                      className="rounded-lg border border-border px-2.5 py-2 text-xs"
                    >
                      <option value="SHARED">Dùng chung cả nhóm</option>
                      <option value="PERSONAL">Riêng tư (chỉ mình tôi)</option>
                    </select>
                  </div>
                  <textarea
                    required
                    rows={3}
                    placeholder="Nội dung ghi chú (plain text)..."
                    value={noteContent}
                    onChange={(e) => setNoteContent(e.target.value)}
                    className="w-full rounded-lg border border-border px-3 py-2 text-xs"
                  />
                  <button type="submit" className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-on-primary">
                    Lưu ghi chú
                  </button>
                </form>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {notes.map((n) => (
                    <div key={n.id} className="rounded-2xl border border-border bg-surface p-4 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-on-surface">{n.title}</p>
                          <span className="text-[11px] text-primary font-medium">
                            {n.visibility === 'PERSONAL' ? 'Riêng tư' : 'Dùng chung'}
                          </span>
                        </div>
                        <button type="button" onClick={() => handleDeleteNote(n.id, n.title)} className="text-xs text-red-600 hover:underline">
                          Xóa
                        </button>
                      </div>
                      <p className="text-xs text-on-surface-muted whitespace-pre-wrap">{n.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 4: EXPORT / PRINT PREVIEW */}
            {tab === 'export' && exportPreview && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface p-4 print:hidden">
                  <label className="flex items-center gap-2 text-xs font-medium text-on-surface">
                    <input
                      type="checkbox"
                      checked={includeSharedNotes}
                      onChange={(e) => setIncludeSharedNotes(e.target.checked)}
                    />
                    Bao gồm ghi chú dùng chung (ghi chú riêng tư luôn bị ẩn)
                  </label>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-on-primary"
                  >
                    In / Lưu PDF (0 Credit)
                  </button>
                </div>

                <div className="rounded-2xl border border-border bg-white p-6 space-y-4 text-slate-900">
                  <div className="border-b pb-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-teal-700">TripMate AI — Lịch trình chuyến đi</p>
                    <h2 className="text-xl font-bold mt-1">{exportPreview.title}</h2>
                    <p className="text-xs text-slate-600 mt-1">
                      Điểm đến: {exportPreview.destination} · {exportPreview.startDate} → {exportPreview.endDate} · {exportPreview.travelerCount} người
                    </p>
                    <p className="text-xs text-slate-700 mt-1">
                      Ngân sách kế hoạch: <strong>{formatVnd(exportPreview.plannedBudgetVnd)}</strong> · Chi phí lịch trình dự kiến:{' '}
                      <strong>{formatVnd(exportPreview.estimatedItineraryCostVnd)}</strong>
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-sm font-bold">Lịch trình hoạt động</h3>
                    {exportPreview.activities.length === 0 ? (
                      <p className="text-xs text-slate-500">Chưa có hoạt động nào.</p>
                    ) : (
                      exportPreview.activities.map((a, i) => (
                        <div key={i} className="flex justify-between gap-3 border-b border-slate-100 py-1.5 text-xs">
                          <div>
                            <span className="font-semibold">{a.date} {a.startTime}</span> — {a.title}
                            {a.place ? ` (${a.place})` : ''}
                          </div>
                          <span className="whitespace-nowrap font-medium">{formatVnd(a.estimatedCostVnd)}</span>
                        </div>
                      ))
                    )}
                  </div>

                  {exportPreview.accommodations.length > 0 && (
                    <div className="space-y-1">
                      <h3 className="text-sm font-bold">Lưu trú (đã ẩn mã đặt phòng)</h3>
                      {exportPreview.accommodations.map((s, i) => (
                        <p key={i} className="text-xs text-slate-700">
                          • {s.name} ({s.checkIn} → {s.checkOut})
                        </p>
                      ))}
                    </div>
                  )}

                  <div className="rounded-lg bg-slate-50 p-3 text-[11px] text-slate-600 space-y-1">
                    <p>• {exportPreview.costDisclaimer}</p>
                    <p>• {exportPreview.unverifiedDataWarning}</p>
                    <p>• {exportPreview.privacyNote}</p>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </WorkspaceLayout>
  );
}

export default function ChecklistAndUtilitiesPage() {
  return (
    <Suspense fallback={<WorkspaceLayout><div className="p-8 text-center text-sm text-[#64748B]">Đang tải checklist chuyến đi…</div></WorkspaceLayout>}>
      <ChecklistAndUtilitiesPageInner />
    </Suspense>
  );
}
