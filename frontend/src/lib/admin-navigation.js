/**
 * TripMate AI — Single Source of Truth for Admin Navigation, Tab Resolution,
 * Per-Tab API Scoping & Audit Localization (Phase 17.1B).
 */

export const VALID_ADMIN_TABS = new Set([
  'dashboard',
  'users',
  'destinations',
  'moderation',
  'ai',
  'credits',
  'system',
  'audit',
  'notifications',
]);

export const ADMIN_SECTION_META = {
  dashboard: {
    title: 'Tổng quan quản trị',
    breadcrumb: 'Dashboard',
    desc: 'Theo dõi chỉ số hoạt động nền tảng, tăng trưởng người dùng, lưu lượng AI và báo cáo chờ kiểm duyệt.',
    usesPeriodFilter: true,
  },
  users: {
    title: 'Quản lý tài khoản người dùng',
    breadcrumb: 'Danh sách người dùng',
    desc: 'Tìm kiếm, lọc vai trò & phương thức đăng nhập, xem chi tiết hồ sơ và khóa/mở khóa tài khoản có ghi Audit Log.',
    usesPeriodFilter: false,
  },
  destinations: {
    title: 'Địa điểm & Danh mục du lịch',
    breadcrumb: 'Địa điểm & Danh mục',
    desc: 'Quản lý danh mục du lịch, trạng thái xuất bản và nguồn xác minh dữ liệu điểm đến.',
    usesPeriodFilter: false,
  },
  moderation: {
    title: 'Kiểm duyệt cộng đồng & Báo cáo',
    breadcrumb: 'Kiểm duyệt & Báo cáo',
    desc: 'Xử lý báo cáo bài viết cộng đồng (bảo vệ ẩn danh người báo cáo, mọi quyết định ghi nhận vào Audit Log).',
    usesPeriodFilter: false,
  },
  ai: {
    title: 'Giám sát AI & Hạn mức vận hành',
    breadcrumb: 'AI Monitoring & Usage',
    desc: 'Theo dõi cấu hình model Gemini, thống kê token/request, hạn mức Free Tier nội bộ và công tắc tạm dừng khẩn cấp.',
    usesPeriodFilter: true,
  },
  credits: {
    title: 'Quản lý AI Credit & Sổ cái giao dịch',
    breadcrumb: 'Credit Management',
    desc: 'Theo dõi tổng Credit đã cấp/sử dụng/hoàn, tra cứu số dư từng tài khoản, lịch sử Ledger và điều chỉnh Credit an toàn.',
    usesPeriodFilter: false,
  },
  system: {
    title: 'Giám sát sức khỏe hệ thống (System Health)',
    breadcrumb: 'System Health',
    desc: 'Theo dõi trực tiếp trạng thái Backend, PostgreSQL, Gemini Provider, bộ nhớ JVM Heap, CPU, ổ đĩa và thời gian phản hồi.',
    usesPeriodFilter: false,
  },
  audit: {
    title: 'Nhật ký quản trị bất biến (Audit Log)',
    breadcrumb: 'Audit Log',
    desc: 'Tra cứu toàn bộ lịch sử thao tác của quản trị viên với bộ lọc chi tiết và phân trang phía máy chủ (chỉ đọc).',
    usesPeriodFilter: false,
  },
  notifications: {
    title: 'Quản lý thông báo hệ thống',
    breadcrumb: 'Quản lý thông báo',
    desc: 'Soạn, xem trước, lên lịch và gửi thông báo theo nhóm đối tượng kèm thống kê tỷ lệ đã đọc.',
    usesPeriodFilter: false,
  },
};

export const ADMIN_GROUPS = [
  {
    heading: 'TỔNG QUAN',
    items: [
      { href: '/admin', tab: 'dashboard', label: 'Dashboard', icon: 'space_dashboard' },
      { href: '/admin/analytics', label: 'Analytics', icon: 'monitoring' },
    ],
  },
  {
    heading: 'QUẢN LÝ NGƯỜI DÙNG',
    items: [
      { href: '/admin?tab=users', tab: 'users', label: 'Danh sách người dùng', icon: 'group' },
    ],
  },
  {
    heading: 'DỮ LIỆU DU LỊCH',
    items: [
      { href: '/admin?tab=destinations', tab: 'destinations', label: 'Địa điểm & Danh mục', icon: 'travel_explore' },
      { href: '/admin/images', label: 'Quản lý hình ảnh', icon: 'photo_library' },
    ],
  },
  {
    heading: 'CỘNG ĐỒNG',
    items: [
      { href: '/admin?tab=moderation', tab: 'moderation', label: 'Kiểm duyệt & Báo cáo', icon: 'gavel' },
    ],
  },
  {
    heading: 'QUẢN LÝ AI',
    items: [
      { href: '/admin?tab=ai', tab: 'ai', label: 'AI Monitoring & Usage', icon: 'psychology' },
      { href: '/admin?tab=credits', tab: 'credits', label: 'Credit Management', icon: 'toll' },
    ],
  },
  {
    heading: 'HỆ THỐNG',
    items: [
      { href: '/admin?tab=system', tab: 'system', label: 'System Health', icon: 'health_and_safety' },
      { href: '/admin?tab=notifications', tab: 'notifications', label: 'Quản lý thông báo', icon: 'campaign' },
      { href: '/admin?tab=audit', tab: 'audit', label: 'Audit Log', icon: 'fact_check' },
    ],
  },
];

