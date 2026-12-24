'use client';
import { useState } from 'react';
import { errorText, viDate } from '@/lib/api';
import { utilitiesService } from '@/services/utilities.service';

export default function TripNotesTasksTab({
  tripId,
  canEdit,
  collaborators = [],
  tasks = [],
  notes = [],
  onRefresh,
}) {
  const [taskForm, setTaskForm] = useState({ title: '', assigneeUserId: '', dueDate: '' });
  const [noteForm, setNoteForm] = useState({ title: '', content: '', visibility: 'SHARED' });
  const [noteFilter, setNoteFilter] = useState('ALL'); // ALL | SHARED | PRIVATE
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleAddTask(e) {
    e.preventDefault();
    if (!taskForm.title.trim() || busy) return;
    setBusy(true);
    setError('');
    try {
      await utilitiesService.createTask(tripId, {
        title: taskForm.title.trim(),
        assigneeUserId: taskForm.assigneeUserId ? Number(taskForm.assigneeUserId) : null,
        dueDate: taskForm.dueDate || null,
        status: 'TODO',
      });
      setTaskForm({ title: '', assigneeUserId: '', dueDate: '' });
      onRefresh();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleTask(task) {
    setError('');
    try {
      await utilitiesService.updateTask(tripId, task.id, {
        status: task.status === 'DONE' ? 'TODO' : 'DONE',
      });
      onRefresh();
    } catch (err) {
      setError(errorText(err));
    }
  }

  async function handleDeleteTask(taskId) {
    setError('');
    try {
      await utilitiesService.deleteTask(tripId, taskId);
      onRefresh();
    } catch (err) {
      setError(errorText(err));
    }
  }

  async function handleAddNote(e) {
    e.preventDefault();
    if (!noteForm.content.trim() || busy) return;
    setBusy(true);
    setError('');
    try {
      await utilitiesService.createNote(tripId, {
        title: noteForm.title.trim() || 'Ghi chú chuyến đi',
        content: noteForm.content.trim(),
        visibility: noteForm.visibility,
      });
      setNoteForm({ title: '', content: '', visibility: noteForm.visibility });
      onRefresh();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteNote(noteId) {
    setError('');
    try {
      await utilitiesService.deleteNote(tripId, noteId);
      onRefresh();
    } catch (err) {
      setError(errorText(err));
    }
  }

  const visibleNotes = (notes || []).filter(n => noteFilter === 'ALL' || n.visibility === noteFilter);

  return (
    <section className="flex flex-col gap-5 tm-tab-panel">
      {error && (
        <div role="alert" className="rounded-xl border border-error bg-error-container px-4 py-2.5 text-xs text-on-error-container">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Preparation Tasks */}
        <div className="lg:col-span-6 rounded-[22px] border border-[#E2E8F0] bg-white p-6 shadow-xs flex flex-col gap-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
            <div>
              <span className="text-[11px] font-label font-semibold uppercase tracking-[0.14em] text-[#007F7B]">
                Phân công chuẩn bị
              </span>
              <h2 className="font-headline text-lg font-bold text-[#102F43]">Công việc ({tasks.length})</h2>
            </div>
          </div>

          {canEdit && (
            <form onSubmit={handleAddTask} className="rounded-2xl bg-[#F8F7F3] border border-[#E2E8F0] p-3.5 flex flex-col gap-2.5 text-xs">
              <input
                required
                value={taskForm.title}
                onChange={e => setTaskForm(f => ({ ...f, title: e.target.value }))}
                placeholder="Thêm công việc chuẩn bị (VD: Đặt xe sân bay, Mua vé cáp treo)…"
                className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs sm:text-sm text-[#102F43]"
              />
              <div className="flex flex-wrap gap-2">
                <select
                  value={taskForm.assigneeUserId}
                  onChange={e => setTaskForm(f => ({ ...f, assigneeUserId: e.target.value }))}
                  className="flex-1 min-w-[140px] rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#102F43]"
                >
                  <option value="">Chưa phân công</option>
                  {collaborators.map(c => (
                    <option key={c.userId} value={c.userId}>{c.fullName}</option>
                  ))}
                </select>
                <input
                  type="date"
                  value={taskForm.dueDate}
                  onChange={e => setTaskForm(f => ({ ...f, dueDate: e.target.value }))}
                  className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#102F43] tm-num"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="px-4 py-2 rounded-full bg-[#0B253B] hover:bg-[#007F7B] text-white font-label font-semibold disabled:opacity-50"
                >
                  + Thêm việc
                </button>
              </div>
            </form>
          )}

          {tasks.length === 0 ? (
            <p className="text-xs text-[#64748B] text-center py-6">Chưa có công việc chuẩn bị nào.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {tasks.map(t => {
                const done = t.status === 'DONE';
                return (
                  <div
                    key={t.id}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3]/50 p-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <label className="flex items-start gap-2.5 cursor-pointer min-w-0 flex-1">
                      <input
                        type="checkbox"
                        checked={done}
                        disabled={!canEdit}
                        onChange={() => handleToggleTask(t)}
                        className="mt-0.5 rounded border-[#E2E8F0] text-[#007F7B] focus:ring-[#007F7B]"
                      />
                      <div className="min-w-0">
                        <p className={`font-semibold ${done ? 'line-through text-[#64748B]' : 'text-[#102F43]'}`}>
                          {t.title}
                        </p>
                        <p className="text-[11px] text-[#64748B] mt-0.5 tm-num">
                          {t.assigneeName ? `Phụ trách: ${t.assigneeName}` : 'Chưa giao'}
                          {t.dueDate ? ` • Hạn: ${viDate(t.dueDate)}` : ''}
                        </p>
                      </div>
                    </label>
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => handleDeleteTask(t.id)}
                        className="text-error hover:underline font-label shrink-0"
                      >
                        Xóa
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT: Private & Shared Notes */}
        <div className="lg:col-span-6 rounded-[22px] border border-[#E2E8F0] bg-white p-6 shadow-xs flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
            <div>
              <span className="text-[11px] font-label font-semibold uppercase tracking-[0.14em] text-[#007F7B]">
                Riêng tư & Dùng chung
              </span>
              <h2 className="font-headline text-lg font-bold text-[#102F43]">Ghi chú ({visibleNotes.length})</h2>
            </div>
            <div className="inline-flex rounded-full border border-[#E2E8F0] bg-[#F8F7F3] p-0.5 text-[11px]">
              {[
                ['ALL', 'Tất cả'],
                ['SHARED', 'Dùng chung'],
                ['PRIVATE', 'Cá nhân'],
              ].map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setNoteFilter(k)}
                  className={`px-2.5 py-1 rounded-full font-label font-semibold ${
                    noteFilter === k ? 'bg-[#0B253B] text-white' : 'text-[#64748B]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleAddNote} className="rounded-2xl bg-[#F8F7F3] border border-[#E2E8F0] p-3.5 flex flex-col gap-2.5 text-xs">
            <div className="flex gap-2">
              <input
                value={noteForm.title}
                onChange={e => setNoteForm(f => ({ ...f, title: e.target.value }))}
                placeholder="Tiêu đề ghi chú…"
                className="flex-1 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#102F43]"
              />
              <select
                value={noteForm.visibility}
                onChange={e => setNoteForm(f => ({ ...f, visibility: e.target.value }))}
                className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#102F43]"
              >
                <option value="SHARED">Dùng chung cả nhóm</option>
                <option value="PRIVATE">Riêng tư (chỉ mình tôi)</option>
              </select>
            </div>
            <textarea
              required
              rows={2}
              value={noteForm.content}
              onChange={e => setNoteForm(f => ({ ...f, content: e.target.value }))}
              placeholder="Nội dung ghi chú (ghi chú Riêng tư tuyệt đối không hiển thị với thành viên khác)…"
              className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#102F43]"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={busy}
                className="px-4 py-2 rounded-full bg-[#007F7B] hover:bg-[#006C69] text-white font-label font-semibold disabled:opacity-50"
              >
                Lưu ghi chú
              </button>
            </div>
          </form>

          {visibleNotes.length === 0 ? (
            <p className="text-xs text-[#64748B] text-center py-6">Chưa có ghi chú nào trong mục này.</p>
          ) : (
            <div className="flex flex-col gap-2.5">
              {visibleNotes.map(n => (
                <article key={n.id} className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3]/50 p-3.5 text-xs flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <strong className="font-headline text-sm text-[#102F43]">{n.title}</strong>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-label font-semibold ${
                          n.visibility === 'PRIVATE'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-[#E6F7F7] text-[#0B253B]'
                        }`}
                      >
                        {n.visibility === 'PRIVATE' ? 'Riêng tư' : 'Dùng chung'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteNote(n.id)}
                      className="text-error hover:underline font-label"
                    >
                      Xóa
                    </button>
                  </div>
                  <p className="text-[#64748B] whitespace-pre-wrap leading-relaxed">{n.content}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
