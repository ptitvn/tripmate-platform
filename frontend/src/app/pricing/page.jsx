import Link from 'next/link';
import { AdaptiveShell } from '@/components/app-shell';
import { Check } from 'lucide-react';

export default function Page() {
  return (
    <AdaptiveShell>
      <div className="center pricing-heading">
        <p className="eyebrow">ĐI NHIỀU HƠN, LO ÍT HƠN</p>
        <h1>Chọn cách bạn muốn khám phá</h1>
        <p className="muted">Bản phát triển miễn phí. Trip Pass chỉ là gói dự kiến, chưa mở bán.</p>
      </div>
      <div className="pricing-grid">
        {[
          {
            t: 'Free',
            p: '0đ',
            items: ['Khám phá địa điểm', 'Lưu yêu thích', 'Quản lý chuyến đi, chi phí & chia tiền'],
            paid: false,
          },
          {
            t: 'Trip Pass',
            p: '29.000đ',
            items: ['AI gợi ý nâng cao (dự kiến)', 'Xuất lịch trình (dự kiến)', 'Tính năng nâng cao theo chuyến (dự kiến)'],
            paid: true,
          },
        ].map(x => (
          <div className="panel price-card" key={x.t}>
            <span className="tag">{x.paid ? 'Dự kiến · tuần 13' : 'Miễn phí'}</span>
            <h2>{x.t}</h2>
            <h1>
              {x.p}
              <small>{x.paid ? ' / chuyến' : ''}</small>
            </h1>
            {x.items.map(y => (
              <p className="info-line" key={y}>
                <Check size={18} />
                {y}
              </p>
            ))}
            {x.paid ? (
              <p className="notice">Chưa hỗ trợ thanh toán thật.</p>
            ) : (
              <Link href="/trips" className="button primary full">
                Sử dụng ngay
              </Link>
            )}
          </div>
        ))}
      </div>
    </AdaptiveShell>
  );
}
