import PublicHeader from '@/components/navigation/PublicHeader';
import PublicFooter from '@/components/navigation/PublicFooter';

export default function PublicLayout({ children, hideFooter = false }) {
  return (
    <div className="bg-background text-on-background font-body antialiased min-h-screen flex flex-col">
      <PublicHeader />
      <div className="flex-1 flex flex-col min-w-0">{children}</div>
      {!hideFooter && <PublicFooter />}
    </div>
  );
}
