'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { apiClient } from '@/lib/api-client';
import { money, viDate } from '@/lib/api';

const MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const SAMPLE_JSON = {
  title: 'Đà Lạt 3 ngày 2 đêm (Mẫu nhập)',
  destination: 'Đà Lạt',
  startDate: '2026-12-20',
  endDate: '2026-12-22',
  budgetVnd: 5000000,
  members: [
    { id: 'm1', name: 'Bạn' },
    { id: 'm2', name: 'Minh' },
  ],
  activities: [
    { date: '2026-12-20', time: '09:00', title: 'Nhận phòng và gửi hành lý', place: 'Trung tâm Đà Lạt', note: 'Gần Hồ Xuân Hương' },
    { date: '2026-12-20', time: '14:30', title: 'Tham quan Quảng trường Lâm Viên', place: 'Quảng trường Lâm Viên', note: 'Chụp ảnh check-in' },
    { date: '2026-12-21', time: '08:00', title: 'Uống cà phê săn mây', place: 'Đồi chè Cầu Đất', note: 'Nên đi sớm' },
  ],
  expenses: [
    { title: 'Đặt xe di chuyển', amountVnd: 600000, payer: 'm1', people: ['m1', 'm2'] },
  ],
  checklist: [
    { title: 'Áo khoác ấm', done: false },
    { title: 'CCCD / giấy tờ tùy thân', done: true },
  ],
};

const SAMPLE_CSV = [
  'title,destination,startDate,endDate,budgetVnd,activityDate,activityTime,activityTitle,activityPlace,activityNote',
  '"Đà Lạt 3 ngày 2 đêm (Mẫu CSV)","Đà Lạt","2026-12-20","2026-12-22","5000000","2026-12-20","09:00","Nhận phòng và gửi hành lý","Trung tâm Đà Lạt","Gần Hồ Xuân Hương"',
  '"Đà Lạt 3 ngày 2 đêm (Mẫu CSV)","Đà Lạt","2026-12-20","2026-12-22","5000000","2026-12-20","14:30","Tham quan Quảng trường Lâm Viên","Quảng trường Lâm Viên","Chụp ảnh"',
  '"Đà Lạt 3 ngày 2 đêm (Mẫu CSV)","Đà Lạt","2026-12-20","2026-12-22","5000000","2026-12-21","08:00","Cà phê sáng","Đồi chè Cầu Đất","Kiểm tra thời tiết"',
].join('\n');

function sanitizeCell(val) {
  const s = String(val ?? '').trim();
  // Prevent CSV/Excel formula injection in preview/export text
  if (/^[=+\-@\t\r]/.test(s)) return s.replace(/^[=+\-@\t\r]+/, '').trim();
  return s;
}

function parseCsvRows(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  const clean = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i];
    const next = clean[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && next === '\n') i += 1;
      row.push(field);
      if (row.some((c) => c.trim() !== '')) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  row.push(field);
  if (row.some((c) => c.trim() !== '')) rows.push(row);
  return rows;
}

