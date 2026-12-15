'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import PublicLayout from '@/components/layouts/PublicLayout';
import TravelImage from '@/components/ui/TravelImage';
import { RevealSection } from '@/components/ui/MotionPrimitives';
import { HERO_BANNER_IMAGES } from '@/lib/travel-images';

const QUICK_SEARCH_TAGS = ['Đà Lạt', 'Hội An', 'Vịnh Hạ Long', 'Huế', 'Sa Pa', 'Phú Quốc'];

const FEATURED_DESTINATIONS = [
  {
    slug: 'ho-tuyen-lam',
    name: 'Hồ Tuyền Lâm – Đà Lạt',
    province: 'Đà Lạt',
    tag: 'Nghỉ dưỡng & Săn mây',
    summary: 'Hồ nước yên bình giữa rừng thông xanh mát, quán cà phê ven hồ và không khí cao nguyên trong lành.',
  },
  {
    slug: 'hoi-an',
    name: 'Phố cổ Hội An',
    province: 'Hội An',
    tag: 'Di sản & Văn hóa',
    summary: 'Phố cổ tường vàng, Chùa Cầu, thả hoa đăng sông Hoài và trải nghiệm ẩm thực phố cổ.',
  },
  {
    slug: 'vinh-ha-long',
    name: 'Vịnh Hạ Long',
    province: 'Hạ Long',
    tag: 'Thiên nhiên & Du thuyền',
    summary: 'Di sản thiên nhiên thế giới với hàng nghìn đảo đá vôi, chèo kayak và hang động kỳ vĩ.',
  },
  {
    slug: 'dai-noi-hue',
    name: 'Đại Nội Huế (Ngọ Môn)',
    province: 'Huế',
    tag: 'Cố đô & Lịch sử',
    summary: 'Quần thể di tích cố đô triều Nguyễn với Ngọ Môn, Điện Thái Hòa và dòng sông Hương thơ mộng.',
  },
  {
    slug: 'thung-lung-muong-hoa',
    name: 'Thung lũng Mường Hoa – Sa Pa',
    province: 'Sa Pa',
    tag: 'Núi rừng Tây Bắc',
    summary: 'Ruộng bậc thang Mường Hoa, bản Tả Van yên bình và đỉnh Fansipan giữa mây núi Hoàng Liên Sơn.',
  },
  {
    slug: 'bai-sao-phu-quoc',
    name: 'Bãi Sao – Phú Quốc',
    province: 'Phú Quốc',
    tag: 'Biển đảo nhiệt đới',
    summary: 'Bãi Sao cát trắng mịn, nước biển trong xanh và trải nghiệm hải sản tươi ngon trên đảo ngọc.',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    icon: 'tune',
    title: 'Nhập sở thích & ngân sách',
    desc: 'Chọn điểm đến, số ngày, số người, phong cách du lịch và hạn mức ngân sách VND của bạn.',
  },
  {
    step: '02',
    icon: 'auto_awesome',
    title: 'AI đề xuất 3 phương án khác biệt',
    desc: 'So sánh trực quan 3 phong cách lịch trình với dự toán chi phí, ưu/nhược điểm và lý do phù hợp.',
  },
  {
    step: '03',
    icon: 'edit_calendar',
    title: 'Tạo lịch trình chi tiết & tùy chỉnh',
    desc: 'Lịch trình từng ngày theo khung giờ. Chỉnh sửa thủ công miễn phí hoặc nhờ AI thay từng hoạt động.',
  },
  {
    step: '04',
    icon: 'account_balance_wallet',
    title: 'Lưu chuyến đi & chia tiền nhóm',
    desc: 'Quản lý thành viên, checklist hành lý, ghi nhận chi tiêu và tự động tối giản số lần chuyển tiền.',
  },
];

const CORE_CAPABILITIES = [
  {
    icon: 'psychology',
    title: 'AI Travel Planner cá nhân hóa',
    desc: 'Sinh 3 phương án và lịch trình chi tiết có kiểm định địa điểm từ cơ sở dữ liệu TripMate, cảnh báo vượt ngân sách và xung đột khung giờ.',
    href: '/ai-planner',
    cta: 'Trải nghiệm AI Planner',
  },
  {
    icon: 'map',
    title: 'Bản đồ & Tìm kiếm toàn quốc',
    desc: 'Tìm kiếm cả điểm đến nổi bật lẫn bất kỳ địa danh, di tích, nhà hàng, khách sạn nào bằng tiếng Việt có dấu hoặc không dấu.',
    href: '/map',
    cta: 'Mở Bản đồ du lịch',
  },
  {
    icon: 'receipt_long',
    title: 'Ngân sách & Chia tiền nhóm minh bạch',
    desc: 'Chia đều, chia theo số tiền chính xác, theo tỷ lệ phần trăm hoặc phần chia. Thuật toán xác định tự động tối giản công nợ.',
    href: '/split',
    cta: 'Xem Chia tiền nhóm',
  },
  {
    icon: 'hotel',
    title: 'Tìm chỗ ở & Checklist hành lý thông minh',
    desc: 'Chuyển hướng an toàn tới Booking.com, Agoda, Traveloka để xem giá thực tế, lưu mã đặt phòng và đồng bộ checklist chuẩn bị chuyến đi.',
    href: '/stays',
    cta: 'Tìm chỗ ở',
  },
];

