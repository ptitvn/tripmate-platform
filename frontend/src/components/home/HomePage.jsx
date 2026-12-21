'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import PublicLayout from '@/components/layouts/PublicLayout';
import { RevealSection } from '@/components/ui/MotionPrimitives';
import { DESTINATION_IMAGE_MANIFEST } from '@/lib/travel-images';

const CINEMATIC_HERO_SLIDES = [
  {
    id: 'ha-giang',
    image: '/images/auth/login-hagiang.webp',
    location: 'Hẻm Tu Sản – Sông Nho Quế',
    province: 'Hà Giang',
    alt: 'Hẻm Tu Sản và dòng sông Nho Quế xanh ngọc giữa núi đá vôi Hà Giang',
  },
  {
    id: 'ha-long',
    image: '/images/destinations/ha-long/vinh-ha-long.webp',
    location: 'Vịnh Hạ Long',
    province: 'Quảng Ninh',
    alt: 'Vịnh Hạ Long với hàng nghìn đảo đá vôi trên mặt nước xanh ngọc',
  },
  {
    id: 'hoi-an',
    image: '/images/auth/forgot-hoian.webp',
    location: 'Chùa Cầu – Phố cổ Hội An',
    province: 'Quảng Nam',
    alt: 'Chùa Cầu cổ kính phản chiếu trên dòng nước tại Phố cổ Hội An',
  },
  {
    id: 'hue',
    image: '/images/destinations/hue/dai-noi-hue.webp',
    location: 'Đại Nội Huế – Ngọ Môn',
    province: 'Thừa Thiên Huế',
    alt: 'Cổng Ngọ Môn cổ kính tại Đại Nội Huế',
  },
];

const EDITORIAL_DESTINATIONS = [
  {
    slug: 'vinh-ha-long',
    name: 'Vịnh Hạ Long',
    province: 'Quảng Ninh',
    category: 'Di sản Thiên nhiên',
    image: '/images/destinations/ha-long/vinh-ha-long.webp',
    tagline: 'Du thuyền giữa hàng nghìn đảo đá vôi kỳ vĩ và vịnh nước xanh ngọc.',
    layout: 'lg:col-span-7 lg:row-span-2 min-h-[380px] lg:min-h-[560px]',
    featured: true,
  },
  {
    slug: 'hoi-an',
    name: 'Phố cổ Hội An',
    province: 'Quảng Nam',
    category: 'Văn hóa & Phố cổ',
    image: '/images/destinations/hoi-an/hoi-an.webp',
    tagline: 'Tường vàng rêu phong, đèn lồng đêm sông Hoài và ẩm thực miền Trung.',
    layout: 'lg:col-span-5 min-h-[268px]',
  },
  {
    slug: 'ho-tuyen-lam',
    name: 'Hồ Tuyền Lâm',
    province: 'Đà Lạt, Lâm Đồng',
    category: 'Nghỉ dưỡng cao nguyên',
    image: '/images/destinations/da-lat/ho-tuyen-lam.webp',
    tagline: 'Mặt hồ phẳng lặng giữa rừng thông xanh mát và sương sớm cao nguyên.',
    layout: 'lg:col-span-5 min-h-[268px]',
  },
  {
    slug: 'dai-noi-hue',
    name: 'Đại Nội Huế',
    province: 'Thừa Thiên Huế',
    category: 'Cố đô & Kiến trúc',
    image: '/images/destinations/hue/dai-noi-hue.webp',
    tagline: 'Dấu ấn cung đình triều Nguyễn bên dòng sông Hương thơ mộng.',
    layout: 'lg:col-span-4 min-h-[310px]',
  },
  {
    slug: 'thung-lung-muong-hoa',
    name: 'Thung lũng Mường Hoa',
    province: 'Sa Pa, Lào Cai',
    category: 'Núi rừng Tây Bắc',
    image: '/images/destinations/sa-pa/thung-lung-muong-hoa.webp',
    tagline: 'Ruộng bậc thang uốn lượn trong mây mù dãy Hoàng Liên Sơn.',
    layout: 'lg:col-span-4 min-h-[310px]',
  },
  {
    slug: 'bai-sao-phu-quoc',
    name: 'Bãi Sao Phú Quốc',
    province: 'Kiên Giang',
    category: 'Biển đảo nhiệt đới',
    image: '/images/destinations/phu-quoc/bai-sao-phu-quoc.webp',
    tagline: 'Cát trắng mịn, nước biển trong xanh và hoàng hôn đảo ngọc.',
    layout: 'lg:col-span-4 min-h-[310px]',
  },
];

