import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="auth-loading">
      <h1>Không tìm thấy trang</h1>
      <p>Địa chỉ bạn truy cập không tồn tại.</p>
      <Link href="/" className="button primary">Về trang chủ</Link>
    </main>
  );
}
