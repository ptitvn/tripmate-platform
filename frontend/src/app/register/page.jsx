import Image from 'next/image';
import { Brand } from '@/components/brand';
import { AuthForm } from '@/components/auth-form';

export const metadata = { title: 'Bắt đầu hành trình mới' };

export default function Page() {
  return (
    <main className="auth-layout">
      <div className="auth-side">
        <Brand />
        <div className="auth-content">
          <p className="eyebrow">TRIPMATE ACCOUNT</p>
          <h1>Bắt đầu hành trình mới</h1>
          <p className="muted">Tạo tài khoản để lưu địa điểm và chuyến đi của bạn.</p>
          <AuthForm register={true} />
        </div>
        <small className="micro">TripMate · Website du lịch tự túc</small>
      </div>
      <div className="auth-art">
        <Image src="/illustrations/beach.svg" alt="Minh họa phong cảnh biển" fill sizes="50vw" />
        <div>
          <h2>Hành trình đẹp nhất<br />là hành trình của bạn.</h2>
          <p>Khám phá. Lên kế hoạch. Đi cùng nhau.</p>
        </div>
      </div>
    </main>
  );
}
