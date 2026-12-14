/**
 * TripMate AI — Centralized Navigation & Route Matching Configuration
 * Nguồn cấu hình duy nhất cho PublicHeader, PublicFooter, UserSidebar,
 * WorkspaceTopbar, AdminSidebar, AdminTopbar, TripNavigation và Breadcrumb.
 */

export const PUBLIC_NAV_ITEMS = [
  { href: '/', label: 'Trang chủ', icon: 'home', matchExact: true },
  { href: '/explore', label: 'Khám phá', icon: 'travel_explore', matchPrefixes: ['/explore', '/screens/05', '/screens/06', '/screens/exp-'] },
  { href: '/map', label: 'Bản đồ', icon: 'map', matchPrefixes: ['/map', '/screens/07', '/screens/map-'] },
  { href: '/stays', label: 'Tìm chỗ ở', icon: 'hotel', matchPrefixes: ['/stays', '/screens/08', '/screens/stay-0'] },
  { href: '/community', label: 'Cộng đồng', icon: 'forum', matchPrefixes: ['/community', '/screens/com-'] },
  { href: '/pricing', label: 'Bảng giá', icon: 'workspace_premium', matchPrefixes: ['/pricing', '/screens/pay-01', '/screens/pay-02'] },
];

export const PUBLIC_FOOTER_LINKS = {
  product: [
    { href: '/explore', label: 'Khám phá địa điểm' },
    { href: '/ai-planner', label: 'AI Travel Planner' },
    { href: '/trips', label: 'Quản lý chuyến đi' },
    { href: '/stays', label: 'Tìm chỗ ở' },
  ],
  company: [
    { href: '/about', label: 'Giới thiệu TripMate' },
    { href: '/help', label: 'Trung tâm trợ giúp' },
    { href: '/contact', label: 'Liên hệ' },
  ],
  legal: [
    { href: '/terms', label: 'Điều khoản sử dụng' },
    { href: '/privacy', label: 'Chính sách bảo mật' },
  ],
};

export const USER_SIDEBAR_GROUPS = [
  {
    id: 'overview',
    label: 'TỔNG QUAN',
    items: [
      {
        href: '/dashboard',
        label: 'Tổng quan',
        icon: 'dashboard',
        matchExact: ['/dashboard', '/screens/10', '/screens/user-01'],
      },
    ],
  },
  {
    id: 'discover',
    label: 'KHÁM PHÁ',
    items: [
      {
        href: '/explore',
        label: 'Khám phá địa điểm',
        icon: 'travel_explore',
        matchPrefixes: ['/explore', '/screens/05', '/screens/06', '/screens/exp-'],
      },
      {
        href: '/map',
        label: 'Bản đồ du lịch',
        icon: 'map',
        matchPrefixes: ['/map', '/screens/07', '/screens/map-'],
      },
      {
        href: '/stays',
        label: 'Tìm chỗ ở',
        icon: 'hotel',
        matchPrefixes: ['/stays', '/screens/08', '/screens/stay-'],
      },
    ],
  },
  {
    id: 'planning',
    label: 'LẬP KẾ HOẠCH',
    items: [
      {
        href: '/trips',
        label: 'Chuyến đi của tôi',
        icon: 'luggage',
        matchPrefixes: ['/trips', '/itinerary', '/screens/user-03', '/screens/user-04', '/screens/trip-', '/screens/14', '/screens/col-'],
      },
      {
        href: '/ai-planner',
        label: 'AI Travel Planner',
        icon: 'auto_awesome',
        matchPrefixes: ['/ai-planner', '/screens/ai-'],
      },
      {
        href: '/favorites',
        label: 'Địa điểm yêu thích',
        icon: 'favorite',
        matchExact: ['/favorites', '/screens/user-05'],
      },
    ],
  },
  {
    id: 'management',
    label: 'QUẢN LÝ CHUYẾN ĐI',
    items: [
      {
        href: '/budget',
        label: 'Ngân sách và chi tiêu',
        icon: 'account_balance_wallet',
        matchExact: ['/budget', '/screens/18', '/screens/fin-02', '/screens/fin-03', '/screens/fin-04', '/screens/fin-05', '/screens/fin-10'],
      },
      {
        href: '/split',
        label: 'Chia tiền nhóm',
        icon: 'receipt_long',
        matchExact: ['/split', '/screens/fin-06', '/screens/fin-07', '/screens/fin-08', '/screens/fin-09'],
      },
      {
        href: '/checklist',
        label: 'Checklist',
        icon: 'checklist',
        matchPrefixes: ['/checklist', '/screens/check-'],
      },
    ],
  },
  {
    id: 'community',
    label: 'CỘNG ĐỒNG',
    items: [
      {
        href: '/community',
        label: 'Cộng đồng du lịch',
        icon: 'forum',
        matchPrefixes: ['/community', '/screens/com-'],
      },
    ],
  },
  {
    id: 'account',
    label: 'TÀI KHOẢN',
    items: [
      {
        href: '/notifications',
        label: 'Thông báo',
        icon: 'notifications',
        matchExact: ['/notifications', '/screens/user-06'],
      },
      {
        href: '/screens/pay-03',
        label: 'Gói dịch vụ',
        icon: 'workspace_premium',
        matchPrefixes: ['/pricing', '/screens/pay-'],
      },
      {
        href: '/profile',
        label: 'Hồ sơ cá nhân',
        icon: 'person',
        matchExact: ['/profile', '/screens/user-07'],
      },
      {
        href: '/settings',
        label: 'Cài đặt',
        icon: 'settings',
        matchPrefixes: ['/settings', '/screens/user-08', '/screens/user-09', '/screens/user-10'],
      },
    ],
  },
];

