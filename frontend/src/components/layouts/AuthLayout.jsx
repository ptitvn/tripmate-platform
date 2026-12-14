import Link from 'next/link';

export default function AuthLayout({ children }) {
  return (
    <div className="bg-background text-on-background font-body antialiased min-h-screen flex flex-col">
      <header className="no-print h-16 bg-surface border-b border-border px-gutter-md lg:px-gutter-lg flex items-center justify-between shrink-0">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-md bg-primary text-on-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              explore
            </span>
          </span>
          <span className="font-headline text-title-md text-on-surface">TripMate AI</span>
        </Link>
        <Link href="/" className="font-label text-label-md text-primary hover:underline">
          ← Về trang chủ
        </Link>
      </header>
      <div className="flex-1 flex flex-col min-w-0">{children}</div>
    </div>
  );
}
