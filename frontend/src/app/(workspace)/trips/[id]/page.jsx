'use client';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CalendarDays, Users, Wallet, ListChecks, Sparkles, MapPin,
  Trash2, Edit3, ArrowLeft, Plus, Download, Printer, ExternalLink, Check, BedDouble
} from 'lucide-react';
import { PageHeading } from '@/components/ui';
import { TripForm } from '@/components/trip-form';
import { TripStays } from '@/components/trip-stays';
import { GoogleMap } from '@/components/google-map';
import { api, errorText, money, viDate, tripDays, mapSearchUrl } from '@/lib/api';

const TABS = [
  { key: 'schedule', label: 'Lịch trình', icon: CalendarDays },
  { key: 'stays', label: 'Chỗ ở', icon: BedDouble },
  { key: 'expenses', label: 'Chi phí & chia tiền', icon: Wallet },
  { key: 'members', label: 'Thành viên', icon: Users },
  { key: 'checklist', label: 'Checklist', icon: ListChecks },
  { key: 'ai', label: 'AI gợi ý', icon: Sparkles },
];

export default function TripDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [trip, setTrip] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editTrip, setEditTrip] = useState(false);
  const [tab, setTab] = useState('schedule');
  const [busy, setBusy] = useState(false);

  const [activityFormOpen, setActivityFormOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState(null);

  const [expenseFormOpen, setExpenseFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [selectedPeople, setSelectedPeople] = useState([]);

  const [editingMember, setEditingMember] = useState(null);
  const [memberName, setMemberName] = useState('');

  const [checkTitle, setCheckTitle] = useState('');

  const [preferences, setPreferences] = useState('');
  const [drafts, setDrafts] = useState([]);
  const [aiDisclaimer, setAiDisclaimer] = useState('');

  useEffect(() => {
    let active = true;
    api(`/trips/${id}`)
      .then(v => {
        if (active) setTrip(v);
      })
      .catch(e => {
        if (active) setError(errorText(e));
      });
    return () => {
      active = false;
    };
  }, [id]);

  function flash(msg) {
    setNotice(msg);
    setTimeout(() => setNotice(prev => (prev === msg ? '' : prev)), 3200);
  }

  async function removeTrip() {
    if (!window.confirm('Bạn có chắc muốn xóa chuyến đi này khỏi tài khoản?')) return;
    setBusy(true);
    try {
      await api(`/trips/${id}`, { method: 'DELETE' });
      router.push('/trips');
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  }

  async function exportJson() {
    if (!trip) return;
    setError('');
    try {
      const payload = await api(`/trips/${trip.id}/export`);
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `tripmate-${trip.id}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      setError(errorText(e));
    }
  }

  function printItinerary() {
    const prev = tab;
    setTab('schedule');
    setTimeout(() => {
      window.print();
      setTab(prev);
    }, 60);
  }

  function openActivityForm(act) {
    setEditingActivity(act ?? null);
    setActivityFormOpen(true);
    setError('');
  }

  async function submitActivity(e) {
    e.preventDefault();
    if (!trip) return;
    const f = new FormData(e.currentTarget);
    const body = {
      date: String(f.get('date')),
      time: String(f.get('time')),
      title: String(f.get('title')).trim(),
      place: String(f.get('place') ?? '').trim(),
      note: String(f.get('note') ?? '').trim(),
    };
    setBusy(true);
    setError('');
    try {
      const path = editingActivity
        ? `/trips/${trip.id}/activities/${editingActivity.id}`
        : `/trips/${trip.id}/activities`;
      const updated = await api(path, {
        method: editingActivity ? 'PUT' : 'POST',
        body: JSON.stringify(body),
      });
      setTrip(updated);
      setActivityFormOpen(false);
      setEditingActivity(null);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  async function deleteActivity(activityId) {
    if (!trip) return;
    setBusy(true);
    setError('');
    try {
      const updated = await api(`/trips/${trip.id}/activities/${activityId}`, { method: 'DELETE' });
      setTrip(updated);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  function openExpenseForm(exp) {
    if (!trip) return;
    setEditingExpense(exp ?? null);
    setSelectedPeople(exp ? exp.participantMemberIds : trip.members.map(m => m.id));
    setExpenseFormOpen(true);
    setError('');
  }

  function toggleParticipant(memberId) {
    setSelectedPeople(prev =>
      prev.includes(memberId) ? prev.filter(x => x !== memberId) : [...prev, memberId]
    );
  }

  async function submitExpense(e) {
    e.preventDefault();
    if (!trip) return;
    if (selectedPeople.length === 0) {
      setError('Chọn ít nhất một thành viên để chia khoản chi.');
      return;
    }
    const f = new FormData(e.currentTarget);
    const body = {
      title: String(f.get('title')).trim(),
      amountVnd: Number(f.get('amountVnd')),
      payerMemberId: Number(f.get('payerMemberId')),
      participantMemberIds: selectedPeople,
    };
    setBusy(true);
    setError('');
    try {
      const path = editingExpense
        ? `/trips/${trip.id}/expenses/${editingExpense.id}`
        : `/trips/${trip.id}/expenses`;
      const updated = await api(path, {
        method: editingExpense ? 'PUT' : 'POST',
        body: JSON.stringify(body),
      });
      setTrip(updated);
      setExpenseFormOpen(false);
      setEditingExpense(null);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  async function deleteExpense(expenseId) {
    if (!trip || !window.confirm('Xóa khoản chi này?')) return;
    setBusy(true);
    setError('');
    try {
      const updated = await api(`/trips/${trip.id}/expenses/${expenseId}`, { method: 'DELETE' });
      setTrip(updated);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  async function submitMember(e) {
    e.preventDefault();
    if (!trip || !memberName.trim()) return;
    setBusy(true);
    setError('');
    try {
      const path = editingMember
        ? `/trips/${trip.id}/members/${editingMember.id}`
        : `/trips/${trip.id}/members`;
      const updated = await api(path, {
        method: editingMember ? 'PUT' : 'POST',
        body: JSON.stringify({ name: memberName.trim() }),
      });
      setTrip(updated);
      setMemberName('');
      setEditingMember(null);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  async function deleteMember(memberId) {
    if (!trip) return;
    setBusy(true);
    setError('');
    try {
      const updated = await api(`/trips/${trip.id}/members/${memberId}`, { method: 'DELETE' });
      setTrip(updated);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  async function submitChecklist(e) {
    e.preventDefault();
    if (!trip || !checkTitle.trim()) return;
    setBusy(true);
    setError('');
    try {
      const updated = await api(`/trips/${trip.id}/checklist`, {
        method: 'POST',
        body: JSON.stringify({ title: checkTitle.trim() }),
      });
      setTrip(updated);
      setCheckTitle('');
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  async function toggleChecklist(itemId, done) {
    if (!trip) return;
    setError('');
    try {
      const updated = await api(`/trips/${trip.id}/checklist/${itemId}`, {
        method: 'PATCH',
        body: JSON.stringify({ done }),
      });
      setTrip(updated);
    } catch (err) {
      setError(errorText(err));
    }
  }

  async function deleteChecklist(itemId) {
    if (!trip) return;
    setError('');
    try {
      const updated = await api(`/trips/${trip.id}/checklist/${itemId}`, { method: 'DELETE' });
      setTrip(updated);
    } catch (err) {
      setError(errorText(err));
    }
  }

  async function requestSuggestions(offlineTemplate) {
    if (!trip) return;
    setBusy(true);
    setError('');
    try {
      const res = await api('/ai/suggest', {
        method: 'POST',
        body: JSON.stringify({ tripId: trip.id, preferences, offlineTemplate }),
      });
      setDrafts(res.activities);
      setAiDisclaimer(res.disclaimer);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  async function applyDrafts() {
    if (!trip || drafts.length === 0) return;
    setBusy(true);
    setError('');
    try {
      const updated = await api(`/trips/${trip.id}/activities/batch`, {
        method: 'POST',
        body: JSON.stringify(drafts),
      });
      setTrip(updated);
      setDrafts([]);
      setTab('schedule');
      flash('Đã thêm lịch trình nháp vào chuyến đi.');
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  if (!trip) {
    return <p className={error ? 'error' : 'muted'}>{error || 'Đang tải chuyến đi…'}</p>;
  }

  const days = tripDays(trip.startDate, trip.endDate);
  const { totalSpentVnd, remainingVnd, balances, transfers } = trip.settlement;
  const budgetPct = trip.budgetVnd > 0 ? Math.min(100, Math.round((totalSpentVnd / trip.budgetVnd) * 100)) : 0;
  const checkDone = trip.checklist.filter(c => c.done).length;

  return (
    <>
      <Link href="/trips" className="text-link no-print"><ArrowLeft size={17} /> Tất cả chuyến đi</Link>
      <PageHeading
        title={trip.title}
        description={`📍 ${trip.destination} · ${viDate(trip.startDate)} — ${viDate(trip.endDate)} · ${days.length} ngày · ${trip.members.length} thành viên`}
        action={
          <div className="form-actions no-print">
            <button className="button secondary" onClick={() => setEditTrip(!editTrip)}><Edit3 size={17} />Sửa</button>
            <button className="button secondary" onClick={exportJson}><Download size={17} />Xuất JSON</button>
            <button className="button secondary" onClick={printItinerary}><Printer size={17} />In / PDF</button>
            <button disabled={busy} className="button danger" onClick={removeTrip}><Trash2 size={17} />Xóa</button>
          </div>
        }
      />
      {notice && <p className="success-banner" role="status">{notice}</p>}
      {error && <p className="error" role="alert">{error}</p>}

      {editTrip ? (
        <TripForm
          trip={trip}
          onSaved={v => {
            setTrip(v);
            setEditTrip(false);
            flash('Đã cập nhật thông tin chuyến đi.');
          }}
          onCancel={() => setEditTrip(false)}
        />
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <Wallet />
              <div>
                <p>Ngân sách dự kiến</p>
                <strong>{money(trip.budgetVnd)}</strong>
              </div>
            </div>
            <div className="stat-card">
              <MapPin />
              <div style={{ width: '100%' }}>
                <p>Đã chi ({budgetPct}%)</p>
                <strong>{money(totalSpentVnd)}</strong>
                <div className="budget-bar">
                  <div className={remainingVnd < 0 ? 'over' : ''} style={{ width: `${budgetPct}%` }} />
                </div>
              </div>
            </div>
            <div className="stat-card">
              <ListChecks />
              <div>
                <p>Còn lại</p>
                <strong className={remainingVnd < 0 ? 'negative' : 'positive'}>{money(remainingVnd)}</strong>
              </div>
            </div>
          </div>

          <section className="panel place-map-panel no-print">
            <h2>Bản đồ điểm đến</h2>
            <GoogleMap destination={trip.destination} />
          </section>

          <div className="tabs" role="tablist">
            {TABS.map(x => (
              <button
                role="tab"
                aria-selected={tab === x.key}
                onClick={() => {
                  setTab(x.key);
                  setError('');
                }}
                key={x.key}
                className={tab === x.key ? 'selected' : ''}
              >
                <x.icon size={18} />
                {x.label}
                {x.key === 'checklist' && trip.checklist.length > 0 && ` (${checkDone}/${trip.checklist.length})`}
              </button>
            ))}
          </div>

          {tab === 'schedule' && (
            <section className="panel">
              <div className="section-heading compact">
                <h2>Lịch trình từng ngày</h2>
                <button className="button primary compact-btn" onClick={() => openActivityForm()}>
                  <Plus size={16} />Thêm hoạt động
                </button>
              </div>

              {activityFormOpen && (
                <form className="inline-card form-stack" onSubmit={submitActivity}>
                  <h3>{editingActivity ? 'Sửa hoạt động' : 'Hoạt động mới'}</h3>
                  <div className="form-row">
                    <label>
                      Ngày
                      <input
                        name="date"
                        type="date"
                        required
                        min={trip.startDate}
                        max={trip.endDate}
                        defaultValue={editingActivity?.date ?? trip.startDate}
                      />
                    </label>
                    <label>
                      Giờ
                      <input
                        name="time"
                        type="time"
                        required
                        defaultValue={editingActivity?.time ?? '09:00'}
                      />
                    </label>
                  </div>
                  <label>
                    Tên hoạt động
                    <input
                      name="title"
                      required
                      maxLength={120}
                      placeholder="Tham quan phố cổ, nhận phòng…"
                      defaultValue={editingActivity?.title ?? ''}
                    />
                  </label>
                  <div className="form-row">
                    <label>
                      Địa điểm (tùy chọn, liên kết Google Maps)
                      <input
                        name="place"
                        maxLength={150}
                        placeholder="Biển Mỹ Khê, Đà Nẵng"
                        defaultValue={editingActivity?.place ?? ''}
                      />
                    </label>
                    <label>
                      Ghi chú
                      <input
                        name="note"
                        maxLength={500}
                        placeholder="Mang theo áo khoác, kiểm tra giờ mở cửa…"
                        defaultValue={editingActivity?.note ?? ''}
                      />
                    </label>
                  </div>
                  <div className="form-actions">
                    <button
                      type="button"
                      className="button secondary compact-btn"
                      onClick={() => {
                        setActivityFormOpen(false);
                        setEditingActivity(null);
                      }}
                    >
                      Hủy
                    </button>
                    <button disabled={busy} className="button primary compact-btn">Lưu hoạt động</button>
                  </div>
                </form>
              )}

              {days.map((d, idx) => {
                const dayItems = trip.activities.filter(a => a.date === d);
                return (
                  <div className="timeline-day" key={d}>
                    <div className="day-badge">
                      <strong>Ngày {idx + 1}</strong>
                      <small>{viDate(d)}</small>
                    </div>
                    <div>
                      {dayItems.length === 0 ? (
                        <p className="muted">Chưa có hoạt động cho ngày này.</p>
                      ) : (
                        dayItems.map(a => (
                          <div className="activity-item" key={a.id}>
                            <div>
                              <strong>
                                <span className="time-badge">{a.time}</span>
                                {a.title}
                              </strong>
                              {a.place && (
                                <p style={{ marginTop: 4 }}>
                                  <a
                                    href={mapSearchUrl(a.place)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-link"
                                    style={{ fontSize: 13 }}
                                  >
                                    {a.place} <ExternalLink size={13} />
                                  </a>
                                </p>
                              )}
                              {a.note && <p className="muted" style={{ fontSize: 13, marginTop: 4 }}>{a.note}</p>}
                            </div>
                            <div className="row-actions">
                              <button className="button secondary compact-btn" onClick={() => openActivityForm(a)}>Sửa</button>
                              <button disabled={busy} className="button danger compact-btn" onClick={() => deleteActivity(a.id)}>Xóa</button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </section>
          )}

          {tab === 'stays' && <TripStays key={trip.id} trip={trip} />}

          {tab === 'expenses' && (
            <>
              <section className="panel">
                <div className="section-heading compact">
                  <h2>Khoản chi nhóm</h2>
                  <button className="button primary compact-btn" onClick={() => openExpenseForm()}>
                    <Plus size={16} />Thêm khoản chi
                  </button>
                </div>

                {expenseFormOpen && (
                  <form className="inline-card form-stack" onSubmit={submitExpense}>
                    <h3>{editingExpense ? 'Sửa khoản chi' : 'Ghi nhận khoản chi mới'}</h3>
                    <div className="form-row">
                      <label>
                        Tên khoản chi
                        <input
                          name="title"
                          required
                          maxLength={120}
                          placeholder="Vé tàu, bữa tối hải sản, taxi…"
                          defaultValue={editingExpense?.title ?? ''}
                        />
                      </label>
                      <label>
                        Số tiền (VNĐ nguyên)
                        <input
                          name="amountVnd"
                          type="number"
                          required
                          min={1}
                          max={1000000000000}
                          step={1}
                          defaultValue={editingExpense?.amountVnd ?? ''}
                        />
                      </label>
                    </div>
                    <label>
                      Người đã thanh toán
                      <select
                        name="payerMemberId"
                        className="select-input"
                        defaultValue={editingExpense?.payerMemberId ?? trip.members[0]?.id}
                      >
                        {trip.members.map(m => (
                          <option key={m.id} value={m.id}>{m.name}</option>
                        ))}
                      </select>
                    </label>
                    <div>
                      <div className="quick-row" style={{ justifyContent: 'space-between', marginBottom: 6 }}>
                        <strong style={{ fontSize: 14 }}>Chia đều cho ({selectedPeople.length} người):</strong>
                        <button
                          type="button"
                          className="text-link"
                          style={{ background: 'none', border: 0, padding: 0 }}
                          onClick={() => setSelectedPeople(trip.members.map(m => m.id))}
                        >
                          Chọn tất cả
                        </button>
                      </div>
                      <div className="checkbox-grid">
                        {trip.members.map(m => (
                          <label key={m.id} className="checkbox-chip">
                            <input
                              type="checkbox"
                              checked={selectedPeople.includes(m.id)}
                              onChange={() => toggleParticipant(m.id)}
                            />
                            <span>{m.name}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                    <div className="form-actions">
                      <button
                        type="button"
                        className="button secondary compact-btn"
                        onClick={() => {
                          setExpenseFormOpen(false);
                          setEditingExpense(null);
                        }}
                      >
                        Hủy
                      </button>
                      <button disabled={busy} className="button primary compact-btn">Lưu khoản chi</button>
                    </div>
                  </form>
                )}

                {trip.expenses.length === 0 ? (
                  <p className="muted">Chưa có khoản chi nào được ghi nhận.</p>
                ) : (
                  trip.expenses.map(e => (
                    <div className="row-item middle" key={e.id}>
                      <div>
                        <strong>{e.title}</strong>
                        <p className="muted" style={{ fontSize: 13 }}>
                          {e.payerName} đã trả · chia đều {e.participantMemberIds.length} người
                        </p>
                      </div>
                      <div className="row-actions">
                        <strong>{money(e.amountVnd)}</strong>
                        <button className="button secondary compact-btn" onClick={() => openExpenseForm(e)}>Sửa</button>
                        <button disabled={busy} className="button danger compact-btn" onClick={() => deleteExpense(e.id)}>Xóa</button>
                      </div>
                    </div>
                  ))
                )}
              </section>

              <div className="split-grid">
                <section className="panel">
                  <h3>Số dư từng thành viên</h3>
                  {balances.map(b => (
                    <div className="row-item middle" key={b.memberId}>
                      <span>{b.name}</span>
                      <strong className={b.balanceVnd > 0 ? 'positive' : b.balanceVnd < 0 ? 'negative' : ''}>
                        {b.balanceVnd > 0 ? '+' : ''}{money(b.balanceVnd)}
                      </strong>
                    </div>
                  ))}
                  <p className="micro" style={{ marginTop: 10 }}>Dương (+): được nhận lại · Âm (-): cần trả thêm · Tổng số dư luôn bằng 0.</p>
                </section>

                <section className="panel">
                  <h3>Gợi ý thanh toán công nợ</h3>
                  {transfers.length === 0 ? (
                    <p className="muted">Không có công nợ giữa các thành viên.</p>
                  ) : (
                    transfers.map((t, i) => (
                      <div className="row-item middle" key={`${t.fromMemberId}-${t.toMemberId}-${i}`}>
                        <span><strong>{t.fromName}</strong> → <strong>{t.toName}</strong></span>
                        <strong className="positive">{money(t.amountVnd)}</strong>
                      </div>
                    ))
                  )}
                  <p className="micro" style={{ marginTop: 10 }}>Chỉ tính toán đối soát nội bộ, không thực hiện chuyển tiền thật.</p>
                </section>
              </div>
            </>
          )}

          {tab === 'members' && (
            <section className="panel">
              <div className="section-heading compact">
                <h2>Thành viên chuyến đi ({trip.members.length}/50)</h2>
              </div>
              <form className="quick-row" style={{ marginBottom: 18 }} onSubmit={submitMember}>
                <input
                  value={memberName}
                  onChange={e => setMemberName(e.target.value)}
                  maxLength={60}
                  required
                  placeholder={editingMember ? 'Đổi tên thành viên…' : 'Nhập tên thành viên mới…'}
                />
                {editingMember && (
                  <button
                    type="button"
                    className="button secondary compact-btn"
                    onClick={() => {
                      setEditingMember(null);
                      setMemberName('');
                    }}
                  >
                    Hủy
                  </button>
                )}
                <button disabled={busy} className="button primary compact-btn">
                  <Plus size={16} />{editingMember ? 'Cập nhật' : 'Thêm người'}
                </button>
              </form>

              {trip.members.map(m => (
                <div className="row-item middle" key={m.id}>
                  <strong>{m.name}</strong>
                  <div className="row-actions">
                    <button
                      className="button secondary compact-btn"
                      onClick={() => {
                        setEditingMember(m);
                        setMemberName(m.name);
                      }}
                    >
                      Đổi tên
                    </button>
                    <button disabled={busy} className="button danger compact-btn" onClick={() => deleteMember(m.id)}>
                      Xóa
                    </button>
                  </div>
                </div>
              ))}
              <p className="notice" style={{ marginTop: 16 }}>
                Danh sách thành viên phục vụ phân bổ lịch trình và chia chi phí nhóm. Dùng chức năng Xuất / Nhập JSON để gửi bản sao chuyến đi cho bạn bè.
              </p>
            </section>
          )}

          {tab === 'checklist' && (
            <section className="panel">
              <div className="section-heading compact">
                <h2>Checklist hành lý & chuẩn bị</h2>
                <span className="tag">{checkDone}/{trip.checklist.length} hoàn tất</span>
              </div>

              <form className="quick-row" style={{ marginBottom: 16 }} onSubmit={submitChecklist}>
                <input
                  value={checkTitle}
                  onChange={e => setCheckTitle(e.target.value)}
                  maxLength={120}
                  required
                  placeholder="Thêm đồ dùng hoặc việc cần chuẩn bị…"
                />
                <button disabled={busy} className="button primary compact-btn">
                  <Plus size={16} />Thêm mục
                </button>
              </form>

              {trip.checklist.length === 0 ? (
                <p className="muted">Chưa có mục nào trong checklist.</p>
              ) : (
                trip.checklist.map(c => (
                  <div className="check-item" key={c.id}>
                    <input
                      id={`chk-${c.id}`}
                      type="checkbox"
                      checked={c.done}
                      onChange={e => toggleChecklist(c.id, e.target.checked)}
                    />
                    <label htmlFor={`chk-${c.id}`} className={`check-label ${c.done ? 'is-done' : ''}`}>
                      {c.title}
                    </label>
                    <button className="button danger compact-btn" onClick={() => deleteChecklist(c.id)}>Xóa</button>
                  </div>
                ))
              )}
            </section>
          )}

          {tab === 'ai' && (
            <section className="panel form-stack">
              <div>
                <h2>AI gợi ý lịch trình</h2>
                <p className="muted">
                  Tạo bản nháp lịch trình dựa trên điểm đến ({trip.destination}), thời gian ({days.length} ngày), ngân sách ({money(trip.budgetVnd)}) và sở thích của nhóm. Chỉ lưu vào chuyến đi khi bạn xác nhận.
                </p>
              </div>
              <p className="notice">
                AI có thể gợi ý sai giờ mở cửa hoặc giá vé. Nếu chưa cấu hình khóa API trên backend (TRIPMATE_AI_KEY, TRIPMATE_AI_MODEL, TRIPMATE_AI_URL), bạn luôn có thể dùng nút Tạo mẫu không cần AI.
              </p>
              <label>
                Sở thích & mong muốn của nhóm
                <textarea
                  className="textarea-input"
                  rows={3}
                  maxLength={400}
                  value={preferences}
                  onChange={e => setPreferences(e.target.value)}
                  placeholder="Ẩm thực địa phương, dạo biển, chụp ảnh bình minh, lịch trình thư thả, tiết kiệm…"
                />
              </label>
              <div className="row-actions">
                <button
                  type="button"
                  disabled={busy}
                  className="button secondary"
                  onClick={() => requestSuggestions(true)}
                >
                  Tạo mẫu không cần AI
                </button>
                <button
                  type="button"
                  disabled={busy}
                  className="button primary"
                  onClick={() => requestSuggestions(false)}
                >
                  <Sparkles size={17} />{busy ? 'Đang tạo gợi ý…' : 'Tạo gợi ý AI'}
                </button>
              </div>

              {drafts.length > 0 && (
                <div className="inline-card">
                  <p className="notice" style={{ marginBottom: 12 }}>{aiDisclaimer}</p>
                  {drafts.map((d, idx) => (
                    <div className="row-item middle" key={`${d.date}-${d.time}-${idx}`}>
                      <div>
                        <strong>{viDate(d.date)} · <span className="time-badge">{d.time}</span>{d.title}</strong>
                        <p className="muted" style={{ fontSize: 13 }}>
                          {d.place && `${d.place} · `}{d.note}
                        </p>
                      </div>
                      <button
                        type="button"
                        className="button danger compact-btn"
                        onClick={() => setDrafts(prev => prev.filter((_, i) => i !== idx))}
                      >
                        Bỏ
                      </button>
                    </div>
                  ))}
                  <div className="form-actions" style={{ marginTop: 14 }}>
                    <button type="button" className="button secondary compact-btn" onClick={() => setDrafts([])}>
                      Xóa bản nháp
                    </button>
                    <button type="button" disabled={busy} className="button primary" onClick={applyDrafts}>
                      <Check size={17} />Thêm bản nháp vào lịch trình ({drafts.length})
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}
        </>
      )}
    </>
  );
}