function validateAndSanitizePayload(raw) {
  const errors = [];
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { payload: null, errors: ['Cấu trúc tệp phải là đối tượng JSON chuyến đi hợp lệ.'] };
  }
  const title = sanitizeCell(raw.title ?? raw.name);
  const destination = sanitizeCell(raw.destination);
  const startDate = sanitizeCell(raw.startDate ?? raw.start);
  const endDate = sanitizeCell(raw.endDate ?? raw.end);
  const budgetRaw = raw.budgetVnd ?? raw.budget ?? 0;
  const budgetVnd = Number(budgetRaw);

  if (!title || title.length > 120) errors.push('Cột "title": Tên chuyến đi bắt buộc (1–120 ký tự).');
  if (!destination || destination.length > 120) errors.push('Cột "destination": Điểm đến bắt buộc (1–120 ký tự).');
  if (!DATE_RE.test(startDate)) errors.push('Cột "startDate": Phải có định dạng YYYY-MM-DD.');
  if (!DATE_RE.test(endDate)) errors.push('Cột "endDate": Phải có định dạng YYYY-MM-DD.');
  if (DATE_RE.test(startDate) && DATE_RE.test(endDate) && endDate < startDate) {
    errors.push('Cột "endDate": Ngày kết thúc không được trước ngày bắt đầu.');
  }
  if (!Number.isFinite(budgetVnd) || !Number.isInteger(budgetVnd) || budgetVnd < 0) {
    errors.push('Cột "budgetVnd": Ngân sách phải là số nguyên không âm.');
  }

  const members = Array.isArray(raw.members)
    ? raw.members.map((m, idx) => {
        const name = sanitizeCell(m?.name);
        if (!name || name.length > 60) errors.push(`Thành viên dòng ${idx + 1}: Tên không hợp lệ (1–60 ký tự).`);
        return { id: m?.id != null ? String(m.id) : `m-${idx + 1}`, name };
      })
    : [];

  const activities = Array.isArray(raw.activities)
    ? raw.activities.map((a, idx) => {
        const date = sanitizeCell(a?.date);
        const time = sanitizeCell(a?.time);
        const aTitle = sanitizeCell(a?.title);
        if (!DATE_RE.test(date)) errors.push(`Hoạt động dòng ${idx + 1}, cột "date": Phải theo định dạng YYYY-MM-DD.`);
        else if (DATE_RE.test(startDate) && DATE_RE.test(endDate) && (date < startDate || date > endDate)) {
          errors.push(`Hoạt động dòng ${idx + 1}, cột "date": ${date} nằm ngoài khoảng ${startDate} → ${endDate}.`);
        }
        if (!TIME_RE.test(time)) errors.push(`Hoạt động dòng ${idx + 1}, cột "time": Phải theo định dạng HH:MM (24h).`);
        if (!aTitle || aTitle.length > 120) errors.push(`Hoạt động dòng ${idx + 1}, cột "title": Bắt buộc (1–120 ký tự).`);
        return {
          date,
          time,
          title: aTitle,
          place: sanitizeCell(a?.place).slice(0, 150),
          note: sanitizeCell(a?.note).slice(0, 500),
        };
      })
    : [];

  const expenses = Array.isArray(raw.expenses)
    ? raw.expenses.map((e, idx) => {
        const amt = Number(e?.amountVnd ?? e?.amount);
        if (!Number.isFinite(amt) || !Number.isInteger(amt) || amt <= 0) {
          errors.push(`Khoản chi dòng ${idx + 1}, cột "amountVnd": Phải là số nguyên dương.`);
        }
        return {
          title: sanitizeCell(e?.title).slice(0, 120),
          amountVnd: amt,
          payer: e?.payerMemberId ?? e?.payer,
          people: e?.participantMemberIds ?? e?.people ?? [],
        };
      })
    : [];

  const checklist = Array.isArray(raw.checklist)
    ? raw.checklist
        .filter((c) => c && sanitizeCell(c.title))
        .map((c) => ({ title: sanitizeCell(c.title).slice(0, 120), done: Boolean(c.done) }))
    : [];

  // Explicitly strip forbidden privilege/ownership fields so file can never inject ownerId/role/credits
  const payload = {
    title,
    destination,
    startDate,
    endDate,
    budgetVnd,
    members,
    activities,
    expenses,
    checklist,
  };
  return { payload, errors };
}

function parseCsvToPayload(text) {
  const rows = parseCsvRows(text);
  if (rows.length < 2) {
    return { payload: null, errors: ['Tệp CSV cần ít nhất 1 dòng tiêu đề và 1 dòng dữ liệu.'] };
  }
  const headers = rows[0].map((h) => h.trim().toLowerCase());
  const idx = (name) => headers.indexOf(name.toLowerCase());
  const requiredCols = ['title', 'destination', 'startdate', 'enddate', 'budgetvnd'];
  const missing = requiredCols.filter((c) => idx(c) === -1);
  if (missing.length > 0) {
    return { payload: null, errors: [`Thiếu cột bắt buộc trong CSV: ${missing.join(', ')}. Vui lòng tải tệp mẫu.`] };
  }

  const first = rows[1];
  const activities = [];
  rows.slice(1).forEach((r, i) => {
    const aTitle = idx('activitytitle') >= 0 ? sanitizeCell(r[idx('activitytitle')]) : '';
    const aDate = idx('activitydate') >= 0 ? sanitizeCell(r[idx('activitydate')]) : '';
    const aTime = idx('activitytime') >= 0 ? sanitizeCell(r[idx('activitytime')]) : '';
    if (aTitle || aDate || aTime) {
      activities.push({
        date: aDate,
        time: aTime,
        title: aTitle,
        place: idx('activityplace') >= 0 ? sanitizeCell(r[idx('activityplace')]) : '',
        note: idx('activitynote') >= 0 ? sanitizeCell(r[idx('activitynote')]) : '',
      });
    } else if (i > 0 && r.some((c) => c.trim())) {
      // ignore empty extra activity row
    }
  });

  const raw = {
    title: first[idx('title')],
    destination: first[idx('destination')],
    startDate: first[idx('startdate')],
    endDate: first[idx('enddate')],
    budgetVnd: Number(sanitizeCell(first[idx('budgetvnd')])),
    members: [{ id: 'm1', name: 'Bạn' }],
    activities,
    expenses: [],
    checklist: [],
  };
  return validateAndSanitizePayload(raw);
}

