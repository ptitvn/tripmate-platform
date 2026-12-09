'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { LayoutDashboard } from 'lucide-react';
import { Brand } from './brand';
import { api } from '@/lib/api';

export function PublicNav() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    let active = true;
    api('/auth/me')
      .then(u => {
        if (active) setUser(u);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <header className="public-nav">
      <div className="container nav-inner">
        <Brand />
        <nav aria-label="Điều hướng công khai">
          <Link href="/explore">Khám phá</Link>
          <Link href="/stays">Chỗ ở</Link>
          <Link href="/community">Cộng đồng</Link>
          <Link href="/pricing">Bảng giá</Link>
        </nav>
        <div className="nav-actions">
          {user ? (
            <Link href="/dashboard" className="button primary">
              <LayoutDashboard size={17} /> Không gian của {user.name}
            </Link>
          ) : (
            <>
              <Link href="/login" className="button ghost">Đăng nhập</Link>
              <Link href="/register" className="button primary">Bắt đầu</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="public-footer">
      <div className="container footer-inner">
        <Brand />
        <p>Khám phá theo cách của bạn. Lập kế hoạch cùng những người bạn yêu quý.</p>
        <Link href="/explore">Khám phá Việt Nam</Link>
        <small>© TripMate • Bản phát triển</small>
      </div>
    </footer>
  );
}
