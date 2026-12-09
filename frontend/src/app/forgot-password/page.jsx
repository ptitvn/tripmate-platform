import Link from 'next/link';
import { PublicNav, Footer } from '@/components/public-nav';

export default function Page() {
  return (
    <div className="public-page-shell">
      <PublicNav />
      <main className="container section">
        <div className="panel narrow">
          <p className="eyebrow">TUẦN 3</p>
          <h1>Khôi phục mật khẩu</h1>
          <p className="muted">Chức năng gửi email và token đặt lại mật khẩu chưa được triển khai trong bản khung.</p>
          <Link className="button secondary" href="/login">Quay lại đăng nhập</Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
