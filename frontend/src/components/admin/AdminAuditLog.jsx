'use client';
import { useCallback, useEffect, useState } from 'react';
import { adminService } from '@/services/admin.service';
import {
  formatAdminDateTimeVn,
  translateAuditAction,
  translateAuditResource,
} from '@/lib/admin-navigation';

function parseMetadataSafe(raw) {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function resultBadgeClass(result) {
  const r = String(result || 'SUCCESS').toUpperCase();
  if (r === 'SUCCESS') return 'bg-[#DCEDE5] text-[#103D35] border-[#087F73]/25';
  if (r === 'FAILED' || r === 'ERROR') return 'bg-red-50 text-red-700 border-red-200';
  return 'bg-amber-50 text-amber-800 border-amber-200';
}

function translateResultLabel(result) {
  const r = String(result || 'SUCCESS').toUpperCase();
  if (r === 'SUCCESS') return 'Thành công';
  if (r === 'FAILED' || r === 'ERROR') return 'Thất bại';
  return r;
}

export default function AdminAuditLog() {
  const [qInput, setQInput] = useState('');
  const [filters, setFilters] = useState({
    q: '',
    actorUserId: '',
    actionType: 'ALL',
    resourceType: 'ALL',
    result: 'ALL',
    fromDate: '',
    toDate: '',
  });
  const [page, setPage] = useState(0);
  const pageSize = 15;

  const [data, setData] = useState({
    items: [],
    page: 0,
    size: pageSize,
    totalItems: 0,
    totalPages: 1,
    actors: [],
    actionTypes: [],
    resourceTypes: [],
    results: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);

  const loadLogs = useCallback(
    async (activeFilters = filters, targetPage = page) => {
      setLoading(true);
      setError('');
      try {
        const res = await adminService.listAuditLogsPage({
          ...activeFilters,
          page: targetPage,
          size: pageSize,
        });
        const d = res?.data || {};
        setData({
          items: Array.isArray(d.items) ? d.items : [],
          page: Number(d.page ?? targetPage),
          size: Number(d.size ?? pageSize),
          totalItems: Number(d.totalItems ?? 0),
          totalPages: Math.max(1, Number(d.totalPages ?? 1)),
          actors: Array.isArray(d.actors) ? d.actors : [],
          actionTypes: Array.isArray(d.actionTypes) ? d.actionTypes : [],
          resourceTypes: Array.isArray(d.resourceTypes) ? d.resourceTypes : [],
          results: Array.isArray(d.results) ? d.results : [],
        });
      } catch (err) {
        setError(
          err?.status === 503
            ? 'Nhật ký quản trị tạm thời chưa khả dụng (HTTP 503).'
            : err?.message || 'Không thể tải danh sách nhật ký quản trị.'
        );
      } finally {
        setLoading(false);
      }
    },
    [filters, page]
  );

  useEffect(() => {
    let active = true;
    const t = setTimeout(() => {
      if (active) loadLogs(filters, page);
    }, 0);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [filters, page, loadLogs]);

  // Close drawer on Escape
  useEffect(() => {
    if (!selectedItem) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setSelectedItem(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedItem]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    setPage(0);
    setFilters((prev) => ({ ...prev, q: qInput.trim() }));
  }

  function updateFilterField(key, val) {
    setPage(0);
    setFilters((prev) => ({ ...prev, [key]: val }));
  }

  function resetAllFilters() {
    setQInput('');
    setPage(0);
    setFilters({
      q: '',
      actorUserId: '',
      actionType: 'ALL',
      resourceType: 'ALL',
      result: 'ALL',
      fromDate: '',
      toDate: '',
    });
  }

  const parsedMeta = selectedItem ? parseMetadataSafe(selectedItem.metadataJson) : null;

  return (
    <section className="space-y-4" data-testid="admin-audit-log-module">
      {/* Filter & Search Panel */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5 space-y-3.5 shadow-xs">
        <form onSubmit={handleSearchSubmit} className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={qInput}
            onChange={(e) => setQInput(e.target.value)}
            placeholder="Tìm theo quản trị viên, lý do, mã tài nguyên hoặc hành động..."
            className="flex-1 min-w-[220px] rounded-xl border border-[#E2E8F0] px-3.5 py-2 text-xs text-[#142D29]"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#103D35] hover:bg-[#087F73] px-4 py-2 text-xs font-label font-semibold text-white transition-colors"
          >
            Tìm kiếm
          </button>
          <button
            type="button"
            onClick={() => loadLogs(filters, page)}
            className="inline-flex items-center gap-1 rounded-xl border border-[#E2E8F0] bg-[#F8F7F3] hover:border-[#087F73] px-3.5 py-2 text-xs font-label font-semibold text-[#142D29]"
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              refresh
            </span>
            <span>Làm mới</span>
          </button>
          <button
            type="button"
            onClick={resetAllFilters}
            className="rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8F7F3] px-3 py-2 text-xs text-[#64748B]"
          >
            Đặt lại bộ lọc
          </button>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 text-xs">
          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold text-[#64748B]">Quản trị viên</span>
            <select
              value={filters.actorUserId}
              onChange={(e) => updateFilterField('actorUserId', e.target.value)}
              className="rounded-xl border border-[#E2E8F0] px-2.5 py-1.5 text-xs text-[#142D29]"
            >
              <option value="">Tất cả quản trị viên</option>
              {data.actors.map((a) => (
                <option key={a.userId} value={String(a.userId)}>
                  {a.name} (#{a.userId})
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold text-[#64748B]">Loại hành động</span>
            <select
              value={filters.actionType}
              onChange={(e) => updateFilterField('actionType', e.target.value)}
              className="rounded-xl border border-[#E2E8F0] px-2.5 py-1.5 text-xs text-[#142D29]"
            >
              <option value="ALL">Tất cả hành động</option>
              {data.actionTypes.map((act) => (
                <option key={act} value={act}>
                  {translateAuditAction(act)}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold text-[#64748B]">Loại tài nguyên</span>
            <select
              value={filters.resourceType}
              onChange={(e) => updateFilterField('resourceType', e.target.value)}
              className="rounded-xl border border-[#E2E8F0] px-2.5 py-1.5 text-xs text-[#142D29]"
            >
              <option value="ALL">Tất cả tài nguyên</option>
              {data.resourceTypes.map((rt) => (
                <option key={rt} value={rt}>
                  {translateAuditResource(rt)}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold text-[#64748B]">Kết quả</span>
            <select
              value={filters.result}
              onChange={(e) => updateFilterField('result', e.target.value)}
              className="rounded-xl border border-[#E2E8F0] px-2.5 py-1.5 text-xs text-[#142D29]"
            >
              <option value="ALL">Tất cả kết quả</option>
              {(data.results.length > 0 ? data.results : ['SUCCESS', 'FAILED']).map((r) => (
                <option key={r} value={r}>
                  {translateResultLabel(r)}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold text-[#64748B]">Từ ngày</span>
            <input
              type="date"
              value={filters.fromDate}
              onChange={(e) => updateFilterField('fromDate', e.target.value)}
              className="rounded-xl border border-[#E2E8F0] px-2.5 py-1.5 text-xs text-[#142D29]"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold text-[#64748B]">Đến ngày</span>
            <input
              type="date"
              value={filters.toDate}
              onChange={(e) => updateFilterField('toDate', e.target.value)}
              className="rounded-xl border border-[#E2E8F0] px-2.5 py-1.5 text-xs text-[#142D29]"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-[#64748B]">
          <span className="tm-num">
            Tổng cộng: <strong className="text-[#142D29]">{data.totalItems}</strong> bản ghi nhật ký bất biến · Trang{' '}
            <strong className="text-[#142D29]">{data.page + 1}</strong>/{data.totalPages}
          </span>
          <span className="inline-flex items-center gap-1 text-[#103D35] font-medium">
            <span className="material-symbols-outlined text-[14px] text-[#087F73]" aria-hidden="true">
              lock
            </span>
            Nhật ký bất biến — không cho phép chỉnh sửa hoặc xóa
          </span>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-800 flex flex-wrap items-center justify-between gap-2"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => loadLogs(filters, page)}
            className="rounded-full border border-red-300 bg-white px-3 py-1 font-semibold text-red-700 hover:bg-red-100"
          >
            Thử lại
          </button>
        </div>
      )}

      {/* Audit Table */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5 shadow-xs space-y-3">
        {loading ? (
          <div className="space-y-2.5 py-4" aria-busy="true">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-10 rounded-xl bg-[#F1F5F3] animate-pulse" />
            ))}
          </div>
        ) : data.items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8F7F3] p-8 text-center text-xs text-[#64748B] space-y-2">
            <p className="font-semibold text-[#142D29]">Không tìm thấy bản ghi nhật ký phù hợp</p>
            <p>Hãy thử nới rộng khoảng thời gian hoặc đặt lại bộ lọc tìm kiếm.</p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E2E8F0] text-[#64748B]">
                  <tr>
                    <th className="py-2.5 pr-3">Thời gian (GMT+7)</th>
                    <th className="py-2.5 pr-3">Quản trị viên</th>
                    <th className="py-2.5 pr-3">Hành động</th>
                    <th className="py-2.5 pr-3">Tài nguyên</th>
                    <th className="py-2.5 pr-3">Kết quả</th>
                    <th className="py-2.5 text-right">Chi tiết</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {data.items.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F8FAF9] transition-colors">
                      <td className="py-2.5 pr-3 whitespace-nowrap tm-num text-[#142D29]">
                        {formatAdminDateTimeVn(item.createdAt)}
                      </td>
                      <td className="py-2.5 pr-3">
                        <p className="font-semibold text-[#142D29]">
                          {item.actorName || `Admin #${item.actorUserId}`}
                        </p>
                        {item.actorEmail && (
                          <p className="text-[11px] text-[#64748B] truncate max-w-[200px]">{item.actorEmail}</p>
                        )}
                      </td>
                      <td className="py-2.5 pr-3">
                        <p className="font-semibold text-[#142D29]">{translateAuditAction(item.actionType)}</p>
                        {item.reason && (
                          <p className="text-[11px] text-[#64748B] truncate max-w-[260px]" title={item.reason}>
                            {item.reason}
                          </p>
                        )}
                      </td>
                      <td className="py-2.5 pr-3 whitespace-nowrap">
                        <span className="text-[#142D29] font-medium">
                          {translateAuditResource(item.resourceType)}
                        </span>
                        {item.resourceId && (
                          <span className="ml-1 text-[11px] text-[#64748B] tm-num">#{item.resourceId}</span>
                        )}
                      </td>
                      <td className="py-2.5 pr-3 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${resultBadgeClass(
                            item.result
                          )}`}
                        >
                          {translateResultLabel(item.result)}
                        </span>
                      </td>
                      <td className="py-2.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedItem(item)}
                          className="rounded-lg border border-[#E2E8F0] bg-white hover:border-[#087F73] hover:text-[#087F73] px-3 py-1 text-[11px] font-label font-semibold text-[#142D29] transition-colors"
                        >
                          Xem chi tiết
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-2.5">
              {data.items.map((item) => (
                <div key={item.id} className="rounded-xl border border-[#E2E8F0] p-3 text-xs space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-[#142D29]">{translateAuditAction(item.actionType)}</p>
                      <p className="text-[11px] text-[#64748B] tm-num">{formatAdminDateTimeVn(item.createdAt)}</p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full border text-[10px] font-bold shrink-0 ${resultBadgeClass(
                        item.result
                      )}`}
                    >
                      {translateResultLabel(item.result)}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#64748B]">
                    Quản trị viên: <strong className="text-[#142D29]">{item.actorName}</strong> ·{' '}
                    {translateAuditResource(item.resourceType)} {item.resourceId ? `#${item.resourceId}` : ''}
                  </p>
                  <div className="flex justify-end pt-1 border-t border-[#E2E8F0]/70">
                    <button
                      type="button"
                      onClick={() => setSelectedItem(item)}
                      className="text-[#087F73] font-label font-semibold"
                    >
                      Xem chi tiết →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Server-side Pagination */}
        {data.totalPages > 1 && (
          <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0] text-xs">
            <span className="text-[#64748B] tm-num">
              Hiển thị {data.items.length} / {data.totalItems} dòng
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={data.page <= 0 || loading}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] hover:border-[#087F73] disabled:opacity-40"
              >
                Trước
              </button>
              <span className="tm-num font-semibold">
                {data.page + 1} / {data.totalPages}
              </span>
              <button
                type="button"
                disabled={data.page + 1 >= data.totalPages || loading}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] hover:border-[#087F73] disabled:opacity-40"
              >
                Sau
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Audit Detail Drawer */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-[130] flex justify-end bg-black/45"
          role="dialog"
          aria-modal="true"
          aria-label="Chi tiết bản ghi nhật ký quản trị"
        >
          <button
            type="button"
            aria-label="Đóng chi tiết nhật ký"
            className="flex-1 cursor-default"
            onClick={() => setSelectedItem(null)}
          />
          <aside className="relative z-10 w-full max-w-lg bg-white h-full shadow-2xl border-l border-[#E2E8F0] flex flex-col justify-between overflow-y-auto">
            <div className="p-6 space-y-5">
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
                <div>
                  <span className="text-[11px] font-label font-semibold uppercase tracking-wider text-[#087F73]">
                    Bản ghi Audit Log #{selectedItem.id}
                  </span>
                  <h2 className="font-headline text-lg font-extrabold text-[#142D29] mt-0.5">
                    {translateAuditAction(selectedItem.actionType)}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  aria-label="Đóng ngăn chi tiết"
                  className="w-8 h-8 rounded-lg border border-[#E2E8F0] flex items-center justify-center text-[#64748B] hover:text-[#142D29]"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-[#F8F7F3] p-3">
                  <dt className="text-[#64748B]">Thời gian (Asia/Ho_Chi_Minh)</dt>
                  <dd className="font-semibold text-[#142D29] mt-0.5 tm-num">
                    {formatAdminDateTimeVn(selectedItem.createdAt)}
                  </dd>
                </div>
                <div className="rounded-xl bg-[#F8F7F3] p-3">
                  <dt className="text-[#64748B]">Kết quả thực thi</dt>
                  <dd className="mt-1">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${resultBadgeClass(
                        selectedItem.result
                      )}`}
                    >
                      {translateResultLabel(selectedItem.result)}
                    </span>
                  </dd>
                </div>
                <div className="rounded-xl bg-[#F8F7F3] p-3 sm:col-span-2">
                  <dt className="text-[#64748B]">Quản trị viên thực hiện</dt>
                  <dd className="font-semibold text-[#142D29] mt-0.5">
                    {selectedItem.actorName} (#{selectedItem.actorUserId})
                    {selectedItem.actorEmail ? ` · ${selectedItem.actorEmail}` : ''}
                  </dd>
                </div>
                <div className="rounded-xl bg-[#F8F7F3] p-3">
                  <dt className="text-[#64748B]">Mã hành động kỹ thuật</dt>
                  <dd className="font-mono text-[11px] font-semibold text-[#142D29] mt-0.5 break-all">
                    {selectedItem.actionType}
                  </dd>
                </div>
                <div className="rounded-xl bg-[#F8F7F3] p-3">
                  <dt className="text-[#64748B]">Tài nguyên tác động</dt>
                  <dd className="font-semibold text-[#142D29] mt-0.5 break-all">
                    {translateAuditResource(selectedItem.resourceType)}{' '}
                    {selectedItem.resourceId ? `(#${selectedItem.resourceId})` : ''}
                  </dd>
                </div>
                <div className="rounded-xl bg-[#F8F7F3] p-3 sm:col-span-2">
                  <dt className="text-[#64748B]">Lý do / Ghi chú quản trị</dt>
                  <dd className="text-[#142D29] mt-0.5 whitespace-pre-wrap break-words">
                    {selectedItem.reason || 'Không có ghi chú bổ sung.'}
                  </dd>
                </div>
                {selectedItem.requestId && (
                  <div className="rounded-xl bg-[#F8F7F3] p-3 sm:col-span-2">
                    <dt className="text-[#64748B]">Mã truy vết (Request ID)</dt>
                    <dd className="font-mono text-[11px] text-[#142D29] mt-0.5 break-all">
                      {selectedItem.requestId}
                    </dd>
                  </div>
                )}
              </dl>

              <div className="space-y-2">
                <h3 className="font-headline text-xs font-bold uppercase tracking-wider text-[#64748B]">
                  Dữ liệu thay đổi &amp; Metadata kỹ thuật (đã lọc thông tin nhạy cảm)
                </h3>
                {parsedMeta ? (
                  <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAF9] p-3.5 space-y-2 text-xs">
                    {Object.entries(parsedMeta).map(([k, v]) => (
                      <div key={k} className="flex flex-col gap-0.5 border-b last:border-b-0 border-[#E2E8F0]/70 pb-2 last:pb-0">
                        <span className="font-mono text-[11px] text-[#64748B]">{k}</span>
                        <span className="font-mono text-xs text-[#142D29] break-all">
                          {typeof v === 'object' ? JSON.stringify(v) : String(v ?? 'null')}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : selectedItem.metadataJson ? (
                  <pre className="rounded-xl border border-[#E2E8F0] bg-[#F8FAF9] p-3.5 text-[11px] font-mono text-[#142D29] whitespace-pre-wrap break-all">
                    {selectedItem.metadataJson}
                  </pre>
                ) : (
                  <p className="rounded-xl border border-dashed border-[#E2E8F0] p-4 text-xs text-[#64748B]">
                    Bản ghi này không đính kèm dữ liệu JSON mở rộng.
                  </p>
                )}
              </div>
            </div>

            <div className="p-4 border-t border-[#E2E8F0] bg-[#F8F7F3] flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="rounded-xl bg-[#103D35] px-5 py-2 text-xs font-label font-semibold text-white"
              >
                Đóng
              </button>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}
