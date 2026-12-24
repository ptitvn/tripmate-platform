'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import TravelImage from '@/components/ui/TravelImage';
import { adminService } from '@/services/admin.service';

const REGION_OPTIONS = ['Miền Bắc', 'Miền Trung', 'Miền Nam', 'Tây Nguyên'];

const STATUS_BADGE = {
  ACTIVE: 'bg-[#E6F7F7] text-[#0B253B] border-[#007F7B]/25',
  HIDDEN: 'bg-amber-50 text-amber-800 border-amber-200',
  ARCHIVED: 'bg-slate-100 text-slate-600 border-slate-200',
};

const STATUS_LABEL = {
  ACTIVE: 'Đang hiển thị',
  HIDDEN: 'Đang ẩn',
  ARCHIVED: 'Lưu trữ',
};

const VERIFY_BADGE = {
  VERIFIED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  CURATED_REFERENCE: 'bg-sky-50 text-sky-800 border-sky-200',
  UNVERIFIED: 'bg-slate-100 text-slate-600 border-slate-200',
  DATABASE_UNVERIFIED: 'bg-slate-100 text-slate-600 border-slate-200',
};

const VERIFY_LABEL = {
  VERIFIED: 'Đã xác minh',
  CURATED_REFERENCE: 'Tham chiếu biên tập',
  UNVERIFIED: 'Chưa xác minh',
  DATABASE_UNVERIFIED: 'Chưa xác minh',
};

const EMPTY_DEST_FORM = {
  name: '',
  slug: '',
  region: 'Miền Bắc',
  province: '',
  category: '',
  shortDescription: '',
  description: '',
  tagsCsv: '',
  address: '',
  latitude: '',
  longitude: '',
  estimatedMinCostVnd: '',
  estimatedMaxCostVnd: '',
  suggestedDurationMinutes: '120',
  coverImageUrl: '',
  websiteUrl: '',
  sourceUrl: '',
};

const EMPTY_CAT_FORM = {
  name: '',
  displayOrder: '15',
  active: true,
};

function isValidOptionalUrl(value) {
  const v = String(value || '').trim();
  if (!v) return true;
  return v.startsWith('https://') || v.startsWith('http://') || v.startsWith('/');
}

function buildUrlFromState(pathname, state) {
  const sp = new URLSearchParams();
  sp.set('tab', 'destinations');
  if (state.subtab && state.subtab !== 'destinations') sp.set('subtab', state.subtab);
  if (state.q) sp.set('q', state.q);
  if (state.province && state.province !== 'ALL') sp.set('province', state.province);
  if (state.category && state.category !== 'ALL') sp.set('category', state.category);
  if (state.status && state.status !== 'ALL') sp.set('status', state.status);
  if (state.verificationStatus && state.verificationStatus !== 'ALL') {
    sp.set('verificationStatus', state.verificationStatus);
  }
  if (state.sort && state.sort !== 'id_desc') sp.set('sort', state.sort);
  if (state.page > 0) sp.set('page', String(state.page));
  return `${pathname}?${sp.toString()}`;
}

