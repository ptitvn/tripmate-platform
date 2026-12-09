import { AdaptiveShell } from '@/components/app-shell';
import { ExploreGrid } from '@/components/explore-grid';

export const metadata = { title: 'Khám phá địa điểm' };

export default function ExplorePage() {
  return (
    <AdaptiveShell>
      <div className="explore-banner">
        <p className="eyebrow">BẢN ĐỒ CẢM HỨNG</p>
        <h1>Khám phá Việt Nam</h1>
        <p>Tìm địa điểm theo vùng và sở thích, xem thông tin rồi lưu vào bộ sưu tập.</p>
      </div>
      <ExploreGrid />
    </AdaptiveShell>
  );
}
