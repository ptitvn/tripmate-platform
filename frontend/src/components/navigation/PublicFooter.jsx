import Link from 'next/link';
import { PUBLIC_FOOTER_LINKS } from '@/config/navigation';

export default function PublicFooter() {
  return (
    <footer className="no-print bg-[#0B253B] text-white/85 mt-auto">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 py-16 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5 flex flex-col gap-4">
          <Link href="/" className="flex items-center gap-3 w-fit group">
            <span className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 text-white flex items-center justify-center group-hover:bg-[#007F7B] transition-colors">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                explore
              </span>
            </span>
            <span className="font-headline text-xl font-bold tracking-tight text-white">
              TripMate <span className="text-[#007F7B]">AI</span>
            </span>
          </Link>
          <p className="text-sm text-white/70 max-w-sm leading-relaxed">
            Đi xa hơn. Trải nghiệm nhiều hơn. Nền tảng lập lịch trình du lịch cá nhân hóa bằng AI, khám phá Việt Nam và quản lý chuyến đi nhóm minh bạch.
          </p>
        </div>

        <div className="md:col-span-3 flex flex-col gap-3">
          <h2 className="font-label text-xs font-semibold uppercase tracking-[0.14em] text-[#007F7B]">
            Sản phẩm
          </h2>
          <ul className="flex flex-col gap-2.5 text-sm text-white/75">
            {PUBLIC_FOOTER_LINKS.product.map(item => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-white transition-colors">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2 flex flex-col gap-3">
          <h2 className="font-label text-xs font-semibold uppercase tracking-[0.14em] text-[#007F7B]">
            Hỗ trợ
          </h2>
          <ul className="flex flex-col gap-2.5 text-sm text-white/75">
            {PUBLIC_FOOTER_LINKS.company.map(item => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-white transition-colors">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2 flex flex-col gap-3">
          <h2 className="font-label text-xs font-semibold uppercase tracking-[0.14em] text-[#007F7B]">
            Pháp lý
          </h2>
          <ul className="flex flex-col gap-2.5 text-sm text-white/75">
            {PUBLIC_FOOTER_LINKS.legal.map(item => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-white transition-colors">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/60">
          <span>© 2026 TripMate AI. Bảo lưu mọi quyền.</span>
          <span>Thiết kế cho hành trình khám phá Việt Nam</span>
        </div>
      </div>
    </footer>
  );
}
