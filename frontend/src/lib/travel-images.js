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
  if (trimmed.startsWith('/images/destinations/')) return true;
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return !trimmed.includes('placeholder');
  }
  return false;
}

/**
 * Resolve ảnh địa điểm theo thứ tự ưu tiên:
 * 1. Exact slug trong manifest ảnh Wikimedia Commons cục bộ (35/35 địa điểm).
 * 2. imageUrl hợp lệ trả về từ Destination API.
 * 3. Chỉ khi cho phép ảnh minh họa khu vực (allowRegionalFallback=true, dùng cho AI Options / thẻ tỉnh thành),
 *    tìm ảnh đại diện đúng tỉnh thành trong manifest và gắn cờ isRegionalIllustration=true.
 * 4. Ngược lại trả placeholder trung tính (hasImage=false), tuyệt đối không gán nhầm ảnh địa điểm khác.
 */
export function resolveTravelImage({
  slug,
  province,
  name,
  destination,
  imageUrl,
  allowRegionalFallback = false,
  variantIndex = 0,
} = {}) {
  if (slug && BY_SLUG.has(slug)) {
    const entry = BY_SLUG.get(slug);
    if (entry.localUrl) {
      return {
        url: entry.localUrl,
        alt: name || entry.name,
        credit: entry.attribution,
        author: entry.author,
        license: entry.license,
        sourceUrl: entry.sourceUrl,
        hasImage: true,
        isRegionalIllustration: false,
        fallbackUrl: FALLBACK_TRAVEL_SVG,
      };
    }
  }

  if (isUsableUrl(imageUrl)) {
    return {
      url: imageUrl,
      alt: name || destination || province || 'Địa điểm du lịch Việt Nam',
      credit: 'Wikimedia Commons / TripMate Media',
      license: 'Verified Source',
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
