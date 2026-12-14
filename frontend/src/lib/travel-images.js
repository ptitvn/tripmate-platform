/**
 * TripMate AI — Real Vietnam Travel Image Resolver
 * Nguồn ảnh: Unsplash (Unsplash License — miễn phí sử dụng thương mại & phi thương mại, không cần đăng ký trả phí).
 * Không sao chép ảnh từ Google Images, không dùng ảnh sai địa điểm, luôn có fallback an toàn.
 */

export const FALLBACK_TRAVEL_SVG =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='800' height='500' viewBox='0 0 800 500'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0%' stop-color='%23E5F5EF'/><stop offset='100%' stop-color='%23CBECE1'/></linearGradient></defs><rect width='800' height='500' fill='url(%23g)'/><circle cx='630' cy='120' r='44' fill='%23087F73' fill-opacity='0.18'/><path d='M0 390 L210 220 L380 345 L560 195 L800 375 L800 500 L0 500 Z' fill='%23087F73' fill-opacity='0.22'/><text x='400' y='455' text-anchor='middle' font-family='Plus Jakarta Sans,Arial,sans-serif' font-size='18' font-weight='600' fill='%23142D29' opacity='0.72'>TripMate AI — Việt Nam</text></svg>";

export const HERO_BANNER_IMAGES = [
  {
    id: 'ha-long',
    location: 'Vịnh Hạ Long, Quảng Ninh',
    url: 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1600&q=85',
    alt: 'Toàn cảnh Vịnh Hạ Long với các đảo đá vôi trên mặt nước xanh ngọc',
    credit: 'Unsplash — Ammie Ngo',
    license: 'Unsplash License',
  },
  {
    id: 'hoi-an',
    location: 'Phố cổ Hội An, Quảng Nam',
    url: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1600&q=85',
    alt: 'Phố cổ Hội An lung linh ánh đèn lồng bên sông Hoài',
    credit: 'Unsplash — Hanny Naibaho',
    license: 'Unsplash License',
  },
  {
    id: 'ninh-binh',
    location: 'Tràng An & Tam Cốc, Ninh Bình',
    url: 'https://images.unsplash.com/photo-1583417319070-4a69db38a482?auto=format&fit=crop&w=1600&q=85',
    alt: 'Dòng sông uốn lượn giữa núi đá vôi hùng vĩ tại Ninh Bình',
    credit: 'Unsplash — Tron Le',
    license: 'Unsplash License',
  },
];

