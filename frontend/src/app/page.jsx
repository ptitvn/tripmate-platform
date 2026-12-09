import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, CalendarDays, Compass, Wallet, Users, Sparkles, MapPin } from 'lucide-react';
import { PublicNav, Footer } from '@/components/public-nav';
import { PlaceCard } from '@/components/place-card';
import places from '@/data/places.json';

export default function Home() {
  return (
    <div className="public-page-shell">
      <PublicNav />
      <main className="container">
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow"><Compass size={16} /> HÀNH TRÌNH CỦA RIÊNG BẠN</p>
            <h1>Đi đâu cũng được.<br /><span>Miễn là đi cùng nhau.</span></h1>
            <p>
              Khám phá những điểm đến mới, sắp xếp lịch trình từng ngày, quản lý checklist và chia chi phí nhóm minh bạch trong một không gian duy nhất.
            </p>
            <div className="hero-actions">
              <Link href="/register" className="button primary large">Tạo chuyến đi <ArrowRight size={18} /></Link>
              <Link href="/explore" className="button secondary large">Khám phá địa điểm</Link>
              <Link href="/stays" className="button secondary large">Tìm chỗ ở</Link>
            </div>
            <p className="micro">Bắt đầu miễn phí. Tìm chỗ ở qua các nền tảng đặt phòng bên ngoài.</p>
          </div>
          <div className="hero-visual">
            <Image
              src="/illustrations/mountain.svg"
              alt="Minh họa cảnh núi và thung lũng"
              fill
              priority
              sizes="(max-width: 900px) 100vw, 50vw"
            />
            <div className="visual-caption">
              <MapPin size={18} />
              <div>
                <strong>Việt Nam, theo cách của bạn</strong>
                <small>Minh họa phong cảnh • TripMate</small>
              </div>
            </div>
            <div className="floating-card">
              <span className="round-icon"><CalendarDays /></span>
              <div>
                <strong>Chuyến đi tiếp theo</strong>
                <small>Lên kế hoạch, lưu lại, cùng trải nghiệm</small>
              </div>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">CẢM HỨNG DU LỊCH</p>
              <h2>Nơi bạn muốn đến</h2>
              <p className="muted">Khám phá những địa điểm mẫu và bắt đầu lập kế hoạch.</p>
            </div>
            <Link href="/explore" className="text-link">Tất cả địa điểm <ArrowRight size={17} /></Link>
          </div>
          <div className="cards-grid">
            {places.slice(0, 3).map(p => (
              <PlaceCard key={p.slug} place={p} />
            ))}
          </div>
        </section>

        <section className="section feature-section">
          <p className="eyebrow">MỘT KHÔNG GIAN CHO CẢ CHUYẾN ĐI</p>
          <h2>Nhẹ nhàng từ lúc lên kế hoạch</h2>
          <div className="feature-grid">
            {[
              { i: Compass, t: 'Khám phá', d: 'Tìm địa điểm, lưu yêu thích và mở nhanh chỉ đường Google Maps.' },
              { i: CalendarDays, t: 'Lịch trình & Checklist', d: 'Sắp xếp hoạt động từng ngày, theo dõi checklist chuẩn bị và in PDF.' },
              { i: Users, t: 'Thành viên & Sao lưu', d: 'Quản lý thành viên chuyến đi và xuất/nhập bản sao JSON tiện lợi.' },
              { i: Wallet, t: 'Chi phí & Chia tiền', d: 'Ghi nhận khoản chi VND nguyên, tự động tính số dư và gợi ý trả nợ.' },
              { i: Sparkles, t: 'AI Travel Planner', d: 'Gợi ý lịch trình nháp bằng AI hoặc bộ tạo mẫu miễn phí không cần key.' },
            ].map(x => (
              <div key={x.t} className="feature">
                <span className="round-icon"><x.i size={23} /></span>
                <h3>{x.t}</h3>
                <p>{x.d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="cta-band">
          <div>
            <h2>Sẵn sàng cho chuyến đi mới?</h2>
            <p>Khám phá miễn phí, tạo tài khoản khi muốn lưu kế hoạch.</p>
          </div>
          <Link href="/register" className="button light">Bắt đầu ngay <ArrowRight size={18} /></Link>
        </section>
      </main>
      <Footer />
    </div>
  );
}
