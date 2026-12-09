export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export async function api(path, init = {}) {
  const headers = new Headers(init.headers);
  const method = (init.method || "GET").toUpperCase();
  if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
    const csrf = await fetch("/api/auth/csrf", { credentials: "same-origin", cache: "no-store" });
    if (!csrf.ok) throw new ApiError(csrf.status, "Không thể kết nối phiên xác thực.");
    const token = await csrf.json();
    headers.set(token.headerName, token.token);
  }
  if (init.body && typeof init.body === "string" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const res = await fetch(`/api${path}`, { ...init, headers, credentials: "same-origin", cache: "no-store" });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(
      res.status,
      body.message || body.detail || (res.status === 401 ? "Vui lòng đăng nhập." : "Yêu cầu không thành công.")
    );
  }
  if (res.status === 204) return undefined;
  return res.json();
}

export const money = n =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(n);

export const errorText = e =>
  e instanceof Error ? e.message : "Có lỗi xảy ra. Vui lòng thử lại.";

export function viDate(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  return iso.split("-").reverse().join("/");
}

export function addDaysIso(iso, days) {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function tripDays(startDate, endDate) {
  const out = [];
  for (let d = startDate; d <= endDate && out.length < 31; d = addDaysIso(d, 1)) {
    out.push(d);
  }
  return out;
}

export function mapSearchUrl(place) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;
}
