import PublicHeader from '@/components/navigation/PublicHeader';
import PublicFooter from '@/components/navigation/PublicFooter';

export default function PublicLayout({ children, hideFooter = false, transparentHero = false }) {
  return (
    <div className="bg-[#F5FAFB] text-[#102F43] font-body antialiased min-h-screen flex flex-col">
      <PublicHeader transparentOverHero={transparentHero} />
      <div className="flex-1 flex flex-col min-w-0">{children}</div>
      {!hideFooter && <PublicFooter />}
    </div>
  );
}
