'use client';
import { useState } from 'react';
import { money, tripDays, viDate } from '@/lib/api';

const STEPS = [
  { id: 1, label: 'Chuyến đi' },
  { id: 2, label: 'Đồng hành' },
  { id: 3, label: 'Phong cách' },
  { id: 4, label: 'Sở thích' },
  { id: 5, label: 'Nhịp độ' },
  { id: 6, label: 'Ngân sách' },
  { id: 7, label: 'Lưu trú & Đi lại' },
  { id: 8, label: 'Ăn uống & Khác' },
  { id: 9, label: 'Xác nhận' },
];

const COMPANIONS = ['Một mình', 'Người yêu', 'Bạn bè', 'Gia đình', 'Đồng nghiệp', 'Khác'];
const PERSONALITIES = [
  'Hướng nội, ưu tiên yên tĩnh',
  'Hướng ngoại, ưu tiên giao lưu và vui chơi',
  'Linh hoạt',
  'Tùy tâm trạng',
];
const INTERESTS = [
  'Thiên nhiên',
  'Biển và đảo',
  'Núi rừng',
  'Ẩm thực',
  'Cafe',
  'Check-in và chụp ảnh',
  'Nghỉ dưỡng',
  'Lịch sử và văn hóa',
  'Mua sắm',
  'Camping',
  'Trekking',
  'Hoạt động mạo hiểm',
  'Công viên giải trí',
  'Vui chơi về đêm',
  'Khám phá địa phương',
];
const PACES = ['Thư giãn', 'Cân bằng', 'Năng động'];
const CROWDS = ['Yên tĩnh', 'Ít đông đúc', 'Náo nhiệt', 'Không có yêu cầu'];
const SPENDING_STYLES = ['Tiết kiệm', 'Cân đối', 'Thoải mái', 'Cao cấp'];
const PRIORITY_CATS = ['Lưu trú', 'Ẩm thực', 'Trải nghiệm & Vé tham quan', 'Di chuyển tiện nghi', 'Mua sắm'];
const ACCOMMODATIONS = ['Homestay', 'Hostel', 'Khách sạn', 'Resort', 'Villa', 'Camping'];
const TRANSPORTS = ['Xe máy', 'Ô tô', 'Xe khách', 'Tàu hỏa', 'Máy bay', 'Phương tiện công cộng', 'Đi bộ'];

function toggleInList(list, item) {
  return list.includes(item) ? list.filter(x => x !== item) : [...list, item];
}

