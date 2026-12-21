import PublicLayout from '@/components/layouts/PublicLayout';
import Link from 'next/link';

export const metadata = {
  title: 'Chính sách bảo mật',
  description: 'Thông tin về cách TripMate AI thu thập, sử dụng, bảo vệ và cho phép bạn kiểm soát dữ liệu cá nhân.',
};

export default function PrivacyPage() {
  return (
    <PublicLayout>
      <main className="flex-1 max-w-4xl mx-auto px-5 sm:px-8 py-12 sm:py-16 flex flex-col gap-8">
        <div role="note" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs sm:text-sm text-amber-950 leading-relaxed">
          <strong>Lưu ý minh bạch (Bản nháp kỹ thuật):</strong> Tài liệu này mô tả trung thực luồng dữ liệu kỹ thuật hiện có của TripMate AI để hỗ trợ người dùng hiểu quyền kiểm soát của mình. Đây <strong>không phải tư vấn pháp lý</strong> và cần được chủ sở hữu/luật sư rà soát trước khi phát hành thương mại chính thức.
        </div>

        <header className="flex flex-col gap-2">
          <p className="font-label text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            Cập nhật lần cuối: Tháng 12/2026 · Phiên bản 2026-12
          </p>
          <h1 className="font-headline text-3xl sm:text-4xl font-extrabold text-on-surface tracking-tight">
            Chính sách bảo mật
          </h1>
          <p className="text-sm sm:text-base text-on-surface-muted leading-relaxed">
            TripMate AI tôn trọng quyền riêng tư của bạn. Chúng tôi chỉ thu thập dữ liệu cần thiết để vận hành lập lịch trình du lịch AI, quản lý chuyến đi nhóm và bảo mật tài khoản.
          </p>
        </header>

        <section className="flex flex-col gap-6 text-sm text-on-surface leading-relaxed">
          <article className="rounded-2xl border border-border bg-surface p-6 flex flex-col gap-3">
            <h2 className="font-headline text-lg font-bold">1. Dữ liệu chúng tôi thu thập</h2>
            <ul className="list-disc pl-5 flex flex-col gap-1.5 text-on-surface-muted">
              <li><strong className="text-on-surface">Thông tin tài khoản:</strong> Họ tên, địa chỉ email, mật khẩu đã băm bằng BCrypt (hoặc mã định danh Google OAuth nếu bạn chọn đăng nhập Google), trạng thái xác minh email, thời điểm đồng ý điều khoản.</li>
              <li><strong className="text-on-surface">Hồ sơ &amp; tùy chọn:</strong> Thành phố, giới thiệu ngắn, ngôn ngữ, tiền tệ, sở thích du lịch (khi bạn tự nguyện cung cấp).</li>
              <li><strong className="text-on-surface">Dữ liệu chuyến đi:</strong> Điểm đến, ngày đi/về, ngân sách, hoạt động lịch trình, khoản chi, chia tiền nhóm, checklist và chỗ ở bạn tạo.</li>
              <li><strong className="text-on-surface">Dữ liệu bảo mật kỹ thuật:</strong> Cookie phiên đăng nhập (`JSESSIONID`), mã chống CSRF, bộ đếm giới hạn tần suất (email được băm SHA-256 trong khóa giới hạn), mã theo dõi yêu cầu (`X-Request-Id`).</li>
            </ul>
          </article>

          <article className="rounded-2xl border border-border bg-surface p-6 flex flex-col gap-3">
            <h2 className="font-headline text-lg font-bold">2. Tích hợp AI (Google Gemini) &amp; dịch vụ bên thứ ba</h2>
            <p className="text-on-surface-muted">
              Khi bạn sử dụng AI Travel Planner hoặc Trợ lý AI, nội dung câu hỏi và ngữ cảnh chuyến đi cần thiết sẽ được gửi tới <strong className="text-on-surface">Google Gemini Developer API</strong> để sinh gợi ý lịch trình. Chúng tôi không gửi mật khẩu hay token đăng nhập cho mô hình AI. Vui lòng không nhập thông tin nhạy cảm (số thẻ ngân hàng, mật khẩu, CCCD) vào khung chat AI.
            </p>
            <p className="text-on-surface-muted">
              Các liên kết đặt chỗ ở (Booking, Agoda, Traveloka...) chuyển hướng sang nền tảng bên thứ ba theo chính sách bảo mật riêng của họ.
            </p>
          </article>

          <article className="rounded-2xl border border-border bg-surface p-6 flex flex-col gap-3">
            <h2 className="font-headline text-lg font-bold">3. Phân tích lưu lượng (Analytics &amp; Consent)</h2>
            <p className="text-on-surface-muted">
              TripMate AI mặc định <strong className="text-on-surface">tắt</strong> công cụ phân tích bên thứ ba (Google Analytics 4 và Vercel Web Analytics) cho đến khi bạn chủ động bật đồng ý trong trang <Link href="/app/settings" className="text-primary hover:underline font-semibold">Cài đặt tài khoản → Thông báo &amp; Riêng tư</Link>. Các sự kiện kỹ thuật không chứa email, tên, số điện thoại hay nội dung lịch trình cá nhân.
            </p>
          </article>

          <article className="rounded-2xl border border-border bg-surface p-6 flex flex-col gap-3">
            <h2 className="font-headline text-lg font-bold">4. Quyền của bạn (Xuất dữ liệu &amp; Xóa tài khoản)</h2>
            <ul className="list-disc pl-5 flex flex-col gap-1.5 text-on-surface-muted">
              <li><strong className="text-on-surface">Xem và chỉnh sửa:</strong> Cập nhật hồ sơ và sở thích bất kỳ lúc nào tại Cài đặt tài khoản.</li>
              <li><strong className="text-on-surface">Xuất dữ liệu JSON:</strong> Tải bản sao dữ liệu cá nhân (hồ sơ, địa điểm yêu thích, chuyến đi, lịch sử AI Credit — không bao gồm mật khẩu/token) trực tiếp trong mục Cài đặt → Bảo mật.</li>
              <li><strong className="text-on-surface">Xóa / Ẩn danh hóa tài khoản:</strong> Bạn có thể tự xóa tài khoản (yêu cầu xác nhận lại mật khẩu hoặc cụm xác nhận với tài khoản Google). Để bảo toàn tính toàn vẹn cho công nợ nhóm, hệ thống yêu cầu chuyển/xóa thành viên khỏi các chuyến đi chung bạn đang làm chủ trước khi ẩn danh hóa tài khoản.</li>
            </ul>
          </article>
        </section>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link href="/terms" className="px-4 py-2 rounded-full border border-border text-sm font-label font-semibold text-on-surface hover:border-primary hover:text-primary transition-colors">
            Xem Điều khoản sử dụng
          </Link>
          <Link href="/contact" className="px-4 py-2 rounded-full bg-primary text-on-primary text-sm font-label font-semibold hover:bg-primary-hover transition-colors">
            Liên hệ hỗ trợ
          </Link>
        </div>
      </main>
    </PublicLayout>
  );
}
