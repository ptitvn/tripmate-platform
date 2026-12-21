'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import WorkspaceLayout from '@/components/layouts/WorkspaceLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { errorText } from '@/lib/api';
import {
  deleteTravelPreferences,
  getTravelPreferences,
  saveTravelPreferences,
} from '@/services/ai-phase05.service';

const INTEREST_OPTIONS = [
  'Thiên nhiên', 'Biển và đảo', 'Núi rừng', 'Ẩm thực', 'Cafe', 'Check-in và chụp ảnh',
  'Nghỉ dưỡng', 'Lịch sử và văn hóa', 'Mua sắm', 'Camping', 'Trekking', 'Khám phá địa phương',
];
const ACCOMMODATION_OPTIONS = ['Homestay', 'Hostel', 'Khách sạn', 'Resort', 'Villa', 'Camping'];
const TRANSPORT_OPTIONS = ['Xe máy', 'Ô tô', 'Xe khách', 'Tàu hỏa', 'Máy bay', 'Đi bộ'];

function PreferencesContent() {
  const [form, setForm] = useState({
    useInPlanner: true,
    travelStyle: 'Cân bằng',
    personalityStyle: 'Linh hoạt',
    interests: [],
    pace: 'Cân bằng',
    crowdPreference: 'Ít đông đúc',
    transportModes: [],
    accommodationTypes: [],
    favoriteFoods: '',
    vegetarian: false,
    dietaryRestrictions: '',
    mobilityNeeds: '',
    usualBudgetVnd: 6000000,
    favoriteActivities: '',
    avoidActivities: '',
    favoriteDestinations: '',
    extraNotes: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getTravelPreferences()
      .then(data => {
        if (!active || !data) return;
        setForm({
          useInPlanner: data.useInPlanner ?? true,
          travelStyle: data.travelStyle || 'Cân bằng',
          personalityStyle: data.personalityStyle || 'Linh hoạt',
          interests: Array.isArray(data.interests) ? data.interests : [],
          pace: data.pace || 'Cân bằng',
          crowdPreference: data.crowdPreference || 'Ít đông đúc',
          transportModes: Array.isArray(data.transportModes) ? data.transportModes : [],
          accommodationTypes: Array.isArray(data.accommodationTypes) ? data.accommodationTypes : [],
          favoriteFoods: data.favoriteFoods || '',
          vegetarian: Boolean(data.vegetarian),
          dietaryRestrictions: data.dietaryRestrictions || '',
          mobilityNeeds: data.mobilityNeeds || '',
          usualBudgetVnd: data.usualBudgetVnd || 0,
          favoriteActivities: data.favoriteActivities || '',
          avoidActivities: data.avoidActivities || '',
          favoriteDestinations: data.favoriteDestinations || '',
          extraNotes: data.extraNotes || '',
        });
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
  }, []);

  function toggleItem(field, value) {
    setForm(f => {
      const list = f[field] || [];
      return { ...f, [field]: list.includes(value) ? list.filter(x => x !== value) : [...list, value] };
    });
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setBanner('');
    try {
      await saveTravelPreferences({
        ...form,
        usualBudgetVnd: Math.max(0, Number(form.usualBudgetVnd) || 0),
      });
      setBanner('Đã lưu hồ sơ sở thích du lịch cá nhân (0 AI Credit).');
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm('Xóa hồ sơ sở thích đã lưu và khôi phục mặc định?')) return;
    setError('');
    try {
      await deleteTravelPreferences();
      setForm({
        useInPlanner: true, travelStyle: 'Cân bằng', personalityStyle: 'Linh hoạt', interests: [],
        pace: 'Cân bằng', crowdPreference: 'Không có yêu cầu', transportModes: [], accommodationTypes: [],
        favoriteFoods: '', vegetarian: false, dietaryRestrictions: '', mobilityNeeds: '',
        usualBudgetVnd: 0, favoriteActivities: '', avoidActivities: '', favoriteDestinations: '', extraNotes: '',
      });
      setBanner('Đã xóa hồ sơ sở thích và khôi phục lựa chọn mặc định.');
    } catch (err) {
      setError(errorText(err));
    }
  }

  return (
    <main className="flex-1 w-full max-w-[1040px] mx-auto px-gutter-md lg:px-gutter-lg py-gutter-lg flex flex-col gap-6">
      <section className="rounded-xl border border-border bg-surface p-gutter-lg shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-md text-on-surface">Hồ sơ sở thích du lịch cá nhân</h1>
          <p className="text-sm text-on-surface-muted mt-0.5">
            Lưu sẵn các lựa chọn quen thuộc để điền nhanh cho AI Travel Planner. Bạn luôn có thể đổi riêng cho từng chuyến đi.
          </p>
        </div>
        <Link href="/ai-planner" className="px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-label font-semibold shrink-0">
          Mở AI Travel Planner →
        </Link>
      </section>

      <section className="rounded-2xl border border-[#087F73]/25 bg-[#DCEDE5]/45 p-4 text-xs text-[#103D35] space-y-1">
        <p className="font-semibold">Quyền kiểm soát ghi nhớ sở thích cá nhân</p>
        <p>
          TripMate tách riêng trí nhớ trong từng cuộc hội thoại và hồ sơ lâu dài tại đây. Dữ liệu chỉ được lưu khi bạn chủ động nhấn Lưu, có thể tắt/xóa bất cứ lúc nào, không bao giờ tự lưu nội dung nhạy cảm (vị trí chính xác, mã đặt chỗ, thanh toán hay toàn bộ tin nhắn chat), và yêu cầu rõ trong chuyến đi hiện tại luôn được ưu tiên hơn sở thích đã lưu.
        </p>
      </section>

      {banner && <div role="status" className="rounded-lg border border-success/40 bg-success-container p-3 text-xs text-on-success-container">{banner}</div>}
      {error && <div role="alert" className="rounded-lg border border-error bg-error-container p-3 text-xs text-on-error-container">{error}</div>}

      {loading ? (
        <div className="h-64 rounded-xl border border-border bg-surface animate-pulse" />
      ) : (
        <form onSubmit={handleSave} className="rounded-xl border border-border bg-surface p-gutter-lg shadow-sm flex flex-col gap-5 text-sm">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-on-surface cursor-pointer">
            <input
              type="checkbox"
              checked={form.useInPlanner}
              onChange={e => setForm(f => ({ ...f, useInPlanner: e.target.checked }))}
            />
            <span>Cho phép điền sẵn hồ sơ sở thích này khi bắt đầu AI Travel Planner</span>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="flex flex-col gap-1 text-xs">
              <span className="text-on-surface-muted">Phong cách cá nhân (tự chọn)</span>
              <select value={form.personalityStyle} onChange={e => setForm(f => ({ ...f, personalityStyle: e.target.value }))} className="rounded-md border border-border bg-background px-3 py-2 text-sm">
                <option value="Linh hoạt">Linh hoạt</option>
                <option value="Hướng nội, ưu tiên yên tĩnh">Hướng nội, ưu tiên yên tĩnh</option>
                <option value="Hướng ngoại, ưu tiên giao lưu">Hướng ngoại, ưu tiên giao lưu</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="text-on-surface-muted">Nhịp độ chuyến đi</span>
              <select value={form.pace} onChange={e => setForm(f => ({ ...f, pace: e.target.value }))} className="rounded-md border border-border bg-background px-3 py-2 text-sm">
                <option value="Thư giãn">Thư giãn</option>
                <option value="Cân bằng">Cân bằng</option>
                <option value="Năng động">Năng động</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="text-on-surface-muted">Mức độ đông đúc</span>
              <select value={form.crowdPreference} onChange={e => setForm(f => ({ ...f, crowdPreference: e.target.value }))} className="rounded-md border border-border bg-background px-3 py-2 text-sm">
                <option value="Yên tĩnh">Yên tĩnh</option>
                <option value="Ít đông đúc">Ít đông đúc</option>
                <option value="Náo nhiệt">Náo nhiệt</option>
                <option value="Không có yêu cầu">Không có yêu cầu</option>
              </select>
            </label>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-xs font-label text-on-surface-muted">Sở thích du lịch</span>
            <div className="flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map(it => (
                <button
                  key={it}
                  type="button"
                  onClick={() => toggleItem('interests', it)}
                  className={`px-3 py-1.5 rounded-full text-xs border ${
                    form.interests.includes(it) ? 'border-primary bg-primary text-on-primary' : 'border-border bg-background text-on-surface'
                  }`}
                >
                  {it}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-label text-on-surface-muted">Loại lưu trú ưu tiên</span>
              <div className="flex flex-wrap gap-1.5">
                {ACCOMMODATION_OPTIONS.map(a => (
                  <button key={a} type="button" onClick={() => toggleItem('accommodationTypes', a)} className={`px-2.5 py-1 rounded-full text-xs border ${form.accommodationTypes.includes(a) ? 'border-primary bg-secondary text-primary font-semibold' : 'border-border bg-background'}`}>
                    {a}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-xs font-label text-on-surface-muted">Phương tiện yêu thích</span>
              <div className="flex flex-wrap gap-1.5">
                {TRANSPORT_OPTIONS.map(t => (
                  <button key={t} type="button" onClick={() => toggleItem('transportModes', t)} className={`px-2.5 py-1 rounded-full text-xs border ${form.transportModes.includes(t) ? 'border-primary bg-secondary text-primary font-semibold' : 'border-border bg-background'}`}>
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <label className="flex flex-col gap-1">
              <span className="text-on-surface-muted">Ngân sách thường dùng mỗi chuyến (VND)</span>
              <input type="number" min={0} step={500000} value={form.usualBudgetVnd} onChange={e => setForm(f => ({ ...f, usualBudgetVnd: e.target.value }))} className="rounded-md border border-border bg-background px-3 py-2 text-sm font-mono" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-on-surface-muted">Điểm đến yêu thích</span>
              <input value={form.favoriteDestinations} onChange={e => setForm(f => ({ ...f, favoriteDestinations: e.target.value }))} placeholder="Đà Lạt, Ninh Bình, Phú Quốc…" className="rounded-md border border-border bg-background px-3 py-2 text-sm" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-on-surface-muted">Sở thích ẩm thực</span>
              <input value={form.favoriteFoods} onChange={e => setForm(f => ({ ...f, favoriteFoods: e.target.value }))} placeholder="Hải sản, đặc sản địa phương…" className="rounded-md border border-border bg-background px-3 py-2 text-sm" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-on-surface-muted">Hoạt động muốn tránh</span>
              <input value={form.avoidActivities} onChange={e => setForm(f => ({ ...f, avoidActivities: e.target.value }))} placeholder="Bar ồn ào, leo núi dốc…" className="rounded-md border border-border bg-background px-3 py-2 text-sm" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-on-surface-muted">Hạn chế thực phẩm / Dị ứng (Tùy chọn)</span>
              <input value={form.dietaryRestrictions} onChange={e => setForm(f => ({ ...f, dietaryRestrictions: e.target.value }))} placeholder="Chỉ lưu nếu bạn đồng ý sử dụng khi lập lịch trình" className="rounded-md border border-border bg-background px-3 py-2 text-sm" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-on-surface-muted">Yêu cầu khả năng di chuyển (Tùy chọn)</span>
              <input value={form.mobilityNeeds} onChange={e => setForm(f => ({ ...f, mobilityNeeds: e.target.value }))} placeholder="Ít bậc thang, phù hợp xe đẩy…" className="rounded-md border border-border bg-background px-3 py-2 text-sm" />
            </label>
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-on-surface">
            <input type="checkbox" checked={form.vegetarian} onChange={e => setForm(f => ({ ...f, vegetarian: e.target.checked }))} />
            <span>Ưu tiên món chay / quán chay</span>
          </label>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border">
            <button type="button" onClick={handleDelete} className="px-3.5 py-2 rounded-md border border-error/40 text-error text-xs font-label">
              Xóa hồ sơ & Khôi phục mặc định
            </button>
            <button type="submit" disabled={saving} className="px-5 py-2 rounded-lg bg-primary text-on-primary text-xs font-label font-semibold disabled:opacity-50">
              {saving ? 'Đang lưu…' : 'Lưu hồ sơ sở thích'}
            </button>
          </div>
        </form>
      )}
    </main>
  );
}

export default function PreferencesPage() {
  return (
    <ProtectedRoute>
      <WorkspaceLayout title="Hồ sơ sở thích AI">
        <PreferencesContent />
      </WorkspaceLayout>
    </ProtectedRoute>
  );
}
