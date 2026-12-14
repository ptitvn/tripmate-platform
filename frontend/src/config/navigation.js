/**
 * TripMate AI — Centralized Navigation & Route Matching Configuration
 * Nguồn cấu hình duy nhất cho PublicHeader, PublicFooter, UserSidebar,
 * WorkspaceTopbar, AdminSidebar, AdminTopbar, TripNavigation và Breadcrumb.
 *
 * Tất cả mục trong USER_SIDEBAR_GROUPS điều hướng trong không gian /app/*
 * để giữ nguyên Persistent WorkspaceLayout (Sidebar + Topbar không biến mất).
 */

export const PUBLIC_NAV_ITEMS = [
  { href: '/', label: 'Trang chủ', icon: 'home', matchExact: true },
  { href: '/explore', label: 'Khám phá', icon: 'travel_explore', matchPrefixes: ['/explore'] },
  { href: '/map', label: 'Bản đồ', icon: 'map', matchPrefixes: ['/map'] },
  { href: '/stays', label: 'Tìm chỗ ở', icon: 'hotel', matchPrefixes: ['/stays'] },
  { href: '/community', label: 'Cộng đồng', icon: 'forum', matchPrefixes: ['/community'] },
  { href: '/pricing', label: 'Bảng giá', icon: 'workspace_premium', matchPrefixes: ['/pricing'] },
];

export const PUBLIC_FOOTER_LINKS = {
  product: [
    { href: '/explore', label: 'Khám phá địa điểm' },
    { href: '/app/ai-planner', label: 'AI Travel Planner' },
    { href: '/app/trips', label: 'Quản lý chuyến đi' },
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
        href: '/app/dashboard',
        label: 'Tổng quan',
        icon: 'dashboard',
        matchExact: ['/app', '/app/dashboard', '/dashboard'],
      },
    ],
  },
  {
    id: 'discover',
    label: 'KHÁM PHÁ',
    items: [
      {
        href: '/app/explore',
        label: 'Khám phá địa điểm',
        icon: 'travel_explore',
        matchPrefixes: ['/app/explore', '/explore'],
      },
      {
        href: '/app/map',
        label: 'Bản đồ du lịch',
        icon: 'map',
        matchPrefixes: ['/app/map', '/map'],
      },
      {
        href: '/app/stays',
        label: 'Tìm chỗ ở',
        icon: 'hotel',
        matchPrefixes: ['/app/stays', '/stays'],
      },
    ],
  },
  {
    id: 'planning',
    label: 'LẬP KẾ HOẠCH',
    items: [
      {
        href: '/app/trips',
        label: 'Chuyến đi của tôi',
        icon: 'luggage',
        matchPrefixes: ['/app/trips', '/trips', '/itinerary'],
      },
      {
        href: '/app/ai-planner',
        label: 'AI Travel Planner',
        icon: 'auto_awesome',
        matchPrefixes: ['/app/ai-planner', '/ai-planner', '/ai-history', '/preferences'],
      },
      {
        href: '/app/favorites',
        label: 'Địa điểm yêu thích',
        icon: 'favorite',
        matchExact: ['/app/favorites', '/favorites'],
      },
    ],
  },
  {
    id: 'management',
    label: 'QUẢN LÝ CHUYẾN ĐI',
    items: [
      {
        href: '/app/budget',
        label: 'Ngân sách và chi tiêu',
        icon: 'account_balance_wallet',
        matchExact: ['/app/budget', '/budget'],
      },
      {
        href: '/app/split',
        label: 'Chia tiền nhóm',
        icon: 'receipt_long',
        matchExact: ['/app/split', '/split'],
      },
      {
        href: '/app/checklist',
        label: 'Checklist',
        icon: 'checklist',
        matchPrefixes: ['/app/checklist', '/checklist'],
      },
    ],
  },
  {
    id: 'community',
    label: 'CỘNG ĐỒNG',
    items: [
      {
        href: '/app/community',
        label: 'Cộng đồng du lịch',
        icon: 'forum',
        matchPrefixes: ['/app/community', '/community'],
      },
    ],
  },
  {
    id: 'billing',
    label: 'THANH TOÁN',
    items: [
      {
        href: '/app/pricing',
        label: 'Gói dịch vụ',
        icon: 'workspace_premium',
        matchExact: ['/app/pricing', '/pricing'],
      },
      {
        href: '/app/billing/credits',
        label: 'Mua thêm AI Credits',
        icon: 'toll',
        matchExact: ['/app/billing', '/app/billing/credits', '/ai-credits'],
      },
      {
        href: '/app/billing/history',
        label: 'Lịch sử thanh toán',
        icon: 'receipt',
        matchExact: ['/app/billing/history'],
      },
    ],
  },
  {
    id: 'account',
    label: 'TÀI KHOẢN',
    items: [
      {
        href: '/app/notifications',
        label: 'Thông báo',
        icon: 'notifications',
        matchExact: ['/app/notifications', '/notifications'],
      },
      {
        href: '/app/profile',
        label: 'Hồ sơ cá nhân',
        icon: 'person',
        matchExact: ['/app/profile', '/profile'],
      },
      {
        href: '/app/settings',
        label: 'Cài đặt',
        icon: 'settings',
        matchPrefixes: ['/app/settings', '/settings'],
      },
    ],
  },
];

export const ADMIN_SIDEBAR_ITEMS = [
  { href: '/admin', label: 'Tổng quan Quản trị', icon: 'dashboard', matchExact: ['/admin'] },
  { href: '/admin/analytics', label: 'Phân tích & Thống kê', icon: 'analytics', matchExact: ['/admin/analytics'] },
  { href: '/admin/images', label: 'Kiểm duyệt ảnh (35)', icon: 'photo_library', matchExact: ['/admin/images'] },
];

export const TRIP_TABS = [
  { href: '/app/trips', label: 'Chuyến đi', icon: 'luggage', matchPrefixes: ['/app/trips', '/trips'] },
  { href: '/app/budget', label: 'Ngân sách', icon: 'account_balance_wallet', matchExact: ['/app/budget', '/budget'] },
  { href: '/app/split', label: 'Chia tiền', icon: 'receipt_long', matchExact: ['/app/split', '/split'] },
  { href: '/app/checklist', label: 'Checklist', icon: 'checklist', matchPrefixes: ['/app/checklist', '/checklist'] },
];

export function isNavItemActive(pathname, item) {
  if (!pathname || !item) return false;
  const clean = pathname.split(/[?#]/)[0];
  if (item.matchExact === true) return clean === item.href;
  if (Array.isArray(item.matchExact) && item.matchExact.includes(clean)) return true;
  if (Array.isArray(item.matchPrefixes)) {
    return item.matchPrefixes.some(prefix => clean === prefix || clean.startsWith(prefix + '/') || clean.startsWith(prefix));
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
  const clean = (pathname || '/app/dashboard').split(/[?#]/)[0];
  const matched = getActiveUserNavItem(clean);
  const items = [{ href: '/app/dashboard', label: 'Không gian làm việc' }];
  if (matched && matched.item.href !== '/app/dashboard') {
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
