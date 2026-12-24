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

const COMPANIONS = [
  { value: 'Một mình', label: 'Du lịch một mình', icon: 'person', desc: 'Tự do lịch trình, ưu tiên an toàn & linh hoạt' },
  { value: 'Người yêu', label: 'Cặp đôi', icon: 'favorite', desc: 'Không gian lãng mạn, quán đẹp & nghỉ dưỡng' },
  { value: 'Bạn bè', label: 'Nhóm bạn', icon: 'groups', desc: 'Trải nghiệm sôi nổi, ẩm thực & hoạt động nhóm' },
  { value: 'Gia đình', label: 'Gia đình', icon: 'family_restroom', desc: 'Thoải mái, tiện nghi và phù hợp nhiều lứa tuổi' },
  { value: 'Đồng nghiệp', label: 'Đồng nghiệp', icon: 'work', desc: 'Gắn kết tập thể, di chuyển thuận tiện' },
  { value: 'Khác', label: 'Khác', icon: 'diversity_3', desc: 'Tùy chỉnh linh hoạt theo nhu cầu riêng' },
];

const PERSONALITIES = [
  { value: 'Hướng nội, ưu tiên yên tĩnh', label: 'Yêu thích sự yên tĩnh', icon: 'spa', desc: 'Ưu tiên không gian thoáng, ít ồn ào, thư thả ngắm cảnh' },
  { value: 'Hướng ngoại, ưu tiên giao lưu và vui chơi', label: 'Thích giao lưu & khám phá', icon: 'celebration', desc: 'Ưa thích điểm đến sôi động, trải nghiệm văn hóa địa phương' },
  { value: 'Linh hoạt', label: 'Linh hoạt, tùy cảm hứng', icon: 'tune', desc: 'Cân bằng giữa tham quan nổi bật và nghỉ ngơi thoải mái' },
  { value: 'Tùy tâm trạng', label: 'Chưa xác định / Tùy tâm trạng', icon: 'explore', desc: 'Để AI gợi ý đa dạng nhiều sắc thái khác nhau' },
];

const INTERESTS = [
  { value: 'Thiên nhiên', icon: 'forest' },
  { value: 'Biển và đảo', icon: 'beach_access' },
  { value: 'Núi rừng', icon: 'landscape' },
  { value: 'Ẩm thực', icon: 'restaurant' },
  { value: 'Cafe', icon: 'local_cafe' },
  { value: 'Check-in và chụp ảnh', icon: 'photo_camera' },
  { value: 'Nghỉ dưỡng', icon: 'pool' },
  { value: 'Lịch sử và văn hóa', icon: 'account_balance' },
  { value: 'Mua sắm', icon: 'shopping_bag' },
  { value: 'Camping', icon: 'camping' },
  { value: 'Trekking', icon: 'hiking' },
  { value: 'Hoạt động mạo hiểm', icon: 'paragliding' },
  { value: 'Công viên giải trí', icon: 'attractions' },
  { value: 'Vui chơi về đêm', icon: 'nightlife' },
  { value: 'Khám phá địa phương', icon: 'local_activity' },
];

const PACES = [
  { value: 'Thư giãn', label: 'Thư giãn', icon: 'self_improvement', desc: '2–3 điểm/ngày, nhiều thời gian nghỉ ngơi & cafe' },
  { value: 'Cân bằng', label: 'Cân bằng', icon: 'balance', desc: '3–4 điểm/ngày, hài hòa tham quan và thư giãn' },
  { value: 'Năng động', label: 'Khám phá nhiều', icon: 'directions_run', desc: 'Tối ưu thời gian để đi được nhiều điểm đặc sắc nhất' },
];

