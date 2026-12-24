'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { adminService } from '@/services/admin.service';
import { formatAdminDateTimeVn, formatDurationVi } from '@/lib/admin-navigation';

function statusBadge(state) {
  const s = String(state || '').toUpperCase();
  if (['UP', 'HEALTHY_RECENT', 'CONFIGURED', 'ACTIVE', 'ENABLED'].includes(s)) {
    return { cls: 'bg-[#E6F7F7] text-[#0B253B] border-[#007F7B]/25', label: s === 'HEALTHY_RECENT' ? 'HOẠT ĐỘNG TỐT' : s };
  }
  if (['CONFIGURED_NOT_TESTED', 'WARNING'].includes(s)) {
    return { cls: 'bg-amber-50 text-amber-800 border-amber-200', label: s === 'CONFIGURED_NOT_TESTED' ? 'ĐÃ CẤU HÌNH (CHƯA GỌI)' : s };
  }
  if (['DOWN', 'ERROR_RECENT', 'NOT_CONFIGURED', 'PAUSED', 'DISABLED'].includes(s)) {
    return {
      cls: 'bg-red-50 text-red-700 border-red-200',
      label:
        s === 'ERROR_RECENT'
          ? 'CÓ LỖI GẦN ĐÂY'
          : s === 'NOT_CONFIGURED'
          ? 'CHƯA CẤU HÌNH KHÓA'
          : s === 'PAUSED'
          ? 'TẠM DỪNG KHẨN CẤP'
          : s,
    };
  }
  return { cls: 'bg-slate-100 text-slate-700 border-slate-200', label: s || 'KHÔNG RÕ' };
}

function ProgressMeter({ used, total, unit = 'MB', warnPct = 75, critPct = 90 }) {
  const safeTotal = Number(total || 0);
  const safeUsed = Math.max(0, Number(used || 0));
  const pct = safeTotal > 0 ? Math.min(100, Math.round((safeUsed / safeTotal) * 1000) / 10) : 0;
  const barColor = pct >= critPct ? '#DC2626' : pct >= warnPct ? '#D97706' : '#007F7B';

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs tm-num">
        <span className="font-semibold text-[#102F43]">
          {safeUsed.toLocaleString('vi-VN')} / {safeTotal.toLocaleString('vi-VN')} {unit}
        </span>
        <span className="font-bold" style={{ color: barColor }}>
          {pct}%
        </span>
      </div>
      <div className="w-full h-2.5 rounded-full bg-[#EEF2F0] overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${Math.max(2, pct)}%`, backgroundColor: barColor }}
        />
      </div>
    </div>
  );
}

