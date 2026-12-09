'use client';
import { useUser } from '@/components/app-shell';
import { Planned } from '@/components/ui';

export default function Page() {
  const user = useUser();
  if (user?.role !== 'ADMIN') {
    return (
      <div className="panel">
        <h1>Không có quyền truy cập</h1>
        <p>Module quản trị dành cho tài khoản ADMIN.</p>
      </div>
    );
  }
  return (
    <Planned
      title="Quản trị hệ thống"
      description="Quản lý địa điểm và kiểm duyệt."
      week={14}
      items={['Quản lý địa điểm và nguồn ảnh', 'Kiểm duyệt review', 'Quản lý tài khoản và audit log']}
    />
  );
}