export const ADMIN_SIDEBAR_ITEMS = [
  { href: '/admin', label: 'Tổng quan', icon: 'dashboard', matchExact: ['/admin', '/screens/adm-01'] },
  { href: '/screens/adm-02', label: 'Quản lý người dùng', icon: 'group', matchExact: ['/screens/adm-02', '/screens/adm-03', '/screens/adm-04'] },
  { href: '/screens/adm-05', label: 'Quản lý chuyến đi', icon: 'luggage', matchExact: ['/screens/adm-05'] },
  { href: '/screens/adm-06', label: 'Quản lý địa điểm', icon: 'location_on', matchExact: ['/screens/adm-06', '/screens/adm-07', '/screens/adm-08', '/screens/adm-09', '/screens/adm-11'] },
  { href: '/screens/adm-10', label: 'Quản lý danh mục', icon: 'category', matchExact: ['/screens/adm-10'] },
  { href: '/screens/adm-13', label: 'Quản lý cộng đồng', icon: 'forum', matchExact: ['/screens/adm-13', '/screens/adm-14'] },
  { href: '/screens/adm-16', label: 'Quản lý gói dịch vụ', icon: 'workspace_premium', matchExact: ['/screens/adm-16'] },
  { href: '/screens/adm-17', label: 'Quản lý thanh toán', icon: 'payments', matchExact: ['/screens/adm-17', '/screens/adm-18', '/screens/adm-19'] },
  { href: '/screens/adm-20', label: 'Quản lý AI', icon: 'auto_awesome', matchExact: ['/screens/adm-20', '/screens/adm-21', '/screens/adm-22'] },
  { href: '/screens/adm-23', label: 'Quản lý Google Maps', icon: 'map', matchExact: ['/screens/adm-23', '/screens/adm-24'] },
  { href: '/screens/adm-12', label: 'Báo cáo và thống kê', icon: 'flag', matchExact: ['/screens/adm-12', '/screens/adm-15'] },
  { href: '/screens/adm-25', label: 'Giám sát hệ thống', icon: 'monitor_heart', matchExact: ['/screens/adm-25', '/screens/adm-26'] },
  { href: '/screens/adm-27', label: 'Nhật ký hoạt động', icon: 'history', matchExact: ['/screens/adm-27'] },
  { href: '/screens/adm-28', label: 'Cấu hình hệ thống', icon: 'tune', matchExact: ['/screens/adm-28', '/screens/adm-29', '/screens/adm-30'] },
];