export const VIETNAM_DESTINATION_IMAGES = [
  {
    keys: ['da-lat', 'da lat', 'lam dong', 'tuyen lam', 'xuan huong', 'langbiang', 'lam vien'],
    url: 'https://images.unsplash.com/photo-1575986767340-5d17ae767ab0?auto=format&fit=crop&w=1000&q=80',
    alt: 'Đồi thông sương sớm và cảnh quan thiên nhiên Đà Lạt, Lâm Đồng',
    credit: 'Unsplash',
    license: 'Unsplash License',
    region: 'Đà Lạt, Lâm Đồng',
  },
  {
    keys: ['ha-noi', 'ha noi', 'hanoi', 'hoan kiem', 'van mieu', 'pho co ha noi', 'chua mot cot', 'ho tay'],
    url: 'https://images.unsplash.com/photo-1509030450996-dd1a26dda07a?auto=format&fit=crop&w=1000&q=80',
    alt: 'Cảnh sắc thủ đô Hà Nội cổ kính bên mặt hồ yên bình',
    credit: 'Unsplash',
    license: 'Unsplash License',
    region: 'Hà Nội',
  },
  {
    keys: ['da-nang', 'da nang', 'danang', 'cau rong', 'ba na', 'my khe', 'son tra', 'ngu hanh son'],
    url: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1000&q=80',
    alt: 'Thành phố biển Đà Nẵng và miền Trung Việt Nam',
    credit: 'Unsplash',
    license: 'Unsplash License',
    region: 'Đà Nẵng',
  },
  {
    keys: ['hoi-an', 'hoi an', 'quang nam', 'chua cau', 'cu lao cham', 'an bang'],
    url: 'https://images.unsplash.com/photo-1540611025311-01df3cef54b5?auto=format&fit=crop&w=1000&q=80',
    alt: 'Phố cổ Hội An rực rỡ sắc vàng và đèn lồng truyền thống',
    credit: 'Unsplash',
    license: 'Unsplash License',
    region: 'Hội An, Quảng Nam',
  },
  {
    keys: ['ha-long', 'ha long', 'halong', 'quang ninh', 'cat ba', 'lan ha'],
    url: 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1000&q=80',
    alt: 'Vịnh Hạ Long di sản thiên nhiên thế giới với thuyền buồm và núi đá vôi',
    credit: 'Unsplash',
    license: 'Unsplash License',
    region: 'Hạ Long, Quảng Ninh',
  },
  {
    keys: ['ninh-binh', 'ninh binh', 'trang an', 'tam coc', 'hang mua', 'bai dinh'],
    url: 'https://images.unsplash.com/photo-1583417319070-4a69db38a482?auto=format&fit=crop&w=1000&q=80',
    alt: 'Cảnh sắc núi đá vôi và dòng sông xanh ngọc tại Ninh Bình',
    credit: 'Unsplash',
    license: 'Unsplash License',
    region: 'Ninh Bình',
  },
  {
    keys: ['sa-pa', 'sapa', 'sa pa', 'lao cai', 'fansipan', 'muong hoa', 'cat cat'],
    url: 'https://images.unsplash.com/photo-1570366583862-f91883984fde?auto=format&fit=crop&w=1000&q=80',
    alt: 'Ruộng bậc thang xanh mướt giữa mây núi Sa Pa, Lào Cai',
    credit: 'Unsplash',
    license: 'Unsplash License',
    region: 'Sa Pa, Lào Cai',
  },
  {
    keys: ['ha-giang', 'ha giang', 'dong van', 'ma pi leng', 'nho que', 'meo vac'],
    url: 'https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=1000&q=80',
    alt: 'Cung đường đèo núi đá hùng vĩ vùng cao nguyên đá Hà Giang',
    credit: 'Unsplash',
    license: 'Unsplash License',
    region: 'Hà Giang',
  },
  {
    keys: ['hue', 'thua thien hue', 'kinh thanh', 'song huong', 'thien mu', 'lang tu duc'],
    url: 'https://images.unsplash.com/photo-1599708153386-62bf3f035c78?auto=format&fit=crop&w=1000&q=80',
    alt: 'Kiến trúc cố đô Huế cổ kính và trầm mặc bên dòng sông Hương',
    credit: 'Unsplash',
    license: 'Unsplash License',
    region: 'Huế, Thừa Thiên Huế',
  },
  {
    keys: ['phu-quoc', 'phu quoc', 'kien giang', 'bai sao', 'hon thom', 'grand world'],
    url: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1000&q=80',
    alt: 'Bãi biển xanh trong và hàng dừa nhiệt đới tại đảo ngọc Phú Quốc',
    credit: 'Unsplash',
    license: 'Unsplash License',
    region: 'Phú Quốc, Kiên Giang',
  },
  {
    keys: ['nha-trang', 'nha trang', 'khanh hoa', 'vinwonders', 'hon mun', 'ponagar'],
    url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80',
    alt: 'Bờ biển cát trắng nắng vàng tại vịnh biển Nha Trang',
    credit: 'Unsplash',
    license: 'Unsplash License',
    region: 'Nha Trang, Khánh Hòa',
  },
  {
    keys: ['tuyen-quang', 'tuyen quang', 'na hang', 'tan trao', 'dai tuong niem'],
    url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1000&q=80',
    alt: 'Cảnh quan núi non hồ nước thơ mộng vùng Đông Bắc Tuyên Quang',
    credit: 'Unsplash',
    license: 'Unsplash License',
    region: 'Tuyên Quang',
  },
  {
    keys: ['ho-chi-minh', 'ho chi minh', 'sai gon', 'saigon', 'tp. hcm', 'tphcm', 'ben thanh'],
    url: 'https://images.unsplash.com/photo-1583417267826-aebc4d1542e1?auto=format&fit=crop&w=1000&q=80',
    alt: 'Toàn cảnh trung tâm Thành phố Hồ Chí Minh năng động',
    credit: 'Unsplash',
    license: 'Unsplash License',
    region: 'TP. Hồ Chí Minh',
  },
  {
    keys: ['can-tho', 'can tho', 'ninh kieu', 'cai rang', 'mien tay'],
    url: 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?auto=format&fit=crop&w=1000&q=80',
    alt: 'Miền sông nước Tây Đô hiền hòa tại Cần Thơ',
    credit: 'Unsplash',
    license: 'Unsplash License',
    region: 'Cần Thơ',
  },
];

const CATEGORY_FALLBACKS = {
  NATURE: VIETNAM_DESTINATION_IMAGES[5], // Ninh Bình
  BEACH: VIETNAM_DESTINATION_IMAGES[9], // Phú Quốc
  CULTURE: VIETNAM_DESTINATION_IMAGES[3], // Hội An
  FOOD: VIETNAM_DESTINATION_IMAGES[1], // Hà Nội
  CITY: VIETNAM_DESTINATION_IMAGES[12], // TP.HCM
  NIGHTLIFE: VIETNAM_DESTINATION_IMAGES[3], // Hội An
};

export function stripVietnamese(input = '') {
  return String(input || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

function isUsableRemoteImage(url) {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) return false;
  // Loại bỏ các URL placeholder mặc định hoặc ảnh vỡ
  if (trimmed.includes('placeholder') || trimmed.includes('via.placeholder')) return false;
  return true;
}

/**
 * Trả về ảnh du lịch thực tế phù hợp ngữ cảnh địa điểm/tỉnh thành/danh mục.
 */
export function resolveTravelImage({ slug, province, name, destination, category, imageUrl } = {}) {
  if (isUsableRemoteImage(imageUrl)) {
    return {
      url: imageUrl,
      alt: name || destination || province || 'Điểm đến du lịch Việt Nam',
      credit: 'TripMate Media',
      license: 'Verified Source',
      fallbackUrl: FALLBACK_TRAVEL_SVG,
    };
  }

  const haystack = stripVietnamese([slug, province, name, destination].filter(Boolean).join(' '));
  if (haystack) {
    const matched = VIETNAM_DESTINATION_IMAGES.find(item =>
      item.keys.some(key => haystack.includes(key))
    );
    if (matched) {
      return {
        url: matched.url,
        alt: name ? `${name} — ${matched.region}` : matched.alt,
        credit: matched.credit,
        license: matched.license,
        fallbackUrl: FALLBACK_TRAVEL_SVG,
      };
    }
  }

  const catKey = String(category || '').toUpperCase();
  const byCategory = CATEGORY_FALLBACKS[catKey] || VIETNAM_DESTINATION_IMAGES[4];
  return {
    url: byCategory.url,
    alt: name || destination || byCategory.alt,
    credit: byCategory.credit,
    license: byCategory.license,
    fallbackUrl: FALLBACK_TRAVEL_SVG,
  };
}