export const FLAT_ADMIN_ITEMS = ADMIN_GROUPS.flatMap((g) => g.items);

/**
 * Resolves the active `/admin` tab strictly 1-to-1 without collapsing
 * `credits -> users` or `audit -> system`.
 */
export function resolveAdminTabFromUrl(urlTab) {
  if (!urlTab || typeof urlTab !== 'string') return 'dashboard';
  const normalized = urlTab.trim().toLowerCase();
  if (!VALID_ADMIN_TABS.has(normalized)) return 'dashboard';
  return normalized;
}

export function isAdminNavItemActive(pathname, currentTab, item) {
  if (!pathname || !item) return false;
  const cleanPath = pathname.split(/[?#]/)[0];
  if (item.href === '/admin/analytics') return cleanPath === '/admin/analytics';
  if (item.href === '/admin/images') return cleanPath === '/admin/images';
  if (cleanPath === '/admin' && item.tab) {
    return resolveAdminTabFromUrl(currentTab) === item.tab;
  }
  return false;
}

/**
 * Strictly validates `returnTo` query parameters used in admin navigation
 * (e.g. `/admin/images?destinationId=...&returnTo=...`) so only internal
 * admin paths are accepted and open redirects are prevented.
 */
export function sanitizeAdminReturnTo(raw) {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('\\')) {
    return '';
  }
  try {
    const parsed = new URL(trimmed, 'http://localhost');
    if (parsed.origin !== 'http://localhost') return '';
    if (
      parsed.pathname !== '/admin' &&
      parsed.pathname !== '/admin/images' &&
      parsed.pathname !== '/admin/analytics'
    ) {
      return '';
    }
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return '';
  }
}

/**
 * Returns the exact API group required for each `/admin` tab so switching tabs
 * never over-fetches unrelated admin endpoints.
 */
export function getRequiredAdminApisForTab(tab) {
  const resolved = resolveAdminTabFromUrl(tab);
  switch (resolved) {
    case 'dashboard':
      return ['dashboardSummary', 'userGrowth', 'aiTrend'];
    case 'users':
      return ['usersPage'];
    case 'destinations':
      return ['destinations', 'categories'];
    case 'moderation':
      return ['moderationStats', 'moderationQueue'];
    case 'ai':
      return ['aiConfig', 'aiUsageSummary'];
    case 'credits':
      return ['creditOverview', 'creditUsers', 'creditTransactions'];
    case 'system':
      return ['systemHealth'];
    case 'audit':
      return ['auditLogsPage'];
    case 'notifications':
      return ['adminNotificationCampaigns'];
    default:
      return ['dashboardSummary'];
  }
}

const AUDIT_ACTION_LABELS = {
  ACCOUNT_SUSPENDED: 'Tạm khóa tài khoản người dùng',
  ACCOUNT_ACTIVATED: 'Mở khóa tài khoản người dùng',
  CREDIT_ADJUSTMENT: 'Điều chỉnh số dư AI Credit',
  AI_DISABLED: 'Tạm dừng khẩn cấp hệ thống AI',
  AI_ENABLED: 'Kích hoạt lại hệ thống AI',
  SYSTEM_CONFIG_UPDATED: 'Cập nhật cấu hình vận hành hệ thống',
  DESTINATION_CREATED: 'Thêm địa điểm du lịch mới',
  DESTINATION_UPDATED: 'Cập nhật thông tin địa điểm',
  DESTINATION_STATUS_CHANGED: 'Thay đổi trạng thái hiển thị địa điểm',
  DESTINATION_VERIFIED: 'Cập nhật xác minh nguồn địa điểm',
  CATEGORY_CREATED: 'Tạo danh mục địa điểm mới',
  CATEGORY_UPDATED: 'Cập nhật danh mục địa điểm',
  COMMUNITY_MODERATION: 'Xử lý báo cáo bài viết cộng đồng',
  MODERATION_MARK_REVIEWING: 'Chuyển báo cáo sang trạng thái Đang xem xét',
  MODERATION_DISMISS_REPORTS: 'Bác bỏ báo cáo vi phạm cộng đồng',
  MODERATION_WARN_AUTHOR: 'Cảnh cáo tác giả bài viết cộng đồng',
  MODERATION_HIDE_POST: 'Tạm ẩn bài viết cộng đồng vi phạm',
  MODERATION_REMOVE_POST: 'Gỡ bài viết cộng đồng vi phạm',
  MODERATION_RESTORE_POST: 'Khôi phục hiển thị bài viết cộng đồng',
  SANDBOX_PAYMENT_CONFIRMED: 'Xác nhận đơn hàng AI Credit (Sandbox)',
  DESTINATION_IMAGE_UPLOAD: 'Tải ảnh địa điểm mới lên máy chủ',
  DESTINATION_IMAGE_REPLACE: 'Thay thế ảnh địa điểm',
  DESTINATION_IMAGE_SET_COVER: 'Đặt làm ảnh bìa địa điểm',
  DESTINATION_IMAGE_METADATA: 'Cập nhật thông tin bản quyền ảnh',
  DESTINATION_IMAGE_STATUS: 'Kiểm duyệt trạng thái ảnh địa điểm',
  DESTINATION_IMAGE_REORDER: 'Sắp xếp thứ tự bộ sưu tập ảnh',
  DESTINATION_IMAGE_SELECT: 'Chọn ảnh ứng viên Wikimedia cho địa điểm',
  DESTINATION_IMAGE_DELETE: 'Ẩn/xóa mềm hình ảnh địa điểm',
  DESTINATION_IMAGE_RESTORE: 'Khôi phục hình ảnh từ lịch sử',
  UPLOAD: 'Tải ảnh mới lên',
  REPLACE: 'Thay thế ảnh địa điểm',
  SET_COVER: 'Đặt làm ảnh bìa chính',
  UPDATE_METADATA: 'Sửa thông tin bản quyền ảnh',
  VERIFY_STATUS: 'Cập nhật trạng thái duyệt ảnh',
  REORDER: 'Sắp xếp lại thứ tự ảnh',
  IMPORT_WIKIMEDIA: 'Nhập ảnh từ Wikimedia Commons',
  DELETE: 'Xóa mềm hình ảnh',
  RESTORE: 'Khôi phục ảnh bìa trước đó',
};

const AUDIT_RESOURCE_LABELS = {
  USER: 'Tài khoản người dùng',
  AI_CREDIT: 'Ví AI Credit',
  AI_CONFIG: 'Cấu hình AI',
  SYSTEM_CONFIG: 'Cấu hình hệ thống',
  DESTINATION: 'Địa điểm du lịch',
  DESTINATION_IMAGE: 'Hình ảnh địa điểm',
  CATEGORY: 'Danh mục du lịch',
  COMMUNITY_REPORT: 'Báo cáo cộng đồng',
  COMMUNITY_POST: 'Bài viết cộng đồng',
  PAYMENT_ORDER: 'Đơn thanh toán Credit',
  CREDIT_PACKAGE: 'Gói AI Credit',
};

export const VIOLATION_CATEGORIES = [
  { code: 'SPAM_ADS', label: 'Spam hoặc quảng cáo' },
  { code: 'SCAM_FRAUD', label: 'Lừa đảo' },
  { code: 'MISLEADING_INFO', label: 'Thông tin du lịch sai sự thật' },
  { code: 'INAPPROPRIATE_CONTENT', label: 'Nội dung phản cảm' },
  { code: 'OFFENSIVE_LANGUAGE', label: 'Quấy rối hoặc xúc phạm' },
  { code: 'COPYRIGHT_VIOLATION', label: 'Vi phạm bản quyền' },
  { code: 'PRIVACY_VIOLATION', label: 'Tiết lộ thông tin cá nhân' },
  { code: 'DANGEROUS_CONTENT', label: 'Nội dung nguy hiểm' },
  { code: 'OTHER', label: 'Lý do khác' },
];

const VIOLATION_CATEGORY_MAP = Object.fromEntries(VIOLATION_CATEGORIES.map((c) => [c.code, c.label]));

export function translateViolationCategory(code) {
  if (!code) return 'Nội dung khác';
  const k = String(code).trim().toUpperCase();
  return VIOLATION_CATEGORY_MAP[k] || k;
}

export function translateAuditAction(actionType) {
  if (!actionType) return 'Thao tác quản trị';
  const key = String(actionType).trim().toUpperCase();
  return AUDIT_ACTION_LABELS[key] || key.replace(/_/g, ' ');
}

export function translateAuditResource(resourceType) {
  if (!resourceType) return 'Hệ thống';
  const key = String(resourceType).trim().toUpperCase();
  return AUDIT_RESOURCE_LABELS[key] || key;
}

export function formatAdminDateTimeVn(isoValue) {
  if (!isoValue) return '—';
  try {
    const dt = new Date(isoValue);
    if (Number.isNaN(dt.getTime())) return String(isoValue);
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Ho_Chi_Minh',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).formatToParts(dt);
    const map = {};
    parts.forEach((p) => {
      map[p.type] = p.value;
    });
    return `${map.day}/${map.month}/${map.year} ${map.hour}:${map.minute}:${map.second}`;
  } catch {
    return String(isoValue);
  }
}

export function formatDurationVi(totalSeconds) {
  const sec = Math.max(0, Math.floor(Number(totalSeconds || 0)));
  const days = Math.floor(sec / 86400);
  const hours = Math.floor((sec % 86400) / 3600);
  const minutes = Math.floor((sec % 3600) / 60);
  const seconds = sec % 60;
  const parts = [];
  if (days > 0) parts.push(`${days} ngày`);
  if (hours > 0 || days > 0) parts.push(`${hours} giờ`);
  if (minutes > 0 || hours > 0 || days > 0) parts.push(`${minutes} phút`);
  parts.push(`${seconds} giây`);
  return parts.join(' ');
}
