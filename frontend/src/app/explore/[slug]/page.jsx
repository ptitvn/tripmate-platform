import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, Clock, MapPin, Ticket, Info } from 'lucide-react';
import places from '@/data/places.json';
import { AdaptiveShell } from '@/components/app-shell';
import { FavoriteButton } from '@/components/favorite-button';
import { GoogleMap } from '@/components/google-map';

export function generateStaticParams() {
  return places.map(p => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = places.find(x => x.slug === slug);
  return { title: p?.name || 'Địa điểm', description: p?.description };
}

export default async function PlacePage({ params }) {
  const { slug } = await params;
  const p = places.find(x => x.slug === slug);
  if (!p) notFound();
  return (
    <AdaptiveShell>
      <Link href="/explore" className="text-link">
        <ArrowLeft size={18} /> Tất cả địa điểm
      </Link>
      <div className="detail-cover">
        <Image src={p.image} alt={`Minh họa ${p.name}`} fill sizes="100vw" priority />
        <span className="image-label">Ảnh minh họa, không phải ảnh thực tế</span>
      </div>
      <div className="detail-grid">
        <article>
          <p className="eyebrow">
            <MapPin size={16} />
            {p.city} · {p.category}
          </p>
          <h1>{p.name}</h1>
          <p className="lead">{p.description}</p>
          <section className="panel">
            <h2>Trước khi khởi hành</h2>
            <div className="info-line">
              <Clock />
              <div>
                <strong>Giờ mở cửa</strong>
                <p>Chưa xác minh</p>
              </div>
            </div>
            <div className="info-line">
              <Ticket />
              <div>
                <strong>Giá vé</strong>
                <p>Chưa xác minh</p>
              </div>
            </div>
            <div className="info-line">
              <Info />
              <div>
                <strong>Lưu ý</strong>
                <p>{p.visitNote}</p>
              </div>
            </div>
            <a href={p.sourceUrl} className="text-link" target="_blank" rel="noreferrer">
              Tham khảo cổng thông tin du lịch <ArrowUpRight size={16} />
            </a>
          </section>
          <section className="panel place-map-panel">
            <h2>Vị trí trên bản đồ</h2>
            <GoogleMap destination={`${p.name}, ${p.city}`} />
          </section>
        </article>
        <aside className="panel sticky-panel">
          <h3>Lên kế hoạch ghé thăm</h3>
          <p className="muted">Lưu địa điểm hoặc tạo chuyến đi từ điểm đến này.</p>
          <FavoriteButton slug={p.slug} />
          <Link className="button secondary full" href={`/trips/new?destination=${encodeURIComponent(`${p.name}, ${p.city}`)}`}>
            <MapPin size={18} /> Tạo chuyến đi đến đây
          </Link>
          <Link className="button secondary full" href={`/stays?destination=${encodeURIComponent(p.city)}`}>
            Tìm chỗ ở gần điểm đến
          </Link>
          <Link className="button ghost full" href="/trips">
            Chuyến đi của tôi
          </Link>
          <p className="micro">Sau khi tạo chuyến đi, bạn có thể thêm hoạt động chi tiết từng ngày và đặt phòng qua nền tảng bên ngoài.</p>
        </aside>
      </div>
    </AdaptiveShell>
  );
}
