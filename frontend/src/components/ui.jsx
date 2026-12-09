import Link from 'next/link';
import { ArrowRight, Compass, Construction } from 'lucide-react';

export function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        <p className="muted">{description}</p>
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="empty-state">
      <div className="round-icon"><Compass /></div>
      <h3>{title}</h3>
      <p className="muted">{description}</p>
      {action}
    </div>
  );
}

export function Planned({ title, description, week, items }) {
  return (
    <>
      <PageHeading eyebrow={`ROADMAP · TUẦN ${week}`} title={title} description={description} />
      <section className="panel planned">
        <div className="round-icon"><Construction /></div>
        <span className="tag">Chưa triển khai nghiệp vụ</span>
        <h2>Khung chức năng đã sẵn sàng</h2>
        <p className="muted">
          Các chức năng bên dưới sẽ được phát triển theo kế hoạch Excel. Trang này không tạo dữ liệu giả hoặc giao dịch thật.
        </p>
        <div className="plan-items">
          {items.map(i => (
            <div key={i}>
              <ArrowRight size={16} />
              {i}
            </div>
          ))}
        </div>
        <Link href="/dashboard" className="button secondary">Về tổng quan</Link>
      </section>
    </>
  );
}
