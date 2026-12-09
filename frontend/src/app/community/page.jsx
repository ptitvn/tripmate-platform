import { AdaptiveShell } from '@/components/app-shell';
import { Globe } from 'lucide-react';

export default function Page() {
  return (
    <AdaptiveShell>
      <div className="explore-banner">
        <p className="eyebrow">TUẦN 12 · CỘNG ĐỒNG</p>
        <h1>Hành trình từ mọi người</h1>
        <p>Khám phá kế hoạch du lịch được chia sẻ công khai.</p>
      </div>
      <div className="empty-state">
        <span className="round-icon"><Globe /></span>
        <h2>Chưa có lịch trình công khai</h2>
        <p className="muted">Module chia sẻ, review và kiểm duyệt được phát triển tuần 12. Không có nội dung đánh giá giả.</p>
      </div>
    </AdaptiveShell>
  );
}