export const TRIP_TABS = [
  { href: '/trips/overview', label: 'Tổng quan', icon: 'dashboard', matchExact: ['/trips/overview', '/screens/trip-08'] },
  { href: '/itinerary', label: 'Lịch trình', icon: 'event_note', matchExact: ['/itinerary', '/screens/14', '/screens/trip-16'] },
  { href: '/screens/trip-17', label: 'Bản đồ', icon: 'map', matchExact: ['/screens/trip-17'] },
  { href: '/screens/trip-10', label: 'Địa điểm', icon: 'place', matchExact: ['/screens/trip-10'] },
  { href: '/screens/stay-07', label: 'Chỗ ở', icon: 'hotel', matchExact: ['/screens/stay-07', '/screens/stay-08', '/screens/stay-09', '/screens/stay-10'] },
  { href: '/screens/col-01', label: 'Thành viên', icon: 'groups', matchPrefixes: ['/screens/col-'] },
  { href: '/budget', label: 'Ngân sách', icon: 'account_balance_wallet', matchExact: ['/budget', '/screens/18', '/screens/fin-02', '/screens/fin-03', '/screens/fin-04', '/screens/fin-05', '/screens/fin-10'] },
  { href: '/split', label: 'Chia tiền', icon: 'receipt_long', matchExact: ['/split', '/screens/fin-06', '/screens/fin-07', '/screens/fin-08', '/screens/fin-09'] },
  { href: '/checklist', label: 'Checklist', icon: 'checklist', matchPrefixes: ['/checklist', '/screens/check-'] },
  { href: '/screens/trip-18', label: 'Ghi chú', icon: 'description', matchExact: ['/screens/trip-18', '/screens/trip-13', '/screens/trip-15'] },
  { href: '/screens/trip-14', label: 'Cài đặt', icon: 'settings', matchExact: ['/screens/trip-14'] },
];

export function isNavItemActive(pathname, item) {
  if (!pathname || !item) return false;
  const clean = pathname.split(/[?#]/)[0];
  if (item.matchExact === true) return clean === item.href;
  if (Array.isArray(item.matchExact) && item.matchExact.includes(clean)) return true;
  if (Array.isArray(item.matchPrefixes)) {
    return item.matchPrefixes.some(prefix => clean === prefix || clean.startsWith(prefix));
  }
  return clean === item.href;
}

export function getActiveUserNavItem(pathname) {
  for (const group of USER_SIDEBAR_GROUPS) {
    for (const item of group.items) {
      if (isNavItemActive(pathname, item)) return { group, item };
    }
  }
  return null;
}

export function getActiveAdminNavItem(pathname) {
  return ADMIN_SIDEBAR_ITEMS.find(item => isNavItemActive(pathname, item)) || null;
}

export function getWorkspaceBreadcrumb(pathname, screenTitle) {
  const clean = (pathname || '/').split(/[?#]/)[0];
  const matched = getActiveUserNavItem(clean);
  const items = [{ href: '/dashboard', label: 'Không gian làm việc' }];
  if (matched && matched.item.href !== '/dashboard') {
    items.push({ href: matched.item.href, label: matched.item.label });
  }
  if (screenTitle) {
    const shortTitle = screenTitle.replace(/\s*[—–-]\s*TripMate AI.*$/i, '').trim();
    const last = items[items.length - 1];
    if (shortTitle && (!last || last.label.toLowerCase() !== shortTitle.toLowerCase())) {
      items.push({ label: shortTitle });
    }
  }
  return items;
}

export function getAdminBreadcrumb(pathname, screenTitle) {
  const clean = (pathname || '/admin').split(/[?#]/)[0];
  const matched = getActiveAdminNavItem(clean);
  const items = [{ href: '/admin', label: 'Quản trị' }];
  if (matched && matched.href !== '/admin') {
    items.push({ href: matched.href, label: matched.label });
  }
  if (screenTitle) {
    const shortTitle = screenTitle.replace(/\s*[—–-]\s*TripMate AI.*$/i, '').trim();
    const last = items[items.length - 1];
    if (shortTitle && (!last || last.label.toLowerCase() !== shortTitle.toLowerCase())) {
      items.push({ label: shortTitle });
    }
  }
  return items;
}

export const FLAT_USER_NAV_ITEMS = USER_SIDEBAR_GROUPS.flatMap(g => g.items);