const BUDGET_PRESETS = [
  { label: '3 triệu', value: 3000000 },
  { label: '5 triệu', value: 5000000 },
  { label: '10 triệu', value: 10000000 },
  { label: '20 triệu', value: 20000000 },
];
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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-8 bg-white border border-[#E2E8F0]/90 rounded-[22px] p-5 sm:p-7 lg:p-8 flex flex-col gap-6 shadow-[0_8px_30px_-14px_rgba(11,37,59,0.1)]">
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

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs font-label text-[#64748B]">Chọn nhanh tổng ngân sách:</span>
            {BUDGET_PRESETS.map(p => (
              <button
                key={p.value}
                type="button"
                onClick={() => updateTotalBudget(p.value)}
                className={`px-3 py-1 rounded-full text-xs font-label font-semibold transition-colors tm-num ${
                  Number(form.totalBudgetVnd) === p.value
                    ? 'bg-[#0B253B] text-white'
                    : 'bg-[#F8F7F3] border border-[#E2E8F0] text-[#102F43] hover:border-[#007F7B]'
                }`}
              >
                {p.label}
              </button>
            ))}
            {days > 0 && (
              <span className="text-xs text-[#007F7B] font-medium ml-auto tm-num">
                {viDate(form.startDate)} → {viDate(form.endDate)} ({days} ngày)
              </span>
            )}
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {COMPANIONS.map(c => {
              const active = form.companionType === c.value;
              return (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setForm(p => ({ ...p, companionType: c.value }))}
                  className={`p-4 rounded-2xl border text-left transition-all flex flex-col gap-2 tm-card-hover ${
                    active
                      ? 'border-[#007F7B] bg-[#E6F7F7]/65 ring-1 ring-[#007F7B]/25'
                      : 'border-[#E2E8F0] bg-[#F8F7F3]/70 hover:border-[#007F7B]/60 hover:bg-white'
                  }`}
                >
                  <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${active ? 'bg-[#0B253B] text-[#A7F3E8]' : 'bg-white text-[#007F7B] border border-[#E2E8F0]'}`}>
                    <span className="material-symbols-outlined text-[19px]" aria-hidden="true">{c.icon}</span>
                  </span>
                  <div>
                    <p className={`font-label text-sm font-bold ${active ? 'text-[#0B253B]' : 'text-[#102F43]'}`}>{c.label}</p>
                    <p className="text-[11px] text-[#64748B] mt-0.5 leading-snug">{c.desc}</p>
                  </div>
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {PERSONALITIES.map(style => {
              const active = form.personalityStyle === style.value;
              return (
                <button
                  key={style.value}
                  type="button"
                  onClick={() => setForm(p => ({ ...p, personalityStyle: style.value }))}
                  className={`p-4 rounded-2xl border text-left transition-all flex items-start gap-3.5 tm-card-hover ${
                    active
                      ? 'border-[#007F7B] bg-[#E6F7F7]/65 ring-1 ring-[#007F7B]/25'
                      : 'border-[#E2E8F0] bg-[#F8F7F3]/70 hover:border-[#007F7B]/60 hover:bg-white'
                  }`}
                >
                  <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${active ? 'bg-[#0B253B] text-[#A7F3E8]' : 'bg-white text-[#007F7B] border border-[#E2E8F0]'}`}>
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">{style.icon}</span>
                  </span>
                  <div>
                    <p className={`font-label text-sm font-bold ${active ? 'text-[#0B253B]' : 'text-[#102F43]'}`}>{style.label}</p>
                    <p className="text-xs text-[#64748B] mt-1 leading-relaxed">{style.desc}</p>
                  </div>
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
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {INTERESTS.map(item => {
              const active = form.interests.includes(item.value);
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setForm(p => ({ ...p, interests: toggleInList(p.interests, item.value) }))}
                  className={`px-3.5 py-3 rounded-xl border font-label text-xs font-semibold transition-all flex items-center justify-between gap-2 text-left ${
                    active
                      ? 'border-[#007F7B] bg-[#0B253B] text-white shadow-xs'
                      : 'border-[#E2E8F0] bg-[#F8F7F3]/70 text-[#102F43] hover:border-[#007F7B] hover:bg-white'
                  }`}
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <span className={`material-symbols-outlined text-[18px] shrink-0 ${active ? 'text-[#A7F3E8]' : 'text-[#007F7B]'}`} aria-hidden="true">
                      {item.icon}
                    </span>
                    <span className="truncate">{item.value}</span>
                  </span>
                  {active && (
                    <span className="material-symbols-outlined text-[16px] text-[#A7F3E8] shrink-0" aria-hidden="true">
                      check_circle
                    </span>
                  )}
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
              {PACES.map(pace => {
                const active = form.pace === pace.value;
                return (
                  <button
                    key={pace.value}
                    type="button"
                    onClick={() => setForm(p => ({ ...p, pace: pace.value }))}
                    className={`p-4 rounded-2xl border text-left transition-all flex flex-col gap-2 tm-card-hover ${
                      active
                        ? 'border-[#007F7B] bg-[#E6F7F7]/65 ring-1 ring-[#007F7B]/25'
                        : 'border-[#E2E8F0] bg-[#F8F7F3]/70 hover:border-[#007F7B]/60 hover:bg-white'
                    }`}
                  >
                    <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${active ? 'bg-[#0B253B] text-[#A7F3E8]' : 'bg-white text-[#007F7B] border border-[#E2E8F0]'}`}>
                      <span className="material-symbols-outlined text-[19px]" aria-hidden="true">{pace.icon}</span>
                    </span>
                    <div>
                      <p className={`font-label text-sm font-bold ${active ? 'text-[#0B253B]' : 'text-[#102F43]'}`}>{pace.label}</p>
                      <p className="text-[11px] text-[#64748B] mt-0.5 leading-snug">{pace.desc}</p>
                    </div>
                  </button>
                );
              })}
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
            <span className="text-[11px] font-label font-semibold uppercase tracking-[0.16em] text-[#007F7B]">
              Bước cuối • Xem lại
            </span>
            <h2 className="font-headline text-xl font-bold text-[#102F43] mt-0.5">
              Xác nhận thông tin trước khi tạo phương án
            </h2>
            <p className="font-body text-sm text-[#64748B] mt-1">
              Kiểm tra lại các lựa chọn bên dưới. Bạn có thể nhấn <strong>Chỉnh sửa</strong> ở từng nhóm mà không mất dữ liệu đã điền.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8F7F3]/70 p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E2E8F0]">
                <strong className="font-headline text-sm font-bold text-[#102F43]">1. Chuyến đi & Ngân sách</strong>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1 text-xs font-label font-semibold text-[#007F7B] hover:text-[#0B253B] transition-colors"
                >
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">edit</span>
                  <span>Chỉnh sửa</span>
                </button>
              </div>
              {form.origin && (
                <p className="text-xs text-[#64748B]">
                  Xuất phát: <strong className="text-[#102F43]">{form.origin}</strong>
                </p>
              )}
              <p className="text-xs text-[#64748B]">
                Điểm đến: <strong className="text-[#102F43]">{form.undecidedDestination ? 'AI tự đề xuất phù hợp' : form.destination}</strong>
              </p>
              <p className="text-xs text-[#64748B] tm-num">
                Thời gian: <strong className="text-[#102F43]">{viDate(form.startDate)} – {viDate(form.endDate)}</strong> ({days} ngày) • {form.travelerCount} người
              </p>
              <p className="text-xs text-[#64748B] tm-num">
                Ngân sách: <strong className="text-[#007F7B]">{money(form.totalBudgetVnd)}</strong> ({money(form.budgetPerPersonVnd)}/người)
              </p>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8F7F3]/70 p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E2E8F0]">
                <strong className="font-headline text-sm font-bold text-[#102F43]">2. Đồng hành & Phong cách</strong>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-1 text-xs font-label font-semibold text-[#007F7B] hover:text-[#0B253B] transition-colors"
                >
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">edit</span>
                  <span>Chỉnh sửa</span>
                </button>
              </div>
              <p className="text-xs text-[#64748B]">
                Nhóm: <strong className="text-[#102F43]">{form.companionType || 'Chưa chọn'}</strong>
              </p>
              <p className="text-xs text-[#64748B]">
                Phong cách: <strong className="text-[#102F43]">{form.personalityStyle || 'Linh hoạt'}</strong>
              </p>
              <p className="text-xs text-[#64748B]">
                Nhịp độ: <strong className="text-[#102F43]">{form.pace}</strong> • Không khí: <strong className="text-[#102F43]">{form.crowdPreference}</strong>
              </p>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8F7F3]/70 p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E2E8F0]">
                <strong className="font-headline text-sm font-bold text-[#102F43]">3. Sở thích & Lưu trú</strong>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="inline-flex items-center gap-1 text-xs font-label font-semibold text-[#007F7B] hover:text-[#0B253B] transition-colors"
                >
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">edit</span>
                  <span>Chỉnh sửa</span>
                </button>
              </div>
              <p className="text-xs text-[#64748B]">
                Sở thích: <strong className="text-[#102F43]">{form.interests.length ? form.interests.join(', ') : 'Mặc định cân bằng'}</strong>
              </p>
              <p className="text-xs text-[#64748B]">
                Lưu trú: <strong className="text-[#102F43]">{form.accommodationTypes.length ? form.accommodationTypes.join(', ') : 'Linh hoạt'}</strong>
              </p>
              <p className="text-xs text-[#64748B]">
                Phương tiện: <strong className="text-[#102F43]">{form.transportModes.length ? form.transportModes.join(', ') : 'Linh hoạt'}</strong>
              </p>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8F7F3]/70 p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E2E8F0]">
                <strong className="font-headline text-sm font-bold text-[#102F43]">4. Ẩm thực & Ràng buộc</strong>
                <button
                  type="button"
                  onClick={() => setStep(8)}
                  className="inline-flex items-center gap-1 text-xs font-label font-semibold text-[#007F7B] hover:text-[#0B253B] transition-colors"
                >
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">edit</span>
                  <span>Chỉnh sửa</span>
                </button>
              </div>
              <p className="text-xs text-[#64748B]">
                Muốn ghé: <strong className="text-[#102F43]">{form.mustVisitPlaces || 'Không bắt buộc'}</strong>
              </p>
              <p className="text-xs text-[#64748B]">
                Cần tránh: <strong className="text-[#102F43]">{form.avoidPlaces || 'Không có'}</strong>
              </p>
              <p className="text-xs text-[#64748B]">
                Ăn chay: <strong className="text-[#102F43]">{form.vegetarian ? 'Ưu tiên quán chay' : 'Không yêu cầu'}</strong>
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#0B253B] text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[#A7F3E8] font-label font-semibold">
                  Khảo sát: Miễn phí
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-white font-label font-semibold">
                  Tạo 3 phương án: 1 AI Credit
                </span>
              </div>
              <p className="text-xs text-white/80 tm-num">
                Số dư hiện tại:{' '}
                <strong className="text-white">{quota?.creditsRemaining ?? '…'} Credits</strong>
                {quota ? ` • Hôm nay đã dùng ${quota.dailyRequestsUsed}/${quota.dailyRequestLimit} lượt` : ''}
              </p>
            </div>
            <button
              type="button"
              disabled={submitting}
              onClick={handleFinalSubmit}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#007F7B] hover:bg-[#006C69] disabled:opacity-50 text-white font-label text-sm font-semibold transition-all shadow-md shrink-0"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">auto_awesome</span>
              <span>{submitting ? 'Đang tạo 3 phương án…' : 'Tạo 3 phương án du lịch dành riêng cho tôi'}</span>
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
            className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-[#0B253B] hover:bg-[#007F7B] text-white font-label text-xs font-semibold transition-colors shadow-xs"
          >
            <span>Tiếp tục</span>
            <span className="material-symbols-outlined text-[17px]" aria-hidden="true">arrow_forward</span>
          </button>
        )}
      </div>
      </section>

      {/* Right Column: Live Trip Summary Panel (Desktop Sticky) */}
      <aside className="hidden lg:flex lg:col-span-4 lg:sticky lg:top-20 flex-col gap-4 rounded-[22px] bg-white border border-[#E2E8F0]/90 p-6 shadow-[0_8px_30px_-14px_rgba(11,37,59,0.1)]">
        <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
          <div>
            <span className="text-[10px] font-label font-semibold uppercase tracking-[0.16em] text-[#007F7B]">
              Bản nháp trực tiếp
            </span>
            <h3 className="font-headline text-base font-bold text-[#102F43]">Tóm tắt chuyến đi</h3>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-[#E6F7F7] text-[#0B253B] text-[11px] font-label font-bold tm-num">
            {step}/9
          </span>
        </div>

        <dl className="flex flex-col gap-3 text-xs">
          <div className="flex items-start justify-between gap-2">
            <dt className="text-[#64748B]">Điểm đến</dt>
            <dd className="font-semibold text-[#102F43] text-right">
              {form.undecidedDestination ? 'AI tự đề xuất phù hợp' : form.destination || 'Chưa nhập'}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-2">
            <dt className="text-[#64748B]">Thời gian</dt>
            <dd className="font-semibold text-[#102F43] text-right tm-num">
              {form.startDate && form.endDate
                ? `${viDate(form.startDate)} → ${viDate(form.endDate)}${days > 0 ? ` (${days} ngày)` : ''}`
                : 'Chưa chọn'}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-2">
            <dt className="text-[#64748B]">Thành viên</dt>
            <dd className="font-semibold text-[#102F43] text-right tm-num">
              {form.travelerCount} người • {form.companionType || '—'}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-2">
            <dt className="text-[#64748B]">Tổng ngân sách</dt>
            <dd className="font-headline font-bold text-[#007F7B] text-right tm-num">
              {money(form.totalBudgetVnd)}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-2">
            <dt className="text-[#64748B]">Bình quân / người</dt>
            <dd className="font-semibold text-[#102F43] text-right tm-num">
              {money(form.budgetPerPersonVnd)}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-2">
            <dt className="text-[#64748B]">Nhịp độ</dt>
            <dd className="font-semibold text-[#102F43] text-right">{form.pace || 'Cân bằng'}</dd>
          </div>
        </dl>

        {form.interests.length > 0 && (
          <div className="pt-3 border-t border-[#E2E8F0] flex flex-col gap-2">
            <span className="text-[11px] font-label text-[#64748B]">
              Sở thích đã chọn ({form.interests.length})
            </span>
            <div className="flex flex-wrap gap-1.5">
              {form.interests.slice(0, 6).map(i => (
                <span key={i} className="px-2.5 py-0.5 rounded-full bg-[#F8F7F3] border border-[#E2E8F0] text-[11px] font-medium text-[#102F43]">
                  {i}
                </span>
              ))}
              {form.interests.length > 6 && (
                <span className="text-[11px] text-[#007F7B] font-semibold">+{form.interests.length - 6}</span>
              )}
            </div>
          </div>
        )}

        <div className="pt-3 border-t border-[#E2E8F0] rounded-xl bg-[#F8F7F3] p-3.5 text-[11px] text-[#64748B] flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <span>Khảo sát 9 bước</span>
            <strong className="text-[#007F7B]">Miễn phí (0 Cr)</strong>
          </div>
          <div className="flex items-center justify-between">
            <span>Tạo 3 phương án AI</span>
            <strong className="text-[#102F43] tm-num">1 Credit</strong>
          </div>
          {quota && (
            <div className="flex items-center justify-between pt-1 border-t border-[#E2E8F0] mt-1">
              <span>Số dư hiện tại</span>
              <strong className="text-[#007F7B] tm-num">{quota.creditsRemaining} Credits</strong>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
