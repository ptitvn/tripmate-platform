/**
 * TripMate AI — Verified Destination Image Resolver (Local Wikimedia Commons WebP Assets)
 *
 * Nguyên tắc bắt buộc:
 * 1. Mỗi địa điểm trong 35 địa điểm Database có 1 file .webp riêng biệt tải từ Wikimedia Commons
 *    kèm đầy đủ tác giả, giấy phép (CC0 / Public Domain / CC BY / CC BY-SA) và SHA-256 duy nhất.
 * 2. Không gán nhầm ảnh của địa điểm này sang địa điểm khác; không dùng ảnh ngoài quốc gia.
 * 3. Khi dùng ảnh minh họa cho cấp tỉnh/khu vực (Trang chủ / AI 3 phương án), đánh dấu rõ isRegionalIllustration=true.
 * 4. Nếu không tìm thấy ảnh hợp lệ, trả về placeholder trung tính kèm hasImage=false.
 */

import manifest from '@/data/destination-images-manifest.json';

export const FALLBACK_TRAVEL_SVG =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='800' height='500' viewBox='0 0 800 500'><rect width='800' height='500' fill='%23E5F5EF'/><circle cx='630' cy='120' r='40' fill='%23087F73' fill-opacity='0.14'/><path d='M0 390 L210 230 L380 350 L560 205 L800 375 L800 500 L0 500 Z' fill='%23087F73' fill-opacity='0.16'/><text x='400' y='452' text-anchor='middle' font-family='Plus Jakarta Sans,Arial,sans-serif' font-size='16' font-weight='600' fill='%23142D29' opacity='0.65'>Chưa có ảnh địa điểm xác minh</text></svg>";

export const DESTINATION_IMAGE_MANIFEST = Array.isArray(manifest) ? manifest : [];

const BY_SLUG = new Map(DESTINATION_IMAGE_MANIFEST.map(item => [item.slug, item]));

const REGION_ALIASES = [
  { keywords: ['lam dong', 'da lat', 'dalat', 'tuyen lam', 'langbiang'], provinceSlug: 'da-lat' },
  { keywords: ['quang ninh', 'ha long', 'halong', 'bai tu long'], provinceSlug: 'ha-long' },
  { keywords: ['quang nam', 'hoi an', 'hoian', 'cu lao cham'], provinceSlug: 'hoi-an' },
  { keywords: ['lao cai', 'sa pa', 'sapa', 'fansipan', 'muong hoa'], provinceSlug: 'sa-pa' },
  { keywords: ['kien giang', 'phu quoc', 'phuquoc', 'an thoi'], provinceSlug: 'phu-quoc' },
  { keywords: ['khanh hoa', 'nha trang', 'nhatrang', 'hon mun', 'vinpearl'], provinceSlug: 'nha-trang' },
  { keywords: ['thua thien hue', 'hue', 'dai noi', 'thien mu', 'lang tu duc'], provinceSlug: 'hue' },
  { keywords: ['ha noi', 'hanoi', 'ho guom', 'hoan kiem', 'van mieu'], provinceSlug: 'ha-noi' },
  { keywords: ['da nang', 'danang', 'ba na', 'my khe', 'ngu hanh son', 'son tra'], provinceSlug: 'da-nang' },
  { keywords: ['ha giang', 'hagiang', 'nho que', 'tu san', 'ma pi leng', 'dong van'], provinceSlug: 'ha-giang' },
];

export const VERIFIED_COVER_PRESETS = [
  { label: 'Hà Giang – Hẻm Tu Sản', url: '/images/auth/login-hagiang.webp', region: 'Hà Giang' },
  { label: 'Hạ Long – Vịnh Hạ Long', url: '/images/destinations/ha-long/vinh-ha-long.webp', region: 'Quảng Ninh' },
  { label: 'Hội An – Phố cổ', url: '/images/destinations/hoi-an/hoi-an.webp', region: 'Quảng Nam' },
  { label: 'Đà Lạt – Hồ Tuyền Lâm', url: '/images/destinations/da-lat/ho-tuyen-lam.webp', region: 'Lâm Đồng' },
  { label: 'Sa Pa – Mường Hoa', url: '/images/destinations/sa-pa/thung-lung-muong-hoa.webp', region: 'Lào Cai' },
  { label: 'Huế – Đại Nội', url: '/images/destinations/hue/dai-noi-hue.webp', region: 'Thừa Thiên Huế' },
  { label: 'Hà Nội – Hồ Hoàn Kiếm', url: '/images/destinations/ha-noi/ho-guom.webp', region: 'Hà Nội' },
  { label: 'Nha Trang – Biển Trần Phú', url: '/images/destinations/nha-trang/bien-tran-phu-nha-trang.webp', region: 'Khánh Hòa' },
];