function downloadBlob(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function TripImportModal({ open, onClose, onImported }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState('');
  const [preview, setPreview] = useState(null);
  const [validationErrors, setValidationErrors] = useState([]);
  const [importing, setImporting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [importedTrip, setImportedTrip] = useState(null);

  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape' && !importing) onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, importing, onClose]);

  if (!open || typeof document === 'undefined') return null;

  function resetState() {
    setFileName('');
    setPreview(null);
    setValidationErrors([]);
    setSubmitError('');
    setImportedTrip(null);
    if (inputRef.current) inputRef.current.value = '';
  }

  async function processFile(file) {
    resetState();
    if (!file) return;
    setFileName(file.name);
    if (file.size > MAX_FILE_BYTES) {
      setValidationErrors(['Kích thước tệp vượt quá giới hạn 2 MB.']);
      return;
    }
    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.json') && !lower.endsWith('.csv')) {
      setValidationErrors(['Chỉ hỗ trợ định dạng .json (theo cấu trúc xuất TripMate) hoặc .csv (UTF-8).']);
      return;
    }
    try {
      const text = await file.text();
      if (lower.endsWith('.json')) {
        const parsed = JSON.parse(text);
        const { payload, errors } = validateAndSanitizePayload(parsed);
        setValidationErrors(errors);
        if (payload) setPreview(payload);
      } else {
        const { payload, errors } = parseCsvToPayload(text);
        setValidationErrors(errors);
        if (payload) setPreview(payload);
      }
    } catch {
      setValidationErrors(['Không thể đọc nội dung tệp. Vui lòng kiểm tra cú pháp JSON/CSV và mã hóa UTF-8.']);
    }
  }

  async function handleConfirmImport() {
    if (!preview || validationErrors.length > 0 || importing) return;
    setImporting(true);
    setSubmitError('');
    try {
      const res = await apiClient.post('/api/trips/import', preview);
      const created = res?.data ?? res;
      setImportedTrip(created);
      onImported?.(created);
    } catch (err) {
      setSubmitError(err?.message || 'Nhập chuyến đi thất bại. Vui lòng kiểm tra dữ liệu và thử lại.');
    } finally {
      setImporting(false);
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[130] bg-[#0B253B]/55 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Nhập chuyến đi từ tệp"
      onClick={(e) => {
        if (e.target === e.currentTarget && !importing) onClose?.();
      }}
    >
      <div className="w-full max-w-2xl max-h-[90dvh] rounded-[24px] border border-[#E2E8F0] bg-white shadow-2xl flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-headline text-lg font-bold text-[#102F43]">Nhập chuyến đi từ tệp</h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              Hỗ trợ JSON (xuất từ TripMate) và CSV (UTF-8), tối đa 2 MB. Không ghi đè chuyến đi hiện có.
            </p>
          </div>
          <button
            type="button"
            disabled={importing}
            onClick={() => { resetState(); onClose?.(); }}
            className="w-9 h-9 rounded-full border border-[#E2E8F0] flex items-center justify-center text-[#526D7E] hover:bg-[#EFF9FA]"
            aria-label="Đóng"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-6 space-y-4">
          {/* Download sample templates */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[#526D7E] font-medium">Tải tệp mẫu:</span>
            <button
              type="button"
              onClick={() => downloadBlob('tripmate-sample-trip.json', JSON.stringify(SAMPLE_JSON, null, 2), 'application/json;charset=utf-8')}
              className="px-3 py-1.5 rounded-full border border-[#007F7B]/30 bg-[#E6F7F7] text-[#075E59] font-label font-semibold hover:bg-[#007F7B] hover:text-white transition-colors"
            >
              Mẫu JSON
            </button>
            <button
              type="button"
              onClick={() => downloadBlob('tripmate-sample-trip.csv', `\uFEFF${SAMPLE_CSV}`, 'text/csv;charset=utf-8')}
              className="px-3 py-1.5 rounded-full border border-[#007F7B]/30 bg-[#E6F7F7] text-[#075E59] font-label font-semibold hover:bg-[#007F7B] hover:text-white transition-colors"
            >
              Mẫu CSV
            </button>
          </div>

          {/* Drop zone */}
          {!importedTrip && (
            <div
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                processFile(e.dataTransfer?.files?.[0]);
              }}
              onClick={() => inputRef.current?.click()}
              className={`rounded-2xl border-2 border-dashed p-8 text-center cursor-pointer transition-colors ${
                dragging
                  ? 'border-[#007F7B] bg-[#E6F7F7]/70'
                  : 'border-[#CBD5E1] bg-[#F5FAFB] hover:border-[#007F7B]'
              }`}
            >
              <input
                ref={inputRef}
                type="file"
                accept=".json,.csv,application/json,text/csv"
                className="hidden"
                onChange={(e) => processFile(e.target.files?.[0])}
              />
              <span className="material-symbols-outlined text-[36px] text-[#007F7B]" aria-hidden="true">upload_file</span>
              <p className="text-sm font-semibold text-[#102F43] mt-2">
                {fileName ? `Đã chọn: ${fileName}` : 'Kéo thả tệp JSON/CSV vào đây hoặc nhấn để chọn'}
              </p>
              <p className="text-xs text-[#64748B] mt-1">
                Dữ liệu được kiểm tra và xem trước trước khi lưu; không tự động nhập, không thực thi macro/công thức.
              </p>
            </div>
          )}

          {validationErrors.length > 0 && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 space-y-1">
              <p className="text-xs font-bold text-red-800">Phát hiện lỗi trong tệp:</p>
              {validationErrors.map((err, i) => (
                <p key={i} className="text-xs text-red-700">• {err}</p>
              ))}
            </div>
          )}

          {submitError && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              {submitError}
            </div>
          )}

          {preview && validationErrors.length === 0 && !importedTrip && (
            <div className="rounded-2xl border border-[#007F7B]/25 bg-[#F0FDFA] p-4 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-label font-bold uppercase tracking-wider text-[#007F7B]">Xem trước trước khi nhập</span>
                <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#007F7B]/25 text-[#075E59] font-semibold">
                  Hợp lệ
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[#102F43]">
                <p><strong>Tên:</strong> {preview.title}</p>
                <p><strong>Điểm đến:</strong> {preview.destination}</p>
                <p><strong>Thời gian:</strong> {viDate(preview.startDate)} → {viDate(preview.endDate)}</p>
                <p><strong>Ngân sách:</strong> {money(preview.budgetVnd)}</p>
                <p><strong>Thành viên:</strong> {preview.members.length || 1} người</p>
                <p><strong>Hoạt động:</strong> {preview.activities.length} mục · <strong>Chi phí:</strong> {preview.expenses.length} · <strong>Checklist:</strong> {preview.checklist.length}</p>
              </div>
            </div>
          )}

          {importedTrip && (
            <div role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center space-y-3">
              <span className="material-symbols-outlined text-[40px] text-[#007F7B]" aria-hidden="true">check_circle</span>
              <h4 className="font-headline text-base font-bold text-[#102F43]">
                Đã nhập chuyến đi &ldquo;{importedTrip.title}&rdquo; thành công!
              </h4>
              <p className="text-xs text-[#526D7E]">
                Chuyến đi đã được lưu vào tài khoản của bạn và đồng bộ với Dashboard.
              </p>
              <div className="flex justify-center gap-2 pt-1">
                <Link
                  href={`/app/trips/${importedTrip.id}`}
                  onClick={() => { resetState(); onClose?.(); }}
                  className="px-5 py-2 rounded-full bg-[#007F7B] hover:bg-[#006D69] text-white text-xs font-label font-semibold"
                >
                  Mở lịch trình vừa nhập →
                </Link>
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-3.5 border-t border-[#E2E8F0] flex justify-end gap-2 shrink-0 bg-[#F8FAFC]">
          <button
            type="button"
            disabled={importing}
            onClick={() => { resetState(); onClose?.(); }}
            className="px-4 py-2 rounded-full border border-[#E2E8F0] bg-white text-xs font-label font-semibold text-[#526D7E]"
          >
            {importedTrip ? 'Đóng' : 'Hủy'}
          </button>
          {!importedTrip && (
            <button
              type="button"
              disabled={!preview || validationErrors.length > 0 || importing}
              onClick={handleConfirmImport}
              className="px-5 py-2 rounded-full bg-[#0B253B] hover:bg-[#007F7B] text-white text-xs font-label font-semibold disabled:opacity-45 transition-colors"
            >
              {importing ? 'Đang nhập…' : 'Xác nhận nhập chuyến đi'}
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
