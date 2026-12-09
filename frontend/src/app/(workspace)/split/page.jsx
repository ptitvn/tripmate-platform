'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Users, Plus, ArrowRight } from 'lucide-react';
import { PageHeading, EmptyState } from '@/components/ui';
import { TripQuickActions } from '@/components/trip-quick-actions';
import { api, errorText, money } from '@/lib/api';

export default function SplitPage() {
  const [trips, setTrips] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [selectedPeople, setSelectedPeople] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api('/trips')
      .then(list => {
        if (!active) return;
        setTrips(list);
        if (list.length > 0) setSelectedId(list[0].id);
      })
      .catch(e => {
        if (active) setError(errorText(e));
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    let active = true;
    api(`/trips/${selectedId}`)
      .then(d => {
        if (!active) return;
        setDetail(d);
        setSelectedPeople(d.members.map(m => m.id));
      })
      .catch(e => {
        if (active) setError(errorText(e));
      });
    return () => {
      active = false;
    };
  }, [selectedId]);

  async function addQuickExpense(e) {
    e.preventDefault();
    if (!detail) return;
    if (selectedPeople.length === 0) {
      setError('Chọn ít nhất một người để chia chi phí.');
      return;
    }
    const form = e.currentTarget;
    const f = new FormData(form);
    setBusy(true);
    setError('');
    try {
      const updated = await api(`/trips/${detail.id}/expenses`, {
        method: 'POST',
        body: JSON.stringify({
          title: String(f.get('title')).trim(),
          amountVnd: Number(f.get('amountVnd')),
          payerMemberId: Number(f.get('payerMemberId')),
          participantMemberIds: selectedPeople,
        }),
      });
      setDetail(updated);
      form.reset();
      setSelectedPeople(updated.members.map(m => m.id));
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeading
        eyebrow="ĐỐI SOÁT CÔNG NỢ"
        title="Chia tiền nhóm"
        description="Chia đều chi phí theo VND nguyên (tổng số dư luôn bằng 0) và tự động gợi ý các khoản thanh toán tối ưu."
        action={
          detail && (
            <Link href={`/trips/${detail.id}`} className="button secondary">
              Mở chi tiết chuyến <ArrowRight size={16} />
            </Link>
          )
        }
      />
      {error && <p className="error" role="alert">{error}</p>}

      {trips === null ? (
        <p className="muted">Đang tải danh sách chuyến đi…</p>
      ) : trips.length === 0 ? (
        <EmptyState
          title="Chưa có chuyến đi để chia tiền"
          description="Tạo chuyến đi mới hoặc thêm chuyến mẫu (900.000 đ chia 3 người) để kiểm thử tính năng chia tiền."
          action={<TripQuickActions onError={setError} />}
        />
      ) : (
        <>
          <div className="panel" style={{ marginBottom: 18 }}>
            <label style={{ fontWeight: 700, display: 'block', marginBottom: 8 }}>
              <Users size={16} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 6 }} />
              Chọn chuyến đi cần đối soát
            </label>
            <select
              className="select-input"
              value={selectedId ?? ''}
              onChange={e => setSelectedId(Number(e.target.value))}
            >
              {trips.map(t => (
                <option key={t.id} value={t.id}>
                  {t.title} ({t.destination})
                </option>
              ))}
            </select>
          </div>

          {detail && (
            <>
              <div className="split-grid" style={{ marginTop: 0, marginBottom: 18 }}>
                <section className="panel">
                  <h3>Số dư từng thành viên</h3>
                  {detail.settlement.balances.map(b => (
                    <div className="row-item middle" key={b.memberId}>
                      <span>{b.name}</span>
                      <strong className={b.balanceVnd > 0 ? 'positive' : b.balanceVnd < 0 ? 'negative' : ''}>
                        {b.balanceVnd > 0 ? '+' : ''}{money(b.balanceVnd)}
                      </strong>
                    </div>
                  ))}
                  <p className="micro" style={{ marginTop: 10 }}>
                    Tổng đã chi: <strong>{money(detail.settlement.totalSpentVnd)}</strong> · Dương: được nhận · Âm: cần trả.
                  </p>
                </section>

                <section className="panel">
                  <h3>Gợi ý thanh toán</h3>
                  {detail.settlement.transfers.length === 0 ? (
                    <p className="muted">Không có công nợ cần thanh toán.</p>
                  ) : (
                    detail.settlement.transfers.map((t, idx) => (
                      <div className="row-item middle" key={`${t.fromMemberId}-${t.toMemberId}-${idx}`}>
                        <span><strong>{t.fromName}</strong> → <strong>{t.toName}</strong></span>
                        <strong className="positive">{money(t.amountVnd)}</strong>
                      </div>
                    ))
                  )}
                  <p className="micro" style={{ marginTop: 10 }}>
                    Chỉ tính toán đối soát, không thực hiện giao dịch ngân hàng.
                  </p>
                </section>
              </div>

              <section className="panel">
                <h3>Thêm nhanh khoản chi vào “{detail.title}”</h3>
                <form className="form-stack" onSubmit={addQuickExpense}>
                  <div className="form-row">
                    <label>
                      Tên khoản chi
                      <input name="title" required maxLength={120} placeholder="Ăn trưa, vé tham quan, xăng xe…" />
                    </label>
                    <label>
                      Số tiền (VNĐ)
                      <input name="amountVnd" type="number" required min={1} max={1000000000000} step={1} placeholder="300000" />
                    </label>
                  </div>
                  <label>
                    Người đã trả
                    <select name="payerMemberId" className="select-input" defaultValue={detail.members[0]?.id}>
                      {detail.members.map(m => (
                        <option key={m.id} value={m.id}>{m.name}</option>
                      ))}
                    </select>
                  </label>
                  <div>
                    <strong style={{ fontSize: 14 }}>Chia đều cho ({selectedPeople.length} người):</strong>
                    <div className="checkbox-grid">
                      {detail.members.map(m => (
                        <label key={m.id} className="checkbox-chip">
                          <input
                            type="checkbox"
                            checked={selectedPeople.includes(m.id)}
                            onChange={() =>
                              setSelectedPeople(prev =>
                                prev.includes(m.id) ? prev.filter(x => x !== m.id) : [...prev, m.id]
                              )
                            }
                          />
                          <span>{m.name}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className="form-actions">
                    <button disabled={busy} className="button primary">
                      <Plus size={17} />{busy ? 'Đang lưu…' : 'Lưu khoản chi'}
                    </button>
                  </div>
                </form>
              </section>
            </>
          )}
        </>
      )}
    </>
  );
}