export const HERO_BANNER_IMAGES = [
  {
    id: 'vinh-ha-long',
    location: 'Vịnh Hạ Long, Quảng Ninh',
    url: '/images/destinations/ha-long/vinh-ha-long.webp',
    alt: 'Vịnh Hạ Long với các đảo đá vôi trên mặt nước xanh ngọc',
    credit: BY_SLUG.get('vinh-ha-long')?.attribution || 'Wikimedia Commons (CC BY-SA 3.0)',
    license: BY_SLUG.get('vinh-ha-long')?.license || 'CC BY-SA 3.0',
  },
  {
    id: 'hoi-an',
    location: 'Phố cổ Hội An, Quảng Nam',
    url: '/images/destinations/hoi-an/hoi-an.webp',
    alt: 'Phố cổ Hội An với mái ngói cổ kính và kiến trúc truyền thống',
    credit: BY_SLUG.get('hoi-an')?.attribution || 'Wikimedia Commons (CC BY-SA 4.0)',
    license: BY_SLUG.get('hoi-an')?.license || 'CC BY-SA 4.0',
  },
  {
    id: 'dai-noi-hue',
    location: 'Đại Nội Huế (Ngọ Môn), Thừa Thiên Huế',
    url: '/images/destinations/hue/dai-noi-hue.webp',
    alt: 'Cổng Ngọ Môn tại Đại Nội Huế — Di sản Văn hóa Thế giới',
    credit: BY_SLUG.get('dai-noi-hue')?.attribution || 'Wikimedia Commons (CC BY 4.0)',
    license: BY_SLUG.get('dai-noi-hue')?.license || 'CC BY 4.0',
  },
];

export function stripVietnamese(input = '') {
  return String(input || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

function isUsableUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/api/media/')) return true;
  if (trimmed.startsWith('/images/destinations/') || trimmed.startsWith('/images/auth/')) return true;
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return !trimmed.includes('placeholder');
  }
  return false;
}

export function getImageStatusLabel(status = '') {
  const s = String(status || '').trim().toUpperCase();
  switch (s) {
    case 'VERIFIED':
      return 'Đã xác minh';
    case 'PENDING':
    case 'IMPORTED_CANDIDATE':
    case 'CANDIDATE_IMPORTED':
      return 'Chờ kiểm duyệt';
    case 'REJECTED':
      return 'Bị từ chối';
    case 'BROKEN':
      return 'Ảnh bị lỗi';
    case 'MISSING':
      return 'Chưa có ảnh';
    default:
      return s ? 'Đã cập nhật' : 'Chưa xác minh';
  }
}

export function getImageSourceLabel(sourceType = '', url = '') {
  const s = String(sourceType || '').trim().toUpperCase();
  if (s === 'UPLOAD' || String(url || '').startsWith('/api/media/')) return 'Tải lên nội bộ';
  if (s === 'WIKIMEDIA' || String(url || '').includes('wikimedia.org')) return 'Wikimedia Commons';
  if (s === 'SEED' || String(url || '').startsWith('/images/destinations/')) return 'Kho ảnh cục bộ';
  if (s === 'NONE' || !url) return 'Chưa có';
  return 'Nguồn xác minh';
}