export default function AdminDestinationsManager() {
  const router = useRouter();
  const pathname = usePathname() || '/admin';
  const searchParams = useSearchParams();

  // Initialize from URL query parameters so F5 / Back / Return from /admin/images keeps filters
  const [subtab, setSubtab] = useState(() =>
    searchParams.get('subtab') === 'categories' ? 'categories' : 'destinations'
  );
  const [q, setQ] = useState(() => searchParams.get('q') || '');
  const [province, setProvince] = useState(() => searchParams.get('province') || 'ALL');
  const [categoryFilter, setCategoryFilter] = useState(() => searchParams.get('category') || 'ALL');
  const [statusFilter, setStatusFilter] = useState(() => searchParams.get('status') || 'ALL');
  const [verifyFilter, setVerifyFilter] = useState(() => searchParams.get('verificationStatus') || 'ALL');
  const [sort, setSort] = useState(() => searchParams.get('sort') || 'id_desc');
  const [page, setPage] = useState(() => {
    const p = Number(searchParams.get('page') || 0);
    return Number.isFinite(p) && p >= 0 ? p : 0;
  });

  const [destPageData, setDestPageData] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Shared Destination Create/Edit Modal
  const [destModalOpen, setDestModalOpen] = useState(false);
  const [editingDest, setEditingDest] = useState(null);
  const [destForm, setDestForm] = useState(EMPTY_DEST_FORM);
  const [destFormError, setDestFormError] = useState('');
  const [savingDest, setSavingDest] = useState(false);

  // Destination Verification Modal
  const [verifyModalDest, setVerifyModalDest] = useState(null);
  const [verifyStatus, setVerifyStatus] = useState('VERIFIED');
  const [verifySourceUrl, setVerifySourceUrl] = useState('');
  const [verifyReason, setVerifyReason] = useState('');
  const [savingVerify, setSavingVerify] = useState(false);

  // Shared Category Create/Edit Modal
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [catForm, setCatForm] = useState(EMPTY_CAT_FORM);
  const [catFormError, setCatFormError] = useState('');
  const [savingCat, setSavingCat] = useState(false);

  const [rowBusyId, setRowBusyId] = useState(null);
  const syncingUrlRef = useRef(false);

  const currentReturnUrl = useMemo(
    () =>
      buildUrlFromState(pathname, {
        subtab,
        q: q.trim(),
        province,
        category: categoryFilter,
        status: statusFilter,
        verificationStatus: verifyFilter,
        sort,
        page,
      }),
    [pathname, subtab, q, province, categoryFilter, statusFilter, verifyFilter, sort, page]
  );

  useEffect(() => {
    const t = setTimeout(() => {
      if (syncingUrlRef.current) return;
      syncingUrlRef.current = true;
      router.replace(currentReturnUrl, { scroll: false });
      setTimeout(() => {
        syncingUrlRef.current = false;
      }, 50);
    }, 150);
    return () => clearTimeout(t);
  }, [currentReturnUrl, router]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [pageRes, catRes] = await Promise.all([
        adminService.listDestinationsPage({
          q: q.trim(),
          province,
          category: categoryFilter,
          status: statusFilter,
          verificationStatus: verifyFilter,
          sort,
          page,
          size: 15,
        }),
        adminService.listCategories(),
      ]);
      setDestPageData(pageRes?.data || null);
      setCategories(Array.isArray(catRes?.data) ? catRes.data : []);
    } catch (err) {
      setError(err?.message || 'Không thể tải danh sách địa điểm và danh mục.');
    } finally {
      setLoading(false);
    }
  }, [q, province, categoryFilter, statusFilter, verifyFilter, sort, page]);

  useEffect(() => {
    const t = setTimeout(() => {
      loadData();
    }, 80);
    return () => clearTimeout(t);
  }, [loadData]);

  const activeCategoryOptions = useMemo(() => {
    const activeOnes = categories.filter((c) => c.active);
    if (editingDest?.category && !activeOnes.some((c) => c.name === editingDest.category)) {
      const existing = categories.find((c) => c.name === editingDest.category);
      return existing ? [existing, ...activeOnes] : [{ id: -1, name: editingDest.category, active: false }, ...activeOnes];
    }
    return activeOnes;
  }, [categories, editingDest]);

  function openCreateDestination() {
    const defaultCat = categories.find((c) => c.active)?.name || categories[0]?.name || 'Thiên nhiên';
    setEditingDest(null);
    setDestForm({ ...EMPTY_DEST_FORM, category: defaultCat });
    setDestFormError('');
    setDestModalOpen(true);
  }

  function openEditDestination(dest) {
    setEditingDest(dest);
    setDestForm({
      name: dest.name || '',
      slug: dest.slug || '',
      region: dest.region || 'Miền Bắc',
      province: dest.province || '',
      category: dest.category || '',
      shortDescription: dest.shortDescription || '',
      description: dest.description || '',
      tagsCsv: dest.tagsCsv || '',
      address: dest.address || '',
      latitude: dest.latitude ?? '',
      longitude: dest.longitude ?? '',
      estimatedMinCostVnd: dest.estimatedMinCostVnd ?? '',
      estimatedMaxCostVnd: dest.estimatedMaxCostVnd ?? '',
      suggestedDurationMinutes: dest.suggestedDurationMinutes ?? '120',
      coverImageUrl: dest.coverImageUrl || '',
      websiteUrl: dest.websiteUrl || '',
      sourceUrl: dest.sourceUrl || '',
    });
    setDestFormError('');
    setDestModalOpen(true);
  }

  async function handleSaveDestination(e) {
    e.preventDefault();
    if (savingDest) return;
    setDestFormError('');

    const name = destForm.name.trim();
    const prov = destForm.province.trim();
    const reg = destForm.region.trim();
    const cat = destForm.category.trim();
    if (!name || !prov || !reg || !cat) {
      setDestFormError('Vui lòng nhập đầy đủ Tên địa điểm, Tỉnh/Thành, Vùng miền và Danh mục.');
      return;
    }

    const latStr = String(destForm.latitude).trim();
    const lngStr = String(destForm.longitude).trim();
    if ((latStr !== '') !== (lngStr !== '')) {
      setDestFormError('Vui lòng nhập đầy đủ cả Vĩ độ và Kinh độ, hoặc để trống cả hai.');
      return;
    }
    let latNum = null;
    let lngNum = null;
    if (latStr !== '') {
      latNum = Number(latStr);
      lngNum = Number(lngStr);
      if (!Number.isFinite(latNum) || latNum < -90 || latNum > 90) {
        setDestFormError('Vĩ độ (latitude) phải là số trong khoảng -90 đến 90.');
        return;
      }
      if (!Number.isFinite(lngNum) || lngNum < -180 || lngNum > 180) {
        setDestFormError('Kinh độ (longitude) phải là số trong khoảng -180 đến 180.');
        return;
      }
    }

    const minCost = destForm.estimatedMinCostVnd === '' ? null : Number(destForm.estimatedMinCostVnd);
    const maxCost = destForm.estimatedMaxCostVnd === '' ? null : Number(destForm.estimatedMaxCostVnd);
    if (minCost !== null && (!Number.isFinite(minCost) || minCost < 0)) {
      setDestFormError('Chi phí tối thiểu phải là số không âm.');
      return;
    }
    if (maxCost !== null && (!Number.isFinite(maxCost) || maxCost < 0)) {
      setDestFormError('Chi phí tối đa phải là số không âm.');
      return;
    }
    if (minCost !== null && maxCost !== null && maxCost < minCost) {
      setDestFormError('Chi phí tối đa phải lớn hơn hoặc bằng chi phí tối thiểu.');
      return;
    }

    if (!isValidOptionalUrl(destForm.coverImageUrl) || !isValidOptionalUrl(destForm.websiteUrl) || !isValidOptionalUrl(destForm.sourceUrl)) {
      setDestFormError('URL ảnh, website hoặc nguồn tham khảo phải bắt đầu bằng https://, http:// hoặc /.');
      return;
    }

    const duration = Number(destForm.suggestedDurationMinutes || 120);
    if (!Number.isFinite(duration) || duration < 15 || duration > 1440) {
      setDestFormError('Thời lượng tham quan gợi ý phải từ 15 đến 1440 phút.');
      return;
    }

    const payload = {
      name,
      slug: editingDest ? editingDest.slug : (destForm.slug.trim() || null),
      region: reg,
      province: prov,
      category: cat,
      shortDescription: destForm.shortDescription.trim() || name,
      description: destForm.description.trim() || destForm.shortDescription.trim() || name,
      tagsCsv: destForm.tagsCsv.trim(),
      address: destForm.address.trim() || null,
      latitude: latNum,
      longitude: lngNum,
      estimatedMinCostVnd: minCost,
      estimatedMaxCostVnd: maxCost,
      suggestedDurationMinutes: Math.round(duration),
      coverImageUrl: destForm.coverImageUrl.trim(),
      websiteUrl: destForm.websiteUrl.trim(),
      sourceUrl: destForm.sourceUrl.trim(),
    };

    setSavingDest(true);
    setError('');
    setNotice('');
    try {
      if (editingDest) {
        await adminService.updateDestination(editingDest.id, payload);
        setNotice(`Đã cập nhật địa điểm "${name}" (giữ nguyên đường dẫn /explore/${editingDest.slug}).`);
      } else {
        await adminService.createDestination(payload);
        setNotice(`Đã thêm địa điểm "${name}" (mặc định UNVERIFIED).`);
      }
      setDestModalOpen(false);
      await loadData();
    } catch (err) {
      setDestFormError(err?.message || 'Không thể lưu thông tin địa điểm.');
    } finally {
      setSavingDest(false);
    }
  }

  async function handleToggleDestStatus(dest, targetStatus) {
    if (rowBusyId) return;
    const actionLabel = targetStatus === 'HIDDEN' ? 'Ẩn khỏi Explore' : targetStatus === 'ARCHIVED' ? 'Lưu trữ' : 'Hiển thị lại';
    const reason = window.prompt(`Nhập lý do ${actionLabel} cho "${dest.name}":`, `${actionLabel} từ Admin Console`);
    if (reason === null) return;
    setRowBusyId(dest.id);
    setError('');
    setNotice('');
    try {
      await adminService.updateDestinationStatus(dest.id, targetStatus, reason.trim() || actionLabel);
      setNotice(`Đã chuyển "${dest.name}" sang trạng thái ${STATUS_LABEL[targetStatus] || targetStatus}.`);
      await loadData();
    } catch (err) {
      setError(err?.message || 'Không thể cập nhật trạng thái địa điểm.');
    } finally {
      setRowBusyId(null);
    }
  }

  async function handleDeleteDestination(dest) {
    if (rowBusyId) return;
    if (!window.confirm(`Xác nhận xóa cứng địa điểm "${dest.name}"?\nLưu ý: Hệ thống chỉ cho phép xóa nếu địa điểm chưa được sử dụng trong yêu thích hoặc thư viện ảnh.`)) {
      return;
    }
    setRowBusyId(dest.id);
    setError('');
    setNotice('');
    try {
      await adminService.deleteDestination(dest.id);
      setNotice(`Đã xóa địa điểm "${dest.name}" và ghi Audit Log.`);
      await loadData();
    } catch (err) {
      setError(err?.message || 'Không thể xóa địa điểm.');
    } finally {
      setRowBusyId(null);
    }
  }

  function openVerifyModal(dest) {
    setVerifyModalDest(dest);
    setVerifyStatus(dest.verificationStatus === 'VERIFIED' ? 'VERIFIED' : 'VERIFIED');
    setVerifySourceUrl(dest.sourceUrl || '');
    setVerifyReason('');
  }

  async function handleSaveVerification(e) {
    e.preventDefault();
    if (!verifyModalDest || savingVerify) return;
    setSavingVerify(true);
    setError('');
    setNotice('');
    try {
      await adminService.updateDestinationVerification(
        verifyModalDest.id,
        verifyStatus,
        verifySourceUrl.trim() || null,
        verifyReason.trim() || `Cập nhật xác minh: ${verifyStatus}`
      );
      setNotice(`Đã cập nhật xác minh cho "${verifyModalDest.name}" thành ${verifyStatus}.`);
      setVerifyModalDest(null);
      await loadData();
    } catch (err) {
      setError(err?.message || 'Không thể cập nhật trạng thái xác minh.');
    } finally {
      setSavingVerify(false);
    }
  }

  function openCreateCategory() {
    setEditingCat(null);
    const nextOrder = categories.length > 0 ? Math.max(...categories.map((c) => Number(c.displayOrder || 0))) + 1 : 1;
    setCatForm({ name: '', displayOrder: String(nextOrder), active: true });
    setCatFormError('');
    setCatModalOpen(true);
  }

  function openEditCategory(cat) {
    setEditingCat(cat);
    setCatForm({
      name: cat.name || '',
      displayOrder: String(cat.displayOrder ?? 1),
      active: Boolean(cat.active),
    });
    setCatFormError('');
    setCatModalOpen(true);
  }

  async function handleSaveCategory(e) {
    e.preventDefault();
    if (savingCat) return;
    setCatFormError('');
    const name = catForm.name.trim();
    const order = Number(catForm.displayOrder);
    if (!name) {
      setCatFormError('Tên danh mục không được để trống.');
      return;
    }
    if (!Number.isFinite(order) || order < 0) {
      setCatFormError('Thứ tự hiển thị phải là số nguyên không âm.');
      return;
    }

    setSavingCat(true);
    setError('');
    setNotice('');
    try {
      const payload = { name, displayOrder: Math.round(order), active: Boolean(catForm.active) };
      if (editingCat) {
        await adminService.updateCategory(editingCat.id, payload);
        setNotice(
          editingCat.name !== name
            ? `Đã đổi tên danh mục "${editingCat.name}" → "${name}" và đồng bộ tự động các địa điểm liên quan.`
            : `Đã cập nhật danh mục "${name}".`
        );
      } else {
        await adminService.createCategory(payload);
        setNotice(`Đã tạo danh mục mới "${name}".`);
      }
      setCatModalOpen(false);
      await loadData();
    } catch (err) {
      setCatFormError(err?.message || 'Không thể lưu danh mục.');
    } finally {
      setSavingCat(false);
    }
  }

  async function handleQuickToggleCategory(cat) {
    if (rowBusyId) return;
    setRowBusyId(`cat-${cat.id}`);
    setError('');
    setNotice('');
    try {
      await adminService.updateCategory(cat.id, {
        name: cat.name,
        displayOrder: cat.displayOrder,
        active: !cat.active,
      });
      setNotice(
        !cat.active
          ? `Đã bật hiển thị danh mục "${cat.name}" trên Explore và biểu mẫu.`
          : `Đã ẩn danh mục "${cat.name}" khỏi bộ lọc Explore (các địa điểm cũ vẫn được bảo toàn).`
      );
      await loadData();
    } catch (err) {
      setError(err?.message || 'Không thể thay đổi trạng thái danh mục.');
    } finally {
      setRowBusyId(null);
    }
  }

  const stats = destPageData?.stats;
  const items = destPageData?.items || [];
  const provinces = destPageData?.provinces || [];
  const totalPages = destPageData?.totalPages || 1;
  const totalItems = destPageData?.totalItems || 0;

  return (
    <div className="space-y-5">
      {/* Sub-tabs: Địa điểm & Danh mục */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-[#E2E8F0] bg-white p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setSubtab('destinations')}
            className={`px-4 py-2 rounded-lg text-xs font-label font-semibold transition-colors ${
              subtab === 'destinations'
                ? 'bg-[#0B253B] text-white'
                : 'text-[#64748B] hover:text-[#102F43]'
            }`}
          >
            Địa điểm ({stats ? stats.totalDestinations : totalItems})
          </button>
          <button
            type="button"
            onClick={() => setSubtab('categories')}
            className={`px-4 py-2 rounded-lg text-xs font-label font-semibold transition-colors ${
              subtab === 'categories'
                ? 'bg-[#0B253B] text-white'
                : 'text-[#64748B] hover:text-[#102F43]'
            }`}
          >
            Danh mục ({categories.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadData}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-label font-semibold text-[#102F43] hover:border-[#007F7B]"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">refresh</span>
            <span>Làm mới</span>
          </button>
          {subtab === 'destinations' ? (
            <button
              type="button"
              onClick={openCreateDestination}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B253B] hover:bg-[#007F7B] px-4 py-2 text-xs font-label font-semibold text-white"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">add_location_alt</span>
              <span>Thêm địa điểm</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={openCreateCategory}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B253B] hover:bg-[#007F7B] px-4 py-2 text-xs font-label font-semibold text-white"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">add</span>
              <span>Thêm danh mục</span>
            </button>
          )}
        </div>
      </div>

      {/* Real KPI Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Tổng địa điểm', val: stats ? stats.totalDestinations : '—', tone: 'text-[#102F43]' },
          { label: 'Đang hiển thị', val: stats ? stats.activeDestinations : '—', tone: 'text-[#007F7B]' },
          { label: 'Đang ẩn', val: stats ? stats.hiddenDestinations : '—', tone: stats?.hiddenDestinations > 0 ? 'text-amber-700' : 'text-[#64748B]' },
          { label: 'Lưu trữ', val: stats ? stats.archivedDestinations : '—', tone: 'text-[#64748B]' },
          { label: 'Đã xác minh', val: stats ? stats.verifiedDestinations : '—', tone: 'text-emerald-700' },
          { label: 'Danh mục đang bật', val: categories.filter((c) => c.active).length, tone: 'text-[#0B253B]' },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 shadow-xs">
            <p className="text-[11px] font-label text-[#64748B]">{kpi.label}</p>
            <p className={`font-headline text-xl font-extrabold mt-0.5 tm-num ${kpi.tone}`}>{kpi.val}</p>
          </div>
        ))}
      </div>

      {notice && (
        <div role="status" className="rounded-xl border border-[#007F7B]/30 bg-[#E6F7F7]/60 px-4 py-2.5 text-xs text-[#0B253B] flex items-center justify-between gap-2">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice('')} className="font-bold">×</button>
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700 flex items-center justify-between gap-2">
          <span>{error}</span>
          <button type="button" onClick={() => setError('')} className="font-bold">×</button>
        </div>
      )}

      {/* SUBTAB 1: DESTINATIONS */}
      {subtab === 'destinations' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 text-xs">
            <input
              type="text"
              value={q}
              onChange={(e) => { setQ(e.target.value); setPage(0); }}
              placeholder="Tìm tên (có dấu / không dấu), tỉnh, slug..."
              className="lg:col-span-2 rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3.5 py-2 text-xs"
            />
            <select
              value={province}
              onChange={(e) => { setProvince(e.target.value); setPage(0); }}
              className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3 py-2"
              aria-label="Lọc theo tỉnh thành"
            >
              <option value="ALL">Tất cả tỉnh thành</option>
              {provinces.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <select
              value={categoryFilter}
              onChange={(e) => { setCategoryFilter(e.target.value); setPage(0); }}
              className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3 py-2"
              aria-label="Lọc theo danh mục"
            >
              <option value="ALL">Tất cả danh mục</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}{!c.active ? ' (Đã ẩn)' : ''}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }}
              className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3 py-2"
              aria-label="Lọc theo trạng thái"
            >
              <option value="ALL">Mọi trạng thái</option>
              <option value="ACTIVE">Đang hiển thị</option>
              <option value="HIDDEN">Đang ẩn</option>
              <option value="ARCHIVED">Lưu trữ</option>
            </select>
            <select
              value={verifyFilter}
              onChange={(e) => { setVerifyFilter(e.target.value); setPage(0); }}
              className="rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] px-3 py-2"
              aria-label="Lọc theo xác minh"
            >
              <option value="ALL">Mọi mức xác minh</option>
              <option value="VERIFIED">Đã xác minh</option>
              <option value="CURATED_REFERENCE">Tham chiếu biên tập</option>
              <option value="UNVERIFIED">Chưa xác minh</option>
            </select>
          </div>

          {/* Table / Cards */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
              <span className="tm-num">
                Tìm thấy <strong className="text-[#102F43]">{totalItems}</strong> địa điểm · Trang {page + 1}/{totalPages}
              </span>
              <select
                value={sort}
                onChange={(e) => { setSort(e.target.value); setPage(0); }}
                className="rounded-lg border border-[#E2E8F0] bg-[#F8F7F3] px-2.5 py-1.5 text-xs text-[#102F43]"
                aria-label="Sắp xếp địa điểm"
              >
                <option value="id_desc">Mới thêm nhất</option>
                <option value="updated_desc">Cập nhật gần nhất</option>
                <option value="name_asc">Tên A → Z</option>
                <option value="province_asc">Theo tỉnh thành</option>
              </select>
            </div>

            {loading ? (
              <div className="space-y-2.5">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-16 rounded-xl bg-[#F8F7F3] animate-pulse" />
                ))}
              </div>
            ) : items.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8F7F3] p-8 text-center text-xs text-[#64748B]">
                Không có địa điểm nào khớp bộ lọc hiện tại.
              </div>
            ) : (
              <>
                {/* Desktop Table */}
                <div className="hidden lg:block overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#E2E8F0] text-[#64748B]">
                      <tr>
                        <th className="py-2.5 pr-3">Địa điểm</th>
                        <th className="py-2.5 pr-3">Tỉnh / Vùng</th>
                        <th className="py-2.5 pr-3">Danh mục</th>
                        <th className="py-2.5 pr-3">Trạng thái</th>
                        <th className="py-2.5 pr-3">Xác minh</th>
                        <th className="py-2.5 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {items.map((d) => {
                        const imageHref = `/admin/images?destinationId=${d.id}&returnTo=${encodeURIComponent(currentReturnUrl)}`;
                        return (
                          <tr key={d.id} className="hover:bg-[#F8F7F3]/60">
                            <td className="py-3 pr-3">
                              <div className="flex items-center gap-3 min-w-[230px]">
                                <div className="w-14 h-10 rounded-lg overflow-hidden bg-[#F8F7F3] border border-[#E2E8F0] shrink-0">
                                  <TravelImage
                                    src={d.coverImageUrl}
                                    alt={d.name}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <p className="font-semibold text-[#102F43] truncate">{d.name}</p>
                                  <p className="text-[11px] text-[#64748B] truncate font-mono">/{d.slug}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 pr-3 whitespace-nowrap">
                              <p className="font-medium text-[#102F43]">{d.province}</p>
                              <p className="text-[11px] text-[#64748B]">{d.region}</p>
                            </td>
                            <td className="py-3 pr-3 whitespace-nowrap">
                              <span className="inline-flex items-center rounded-full border border-[#E2E8F0] bg-[#F8F7F3] px-2.5 py-0.5 text-[11px] font-medium text-[#102F43]">
                                {d.category}
                              </span>
                            </td>
                            <td className="py-3 pr-3 whitespace-nowrap">
                              <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE[d.status] || STATUS_BADGE.ARCHIVED}`}>
                                {STATUS_LABEL[d.status] || d.status}
                              </span>
                            </td>
                            <td className="py-3 pr-3 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => openVerifyModal(d)}
                                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold hover:opacity-80 ${VERIFY_BADGE[d.verificationStatus] || VERIFY_BADGE.UNVERIFIED}`}
                                title="Nhấn để cập nhật trạng thái xác minh"
                              >
                                {VERIFY_LABEL[d.verificationStatus] || d.verificationStatus}
                              </button>
                            </td>
                            <td className="py-3 text-right whitespace-nowrap">
                              <div className="inline-flex items-center justify-end gap-1.5">
                                {d.status === 'ACTIVE' && (
                                  <Link
                                    href={`/explore/${d.slug}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-2.5 py-1 rounded-lg border border-[#E2E8F0] bg-white hover:border-[#007F7B] text-[#102F43] font-medium"
                                  >
                                    Xem
                                  </Link>
                                )}
                                <button
                                  type="button"
                                  onClick={() => openEditDestination(d)}
                                  className="px-2.5 py-1 rounded-lg border border-[#E2E8F0] bg-white hover:border-[#007F7B] text-[#102F43] font-medium"
                                >
                                  Sửa
                                </button>
                                <Link
                                  href={imageHref}
                                  className="px-2.5 py-1 rounded-lg border border-[#007F7B]/30 bg-[#E6F7F7]/50 hover:bg-[#E6F7F7] text-[#0B253B] font-semibold"
                                >
                                  Quản lý ảnh
                                </Link>
                                {d.status === 'ACTIVE' ? (
                                  <button
                                    type="button"
                                    disabled={rowBusyId === d.id}
                                    onClick={() => handleToggleDestStatus(d, 'HIDDEN')}
                                    className="px-2.5 py-1 rounded-lg border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-800 font-medium disabled:opacity-50"
                                  >
                                    Ẩn
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    disabled={rowBusyId === d.id}
                                    onClick={() => handleToggleDestStatus(d, 'ACTIVE')}
                                    className="px-2.5 py-1 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-medium disabled:opacity-50"
                                  >
                                    Hiện
                                  </button>
                                )}
                                <button
                                  type="button"
                                  disabled={rowBusyId === d.id}
                                  onClick={() => handleDeleteDestination(d)}
                                  className="px-2 py-1 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 font-medium disabled:opacity-50"
                                  title="Chỉ xóa cứng được khi chưa có lượt yêu thích hoặc ảnh đính kèm"
                                >
                                  Xóa
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile & Tablet Cards */}
                <div className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {items.map((d) => {
                    const imageHref = `/admin/images?destinationId=${d.id}&returnTo=${encodeURIComponent(currentReturnUrl)}`;
                    return (
                      <div key={d.id} className="rounded-xl border border-[#E2E8F0] p-3.5 space-y-3 bg-[#F8F7F3]/40">
                        <div className="flex items-start gap-3">
                          <div className="w-16 h-12 rounded-lg overflow-hidden bg-white border border-[#E2E8F0] shrink-0">
                            <TravelImage src={d.coverImageUrl} alt={d.name} className="w-full h-full object-cover" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-sm text-[#102F43] truncate">{d.name}</p>
                            <p className="text-[11px] text-[#64748B] truncate">{d.province} · {d.category}</p>
                            <div className="flex flex-wrap gap-1.5 mt-1.5">
                              <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${STATUS_BADGE[d.status] || STATUS_BADGE.ARCHIVED}`}>
                                {STATUS_LABEL[d.status] || d.status}
                              </span>
                              <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${VERIFY_BADGE[d.verificationStatus] || VERIFY_BADGE.UNVERIFIED}`}>
                                {VERIFY_LABEL[d.verificationStatus] || d.verificationStatus}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1.5 text-[11px]">
                          {d.status === 'ACTIVE' && (
                            <Link href={`/explore/${d.slug}`} target="_blank" rel="noopener noreferrer" className="px-2.5 py-1 rounded-lg border border-[#E2E8F0] bg-white font-medium">
                              Xem
                            </Link>
                          )}
                          <button type="button" onClick={() => openEditDestination(d)} className="px-2.5 py-1 rounded-lg border border-[#E2E8F0] bg-white font-medium">
                            Sửa
                          </button>
                          <Link href={imageHref} className="px-2.5 py-1 rounded-lg border border-[#007F7B]/30 bg-[#E6F7F7]/60 text-[#0B253B] font-semibold">
                            Quản lý ảnh
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleToggleDestStatus(d, d.status === 'ACTIVE' ? 'HIDDEN' : 'ACTIVE')}
                            className="px-2.5 py-1 rounded-lg border border-amber-200 bg-amber-50 text-amber-800 font-medium"
                          >
                            {d.status === 'ACTIVE' ? 'Ẩn' : 'Hiện'}
                          </button>
                          <button type="button" onClick={() => openVerifyModal(d)} className="px-2.5 py-1 rounded-lg border border-[#E2E8F0] bg-white font-medium">
                            Xác minh
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {totalPages > 1 && (
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2E8F0] text-xs">
                <button
                  type="button"
                  disabled={page <= 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] disabled:opacity-40"
                >
                  Trước
                </button>
                <span className="tm-num">{page + 1} / {totalPages}</span>
                <button
                  type="button"
                  disabled={page + 1 >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] disabled:opacity-40"
                >
                  Sau
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 2: CATEGORIES */}
      {subtab === 'categories' && (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
            <p>
              Khi ẩn danh mục, bộ lọc Explore sẽ không hiển thị danh mục đó nhưng <strong className="text-[#102F43]">toàn bộ địa điểm cũ vẫn được giữ nguyên</strong>. Khi đổi tên danh mục, hệ thống tự động đồng bộ các địa điểm liên kết.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E2E8F0] text-[#64748B]">
                <tr>
                  <th className="py-2.5 pr-3">Thứ tự</th>
                  <th className="py-2.5 pr-3">Tên danh mục</th>
                  <th className="py-2.5 pr-3">Số địa điểm</th>
                  <th className="py-2.5 pr-3">Trạng thái</th>
                  <th className="py-2.5 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-[#F8F7F3]/60">
                    <td className="py-3 pr-3 tm-num font-semibold text-[#64748B]">{cat.displayOrder}</td>
                    <td className="py-3 pr-3 font-semibold text-[#102F43]">{cat.name}</td>
                    <td className="py-3 pr-3 tm-num">{cat.destinationCount ?? 0}</td>
                    <td className="py-3 pr-3">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          cat.active
                            ? 'bg-[#E6F7F7] text-[#0B253B] border-[#007F7B]/25'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {cat.active ? 'Đang bật' : 'Đang ẩn'}
                      </span>
                    </td>
                    <td className="py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditCategory(cat)}
                          className="px-2.5 py-1 rounded-lg border border-[#E2E8F0] bg-white hover:border-[#007F7B] font-medium"
                        >
                          Sửa
                        </button>
                        <button
                          type="button"
                          disabled={rowBusyId === `cat-${cat.id}`}
                          onClick={() => handleQuickToggleCategory(cat)}
                          className={`px-2.5 py-1 rounded-lg border font-medium disabled:opacity-50 ${
                            cat.active
                              ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                          }`}
                        >
                          {cat.active ? 'Ẩn' : 'Bật'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SHARED DESTINATION CREATE / EDIT MODAL */}
      {destModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-headline text-lg font-extrabold text-[#102F43]">
                  {editingDest ? `Chỉnh sửa: ${editingDest.name}` : 'Thêm địa điểm du lịch mới'}
                </h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  {editingDest
                    ? `Slug /${editingDest.slug} được giữ nguyên để bảo toàn các liên kết đã chia sẻ.`
                    : 'Địa điểm mới mặc định ở trạng thái UNVERIFIED cho đến khi có nguồn xác minh.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDestModalOpen(false)}
                className="rounded-lg px-2 py-1 text-sm font-bold text-[#64748B] hover:bg-[#F8F7F3]"
              >
                ×
              </button>
            </div>

            {destFormError && (
              <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                {destFormError}
              </div>
            )}

            <form onSubmit={handleSaveDestination} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#102F43] mb-1">Tên địa điểm *</label>
                  <input
                    required
                    value={destForm.name}
                    onChange={(e) => setDestForm((f) => ({ ...f, name: e.target.value }))}
                    className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2"
                    placeholder="VD: Đồi Thiên Phúc Đức"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#102F43] mb-1">
                    Slug {editingDest ? '(cố định)' : '(tùy chọn)'}
                  </label>
                  <input
                    value={destForm.slug}
                    disabled={Boolean(editingDest)}
                    onChange={(e) => setDestForm((f) => ({ ...f, slug: e.target.value }))}
                    className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 disabled:bg-[#F8F7F3] disabled:text-[#64748B]"
                    placeholder="Tự sinh nếu để trống"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#102F43] mb-1">Tỉnh / Thành phố *</label>
                  <input
                    required
                    value={destForm.province}
                    onChange={(e) => setDestForm((f) => ({ ...f, province: e.target.value }))}
                    className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2"
                    placeholder="VD: Đà Lạt"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#102F43] mb-1">Vùng miền *</label>
                  <select
                    value={destForm.region}
                    onChange={(e) => setDestForm((f) => ({ ...f, region: e.target.value }))}
                    className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2"
                  >
                    {REGION_OPTIONS.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                    {!REGION_OPTIONS.includes(destForm.region) && destForm.region && (
                      <option value={destForm.region}>{destForm.region}</option>
                    )}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#102F43] mb-1">Danh mục *</label>
                  <select
                    required
                    value={destForm.category}
                    onChange={(e) => setDestForm((f) => ({ ...f, category: e.target.value }))}
                    className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2"
                  >
                    {activeCategoryOptions.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}{!c.active ? ' (Danh mục đang ẩn)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#102F43] mb-1">Thời lượng gợi ý (phút)</label>
                  <input
                    type="number"
                    min={15}
                    max={1440}
                    value={destForm.suggestedDurationMinutes}
                    onChange={(e) => setDestForm((f) => ({ ...f, suggestedDurationMinutes: e.target.value }))}
                    className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#102F43] mb-1">Mô tả ngắn</label>
                <input
                  value={destForm.shortDescription}
                  onChange={(e) => setDestForm((f) => ({ ...f, shortDescription: e.target.value }))}
                  className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2"
                  maxLength={320}
                />
              </div>

              <div>
                <label className="block font-semibold text-[#102F43] mb-1">Mô tả chi tiết</label>
                <textarea
                  rows={3}
                  value={destForm.description}
                  onChange={(e) => setDestForm((f) => ({ ...f, description: e.target.value }))}
                  className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#102F43] mb-1">Địa chỉ</label>
                  <input
                    value={destForm.address}
                    onChange={(e) => setDestForm((f) => ({ ...f, address: e.target.value }))}
                    className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#102F43] mb-1">Thẻ (phân tách dấu phẩy)</label>
                  <input
                    value={destForm.tagsCsv}
                    onChange={(e) => setDestForm((f) => ({ ...f, tagsCsv: e.target.value }))}
                    className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2"
                    placeholder="Thiên nhiên, Chụp ảnh, Yên tĩnh"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#102F43] mb-1">Vĩ độ (Latitude -90..90)</label>
                  <input
                    type="number"
                    step="any"
                    value={destForm.latitude}
                    onChange={(e) => setDestForm((f) => ({ ...f, latitude: e.target.value }))}
                    className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2"
                    placeholder="VD: 11.9404"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#102F43] mb-1">Kinh độ (Longitude -180..180)</label>
                  <input
                    type="number"
                    step="any"
                    value={destForm.longitude}
                    onChange={(e) => setDestForm((f) => ({ ...f, longitude: e.target.value }))}
                    className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2"
                    placeholder="VD: 108.4583"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#102F43] mb-1">Chi phí tối thiểu (VND)</label>
                  <input
                    type="number"
                    min={0}
                    value={destForm.estimatedMinCostVnd}
                    onChange={(e) => setDestForm((f) => ({ ...f, estimatedMinCostVnd: e.target.value }))}
                    className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#102F43] mb-1">Chi phí tối đa (VND)</label>
                  <input
                    type="number"
                    min={0}
                    value={destForm.estimatedMaxCostVnd}
                    onChange={(e) => setDestForm((f) => ({ ...f, estimatedMaxCostVnd: e.target.value }))}
                    className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-[#102F43] mb-1">Ảnh bìa URL</label>
                  <input
                    value={destForm.coverImageUrl}
                    onChange={(e) => setDestForm((f) => ({ ...f, coverImageUrl: e.target.value }))}
                    className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2"
                    placeholder="/images/destinations/... hoặc https://..."
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#102F43] mb-1">Website URL</label>
                  <input
                    value={destForm.websiteUrl}
                    onChange={(e) => setDestForm((f) => ({ ...f, websiteUrl: e.target.value }))}
                    className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#102F43] mb-1">Nguồn xác minh (Source URL)</label>
                  <input
                    value={destForm.sourceUrl}
                    onChange={(e) => setDestForm((f) => ({ ...f, sourceUrl: e.target.value }))}
                    className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setDestModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#E2E8F0] bg-white font-semibold text-[#102F43]"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={savingDest}
                  className="px-4 py-2 rounded-xl bg-[#0B253B] hover:bg-[#007F7B] text-white font-semibold disabled:opacity-50"
                >
                  {savingDest ? 'Đang lưu...' : editingDest ? 'Lưu thay đổi' : 'Tạo địa điểm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VERIFICATION MODAL */}
      {verifyModalDest && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={handleSaveVerification} className="bg-white rounded-2xl max-w-md w-full p-5 space-y-3 text-xs shadow-xl">
            <h3 className="font-headline text-base font-extrabold text-[#102F43]">
              Xác minh: {verifyModalDest.name}
            </h3>
            <div>
              <label className="block font-semibold text-[#102F43] mb-1">Mức xác minh</label>
              <select
                value={verifyStatus}
                onChange={(e) => setVerifyStatus(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2"
              >
                <option value="VERIFIED">VERIFIED (Đã xác minh nguồn)</option>
                <option value="CURATED_REFERENCE">CURATED_REFERENCE (Tham chiếu biên tập)</option>
                <option value="UNVERIFIED">UNVERIFIED (Chưa xác minh)</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-[#102F43] mb-1">Nguồn xác minh (bắt buộc nếu VERIFIED)</label>
              <input
                value={verifySourceUrl}
                onChange={(e) => setVerifySourceUrl(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2"
                placeholder="https://commons.wikimedia.org/..."
              />
            </div>
            <div>
              <label className="block font-semibold text-[#102F43] mb-1">Ghi chú Audit Log</label>
              <input
                value={verifyReason}
                onChange={(e) => setVerifyReason(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2"
                placeholder="Lý do xác minh..."
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setVerifyModalDest(null)}
                className="px-3.5 py-2 rounded-xl border border-[#E2E8F0] font-semibold"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={savingVerify}
                className="px-4 py-2 rounded-xl bg-[#0B253B] text-white font-semibold disabled:opacity-50"
              >
                {savingVerify ? 'Đang lưu...' : 'Lưu xác minh'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* SHARED CATEGORY CREATE / EDIT MODAL */}
      {catModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={handleSaveCategory} className="bg-white rounded-2xl max-w-md w-full p-5 space-y-3 text-xs shadow-xl">
            <h3 className="font-headline text-base font-extrabold text-[#102F43]">
              {editingCat ? `Sửa danh mục: ${editingCat.name}` : 'Thêm danh mục mới'}
            </h3>
            {editingCat && (
              <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-2.5">
                Đổi tên danh mục sẽ tự động cập nhật đồng bộ tất cả địa điểm đang gắn với danh mục này trong một giao dịch.
              </p>
            )}
            {catFormError && (
              <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-red-700">
                {catFormError}
              </div>
            )}
            <div>
              <label className="block font-semibold text-[#102F43] mb-1">Tên danh mục *</label>
              <input
                required
                value={catForm.name}
                onChange={(e) => setCatForm((f) => ({ ...f, name: e.target.value }))}
                className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2"
                maxLength={80}
              />
            </div>
            <div>
              <label className="block font-semibold text-[#102F43] mb-1">Thứ tự hiển thị</label>
              <input
                type="number"
                min={0}
                value={catForm.displayOrder}
                onChange={(e) => setCatForm((f) => ({ ...f, displayOrder: e.target.value }))}
                className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2"
              />
            </div>
            <label className="inline-flex items-center gap-2 font-medium text-[#102F43] cursor-pointer">
              <input
                type="checkbox"
                checked={catForm.active}
                onChange={(e) => setCatForm((f) => ({ ...f, active: e.target.checked }))}
              />
              <span>Hiển thị danh mục trên Explore và biểu mẫu</span>
            </label>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCatModalOpen(false)}
                className="px-3.5 py-2 rounded-xl border border-[#E2E8F0] font-semibold"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={savingCat}
                className="px-4 py-2 rounded-xl bg-[#0B253B] text-white font-semibold disabled:opacity-50"
              >
                {savingCat ? 'Đang lưu...' : editingCat ? 'Lưu danh mục' : 'Tạo danh mục'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
