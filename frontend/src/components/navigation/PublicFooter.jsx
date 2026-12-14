import Link from 'next/link';
import { PUBLIC_FOOTER_LINKS } from '@/config/navigation';

export default function PublicFooter() {
  return (
    <footer className="no-print bg-surface border-t border-border mt-auto">
      <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-gutter-xl grid grid-cols-1 md:grid-cols-12 gap-gutter-xl">
        <div className="md:col-span-5 flex flex-col gap-3">
          <Link href="/" className="flex items-center gap-2.5 w-fit">
            <span className="w-8 h-8 rounded-md bg-primary text-on-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                explore
              </span>
            </span>
            <span className="font-headline text-title-md text-on-surface">TripMate AI</span>
          </Link>
          <p className="font-body text-body-md text-on-surface-muted max-w-sm">
            Lên kế hoạch thông minh – Tận hưởng mọi hành trình. Khám phá điểm đến, lập lịch trình AI, tìm chỗ ở và chia tiền nhóm minh bạch.
          </p>
        </div>

        <div className="md:col-span-3 flex flex-col gap-2.5">
          <h2 className="font-label text-label-md uppercase tracking-wider text-on-surface">Sản phẩm</h2>
          <ul className="flex flex-col gap-2 font-body text-body-md text-on-surface-muted">
            {PUBLIC_FOOTER_LINKS.product.map(item => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-primary transition-colors duration-state-change">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2 flex flex-col gap-2.5">
          <h2 className="font-label text-label-md uppercase tracking-wider text-on-surface">Hỗ trợ</h2>
          <ul className="flex flex-col gap-2 font-body text-body-md text-on-surface-muted">
            {PUBLIC_FOOTER_LINKS.company.map(item => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-primary transition-colors duration-state-change">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2 flex flex-col gap-2.5">
          <h2 className="font-label text-label-md uppercase tracking-wider text-on-surface">Pháp lý</h2>
          <ul className="flex flex-col gap-2 font-body text-body-md text-on-surface-muted">
            {PUBLIC_FOOTER_LINKS.legal.map(item => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-primary transition-colors duration-state-change">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-gutter-md flex flex-col sm:flex-row items-center justify-between gap-2 font-body text-label-md text-on-surface-muted">
          <span>© 2026 TripMate AI. Bảo lưu mọi quyền.</span>
          <span>Nền tảng lập kế hoạch du lịch cho người Việt</span>
        </div>
      </div>
    </footer>
  );
}