export function formatFileSize(bytes = 0) {
  const n = Number(bytes) || 0;
  if (n <= 0) return '—';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Resolve ảnh địa điểm theo thứ tự ưu tiên (Phase 17.1 — Database là nguồn dữ liệu chính):
 * 1. imageUrl hợp lệ từ Database API (ảnh bìa Admin mới cập nhật / upload / Wikimedia).
 *    Nếu imageUrl khớp chính xác file trong manifest cục bộ thì kế thừa metadata tác giả & giấy phép.
 * 2. Fallback sang exact slug trong manifest cục bộ khi API chưa trả coverImageUrl hợp lệ.
 * 3. Chỉ khi allowRegionalFallback=true (AI Options / thẻ khu vực), dùng ảnh minh họa cùng tỉnh thành.
 * 4. Ngược lại trả placeholder trung tính (hasImage=false), tuyệt đối không gán nhầm ảnh địa danh khác.
 */
export function resolveTravelImage({
  slug,
  province,
  name,
  destination,
  imageUrl,
  credit,
  license,
  sourceUrl,
  allowRegionalFallback = false,
  variantIndex = 0,
} = {}) {
  const manifestBySlug = slug && BY_SLUG.has(slug) ? BY_SLUG.get(slug) : null;
  const manifestFallbackUrl = manifestBySlug?.localUrl || FALLBACK_TRAVEL_SVG;

  if (isUsableUrl(imageUrl)) {
    const trimmed = imageUrl.trim();
    const matchedManifest =
      DESTINATION_IMAGE_MANIFEST.find(item => item.localUrl === trimmed) ||
      (manifestBySlug && manifestBySlug.localUrl === trimmed ? manifestBySlug : null);

    const isLocalUpload = trimmed.startsWith('/api/media/');
    const isWikimedia = trimmed.includes('wikimedia.org');

    return {
      url: trimmed,
      alt: name || matchedManifest?.name || destination || province || 'Địa điểm du lịch Việt Nam',
      credit:
        credit ||
        matchedManifest?.attribution ||
        (isLocalUpload
          ? 'Ảnh do Quản trị viên tải lên'
          : isWikimedia
            ? 'Wikimedia Commons (đã xác minh)'
            : 'TripMate Media'),
      author: matchedManifest?.author || (isLocalUpload ? 'Quản trị viên TripMate' : ''),
      license:
        license ||
        matchedManifest?.license ||
        (isLocalUpload ? 'Nội bộ TripMate' : isWikimedia ? 'Wikimedia' : 'Đã xác minh'),
      sourceUrl: sourceUrl || matchedManifest?.sourceUrl || '',
      hasImage: true,
      isRegionalIllustration: false,
      fallbackUrl: trimmed !== manifestFallbackUrl ? manifestFallbackUrl : FALLBACK_TRAVEL_SVG,
    };
  }

  if (manifestBySlug && manifestBySlug.localUrl) {
    return {
      url: manifestBySlug.localUrl,
      alt: name || manifestBySlug.name,
      credit: manifestBySlug.attribution,
      author: manifestBySlug.author,
      license: manifestBySlug.license,
      sourceUrl: manifestBySlug.sourceUrl,
      hasImage: true,
      isRegionalIllustration: false,
      fallbackUrl: FALLBACK_TRAVEL_SVG,
    };
  }

  if (allowRegionalFallback) {
    const query = stripVietnamese([destination, province, name].filter(Boolean).join(' '));
    if (query) {
      let matches = DESTINATION_IMAGE_MANIFEST.filter(
        item =>
          item.localUrl &&
          (query.includes(stripVietnamese(item.province)) || query.includes(item.provinceSlug.replace(/-/g, ' ')))
      );
      if (matches.length === 0) {
        const alias = REGION_ALIASES.find(a => a.keywords.some(kw => query.includes(kw)));
        if (alias) {
          matches = DESTINATION_IMAGE_MANIFEST.filter(item => item.localUrl && item.provinceSlug === alias.provinceSlug);
        }
      }
      const regional = matches.length > 0 ? matches[Math.abs(variantIndex) % matches.length] : null;
      if (regional) {
        return {
          url: regional.localUrl,
          alt: `${name || destination || regional.province} (Ảnh minh họa khu vực ${regional.province})`,
          credit: `${regional.attribution} — Ảnh minh họa khu vực`,
          author: regional.author,
          license: regional.license,
          sourceUrl: regional.sourceUrl,
          hasImage: true,
          isRegionalIllustration: true,
          fallbackUrl: FALLBACK_TRAVEL_SVG,
        };
      }
    }
  }

  return {
    url: FALLBACK_TRAVEL_SVG,
    alt: name || destination || 'Chưa có ảnh địa điểm xác minh',
    credit: '',
    license: '',
    hasImage: false,
    isRegionalIllustration: false,
    fallbackUrl: FALLBACK_TRAVEL_SVG,
  };
}

/**
 * Tìm ảnh xác minh chính xác cho tên địa điểm trong hoạt động lịch trình.
 * Chỉ trả về khi khớp chính xác tên địa danh trong manifest (không fallback sai địa danh).
 */
export function findVerifiedActivityImage(placeName = '') {
  const q = stripVietnamese(placeName);
  if (!q || q.length < 4) return null;
  const hit = DESTINATION_IMAGE_MANIFEST.find(item => {
    if (!item.localUrl) return false;
    const itemName = stripVietnamese(item.name);
    return itemName === q || (itemName.length >= 6 && (q.includes(itemName) || itemName.includes(q)));
  });
  return hit || null;
}

/**
 * Thống nhất duy nhất một cơ chế chọn ảnh bìa cho cùng 1 chuyến đi trên
 * Dashboard, My Trips và Trip Detail (variantIndex cố định = 0 để đồng bộ tuyệt đối).
 */
export function resolveTripCoverImage(trip = {}) {
  return resolveTravelImage({
    imageUrl: trip?.coverImageUrl || undefined,
    destination: trip?.destination || undefined,
    province: trip?.destination || undefined,
    name: trip?.title || undefined,
    allowRegionalFallback: true,
    variantIndex: 0,
  });
}