export default function AdminSystemHealth() {
  const [health, setHealth] = useState(null);
  const [apiLatencyMs, setApiLatencyMs] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [history, setHistory] = useState([]);
  const inFlightRef = useRef(false);

  const checkHealth = useCallback(async (isInitial = false) => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    if (isInitial) setLoading(true);
    else setRefreshing(true);
    setError('');

    const started = typeof performance !== 'undefined' ? performance.now() : Date.now();
    try {
      const res = await adminService.getSystemHealth();
      const elapsed = Math.max(
        1,
        Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - started)
      );
      const data = res?.data || null;
      setHealth(data);
      setApiLatencyMs(elapsed);
      if (data) {
        const sampleTime = data.checkedAt || new Date().toISOString();
        setHistory((prev) => [
          ...prev.slice(-11),
          {
            at: sampleTime,
            heapUsedMb: Number(data.jvmUsedMemoryMb || 0),
            heapMaxMb: Math.max(1, Number(data.jvmMaxMemoryMb || 1)),
            apiMs: elapsed,
            dbMs: Number(data.dbLatencyMs || 0),
          },
        ]);
      }
    } catch (err) {
      setError(
        err?.status === 503
          ? 'Máy chủ giám sát tạm thời chưa khả dụng (HTTP 503).'
          : err?.message || 'Không thể kiểm tra sức khỏe hệ thống.'
      );
    } finally {
      inFlightRef.current = false;
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const t = setTimeout(() => {
      if (active) checkHealth(true);
    }, 0);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [checkHealth]);

  // Auto-refresh every 30s ONLY when enabled AND browser tab is visible; stops automatically on unmount
  useEffect(() => {
    if (!autoRefresh) return undefined;
    const timer = setInterval(() => {
      if (typeof document === 'undefined' || document.visibilityState === 'visible') {
        checkHealth(false);
      }
    }, 30000);
    return () => clearInterval(timer);
  }, [autoRefresh, checkHealth]);

  if (loading && !health) {
    return (
      <div className="space-y-4" aria-busy="true" aria-label="Đang tải trạng thái hệ thống">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-3 animate-pulse">
              <div className="h-3 w-24 rounded bg-[#E2E8F0]" />
              <div className="h-6 w-32 rounded bg-[#E2E8F0]" />
              <div className="h-2.5 w-full rounded bg-[#EEF2F0]" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const alerts = [];
  if (health) {
    if (health.backendStatus !== 'UP') alerts.push('Backend API đang gặp sự cố kết nối.');
    if (health.databaseStatus !== 'UP') alerts.push('Kết nối cơ sở dữ liệu PostgreSQL không phản hồi (DOWN).');
    if (!health.aiEnabled) alerts.push('Hệ thống AI đang ở chế độ Tạm dừng khẩn cấp (Emergency Disable).');
    if (health.aiApiKeyStatus === 'NOT_CONFIGURED') alerts.push('Chưa cấu hình khóa API cho nhà cung cấp Gemini.');
    if (health.aiProviderHealthState === 'ERROR_RECENT') {
      alerts.push('Yêu cầu Gemini gần nhất ghi nhận lỗi (429/503 hoặc lỗi mạng) — kiểm tra tab AI Monitoring.');
    }
    if (health.maintenanceMode) alerts.push('Hệ thống đang bật cờ Chế độ bảo trì (MAINTENANCE_MODE).');
  }

  const backendBadge = statusBadge(health?.backendStatus);
  const dbBadge = statusBadge(health?.databaseStatus);
  const aiBadge = statusBadge(!health?.aiEnabled ? 'PAUSED' : health?.aiProviderHealthState);

  const hasDisk =
    health?.diskTotalMb != null &&
    health?.diskUsableMb != null &&
    Number(health.diskTotalMb) > 0;
  const diskTotalGb = hasDisk ? Math.round((Number(health.diskTotalMb) / 1024) * 10) / 10 : 0;
  const diskUsedGb = hasDisk
    ? Math.max(0, Math.round(((Number(health.diskTotalMb) - Number(health.diskUsableMb)) / 1024) * 10) / 10)
    : 0;

  const hasCpu = health?.cpuLoadPercent != null && Number.isFinite(Number(health.cpuLoadPercent));

  return (
    <section className="space-y-5" data-testid="admin-system-health-module">
      {/* Control Strip */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#102F43]">
            <span className="material-symbols-outlined text-[17px] text-[#007F7B]" aria-hidden="true">
              schedule
            </span>
            Lần kiểm tra cuối:{' '}
            <strong className="tm-num">{formatAdminDateTimeVn(health?.checkedAt)}</strong>
          </span>
          {apiLatencyMs != null && (
            <span className="rounded-full bg-[#F8F7F3] border border-[#E2E8F0] px-2.5 py-0.5 text-[11px] tm-num">
              API Phản hồi: <strong>{apiLatencyMs} ms</strong> · DB Ping:{' '}
              <strong>{health?.dbLatencyMs ?? 0} ms</strong>
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-[#F8F7F3] px-3 py-1.5 text-xs cursor-pointer select-none">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="rounded border-[#CBD5E1] text-[#007F7B] focus:ring-[#007F7B]"
            />
            <span className="font-label font-medium text-[#102F43]">Tự động làm mới (30 giây)</span>
          </label>
          <button
            type="button"
            disabled={refreshing}
            onClick={() => checkHealth(false)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0B253B] hover:bg-[#007F7B] disabled:opacity-50 px-4 py-1.5 text-xs font-label font-semibold text-white transition-colors"
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              refresh
            </span>
            <span>{refreshing ? 'Đang kiểm tra…' : 'Kiểm tra lại'}</span>
          </button>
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
            onClick={() => checkHealth(false)}
            className="rounded-full border border-red-300 bg-white px-3 py-1 font-semibold text-red-700 hover:bg-red-100"
          >
            Thử lại
          </button>
        </div>
      )}

      {alerts.length > 0 && (
        <div
          role="alert"
          className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 space-y-1"
        >
          <p className="font-headline font-bold flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[17px] text-amber-700" aria-hidden="true">
              warning
            </span>
            Cảnh báo vận hành cần chú ý ({alerts.length})
          </p>
          <ul className="list-disc pl-5 space-y-0.5">
            {alerts.map((msg) => (
              <li key={msg}>{msg}</li>
            ))}
          </ul>
        </div>
      )}

      {!health && !error ? (
        <div className="rounded-2xl border border-dashed border-[#E2E8F0] bg-white p-8 text-center text-xs text-[#64748B]">
          Chưa nhận được dữ liệu giám sát hệ thống. Hãy nhấn <strong>Kiểm tra lại</strong>.
        </div>
      ) : (
        health && (
          <>
            {/* Service Status Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-2 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-label font-semibold text-[#64748B]">Backend API</span>
                  <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${backendBadge.cls}`}>
                    {backendBadge.label}
                  </span>
                </div>
                <p className="font-headline text-lg font-extrabold text-[#102F43]">Spring Boot • Java {health.javaVersion || '21'}</p>
                <p className="text-[11px] text-[#64748B] tm-num">
                  Phản hồi HTTP: <strong>{apiLatencyMs ?? '—'} ms</strong>
                </p>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-2 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-label font-semibold text-[#64748B]">Cơ sở dữ liệu</span>
                  <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${dbBadge.cls}`}>
                    {dbBadge.label}
                  </span>
                </div>
                <p className="font-headline text-lg font-extrabold text-[#102F43]">PostgreSQL / JPA</p>
                <p className="text-[11px] text-[#64748B] tm-num">
                  Độ trễ truy vấn kiểm tra: <strong>{health.dbLatencyMs ?? 0} ms</strong> (ẩn URL kết nối)
                </p>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-2 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-label font-semibold text-[#64748B]">Gemini AI Provider</span>
                  <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${aiBadge.cls}`}>
                    {aiBadge.label}
                  </span>
                </div>
                <p className="font-headline text-base font-extrabold text-[#102F43] truncate" title={health.aiProviderName}>
                  {health.aiProviderName}
                </p>
                <p className="text-[11px] text-[#64748B]">
                  Khóa bí mật:{' '}
                  <strong>{health.aiApiKeyStatus === 'CONFIGURED' ? 'Đã cấu hình (ẩn)' : 'Chưa cấu hình'}</strong> · Không gọi tốn phí khi probe
                </p>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-2 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-label font-semibold text-[#64748B]">Thời gian hoạt động (Uptime)</span>
                  <span className="px-2.5 py-0.5 rounded-full border bg-[#F8F7F3] border-[#E2E8F0] text-[10px] font-bold text-[#102F43]">
                    {health.maintenanceMode ? 'BẢO TRÌ' : 'ONLINE'}
                  </span>
                </div>
                <p className="font-headline text-lg font-extrabold text-[#102F43] tm-num">
                  {formatDurationVi(health.uptimeSeconds)}
                </p>
                <p className="text-[11px] text-[#64748B] tm-num">
                  Tổng số giây liên tục: <strong>{Number(health.uptimeSeconds || 0).toLocaleString('vi-VN')}s</strong>
                </p>
              </div>
            </div>

            {/* Resource Gauges (JVM Heap, CPU, Disk) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-3 shadow-xs">
                <div className="flex items-center justify-between">
                  <h2 className="font-headline text-sm font-bold text-[#102F43]">Bộ nhớ JVM Heap</h2>
                  <span className="text-[11px] text-[#64748B] tm-num">
                    Đã cấp phát: {health.jvmTotalMemoryMb ?? health.jvmUsedMemoryMb} MB
                  </span>
                </div>
                <ProgressMeter used={health.jvmUsedMemoryMb} total={health.jvmMaxMemoryMb} unit="MB" />
                <p className="text-[11px] text-[#64748B]">
                  Theo dõi trực tiếp từ <code>Runtime.getRuntime()</code> của tiến trình Backend.
                </p>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-3 shadow-xs">
                <div className="flex items-center justify-between">
                  <h2 className="font-headline text-sm font-bold text-[#102F43]">Tải CPU hệ thống</h2>
                  <span className="text-[11px] text-[#64748B] tm-num">
                    {health.availableProcessors || 1} luồng xử lý
                  </span>
                </div>
                {hasCpu ? (
                  <ProgressMeter used={health.cpuLoadPercent} total={100} unit="%" />
                ) : (
                  <div className="rounded-xl bg-[#F8F7F3] border border-[#E2E8F0] px-3 py-2.5 text-xs text-[#64748B]">
                    JVM hiện tại không cung cấp chỉ số phần trăm CPU tức thời ({health.availableProcessors || 1} vCPU khả dụng).
                  </div>
                )}
                <p className="text-[11px] text-[#64748B]">
                  Chỉ số thực tế từ <code>OperatingSystemMXBean</code> (không mô phỏng).
                </p>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-3 shadow-xs">
                <div className="flex items-center justify-between">
                  <h2 className="font-headline text-sm font-bold text-[#102F43]">Dung lượng ổ đĩa lưu trữ</h2>
                  {hasDisk && (
                    <span className="text-[11px] text-[#64748B] tm-num">
                      Còn trống: {Math.round((Number(health.diskUsableMb) / 1024) * 10) / 10} GB
                    </span>
                  )}
                </div>
                {hasDisk ? (
                  <ProgressMeter used={diskUsedGb} total={diskTotalGb} unit="GB" warnPct={80} critPct={92} />
                ) : (
                  <div className="rounded-xl bg-[#F8F7F3] border border-[#E2E8F0] px-3 py-2.5 text-xs text-[#64748B]">
                    Không đọc được thông tin phân vùng đĩa từ môi trường container hiện tại.
                  </div>
                )}
                <p className="text-[11px] text-[#64748B]">
                  Phân vùng chứa thư mục chạy Backend và hình ảnh tải lên.
                </p>
              </div>
            </div>

            {/* Real In-Session Latency & Memory Trend Chart (only renders when >= 2 real checks exist) */}
            {history.length >= 2 && (
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-3 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-headline text-sm font-bold text-[#102F43]">
                      Biểu đồ theo dõi phiên trực tiếp ({history.length} mẫu đo thực tế)
                    </h2>
                    <p className="text-[11px] text-[#64748B]">
                      Ghi nhận từ các lần kiểm tra thực tế trong phiên mở trang hiện tại (không dùng số liệu giả).
                    </p>
                  </div>
                </div>
                <div className="flex items-end gap-2 h-28 pt-2">
                  {history.map((pt, idx) => {
                    const maxMs = Math.max(20, ...history.map((h) => h.apiMs));
                    const hPct = Math.max(10, Math.round((pt.apiMs / maxMs) * 100));
                    const timeShort = formatAdminDateTimeVn(pt.at).split(' ')[1] || `#${idx + 1}`;
                    return (
                      <div
                        key={`${pt.at}-${idx}`}
                        className="flex-1 flex flex-col items-center gap-1 min-w-0"
                        title={`${formatAdminDateTimeVn(pt.at)} — API: ${pt.apiMs}ms · DB: ${pt.dbMs}ms · Heap: ${pt.heapUsedMb}MB`}
                      >
                        <span className="text-[10px] text-[#64748B] tm-num">{pt.apiMs}ms</span>
                        <div className="w-full h-16 bg-[#F8F7F3] rounded-t-md flex items-end overflow-hidden">
                          <div
                            className="w-full bg-[#007F7B] rounded-t-md transition-all"
                            style={{ height: `${hPct}%` }}
                          />
                        </div>
                        <span className="text-[9px] text-[#64748B] tm-num truncate w-full text-center">
                          {timeShort}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )
      )}
    </section>
  );
}
