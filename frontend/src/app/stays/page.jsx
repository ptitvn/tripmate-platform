import { AdaptiveShell } from '@/components/app-shell';
import { StaySearchForm } from '@/components/stay-search';

export const metadata = {
  title: 'Tìm chỗ ở',
  description: 'Tìm chỗ ở cho chuyến đi và chuyển đến website đặt phòng.',
};

export default async function Page({ searchParams }) {
  const q = await searchParams;
  return (
    <AdaptiveShell>
      <div className="explore-banner">
        <p className="eyebrow">STAY FINDER</p>
        <h1>Tìm chỗ ở cho hành trình</h1>
        <p>Tìm phòng từ nền tảng đặt phòng bên ngoài. Giữ kế hoạch của bạn ở TripMate.</p>
      </div>
      <StaySearchForm initialDestination={typeof q.destination === 'string' ? q.destination.slice(0, 120) : ''} />
    </AdaptiveShell>
  );
}
