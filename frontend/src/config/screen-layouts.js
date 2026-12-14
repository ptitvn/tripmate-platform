/**
 * TripMate AI — Screen Layout Registry
 * Phân loại chính xác Layout dùng chung cho từng màn hình trong 216 màn hình JSX:
 * - 'public'           -> PublicLayout (PublicHeader + Content + PublicFooter)
 * - 'public-nofooter'  -> PublicLayout hideFooter (dành cho bản đồ toàn màn hình)
 * - 'workspace'        -> WorkspaceLayout (UserSidebar + WorkspaceTopbar + Content)
 * - 'trip'             -> TripLayout (UserSidebar + WorkspaceTopbar + TripHeader & TripNavigation + Content)
 * - 'admin'            -> AdminLayout (AdminSidebar + AdminTopbar + Content)
 * - 'standalone'       -> Auth, Mobile/Tablet reference previews, System & UI sticker sheets
 */

const TRIP_SCREEN_IDS = new Set([
  '14',
  '18',
  'trip-08',
  'trip-10',
  'trip-13',
  'trip-14',
  'trip-15',
  'trip-16',
  'trip-17',
  'trip-18',
  'stay-07',
  'stay-08',
  'stay-09',
  'stay-10',
  'col-01',
  'col-02',
  'col-03',
  'col-04',
  'col-05',
  'fin-02',
  'fin-03',
  'fin-04',
  'fin-05',
  'fin-06',
  'fin-07',
  'fin-08',
  'fin-09',
  'fin-10',
  'check-01',
  'check-02',
  'check-03',
  'check-04',
  'check-05',
  'check-06',
]);

const WORKSPACE_SCREEN_IDS = new Set([
  '10',
  'pay-03',
  'pay-04',
  'pay-05',
  'pay-06',
  'pay-07',
  'pay-08',
  'pay-09',
  'pay-10',
  'pay-11',
  'pay-12',
  'pay-13',
  'pay-14',
]);

const PUBLIC_NOFOOTER_IDS = new Set([
  '07',
  'map-01',
  'map-02',
  'map-03',
  'map-04',
  'map-05',
  'map-06',
  'map-07',
  'map-08',
  'map-09',
  'stay-03',
]);

const PUBLIC_SCREEN_IDS = new Set([
  '01',
  '05',
  '06',
  '08',
  'pay-01',
  'pay-02',
]);

export function getScreenLayoutType(screenId) {
  if (!screenId) return 'standalone';

  // Mobile/Tablet reference previews, Auth, System states, UI Component sheets keep standalone frame
  if (
    screenId.startsWith('mob-') ||
    screenId.startsWith('tab-') ||
    screenId.startsWith('auth-') ||
    screenId.startsWith('sys-') ||
    screenId.startsWith('ui-')
  ) {
    return 'standalone';
  }

  if (screenId.startsWith('adm-')) return 'admin';
  if (TRIP_SCREEN_IDS.has(screenId)) return 'trip';
  if (
    WORKSPACE_SCREEN_IDS.has(screenId) ||
    screenId.startsWith('user-') ||
    screenId.startsWith('trip-') ||
    screenId.startsWith('ai-')
  ) {
    return 'workspace';
  }
  if (PUBLIC_NOFOOTER_IDS.has(screenId)) return 'public-nofooter';
  if (
    PUBLIC_SCREEN_IDS.has(screenId) ||
    screenId.startsWith('exp-') ||
    screenId.startsWith('stay-') ||
    screenId.startsWith('com-') ||
    screenId.startsWith('pub-')
  ) {
    return 'public';
  }

  return 'standalone';
}
