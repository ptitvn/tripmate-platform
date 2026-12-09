import { PageHeading } from '@/components/ui';
import { TripForm } from '@/components/trip-form';

export default async function Page({ searchParams }) {
  const { destination } = await searchParams;
  return (
    <>
      <PageHeading
        title="Tạo chuyến đi"
        description="Chọn điểm đến trên bản đồ và nhập thông tin để bắt đầu lập kế hoạch."
      />
      <TripForm initialDestination={typeof destination === 'string' ? destination.slice(0, 120) : ''} />
    </>
  );
}
