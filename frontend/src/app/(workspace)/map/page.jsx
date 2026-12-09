import { PageHeading } from '@/components/ui';
import { MapExplorer } from '@/components/google-map';

export default function Page() {
  return (
    <>
      <PageHeading
        title="Bản đồ du lịch"
        description="Tìm địa điểm, xem đường đi và tạo chuyến đi ngay trong TripMate."
      />
      <MapExplorer />
    </>
  );
}