export default function AiQuestionnaire({
  form,
  setForm,
  step: controlledStep,
  onStepChange,
  quota,
  submitting,
  onSubmit,
}) {
  const [internalStep, setInternalStep] = useState(1);
  const step = typeof controlledStep === 'number' ? controlledStep : internalStep;
  const setStep = next => {
    const resolved = typeof next === 'function' ? next(step) : next;
    if (onStepChange) onStepChange(resolved);
    else setInternalStep(resolved);
  };
  const [stepError, setStepError] = useState('');

  const days = form.startDate && form.endDate && form.endDate >= form.startDate
    ? tripDays(form.startDate, form.endDate).length
    : 0;

  function validateStep(targetStep) {
    setStepError('');
    if (targetStep === 1) {
      if (!form.undecidedDestination && !form.destination.trim()) {
        setStepError('Vui lòng nhập điểm đến hoặc chọn "Chưa biết nên đi đâu".');
        return false;
      }
      if (!form.startDate || !form.endDate) {
        setStepError('Vui lòng chọn đầy đủ ngày khởi hành và ngày kết thúc.');
        return false;
      }
      if (form.endDate < form.startDate) {
        setStepError('Ngày kết thúc không được trước ngày khởi hành.');
        return false;
      }
      if (days > 14) {
        setStepError('AI Travel Planner hỗ trợ tối đa 14 ngày mỗi lần tạo phương án.');
        return false;
      }
      if (form.travelerCount < 1 || form.travelerCount > 30) {
        setStepError('Số người phải từ 1 đến 30.');
        return false;
      }
      if (Number(form.totalBudgetVnd) < 0 || Number(form.budgetPerPersonVnd) < 0) {
        setStepError('Ngân sách không được âm.');
        return false;
      }
    }
    if (targetStep === 2) {
      const ch = Number(form.childrenCount || 0);
      const sn = Number(form.seniorsCount || 0);
      if (ch + sn > Number(form.travelerCount || 1)) {
        setStepError('Tổng số trẻ em và người lớn tuổi không thể vượt quá tổng số người.');
        return false;
      }
    }
    return true;
  }

  function nextStep() {
    if (!validateStep(step)) return;
    setStep(s => Math.min(9, s + 1));
  }

  function prevStep() {
    setStepError('');
    setStep(s => Math.max(1, s - 1));
  }

  function updateTotalBudget(val) {
    const num = Math.max(0, Number(val) || 0);
    const count = Math.max(1, Number(form.travelerCount) || 1);
    setForm(prev => ({
      ...prev,
      totalBudgetVnd: num,
      budgetPerPersonVnd: Math.round(num / count),
    }));
  }

  function updatePerPersonBudget(val) {
    const num = Math.max(0, Number(val) || 0);
    const count = Math.max(1, Number(form.travelerCount) || 1);
    setForm(prev => ({
      ...prev,
      budgetPerPersonVnd: num,
      totalBudgetVnd: num * count,
    }));
  }

  function updateTravelerCount(val) {
    const count = Math.max(1, Math.min(30, Number(val) || 1));
    setForm(prev => ({
      ...prev,
      travelerCount: count,
      budgetPerPersonVnd: prev.totalBudgetVnd ? Math.round(prev.totalBudgetVnd / count) : prev.budgetPerPersonVnd,
    }));
  }

  function handleFinalSubmit() {
    if (!validateStep(1) || !validateStep(2)) return;
    onSubmit();
  }

  return (
    <section className="bg-surface border border-border/80 rounded-2xl p-5 sm:p-7 lg:p-8 flex flex-col gap-6 shadow-sm">
      {/* Mindtrip-inspired Progress Stepper */}
      <div className="flex flex-col gap-3.5 pb-4 border-b border-border/70">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-primary text-on-primary font-headline text-xs font-bold tm-num">
              {step}
            </span>
            <div>
              <span className="font-headline text-sm font-bold text-on-surface block leading-tight">
                {STEPS[step - 1].label}
              </span>
              <span className="text-[11px] text-on-surface-muted tm-num">
                Bước {step} / {STEPS.length} • Tự động lưu bản nháp
              </span>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary/70 text-primary text-xs font-label font-semibold tm-num">
            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">auto_awesome</span>
            <span>Khảo sát 0 Credit • 3 phương án: 1 Credit</span>
          </span>
        </div>

        {/* Continuous Progress Bar + Interactive Step Pills */}
        <div className="h-1.5 w-full rounded-full bg-background overflow-hidden">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${Math.round((step / STEPS.length) * 100)}%` }}
          />
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 tm-scroll-thin" role="tablist" aria-label="Tiến độ khảo sát 9 bước">
          {STEPS.map(s => {
            const done = s.id < step;
            const current = s.id === step;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={current}
                onClick={() => {
                  if (s.id < step || validateStep(step)) setStep(s.id);
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-label whitespace-nowrap transition-all shrink-0 ${
                  current
                    ? 'bg-primary text-on-primary font-semibold shadow-xs'
                    : done
                    ? 'bg-secondary text-primary hover:bg-secondary/80'
                    : 'bg-background text-on-surface-muted border border-border/70 hover:border-primary/50'
                }`}
              >
                {done ? (
                  <span className="material-symbols-outlined text-[13px]" aria-hidden="true">check</span>
                ) : (
                  <span className="tm-num">{s.id}.</span>
                )}
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {stepError && (
        <div role="alert" className="p-3.5 rounded-xl bg-error-container border border-error text-on-error-container text-sm flex items-center gap-2">
          <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">error</span>
          <span>{stepError}</span>
        </div>
      )}

      {/* Animated Step Body Container */}
      <div key={step} className="tm-tab-panel flex flex-col gap-5">

      {/* STEP 1 */}
      {step === 1 && (
        <div className="flex flex-col gap-4">
          <div>
            <h2 className="font-headline text-headline-sm text-on-surface">Thông tin cơ bản về chuyến đi</h2>
            <p className="font-body text-body-md text-on-surface-muted mt-1">
              Cho TripMate AI biết nơi bạn muốn đi, thời gian, số người và ngân sách dự kiến.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Điểm xuất phát</span>
              <input
                value={form.origin}
                onChange={e => setForm(p => ({ ...p, origin: e.target.value }))}
                placeholder="Ví dụ: Hà Nội, TP.HCM..."
                maxLength={120}
                className="rounded-md border border-border bg-background px-3.5 py-2.5 text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </label>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-md text-on-surface">Điểm đến</span>
                <label className="inline-flex items-center gap-1.5 text-xs font-label text-primary cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.undecidedDestination}
                    onChange={e =>
                      setForm(p => ({
                        ...p,
                        undecidedDestination: e.target.checked,
                        destination: e.target.checked ? '' : p.destination,
                      }))
                    }
                    className="rounded-sm border-border text-primary focus:ring-primary"
                  />
                  <span>Chưa biết nên đi đâu</span>
                </label>
              </div>
              <input
                value={form.destination}
                disabled={form.undecidedDestination}
                onChange={e => setForm(p => ({ ...p, destination: e.target.value }))}
                placeholder={
                  form.undecidedDestination
                    ? 'AI sẽ đề xuất điểm đến phù hợp nhất tại Việt Nam'
                    : 'Ví dụ: Ninh Bình, Đà Lạt, Phú Quốc, Huế...'
                }
                maxLength={120}
                className="rounded-md border border-border bg-background px-3.5 py-2.5 text-body-md text-on-surface disabled:opacity-60 focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Ngày khởi hành *</span>
              <input
                type="date"
                value={form.startDate}
                onChange={e => {
                  const v = e.target.value;
                  setForm(p => ({ ...p, startDate: v, endDate: p.endDate < v ? v : p.endDate }));
                }}
                className="rounded-md border border-border bg-background px-3.5 py-2.5 text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">
                Ngày kết thúc * {days > 0 ? `(${days} ngày)` : ''}
              </span>
              <input
                type="date"
                min={form.startDate}
                value={form.endDate}
                onChange={e => setForm(p => ({ ...p, endDate: e.target.value }))}
                className="rounded-md border border-border bg-background px-3.5 py-2.5 text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Số người tham gia *</span>
              <input
                type="number"
                min={1}
                max={30}
                value={form.travelerCount}
                onChange={e => updateTravelerCount(e.target.value)}
                className="rounded-md border border-border bg-background px-3.5 py-2.5 tm-num text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Tổng ngân sách (VND)</span>
                <input
                  type="number"
                  min={0}
                  step={500000}
                  value={form.totalBudgetVnd}
                  onChange={e => updateTotalBudget(e.target.value)}
                  className="rounded-md border border-border bg-background px-3 py-2.5 tm-num text-body-md text-on-surface focus:border-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Mỗi người (VND)</span>
                <input
                  type="number"
                  min={0}
                  step={250000}
                  value={form.budgetPerPersonVnd}
                  onChange={e => updatePerPersonBudget(e.target.value)}
                  className="rounded-md border border-border bg-background px-3 py-2.5 tm-num text-body-md text-on-surface focus:border-primary"
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2 */}
      {step === 2 && (
        <div className="flex flex-col gap-4">
          <div>
            <h2 className="font-headline text-headline-sm text-on-surface">Bạn đi cùng ai?</h2>
            <p className="font-body text-body-md text-on-surface-muted mt-1">
              Giúp AI chọn loại chỗ ở, nhịp độ và hoạt động phù hợp với thành phần nhóm.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {COMPANIONS.map(c => {
              const active = form.companionType === c;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setForm(p => ({ ...p, companionType: c }))}
                  className={`p-4 rounded-xl border text-left font-label text-label-lg transition-colors ${
                    active
                      ? 'border-primary bg-secondary text-primary'
                      : 'border-border bg-background text-on-surface hover:border-primary'
                  }`}
                >
                  {c}
                </button>
              );
            })}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Số trẻ em (nếu có)</span>
              <input
                type="number"
                min={0}
                max={form.travelerCount}
                value={form.childrenCount}
                onChange={e => setForm(p => ({ ...p, childrenCount: Math.max(0, Number(e.target.value) || 0) }))}
                className="rounded-md border border-border bg-background px-3.5 py-2.5 tm-num text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Số người lớn tuổi (nếu có)</span>
              <input
                type="number"
                min={0}
                max={form.travelerCount}
                value={form.seniorsCount}
                onChange={e => setForm(p => ({ ...p, seniorsCount: Math.max(0, Number(e.target.value) || 0) }))}
                className="rounded-md border border-border bg-background px-3.5 py-2.5 tm-num text-body-md"
              />
            </label>
          </div>
        </div>
      )}

      {/* STEP 3 */}
      {step === 3 && (
        <div className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">Phong cách chuyến đi mong muốn</h2>
              <p className="font-body text-body-md text-on-surface-muted mt-1">
                Chỉ dùng để gợi ý không gian và mức độ tương tác phù hợp — bạn có thể bỏ qua bước này.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setForm(p => ({ ...p, personalityStyle: '' }));
                setStep(4);
              }}
              className="text-xs font-label text-primary hover:underline shrink-0"
            >
              Bỏ qua →
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {PERSONALITIES.map(style => {
              const active = form.personalityStyle === style;
              return (
                <button
                  key={style}
                  type="button"
                  onClick={() => setForm(p => ({ ...p, personalityStyle: style }))}
                  className={`p-4 rounded-xl border text-left font-label text-label-lg transition-colors ${
                    active
                      ? 'border-primary bg-secondary text-primary'
                      : 'border-border bg-background text-on-surface hover:border-primary'
                  }`}
                >
                  {style}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 4 */}
      {step === 4 && (
        <div className="flex flex-col gap-4">
          <div>
            <h2 className="font-headline text-headline-sm text-on-surface">Sở thích du lịch của bạn</h2>
            <p className="font-body text-body-md text-on-surface-muted mt-1">
              Chọn nhiều sở thích để AI xây dựng 3 phương án thực sự khác biệt và đúng gu.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {INTERESTS.map(item => {
              const active = form.interests.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setForm(p => ({ ...p, interests: toggleInList(p.interests, item) }))}
                  className={`px-3.5 py-2 rounded-full border font-label text-label-md transition-colors ${
                    active
                      ? 'border-primary bg-primary text-on-primary'
                      : 'border-border bg-background text-on-surface hover:border-primary'
                  }`}
                >
                  {active ? '✓ ' : ''}
                  {item}
                </button>
              );
            })}
          </div>
          <label className="flex flex-col gap-1.5 pt-2">
            <span className="font-label text-label-md text-on-surface">Sở thích khác (tùy chọn)</span>
            <input
              value={form.otherInterests}
              onChange={e => setForm(p => ({ ...p, otherInterests: e.target.value }))}
              placeholder="Ví dụ: Săn mây, chụp ảnh phim, ghé làng nghề gốm..."
              maxLength={200}
              className="rounded-md border border-border bg-background px-3.5 py-2.5 text-body-md"
            />
          </label>
        </div>
      )}

      {/* STEP 5 */}
      {step === 5 && (
        <div className="flex flex-col gap-5">
          <div>
            <h2 className="font-headline text-headline-sm text-on-surface">Nhịp độ & mức độ đông đúc</h2>
            <p className="font-body text-body-md text-on-surface-muted mt-1">
              Cân bằng giữa tham quan, thời gian nghỉ ngơi và mật độ khách du lịch.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md text-on-surface">Nhịp độ mong muốn</span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {PACES.map(pace => (
                <button
                  key={pace}
                  type="button"
                  onClick={() => setForm(p => ({ ...p, pace }))}
                  className={`p-3.5 rounded-xl border font-label text-label-lg transition-colors ${
                    form.pace === pace
                      ? 'border-primary bg-secondary text-primary'
                      : 'border-border bg-background text-on-surface hover:border-primary'
                  }`}
                >
                  {pace}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md text-on-surface">Mức độ đông đúc</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {CROWDS.map(crowd => (
                <button
                  key={crowd}
                  type="button"
                  onClick={() => setForm(p => ({ ...p, crowdPreference: crowd }))}
                  className={`p-3 rounded-xl border font-label text-label-md transition-colors ${
                    form.crowdPreference === crowd
                      ? 'border-primary bg-secondary text-primary'
                      : 'border-border bg-background text-on-surface hover:border-primary'
                  }`}
                >
                  {crowd}
                </button>
              ))}
            </div>
          </div>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Thời gian nghỉ & mức độ di chuyển</span>
            <input
              value={form.restPriority}
              onChange={e => setForm(p => ({ ...p, restPriority: e.target.value }))}
              placeholder="Ví dụ: Không dậy trước 8h sáng, hạn chế di chuyển quá 1 giờ/chặng"
              maxLength={120}
              className="rounded-md border border-border bg-background px-3.5 py-2.5 text-body-md"
            />
          </label>
        </div>
      )}

      {/* STEP 6 */}
      {step === 6 && (
        <div className="flex flex-col gap-5">
          <div>
            <h2 className="font-headline text-headline-sm text-on-surface">Chi tiết ngân sách & ưu tiên chi tiêu</h2>
            <p className="font-body text-body-md text-on-surface-muted mt-1">
              Phân biệt rõ tổng ngân sách của cả nhóm ({form.travelerCount} người) và mức bình quân mỗi người.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Tổng ngân sách cả nhóm (VND)</span>
              <input
                type="number"
                min={0}
                step={500000}
                value={form.totalBudgetVnd}
                onChange={e => updateTotalBudget(e.target.value)}
                className="rounded-md border border-border bg-background px-3.5 py-2.5 tm-num text-body-md"
              />
              <span className="text-xs text-on-surface-muted">Hiện tại: {money(form.totalBudgetVnd)}</span>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Ngân sách mỗi người (VND)</span>
              <input
                type="number"
                min={0}
                step={250000}
                value={form.budgetPerPersonVnd}
                onChange={e => updatePerPersonBudget(e.target.value)}
                className="rounded-md border border-border bg-background px-3.5 py-2.5 tm-num text-body-md"
              />
              <span className="text-xs text-on-surface-muted">Bình quân: {money(form.budgetPerPersonVnd)} / người</span>
            </label>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md text-on-surface">Phong cách chi tiêu</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {SPENDING_STYLES.map(st => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setForm(p => ({ ...p, spendingStyle: st }))}
                  className={`p-3 rounded-xl border font-label text-label-md ${
                    form.spendingStyle === st
                      ? 'border-primary bg-secondary text-primary'
                      : 'border-border bg-background text-on-surface hover:border-primary'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md text-on-surface">Khoản chi ưu tiên đầu tư</span>
            <div className="flex flex-wrap gap-2">
              {PRIORITY_CATS.map(cat => {
                const active = form.priorityCategories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setForm(p => ({ ...p, priorityCategories: toggleInList(p.priorityCategories, cat) }))}
                    className={`px-3.5 py-2 rounded-full border font-label text-label-md ${
                      active
                        ? 'border-primary bg-primary text-on-primary'
                        : 'border-border bg-background text-on-surface hover:border-primary'
                    }`}
                  >
                    {active ? '✓ ' : ''}
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="inline-flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={form.includeReserve}
              onChange={e => setForm(p => ({ ...p, includeReserve: e.target.checked }))}
              className="rounded-sm border-border text-primary focus:ring-primary"
            />
            <span className="font-label text-label-md text-on-surface">
              Tự động trích thêm khoản chi phí dự phòng (~10% tổng ngân sách)
            </span>
          </label>
        </div>
      )}

      {/* STEP 7 */}
      {step === 7 && (
        <div className="flex flex-col gap-5">
          <div>
            <h2 className="font-headline text-headline-sm text-on-surface">Lưu trú & phương tiện di chuyển</h2>
            <p className="font-body text-body-md text-on-surface-muted mt-1">
              Chọn một hoặc nhiều loại hình lưu trú và phương tiện phù hợp.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md text-on-surface">Loại lưu trú ưu tiên</span>
            <div className="flex flex-wrap gap-2">
              {ACCOMMODATIONS.map(acc => {
                const active = form.accommodationTypes.includes(acc);
                return (
                  <button
                    key={acc}
                    type="button"
                    onClick={() => setForm(p => ({ ...p, accommodationTypes: toggleInList(p.accommodationTypes, acc) }))}
                    className={`px-3.5 py-2 rounded-full border font-label text-label-md ${
                      active
                        ? 'border-primary bg-primary text-on-primary'
                        : 'border-border bg-background text-on-surface hover:border-primary'
                    }`}
                  >
                    {active ? '✓ ' : ''}
                    {acc}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md text-on-surface">Phương tiện di chuyển</span>
            <div className="flex flex-wrap gap-2">
              {TRANSPORTS.map(tr => {
                const active = form.transportModes.includes(tr);
                return (
                  <button
                    key={tr}
                    type="button"
                    onClick={() => setForm(p => ({ ...p, transportModes: toggleInList(p.transportModes, tr) }))}
                    className={`px-3.5 py-2 rounded-full border font-label text-label-md ${
                      active
                        ? 'border-primary bg-primary text-on-primary'
                        : 'border-border bg-background text-on-surface hover:border-primary'
                    }`}
                  >
                    {active ? '✓ ' : ''}
                    {tr}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* STEP 8 */}
      {step === 8 && (
        <div className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">Ẩm thực & yêu cầu đặc biệt (tùy chọn)</h2>
              <p className="font-body text-body-md text-on-surface-muted mt-1">
                Không nhập thông tin nhạy cảm cá nhân. Bạn có thể bỏ qua bất kỳ ô nào không cần thiết.
              </p>
            </div>
            <button type="button" onClick={() => setStep(9)} className="text-xs font-label text-primary hover:underline shrink-0">
              Bỏ qua →
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Món ăn yêu thích</span>
              <input
                value={form.favoriteFoods}
                onChange={e => setForm(p => ({ ...p, favoriteFoods: e.target.value }))}
                placeholder="Ví dụ: Hải sản, bún bò, cà phê rang xay..."
                maxLength={200}
                className="rounded-md border border-border bg-background px-3.5 py-2.5 text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Hạn chế thực phẩm / dị ứng</span>
              <input
                value={form.dietaryRestrictions}
                onChange={e => setForm(p => ({ ...p, dietaryRestrictions: e.target.value }))}
                placeholder="Ví dụ: Không ăn đồ cay, dị ứng hải sản..."
                maxLength={200}
                className="rounded-md border border-border bg-background px-3.5 py-2.5 text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Địa điểm nhất định muốn ghé</span>
              <input
                value={form.mustVisitPlaces}
                onChange={e => setForm(p => ({ ...p, mustVisitPlaces: e.target.value }))}
                placeholder="Ví dụ: Đồi chè Cầu Đất, Phố cổ Hội An..."
                maxLength={250}
                className="rounded-md border border-border bg-background px-3.5 py-2.5 text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Địa điểm / trải nghiệm muốn tránh</span>
              <input
                value={form.avoidPlaces}
                onChange={e => setForm(p => ({ ...p, avoidPlaces: e.target.value }))}
                placeholder="Ví dụ: Nơi quá đông khách, leo núi dốc..."
                maxLength={250}
                className="rounded-md border border-border bg-background px-3.5 py-2.5 text-body-md"
              />
            </label>
          </div>
          <label className="inline-flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={form.vegetarian}
              onChange={e => setForm(p => ({ ...p, vegetarian: e.target.checked }))}
              className="rounded-sm border-border text-primary focus:ring-primary"
            />
            <span className="font-label text-label-md text-on-surface">Ưu tiên quán chay / có lựa chọn món chay</span>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Yêu cầu di chuyển / ghi chú bổ sung</span>
            <textarea
              rows={2}
              value={form.extraNotes}
              onChange={e => setForm(p => ({ ...p, extraNotes: e.target.value }))}
              placeholder="Ví dụ: Có xe đẩy trẻ em, cần đường dễ đi..."
              maxLength={400}
              className="rounded-md border border-border bg-background px-3.5 py-2.5 text-body-md"
            />
          </label>
        </div>
      )}

      {/* STEP 9: REVIEW & CONFIRM */}
      {step === 9 && (
        <div className="flex flex-col gap-5">
          <div>
            <h2 className="font-headline text-headline-sm text-on-surface">Xác nhận thông tin trước khi tạo phương án</h2>
            <p className="font-body text-body-md text-on-surface-muted mt-1">
              Kiểm tra lại các lựa chọn. AI chỉ được gọi khi bạn nhấn nút xác nhận bên dưới.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="rounded-xl border border-border bg-background p-4 flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <strong className="font-title text-title-md text-on-surface">1. Chuyến đi & Ngân sách</strong>
                <button type="button" onClick={() => setStep(1)} className="text-xs font-label text-primary hover:underline">
                  Sửa
                </button>
              </div>
              <p className="text-sm text-on-surface-muted">
                Điểm đến: <strong className="text-on-surface">{form.undecidedDestination ? 'AI đề xuất phù hợp' : form.destination}</strong>
              </p>
              <p className="text-sm text-on-surface-muted">
                Thời gian: {viDate(form.startDate)} – {viDate(form.endDate)} ({days} ngày) • {form.travelerCount} người
              </p>
              <p className="text-sm text-on-surface-muted tm-num">
                Tổng: {money(form.totalBudgetVnd)} ({money(form.budgetPerPersonVnd)}/người)
              </p>
            </div>

            <div className="rounded-xl border border-border bg-background p-4 flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <strong className="font-title text-title-md text-on-surface">2. Đồng hành & Phong cách</strong>
                <button type="button" onClick={() => setStep(2)} className="text-xs font-label text-primary hover:underline">
                  Sửa
                </button>
              </div>
              <p className="text-sm text-on-surface-muted">Nhóm: {form.companionType || 'Chưa chọn'}</p>
              <p className="text-sm text-on-surface-muted">Phong cách: {form.personalityStyle || 'Linh hoạt'}</p>
              <p className="text-sm text-on-surface-muted">
                Nhịp độ: {form.pace} • Đông đúc: {form.crowdPreference}
              </p>
            </div>

            <div className="rounded-xl border border-border bg-background p-4 flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <strong className="font-title text-title-md text-on-surface">3. Sở thích & Lưu trú</strong>
                <button type="button" onClick={() => setStep(4)} className="text-xs font-label text-primary hover:underline">
                  Sửa
                </button>
              </div>
              <p className="text-sm text-on-surface-muted">
                Sở thích: {form.interests.length ? form.interests.join(', ') : 'Mặc định cân bằng'}
              </p>
              <p className="text-sm text-on-surface-muted">
                Lưu trú: {form.accommodationTypes.length ? form.accommodationTypes.join(', ') : 'Linh hoạt'}
              </p>
              <p className="text-sm text-on-surface-muted">
                Phương tiện: {form.transportModes.length ? form.transportModes.join(', ') : 'Linh hoạt'}
              </p>
            </div>

            <div className="rounded-xl border border-border bg-background p-4 flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <strong className="font-title text-title-md text-on-surface">4. Ăn uống & Ràng buộc</strong>
                <button type="button" onClick={() => setStep(8)} className="text-xs font-label text-primary hover:underline">
                  Sửa
                </button>
              </div>
              <p className="text-sm text-on-surface-muted">
                Muốn ghé: {form.mustVisitPlaces || 'Không bắt buộc'}
              </p>
              <p className="text-sm text-on-surface-muted">
                Cần tránh: {form.avoidPlaces || 'Không có'}
              </p>
              <p className="text-sm text-on-surface-muted">
                Ăn chay: {form.vegetarian ? 'Có' : 'Không'}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-primary/30 bg-primary-container/50 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm text-on-surface">
              <span className="material-symbols-outlined text-[22px] text-primary">bolt</span>
              <span>
                Dự kiến tiêu tốn <strong>1 AI Credit</strong> • Bạn còn{' '}
                <strong className="tm-num text-primary">{quota?.creditsRemaining ?? '…'}</strong> credits
                {quota ? ` (hôm nay đã dùng ${quota.dailyRequestsUsed}/${quota.dailyRequestLimit} lượt)` : ''}.
              </span>
            </div>
            <button
              type="button"
              disabled={submitting}
              onClick={handleFinalSubmit}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-50 font-label text-label-lg transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">auto_awesome</span>
              <span>{submitting ? 'Đang gửi yêu cầu AI…' : 'Tạo 3 phương án du lịch dành riêng cho tôi'}</span>
            </button>
          </div>
        </div>
      )}
      </div>

      {/* Navigation buttons */}
      <div className="pt-4 border-t border-border flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={step === 1 || submitting}
          onClick={prevStep}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md border border-border bg-surface text-on-surface hover:border-primary disabled:opacity-40 font-label text-label-md"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          <span>Bước trước</span>
        </button>

        {step < 9 && (
          <button
            type="button"
            onClick={nextStep}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"
          >
            <span>Tiếp tục</span>
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </button>
        )}
      </div>
    </section>
  );
}