const HOME_FAQS = [
  {
    q: 'TripMate AI có miễn phí sử dụng không?',
    a: 'Bạn được miễn phí hoàn toàn các tính năng quản lý chuyến đi, chỉnh sửa lịch trình thủ công, bản đồ, checklist, quản lý ngân sách và chia tiền nhóm. Tài khoản mới có sẵn AI Credits để trải nghiệm lập lịch trình bằng AI.',
  },
  {
    q: 'Nếu AI gặp lỗi kết nối thì có bị trừ Credit không?',
    a: 'Không. Hệ thống chỉ trừ Credit khi tạo lịch trình thành công và tự động hoàn lại toàn bộ Credit vào ví nếu yêu cầu gặp sự cố.',
  },
  {
    q: 'TripMate có trực tiếp đặt phòng khách sạn hay thu tiền phòng không?',
    a: 'Không. TripMate hỗ trợ tìm kiếm và chuyển hướng sang Booking.com, Agoda hoặc Traveloka để bạn kiểm tra giá thực tế, sau đó lưu thông tin và mã đặt phòng vào chuyến đi của mình.',
  },
];

export default function HomePage() {
  const router = useRouter();
  const [heroIdx, setHeroIdx] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const id = setInterval(() => {
      setHeroIdx(prev => (prev + 1) % HERO_BANNER_IMAGES.length);
    }, 6500);
    return () => clearInterval(id);
  }, []);

  function handleHeroSearch(e) {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/explore?q=${encodeURIComponent(q)}` : '/explore');
  }

  const currentHero = HERO_BANNER_IMAGES[heroIdx];

  return (
    <PublicLayout>
      <main className="flex-1 flex flex-col">
        {/* Hero Section with Real Travel Photography */}
        <section className="relative overflow-hidden border-b border-border bg-surface">
          <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-6 flex flex-col gap-5 tm-slide-up">
              <span className="inline-flex items-center gap-1.5 w-fit px-3 py-1 rounded-full bg-secondary text-primary text-xs font-label font-semibold">
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  auto_awesome
                </span>
                <span>Nền tảng du lịch thông minh tích hợp AI</span>
              </span>

              <h1 className="font-headline text-3xl sm:text-4xl lg:text-[44px] font-bold leading-[1.16] tracking-tight text-on-surface">
                Lên kế hoạch thông minh,{' '}
                <span className="text-primary">tận hưởng mọi hành trình</span>
              </h1>

              <p className="text-sm sm:text-base text-on-surface-muted leading-relaxed max-w-xl">
                TripMate AI giúp bạn khám phá điểm đến khắp Việt Nam, nhận 3 phương án lịch trình cá nhân hóa bằng AI, quản lý ngân sách, checklist và chia tiền nhóm minh bạch trên một không gian duy nhất.
              </p>

              {/* Airbnb-inspired Quick Search Pill Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2 rounded-2xl border border-border bg-background/90 shadow-sm focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15 transition-all"
              >
                <div className="flex items-center gap-2.5 flex-1 px-3 py-1.5">
                  <span className="material-symbols-outlined text-[20px] text-primary shrink-0" aria-hidden="true">
                    search
                  </span>
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Bạn muốn đi đâu? (Đà Lạt, Hội An, Phú Quốc...)"
                    aria-label="Tìm kiếm điểm đến du lịch"
                    className="w-full bg-transparent text-sm text-on-surface placeholder:text-on-surface-muted focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-primary text-on-primary hover:bg-primary-hover font-label text-xs font-semibold transition-colors shrink-0 shadow-xs"
                >
                  Khám phá ngay
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-label text-on-surface-muted mr-1">Gợi ý nhanh:</span>
                {QUICK_SEARCH_TAGS.map(tag => (
                  <Link
                    key={tag}
                    href={`/explore?q=${encodeURIComponent(tag)}`}
                    className="px-2.5 py-1 rounded-full border border-border bg-surface text-[11px] font-label text-on-surface-muted hover:border-primary hover:text-primary transition-colors"
                  >
                    {tag}
                  </Link>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/app/ai-planner"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-primary text-on-primary hover:bg-primary-hover font-label text-sm font-semibold shadow-sm transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    auto_awesome
                  </span>
                  <span>Lập lịch trình bằng AI</span>
                </Link>
                <Link
                  href="/map"
                  className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl border border-border bg-surface text-on-surface hover:border-primary hover:text-primary font-label text-sm font-semibold transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    map
                  </span>
                  <span>Mở Bản đồ</span>
                </Link>
              </div>

              <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-xs text-on-surface-muted">
                <span className="inline-flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-primary">check_circle</span>
                  3 phương án AI cá nhân hóa
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-primary">check_circle</span>
                  Chỉnh sửa thủ công miễn phí
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-primary">check_circle</span>
                  Tối giản công nợ nhóm tự động
                </span>
              </div>
            </div>

            <div className="lg:col-span-6 tm-fade-in">
              <div className="relative rounded-2xl overflow-hidden border border-border shadow-lg bg-secondary/40">
                <TravelImage
                  key={currentHero.id}
                  imageUrl={currentHero.url}
                  alt={currentHero.alt}
                  priority
                  hoverZoom={false}
                  aspectClass="aspect-[16/11]"
                >
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-5 text-white flex items-end justify-between gap-3">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-white/80">Điểm đến Việt Nam</p>
                      <p className="font-headline text-base sm:text-lg font-semibold">{currentHero.location}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {HERO_BANNER_IMAGES.map((img, idx) => (
                        <button
                          key={img.id}
                          type="button"
                          onClick={() => setHeroIdx(idx)}
                          aria-label={`Xem ảnh ${img.location}`}
                          className={`h-2 rounded-full transition-all ${
                            idx === heroIdx ? 'w-6 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </TravelImage>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Destinations */}
        <section className="max-w-[1280px] w-full mx-auto px-gutter-md lg:px-gutter-lg py-14 flex flex-col gap-6">
          <RevealSection className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="text-xs font-label uppercase tracking-wider text-primary">Điểm đến nổi bật</span>
              <h2 className="font-headline text-2xl sm:text-3xl font-bold text-on-surface mt-1">
                Khám phá vẻ đẹp khắp ba miền Việt Nam
              </h2>
            </div>
            <Link href="/explore" className="text-sm font-label font-semibold text-primary hover:underline">
              Xem tất cả địa điểm →
            </Link>
          </RevealSection>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURED_DESTINATIONS.map((dest, idx) => (
              <RevealSection key={dest.slug} delayMs={idx * 50}>
                <article className="group rounded-xl border border-border bg-surface overflow-hidden shadow-sm h-full flex flex-col tm-card-hover">
                  <Link href={`/explore?q=${encodeURIComponent(dest.name)}`} className="block">
                    <TravelImage
                      slug={dest.slug}
                      province={dest.province}
                      name={dest.name}
                      aspectClass="aspect-[16/10]"
                    >
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-surface/90 backdrop-blur-sm text-[11px] font-label font-semibold text-primary">
                        {dest.tag}
                      </span>
                    </TravelImage>
                  </Link>
                  <div className="p-4 flex flex-col justify-between gap-3 flex-1">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-headline text-lg font-bold text-on-surface">{dest.name}</h3>
                        <span className="text-xs text-on-surface-muted">{dest.province}</span>
                      </div>
                      <p className="text-xs text-on-surface-muted mt-1.5 leading-relaxed">{dest.summary}</p>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-border text-xs">
                      <Link href={`/explore?q=${encodeURIComponent(dest.name)}`} className="font-label text-primary font-semibold hover:underline">
                        Khám phá địa điểm
                      </Link>
                      <Link
                        href={`/ai-planner?destination=${encodeURIComponent(dest.name)}`}
                        className="px-2.5 py-1 rounded-md bg-secondary text-primary font-label font-semibold hover:bg-primary hover:text-on-primary transition-colors"
                      >
                        Lập lịch AI
                      </Link>
                    </div>
                  </div>
                </article>
              </RevealSection>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section className="bg-surface border-y border-border py-14">
          <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg flex flex-col gap-8">
            <RevealSection className="max-w-2xl">
              <span className="text-xs font-label uppercase tracking-wider text-primary">Quy trình đơn giản</span>
              <h2 className="font-headline text-2xl sm:text-3xl font-bold text-on-surface mt-1">
                Từ ý tưởng đến chuyến đi thực tế trong 4 bước
              </h2>
            </RevealSection>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {WORKFLOW_STEPS.map((s, idx) => (
                <RevealSection key={s.step} delayMs={idx * 60}>
                  <div className="rounded-xl border border-border bg-background p-5 h-full flex flex-col gap-3 tm-card-hover">
                    <div className="flex items-center justify-between">
                      <span className="w-10 h-10 rounded-lg bg-secondary text-primary flex items-center justify-center">
                        <span className="material-symbols-outlined text-[20px]">{s.icon}</span>
                      </span>
                      <span className="tm-num text-xs font-bold text-primary/70">{s.step}</span>
                    </div>
                    <h3 className="font-headline text-base font-bold text-on-surface">{s.title}</h3>
                    <p className="text-xs text-on-surface-muted leading-relaxed">{s.desc}</p>
                  </div>
                </RevealSection>
              ))}
            </div>
          </div>
        </section>

        {/* Core Capabilities */}
        <section className="max-w-[1280px] w-full mx-auto px-gutter-md lg:px-gutter-lg py-14 flex flex-col gap-8">
          <RevealSection className="max-w-2xl">
            <span className="text-xs font-label uppercase tracking-wider text-primary">Hệ sinh thái đầy đủ</span>
            <h2 className="font-headline text-2xl sm:text-3xl font-bold text-on-surface mt-1">
              Mọi công cụ cần thiết trước, trong và sau chuyến đi
            </h2>
          </RevealSection>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {CORE_CAPABILITIES.map((cap, idx) => (
              <RevealSection key={cap.title} delayMs={idx * 60}>
                <div className="rounded-xl border border-border bg-surface p-6 shadow-sm h-full flex flex-col justify-between gap-4 tm-card-hover">
                  <div className="flex items-start gap-4">
                    <span className="w-11 h-11 rounded-xl bg-secondary text-primary flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[22px]">{cap.icon}</span>
                    </span>
                    <div>
                      <h3 className="font-headline text-lg font-bold text-on-surface">{cap.title}</h3>
                      <p className="text-xs sm:text-sm text-on-surface-muted mt-1 leading-relaxed">{cap.desc}</p>
                    </div>
                  </div>
                  <Link href={cap.href} className="text-xs font-label font-semibold text-primary hover:underline w-fit">
                    {cap.cta} →
                  </Link>
                </div>
              </RevealSection>
            ))}
          </div>
        </section>

        {/* Pricing Preview CTA */}
        <section className="max-w-[1280px] w-full mx-auto px-gutter-md lg:px-gutter-lg pb-14">
          <RevealSection>
            <div className="rounded-2xl bg-primary text-on-primary p-8 lg:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-md">
              <div className="max-w-2xl flex flex-col gap-2">
                <span className="text-xs font-label uppercase tracking-wider text-white/80">Minh bạch AI Credits</span>
                <h2 className="font-headline text-2xl sm:text-3xl font-bold">
                  Chỉ dùng AI Credit khi gọi AI — mọi thao tác chỉnh sửa thủ công đều miễn phí
                </h2>
                <p className="text-sm text-white/85">
                  Xem chi tiết mức tiêu hao Credit cho từng tính năng AI, so sánh các gói Credit thử nghiệm (15 / 40 / 100 Credits) và chính sách hoàn Credit tự động khi AI gặp sự cố.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link
                  href="/pricing"
                  className="px-5 py-3 rounded-lg bg-white text-primary font-label text-sm font-semibold hover:bg-secondary transition-colors"
                >
                  Xem Bảng giá & Quyền lợi
                </Link>
                <Link
                  href="/register"
                  className="px-5 py-3 rounded-lg border border-white/40 text-white font-label text-sm font-semibold hover:bg-white/10 transition-colors"
                >
                  Tạo tài khoản miễn phí
                </Link>
              </div>
            </div>
          </RevealSection>
        </section>

        {/* FAQ */}
        <section className="bg-surface border-t border-border py-14">
          <div className="max-w-[960px] mx-auto px-gutter-md lg:px-gutter-lg flex flex-col gap-6">
            <RevealSection className="text-center">
              <span className="text-xs font-label uppercase tracking-wider text-primary">Giải đáp thắc mắc</span>
              <h2 className="font-headline text-2xl font-bold text-on-surface mt-1">Câu hỏi thường gặp</h2>
            </RevealSection>
            <div className="flex flex-col gap-3">
              {HOME_FAQS.map(item => (
                <details key={item.q} className="group rounded-xl border border-border bg-background p-4">
                  <summary className="font-headline text-sm sm:text-base font-semibold text-on-surface cursor-pointer list-none flex items-center justify-between gap-2">
                    <span>{item.q}</span>
                    <span className="material-symbols-outlined text-[18px] text-primary transition-transform group-open:rotate-180">
                      expand_more
                    </span>
                  </summary>
                  <p className="text-xs sm:text-sm text-on-surface-muted mt-2.5 leading-relaxed">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
    </PublicLayout>
  );
}