const AI_EXPERIENCE_STEPS = [
  {
    num: '01',
    title: 'Chia sẻ sở thích & nhịp độ chuyến đi',
    desc: 'Cho TripMate AI biết điểm đến mong muốn, số ngày, người đồng hành, sở thích ăn uống – khám phá và mức ngân sách dự kiến của bạn.',
    image: '/images/destinations/da-lat/doi-che-cau-dat.webp',
    caption: 'Đồi chè Cầu Đất, Đà Lạt',
    previewTag: 'Khảo sát cá nhân hóa',
    previewTitle: 'Đà Lạt 3 ngày 2 đêm • 2 người',
    previewChips: ['Nghỉ dưỡng & Cafe', 'Nhịp độ thư giãn', 'Ngân sách 5.000.000 đ'],
  },
  {
    num: '02',
    title: 'Nhận ba phương án du lịch khác biệt',
    desc: 'AI phân tích nhu cầu để gợi ý 3 phong cách lịch trình hoàn toàn khác nhau — kèm dự toán chi phí, điểm nổi bật, ưu và nhược điểm để bạn dễ dàng so sánh.',
    image: '/images/destinations/da-nang/ban-dao-son-tra.webp',
    caption: 'Bán đảo Sơn Trà, Đà Nẵng',
    previewTag: 'So sánh 3 phương án',
    previewTitle: 'Chọn phong cách hợp gu nhất',
    previewChips: ['Phương án 1: Nghỉ dưỡng', 'Phương án 2: Khám phá', 'Phương án 3: Ẩm thực'],
  },
  {
    num: '03',
    title: 'Chọn lịch trình chi tiết & tùy chỉnh linh hoạt',
    desc: 'Xem lịch trình theo từng khung giờ, thay thế riêng từng hoạt động bằng AI hoặc tự do chỉnh sửa thủ công miễn phí rồi lưu thành chuyến đi thực tế.',
    image: '/images/destinations/ha-noi/ho-guom.webp',
    caption: 'Hồ Hoàn Kiếm, Hà Nội',
    previewTag: 'Timeline từng ngày',
    previewTitle: '08:30 Cà phê phố cổ → 10:30 Văn Miếu → 16:30 Hồ Tây',
    previewChips: ['Chỉnh sửa miễn phí', 'Đồng bộ bản đồ', 'Lưu thành chuyến đi'],
  },
];

const HOME_FAQS = [
  {
    q: 'TripMate AI có miễn phí sử dụng không?',
    a: 'Toàn bộ tính năng khám phá địa điểm, bản đồ, quản lý chuyến đi, chỉnh sửa lịch trình thủ công, checklist hành lý, quản lý ngân sách và chia tiền nhóm đều miễn phí. Tài khoản mới được tặng sẵn AI Credits để trải nghiệm lập lịch trình bằng AI.',
  },
  {
    q: 'Nếu quá trình tạo lịch trình AI gặp sự cố thì có bị trừ Credit không?',
    a: 'Không. Hệ thống chỉ trừ Credit khi lịch trình được tạo thành công và tự động hoàn lại đầy đủ nếu phát sinh lỗi kết nối.',
  },
  {
    q: 'TripMate có trực tiếp đặt phòng khách sạn không?',
    a: 'TripMate giúp bạn tìm chỗ ở và chuyển hướng an toàn sang Booking.com, Agoda hoặc Traveloka để xem giá thực tế, sau đó lưu thông tin và mã đặt phòng ngay trong chuyến đi của bạn.',
  },
];

function formatDefaultDate(daysAhead) {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().slice(0, 10);
}

