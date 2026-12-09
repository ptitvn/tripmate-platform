import { Planned } from '@/components/ui';

export default function Page() {
  return (
    <Planned
      title="Cài đặt tài khoản"
      description="Module phát triển theo kế hoạch 15 tuần."
      week={3}
      items={['Cập nhật hồ sơ', 'Đổi mật khẩu', 'Khôi phục mật khẩu và bảo mật']}
    />
  );
}