export default function HomePage() {
  const router = useRouter();
  const [heroIdx, setHeroIdx] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [activeAiStep, setActiveAiStep] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);

  // Floating Travel Search State
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState(() => formatDefaultDate(7));
  const [endDate, setEndDate] = useState(() => formatDefaultDate(10));
  const [travelers, setTravelers] = useState(2);
  const [searchError, setSearchError] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const suggestRef = useRef(null);

  useEffect(() => {
    if (heroPaused) return undefined;
    const id = setInterval(() => {
      setHeroIdx(prev => (prev + 1) % CINEMATIC_HERO_SLIDES.length);
    }, 7000);
    return () => clearInterval(id);
  }, [heroPaused]);

  useEffect(() => {
    function onOutside(e) {
      if (suggestRef.current && !suggestRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const suggestions = useMemo(() => {
    const q = destination.trim().toLowerCase();
    const list = DESTINATION_IMAGE_MANIFEST || [];
    if (!q) return list.slice(0, 6);
    return list
      .filter(
        d =>
          (d.name || '').toLowerCase().includes(q) ||
          (d.province || '').toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [destination]);

  function handlePlanSubmit(e) {
    e.preventDefault();
    setSearchError('');
    if (startDate && endDate && endDate < startDate) {
      setSearchError('Ngày về không thể trước ngày đi. Vui lòng chọn lại.');
      return;
    }
    const cleanDest = destination.trim();
    try {
      window.localStorage.setItem(
        'tripmate_home_prefill',
        JSON.stringify({
          destination: cleanDest,
          startDate,
          endDate,
          travelerCount: Number(travelers) || 2,
          savedAt: Date.now(),
        })
      );
    } catch {
      // ignore storage errors
    }
    const params = new URLSearchParams();
    if (cleanDest) params.set('destination', cleanDest);
    if (startDate) params.set('startDate', startDate);
    if (endDate) params.set('endDate', endDate);
    if (travelers) params.set('travelers', String(travelers));
    router.push(`/app/ai-planner?${params.toString()}`);
  }

  const hero = CINEMATIC_HERO_SLIDES[heroIdx];
  const aiStep = AI_EXPERIENCE_STEPS[activeAiStep];

  return (
    <PublicLayout transparentHero>
      <main className="flex-1 flex flex-col bg-[#F8F7F3] text-[#142D29]">
        {/* ================================================================
            1. CINEMATIC FULL-BLEED HERO SECTION
        ================================================================ */}
        <section className="relative w-full min-h-[640px] lg:h-[740px] flex items-center overflow-hidden bg-[#103D35]">
          {CINEMATIC_HERO_SLIDES.map((slide, idx) => (
            <img
              key={slide.id}
              src={slide.image}
              alt={slide.alt}
              loading={idx === 0 ? 'eager' : 'lazy'}
              decoding="async"
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
                idx === heroIdx ? 'opacity-100 tm-hero-zoom' : 'opacity-0 pointer-events-none'
              }`}
            />
          ))}

          {/* Balanced Editorial Scrim — crisp white text, vibrant landscape */}
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#103D35]/85 via-[#103D35]/45 to-[#103D35]/20"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#103D35]/70 via-transparent to-[#103D35]/30"
            aria-hidden="true"
          />

          <div className="relative z-10 max-w-[1320px] w-full mx-auto px-5 sm:px-8 lg:px-10 pt-28 pb-28 lg:pb-32 flex flex-col justify-between gap-10">
            <div className="max-w-3xl flex flex-col gap-6 tm-slide-up">
              <div className="inline-flex items-center gap-2.5 w-fit">
                <span className="h-[1px] w-8 bg-[#C5A46D]" aria-hidden="true" />
                <span className="font-label text-xs font-semibold uppercase tracking-[0.2em] text-[#E5C992]">
                  Trải nghiệm du lịch Việt Nam cùng AI
                </span>
              </div>

              <h1 className="font-headline text-4xl sm:text-5xl lg:text-[62px] font-extrabold text-white leading-[1.08] tracking-[-0.025em] drop-shadow-sm">
                Đi xa hơn.
                <br />
                Trải nghiệm nhiều hơn.
              </h1>

              <p className="text-base sm:text-lg text-white/90 max-w-xl leading-relaxed font-normal drop-shadow-xs">
                Lập lịch trình du lịch cá nhân hóa bằng AI, khám phá những điểm đến tuyệt vời và tận hưởng chuyến đi theo cách của bạn.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  href="/app/ai-planner"
                  className="inline-flex items-center gap-2.5 px-7 py-4 rounded-full bg-[#087F73] text-white hover:bg-[#06665D] font-label text-sm font-semibold shadow-lg transition-all duration-200 hover:-translate-y-0.5"
                >
                  <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                    auto_awesome
                  </span>
                  <span>Lên kế hoạch cùng AI</span>
                </Link>
                <Link
                  href="/explore"
                  className="inline-flex items-center gap-2 px-7 py-4 rounded-full bg-white/15 backdrop-blur-md border border-white/30 text-white hover:bg-white/25 font-label text-sm font-semibold transition-all duration-200"
                >
                  <span>Khám phá Việt Nam</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </Link>
              </div>
            </div>

            {/* Hero Location Credit & Slide Selector */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/30 backdrop-blur-md border border-white/15 text-xs text-white/90">
                <span className="material-symbols-outlined text-[15px] text-[#E5C992]" aria-hidden="true">
                  location_on
                </span>
                <span className="font-medium">{hero.location}</span>
                <span className="text-white/50">•</span>
                <span className="text-white/75">{hero.province}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setHeroIdx(prev => (prev - 1 + CINEMATIC_HERO_SLIDES.length) % CINEMATIC_HERO_SLIDES.length)}
                  aria-label="Ảnh trước"
                  className="w-8 h-8 rounded-full bg-black/30 hover:bg-black/50 border border-white/20 text-white inline-flex items-center justify-center backdrop-blur-md transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">chevron_left</span>
                </button>
                <div className="flex items-center gap-1.5" role="tablist" aria-label="Chọn ảnh phong cảnh Việt Nam">
                  {CINEMATIC_HERO_SLIDES.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      role="tab"
                      aria-selected={idx === heroIdx}
                      aria-label={`Xem ảnh ${s.location}`}
                      onClick={() => setHeroIdx(idx)}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        idx === heroIdx ? 'w-8 bg-[#E5C992]' : 'w-2 bg-white/45 hover:bg-white/80'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setHeroIdx(prev => (prev + 1) % CINEMATIC_HERO_SLIDES.length)}
                  aria-label="Ảnh tiếp theo"
                  className="w-8 h-8 rounded-full bg-black/30 hover:bg-black/50 border border-white/20 text-white inline-flex items-center justify-center backdrop-blur-md transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">chevron_right</span>
                </button>
                <button
                  type="button"
                  onClick={() => setHeroPaused(p => !p)}
                  aria-label={heroPaused ? 'Tiếp tục chuyển ảnh' : 'Tạm dừng chuyển ảnh'}
                  title={heroPaused ? 'Tiếp tục chuyển ảnh' : 'Tạm dừng chuyển ảnh'}
                  aria-pressed={heroPaused}
                  className="w-8 h-8 rounded-full bg-black/30 hover:bg-black/50 border border-white/20 text-white inline-flex items-center justify-center backdrop-blur-md transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    {heroPaused ? 'play_arrow' : 'pause'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            2. FLOATING TRAVEL SEARCH BAR (Straddling Hero → Warm White)
        ================================================================ */}
        <section className="relative z-20 max-w-[1160px] w-full mx-auto px-5 sm:px-8 -mt-12 sm:-mt-14">
          <form
            onSubmit={handlePlanSubmit}
            className="bg-white rounded-2xl sm:rounded-[22px] shadow-[0_24px_60px_-20px_rgba(16,61,53,0.22)] border border-[#E2E8F0]/90 p-3 sm:p-4"
            noValidate
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 items-center divide-y sm:divide-y-0 lg:divide-x divide-[#E2E8F0]">
              {/* Destination with Autocomplete */}
              <div ref={suggestRef} className="relative lg:col-span-4 px-3 py-2.5">
                <label htmlFor="hero-dest" className="block text-[11px] font-label font-semibold uppercase tracking-wider text-[#64748B]">
                  Điểm đến
                </label>
                <div className="flex items-center gap-2 mt-1">
                  <span className="material-symbols-outlined text-[19px] text-[#087F73] shrink-0" aria-hidden="true">
                    location_on
                  </span>
                  <input
                    id="hero-dest"
                    type="text"
                    value={destination}
                    onFocus={() => setShowSuggestions(true)}
                    onChange={e => {
                      setDestination(e.target.value);
                      setShowSuggestions(true);
                    }}
                    placeholder="Đà Lạt, Hội An, Phú Quốc..."
                    autoComplete="off"
                    className="w-full border-0 p-0 bg-transparent text-sm font-semibold text-[#142D29] placeholder:font-normal placeholder:text-[#64748B] focus:outline-none focus:ring-0"
                  />
                </div>

                {showSuggestions && suggestions.length > 0 && (
                  <div className="absolute left-0 right-0 top-full mt-3 rounded-2xl bg-white border border-[#E2E8F0] shadow-xl py-2 z-50 tm-fade-in">
                    <p className="px-4 py-1 text-[10px] font-label uppercase tracking-wider text-[#64748B]">
                      Gợi ý điểm đến Việt Nam
                    </p>
                    {suggestions.map(item => (
                      <button
                        key={item.slug}
                        type="button"
                        onClick={() => {
                          setDestination(item.province || item.name);
                          setShowSuggestions(false);
                        }}
                        className="w-full px-4 py-2 text-left flex items-center gap-3 hover:bg-[#DCEDE5]/45 transition-colors"
                      >
                        <img
                          src={item.localPath}
                          alt={item.name}
                          className="w-9 h-9 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#142D29] truncate">{item.name}</p>
                          <p className="text-[11px] text-[#64748B] truncate">{item.province}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Start Date */}
              <div className="lg:col-span-2 px-3 py-2.5">
                <label htmlFor="hero-start" className="block text-[11px] font-label font-semibold uppercase tracking-wider text-[#64748B]">
                  Ngày đi
                </label>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="material-symbols-outlined text-[18px] text-[#087F73] shrink-0" aria-hidden="true">
                    calendar_today
                  </span>
                  <input
                    id="hero-start"
                    type="date"
                    value={startDate}
                    onChange={e => setStartDate(e.target.value)}
                    className="w-full border-0 p-0 bg-transparent text-xs sm:text-sm font-semibold text-[#142D29] tm-num focus:outline-none focus:ring-0"
                  />
                </div>
              </div>

              {/* End Date */}
              <div className="lg:col-span-2 px-3 py-2.5">
                <label htmlFor="hero-end" className="block text-[11px] font-label font-semibold uppercase tracking-wider text-[#64748B]">
                  Ngày về
                </label>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="material-symbols-outlined text-[18px] text-[#087F73] shrink-0" aria-hidden="true">
                    event
                  </span>
                  <input
                    id="hero-end"
                    type="date"
                    value={endDate}
                    min={startDate}
                    onChange={e => setEndDate(e.target.value)}
                    className="w-full border-0 p-0 bg-transparent text-xs sm:text-sm font-semibold text-[#142D29] tm-num focus:outline-none focus:ring-0"
                  />
                </div>
              </div>

              {/* Travelers */}
              <div className="lg:col-span-2 px-3 py-2.5">
                <label htmlFor="hero-guests" className="block text-[11px] font-label font-semibold uppercase tracking-wider text-[#64748B]">
                  Số người
                </label>
                <div className="flex items-center gap-2 mt-1">
                  <span className="material-symbols-outlined text-[18px] text-[#087F73] shrink-0" aria-hidden="true">
                    group
                  </span>
                  <select
                    id="hero-guests"
                    value={travelers}
                    onChange={e => setTravelers(Number(e.target.value))}
                    className="w-full border-0 py-0 pl-0 pr-6 bg-transparent text-sm font-semibold text-[#142D29] tm-num focus:outline-none focus:ring-0 cursor-pointer"
                  >
                    {[1, 2, 3, 4, 5, 6, 8, 10, 12].map(n => (
                      <option key={n} value={n}>
                        {n} người
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Submit CTA */}
              <div className="lg:col-span-2 pt-3 sm:pt-2 lg:pt-0 lg:pl-3 flex">
                <button
                  type="submit"
                  className="w-full py-3.5 px-5 rounded-xl bg-[#103D35] hover:bg-[#087F73] text-white font-label text-sm font-semibold transition-all duration-200 inline-flex items-center justify-center gap-2 shadow-sm"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    auto_awesome
                  </span>
                  <span>Lập kế hoạch</span>
                </button>
              </div>
            </div>

            {searchError && (
              <p role="alert" className="text-xs text-error px-3 pt-2 font-medium">
                {searchError}
              </p>
            )}
          </form>
        </section>

        {/* ================================================================
            3. EDITORIAL FEATURED DESTINATIONS — "KHÁM PHÁ VIỆT NAM"
        ================================================================ */}
        <section className="max-w-[1320px] w-full mx-auto px-5 sm:px-8 lg:px-10 py-20 lg:py-24 flex flex-col gap-10">
          <RevealSection className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="font-label text-xs font-semibold uppercase tracking-[0.18em] text-[#C5A46D]">
                Khám phá Việt Nam
              </span>
              <h2 className="font-headline text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#142D29] leading-[1.15] tracking-[-0.02em] mt-2">
                Những điểm đến mang đậm bản sắc ba miền
              </h2>
            </div>
            <Link
              href="/explore"
              className="inline-flex items-center gap-2 font-label text-sm font-semibold text-[#087F73] hover:text-[#103D35] transition-colors group shrink-0"
            >
              <span>Xem tất cả 35 điểm đến</span>
              <span className="material-symbols-outlined text-[18px] transition-transform group-hover:translate-x-1" aria-hidden="true">
                arrow_forward
              </span>
            </Link>
          </RevealSection>

          {/* Asymmetric Editorial Magazine Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-5">
            {EDITORIAL_DESTINATIONS.map((dest, idx) => (
              <RevealSection key={dest.slug} delayMs={idx * 60} className={dest.layout}>
                <Link
                  href={`/explore/${dest.slug}`}
                  className="group relative block w-full h-full rounded-[22px] overflow-hidden bg-[#103D35] shadow-[0_12px_32px_-16px_rgba(16,61,53,0.28)]"
                >
                  <img
                    src={dest.image}
                    alt={`${dest.name} — ${dest.province}`}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 w-full h-full object-cover tm-editorial-img"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#103D35]/90 via-[#103D35]/25 to-transparent"
                    aria-hidden="true"
                  />

                  <div className="relative z-10 h-full p-6 sm:p-7 flex flex-col justify-between">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-[11px] font-label font-medium text-white">
                        {dest.category}
                      </span>
                      <span className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-md text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          north_east
                        </span>
                      </span>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <p className="text-xs font-label uppercase tracking-[0.14em] text-[#E5C992]">
                        {dest.province}
                      </p>
                      <h3
                        className={`font-headline font-bold text-white leading-tight ${
                          dest.featured ? 'text-2xl sm:text-3xl lg:text-4xl' : 'text-xl sm:text-2xl'
                        }`}
                      >
                        {dest.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-white/80 max-w-md line-clamp-2 mt-0.5">
                        {dest.tagline}
                      </p>
                    </div>
                  </div>
                </Link>
              </RevealSection>
            ))}
          </div>
        </section>

        {/* ================================================================
            4. AI TRAVEL EXPERIENCE — DEEP FOREST GREEN CONTRAST SECTION
        ================================================================ */}
        <section className="w-full bg-[#103D35] text-white py-20 lg:py-28">
          <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
            {/* Left: Interactive 3-Step Story */}
            <div className="lg:col-span-6 flex flex-col gap-8">
              <div>
                <span className="font-label text-xs font-semibold uppercase tracking-[0.2em] text-[#C5A46D]">
                  AI Travel Planner
                </span>
                <h2 className="font-headline text-3xl sm:text-4xl lg:text-[42px] font-bold text-white leading-[1.15] tracking-[-0.02em] mt-2.5">
                  Lịch trình cá nhân hóa, thiết kế riêng cho từng chuyến đi
                </h2>
                <p className="text-sm sm:text-base text-white/75 mt-3 leading-relaxed">
                  Không còn tốn hàng giờ mở hàng chục tab tìm kiếm. TripMate AI lắng nghe sở thích của bạn để đề xuất lịch trình hợp lý về thời gian, cung đường và ngân sách.
                </p>
              </div>

              <div className="flex flex-col divide-y divide-white/15">
                {AI_EXPERIENCE_STEPS.map((s, idx) => {
                  const active = idx === activeAiStep;
                  return (
                    <button
                      key={s.num}
                      type="button"
                      onClick={() => setActiveAiStep(idx)}
                      className={`py-5 text-left flex items-start gap-5 transition-all group ${
                        active ? 'opacity-100' : 'opacity-60 hover:opacity-90'
                      }`}
                    >
                      <span
                        className={`font-headline text-lg font-bold tm-num shrink-0 mt-0.5 transition-colors ${
                          active ? 'text-[#C5A46D]' : 'text-white/50'
                        }`}
                      >
                        {s.num}
                      </span>
                      <div className="flex flex-col gap-1.5">
                        <h3 className="font-headline text-lg font-bold text-white group-hover:text-[#E5C992] transition-colors">
                          {s.title}
                        </h3>
                        <p className="text-sm text-white/75 leading-relaxed">{s.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="pt-1">
                <Link
                  href="/app/ai-planner"
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#C5A46D] text-[#103D35] hover:bg-[#d4b681] font-label text-sm font-bold transition-colors"
                >
                  <span>Thử lập lịch trình cùng AI</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </Link>
              </div>
            </div>

            {/* Right: Editorial Visual Preview */}
            <div className="lg:col-span-6">
              <div
                key={aiStep.num}
                className="relative rounded-[26px] overflow-hidden shadow-2xl border border-white/10 min-h-[460px] lg:min-h-[540px] flex flex-col justify-end tm-fade-in"
              >
                <img
                  src={aiStep.image}
                  alt={aiStep.caption}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#103D35]/95 via-[#103D35]/35 to-transparent"
                  aria-hidden="true"
                />
                <div className="relative z-10 p-6 sm:p-8 flex flex-col gap-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md w-fit text-xs font-label text-[#E5C992]">
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">auto_awesome</span>
                    <span>{aiStep.previewTag}</span>
                  </div>
                  <p className="font-headline text-xl sm:text-2xl font-bold text-white leading-snug">
                    {aiStep.previewTitle}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {aiStep.previewChips.map(chip => (
                      <span
                        key={chip}
                        className="px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-xs font-medium text-white/95"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                  <p className="text-[11px] text-white/60 pt-1">Ảnh thực tế: {aiStep.caption}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            5. TRIP MANAGEMENT SHOWCASE — ASYMMETRIC BENTO GRID
        ================================================================ */}
        <section className="max-w-[1320px] w-full mx-auto px-5 sm:px-8 lg:px-10 py-20 lg:py-24 flex flex-col gap-10">
          <RevealSection className="max-w-2xl">
            <span className="font-label text-xs font-semibold uppercase tracking-[0.18em] text-[#C5A46D]">
              Quản lý chuyến đi trọn vẹn
            </span>
            <h2 className="font-headline text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#142D29] leading-[1.15] tracking-[-0.02em] mt-2">
              Mọi chi tiết hành trình, gọn gàng trong một nơi
            </h2>
          </RevealSection>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5">
            {/* Large Primary Bento Tile: Itinerary + Map */}
            <RevealSection className="lg:col-span-7">
              <div className="h-full rounded-[24px] bg-white p-7 sm:p-8 shadow-[0_8px_30px_-14px_rgba(16,61,53,0.1)] flex flex-col justify-between gap-6 tm-card-hover">
                <div className="flex flex-col gap-2.5 max-w-lg">
                  <span className="w-11 h-11 rounded-2xl bg-[#DCEDE5] text-[#087F73] flex items-center justify-center">
                    <span className="material-symbols-outlined text-[22px]" aria-hidden="true">map</span>
                  </span>
                  <h3 className="font-headline text-2xl font-bold text-[#142D29] mt-1">
                    Lịch trình trực quan kết hợp Bản đồ du lịch
                  </h3>
                  <p className="text-sm text-[#64748B] leading-relaxed">
                    Theo dõi từng hoạt động theo khung giờ, xem vị trí điểm đến ngay trên bản đồ song song và tự do điều chỉnh kế hoạch cùng cả nhóm.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="rounded-2xl overflow-hidden h-44 relative">
                    <img
                      src="/images/destinations/ha-noi/van-mieu-quoc-tu-giam.webp"
                      alt="Văn Miếu Quốc Tử Giám Hà Nội"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="rounded-2xl bg-[#F8F7F3] p-4 flex flex-col justify-between gap-2">
                    <span className="text-[11px] font-label font-semibold uppercase tracking-wider text-[#087F73]">
                      Ngày 1 • Khám phá
                    </span>
                    <div className="flex flex-col gap-2 text-xs text-[#142D29]">
                      <div className="flex items-center justify-between bg-white rounded-lg px-3 py-2">
                        <span className="font-semibold">08:30 • Văn Miếu</span>
                        <span className="text-[#64748B] tm-num">70.000 đ</span>
                      </div>
                      <div className="flex items-center justify-between bg-white rounded-lg px-3 py-2">
                        <span className="font-semibold">12:00 • Ẩm thực phố cổ</span>
                        <span className="text-[#64748B] tm-num">180.000 đ</span>
                      </div>
                    </div>
                    <Link href="/app/trips" className="text-xs font-label font-semibold text-[#087F73] hover:underline">
                      Mở không gian chuyến đi →
                    </Link>
                  </div>
                </div>
              </div>
            </RevealSection>

            {/* Tall Soft Mint Bento Tile: Budget & Group Split */}
            <RevealSection delayMs={80} className="lg:col-span-5">
              <div className="h-full rounded-[24px] bg-[#DCEDE5]/75 p-7 sm:p-8 flex flex-col justify-between gap-6 tm-card-hover">
                <div className="flex flex-col gap-2.5">
                  <span className="w-11 h-11 rounded-2xl bg-[#103D35] text-white flex items-center justify-center">
                    <span className="material-symbols-outlined text-[22px]" aria-hidden="true">account_balance_wallet</span>
                  </span>
                  <h3 className="font-headline text-2xl font-bold text-[#142D29] mt-1">
                    Ngân sách & Chia tiền nhóm minh bạch
                  </h3>
                  <p className="text-sm text-[#142D29]/75 leading-relaxed">
                    Ghi nhận chi tiêu thực tế theo danh mục, chia đều hoặc chia theo tỷ lệ riêng và tự động tối giản số lần chuyển khoản công nợ cuối chuyến đi.
                  </p>
                </div>

                <div className="rounded-2xl bg-white p-5 flex flex-col gap-3 shadow-xs">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#64748B] font-medium">Chia tiền nhanh</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#DCEDE5] text-[#087F73] font-label font-semibold">
                      Tự động đối trừ
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs text-[#64748B]">Gợi ý tất toán tối ưu</span>
                    <span className="font-headline text-lg font-bold text-[#103D35] tm-num">0đ chênh lệch</span>
                  </div>
                  <Link href="/app/split" className="text-xs font-label font-semibold text-[#087F73] hover:underline pt-1">
                    Xem tính năng Chia tiền nhóm →
                  </Link>
                </div>
              </div>
            </RevealSection>

            {/* 3 Clean Secondary Bento Tiles */}
            {[
              {
                icon: 'checklist',
                title: 'Checklist hành lý & việc cần làm',
                desc: 'Phân công công việc trước ngày khởi hành, đánh dấu tiến độ và nhận gợi ý đồ dùng theo thời tiết điểm đến.',
                href: '/app/checklist',
                cta: 'Mở Checklist',
              },
              {
                icon: 'group_add',
                title: 'Cộng tác cùng bạn bè',
                desc: 'Mời thành viên tham gia chuyến đi với phân quyền rõ ràng, chia sẻ lịch trình bằng liên kết công khai hoặc riêng tư.',
                href: '/community',
                cta: 'Khám phá Cộng đồng',
              },
              {
                icon: 'hotel',
                title: 'Tìm chỗ ở & Lưu mã đặt phòng',
                desc: 'So sánh giá thực tế trên Booking.com, Agoda, Traveloka và lưu gọn thông tin lưu trú ngay trong lịch trình.',
                href: '/stays',
                cta: 'Tìm chỗ ở ngay',
              },
            ].map((item, idx) => (
              <RevealSection key={item.title} delayMs={120 + idx * 50} className="lg:col-span-4">
                <div className="h-full rounded-[24px] bg-white p-7 shadow-[0_8px_30px_-14px_rgba(16,61,53,0.08)] flex flex-col justify-between gap-5 tm-card-hover">
                  <div className="flex flex-col gap-3">
                    <span className="w-10 h-10 rounded-xl bg-[#F8F7F3] text-[#087F73] flex items-center justify-center">
                      <span className="material-symbols-outlined text-[21px]" aria-hidden="true">{item.icon}</span>
                    </span>
                    <h3 className="font-headline text-lg font-bold text-[#142D29]">{item.title}</h3>
                    <p className="text-sm text-[#64748B] leading-relaxed">{item.desc}</p>
                  </div>
                  <Link href={item.href} className="inline-flex items-center gap-1.5 text-xs font-label font-semibold text-[#087F73] hover:text-[#103D35] transition-colors">
                    <span>{item.cta}</span>
                    <span className="material-symbols-outlined text-[15px]" aria-hidden="true">arrow_forward</span>
                  </Link>
                </div>
              </RevealSection>
            ))}
          </div>
        </section>

        {/* ================================================================
            6. MINIMAL EDITORIAL FAQ
        ================================================================ */}
        <section className="max-w-[920px] w-full mx-auto px-5 sm:px-8 pb-20 lg:pb-24 flex flex-col gap-8">
          <div className="text-center">
            <span className="font-label text-xs font-semibold uppercase tracking-[0.18em] text-[#C5A46D]">
              Câu hỏi thường gặp
            </span>
            <h2 className="font-headline text-2xl sm:text-3xl font-bold text-[#142D29] mt-2">
              Giải đáp nhanh trước khi bắt đầu
            </h2>
          </div>

          <div className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
            {HOME_FAQS.map((faq, idx) => {
              const open = openFaq === idx;
              return (
                <div key={faq.q} className="py-5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? -1 : idx)}
                    aria-expanded={open}
                    className="w-full flex items-center justify-between gap-4 text-left"
                  >
                    <span className="font-headline text-base font-bold text-[#142D29]">{faq.q}</span>
                    <span
                      className={`material-symbols-outlined text-[20px] text-[#087F73] transition-transform duration-200 shrink-0 ${
                        open ? 'rotate-45' : ''
                      }`}
                      aria-hidden="true"
                    >
                      add
                    </span>
                  </button>
                  {open && (
                    <p className="text-sm text-[#64748B] leading-relaxed pt-3 pr-8 tm-fade-in">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* ================================================================
            7. CINEMATIC FINAL CTA BAND
        ================================================================ */}
        <section className="max-w-[1320px] w-full mx-auto px-5 sm:px-8 lg:px-10 pb-20">
          <div className="relative rounded-[28px] overflow-hidden bg-[#103D35] px-6 sm:px-12 lg:px-16 py-16 lg:py-20 text-center flex flex-col items-center gap-6">
            <img
              src="/images/auth/register-trangan.webp"
              alt="Quần thể danh thắng Tràng An – Ninh Bình"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover opacity-30"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#103D35]/95 via-[#103D35]/75 to-[#103D35]/80"
              aria-hidden="true"
            />
            <div className="relative z-10 max-w-2xl flex flex-col items-center gap-5">
              <span className="font-label text-xs font-semibold uppercase tracking-[0.2em] text-[#E5C992]">
                TripMate AI
              </span>
              <h2 className="font-headline text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-[1.12] tracking-[-0.02em] text-balance">
                Chuyến đi tiếp theo của bạn bắt đầu từ đây.
              </h2>
              <p className="text-sm sm:text-base text-white/80 max-w-lg leading-relaxed">
                Tạo tài khoản để nhận sẵn AI Credits dùng thử, lưu địa điểm yêu thích và lên kế hoạch du lịch trọn vẹn cùng bạn bè.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
                <Link
                  href="/app/ai-planner"
                  className="inline-flex items-center gap-2 px-7 py-4 rounded-full bg-[#C5A46D] text-[#103D35] hover:bg-[#d4b681] font-label text-sm font-bold transition-all shadow-lg"
                >
                  <span className="material-symbols-outlined text-[19px]" aria-hidden="true">auto_awesome</span>
                  <span>Lên kế hoạch cùng AI</span>
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 px-7 py-4 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white hover:bg-white/25 font-label text-sm font-semibold transition-all"
                >
                  <span>Tạo tài khoản miễn phí</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </PublicLayout>
  );
}
