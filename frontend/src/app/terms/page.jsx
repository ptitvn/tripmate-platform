import PublicLayout from '@/components/layouts/PublicLayout';
import Link from 'next/link';

export const metadata = {
  title: 'Điều khoản sử dụng',
  description: 'Các điều khoản sử dụng nền tảng lập lịch trình du lịch thông minh TripMate AI.',
};

export default function TermsPage() {
  return (
    <PublicLayout>
      <main className="flex-1 max-w-4xl mx-auto px-5 sm:px-8 py-12 sm:py-16 flex flex-col gap-8">
        <div role="note" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs sm:text-sm text-amber-950 leading-relaxed">
          <strong>Lưu ý minh bạch (Bản nháp kỹ thuật):</strong> Điều khoản này phản ánh phạm vi vận hành thực tế của TripMate AI. Đây <strong>không phải tư vấn pháp lý</strong>; cần được đơn vị vận hành và luật sư thẩm định trước khi triển khai thương mại công khai.
        </div>

        <header className="flex flex-col gap-2">
          <p className="font-label text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            Cập nhật lần cuối: Tháng 12/2026 · Phiên bản 2026-12
          </p>
          <h1 className="font-headline text-3xl sm:text-4xl font-extrabold text-on-surface tracking-tight">
            Điều khoản sử dụng
          </h1>
          <p className="text-sm sm:text-base text-on-surface-muted leading-relaxed">
            Khi đăng ký hoặc sử dụng TripMate AI, bạn đồng ý tuân thủ các nguyên tắc sử dụng an toàn và minh bạch dưới đây.
          </p>
        </header>

        <section className="flex flex-col gap-6 text-sm text-on-surface leading-relaxed">
          <article className="rounded-2xl border border-border bg-surface p-6 flex flex-col gap-3">
            <h2 className="font-headline text-lg font-bold">1. Tài khoản và bảo mật</h2>
            <ul className="list-disc pl-5 flex flex-col gap-1.5 text-on-surface-muted">
              <li>Bạn cần cung cấp địa chỉ email hợp lệ và chịu trách nhiệm bảo mật thông tin đăng nhập của mình.</li>
              <li>Mật khẩu phải dài tối thiểu 10 ký tự (tối đa 72 byte UTF-8) và không trùng email hoặc mật khẩu phổ biến dễ đoán.</li>
              <li>Đăng nhập sai liên tiếp nhiều lần sẽ tạm khóa tài khoản 15 phút để bảo vệ bạn khỏi tấn công dò mật khẩu.</li>
              <li>Tài khoản đăng ký bằng email cần xác minh email trước khi sử dụng hạn mức AI Credits miễn phí (khi bật kiểm tra trên máy chủ).</li>
            </ul>
          </article>

          <article className="rounded-2xl border border-border bg-surface p-6 flex flex-col gap-3">
            <h2 className="font-headline text-lg font-bold">2. Gợi ý từ AI và dự toán chi phí</h2>
            <p className="text-on-surface-muted">
              Các lịch trình, giờ mở cửa, địa điểm và dự toán ngân sách do AI tạo ra chỉ mang tính chất <strong className="text-on-surface">tham khảo</strong>. Bạn cần tự kiểm tra lại giá vé, tình trạng hoạt động và an toàn di chuyển thực tế trước chuyến đi.
            </p>
          </article>

          <article className="rounded-2xl border border-border bg-surface p-6 flex flex-col gap-3">
            <h2 className="font-headline text-lg font-bold">3. Chia tiền nhóm &amp; AI Credits</h2>
            <p className="text-on-surface-muted">
              Tính năng quản lý ngân sách và chia tiền nhóm hỗ trợ ghi chép và tính toán công nợ giữa các thành viên; TripMate AI không trực tiếp giữ tiền hoặc thực hiện chuyển khoản hộ người dùng. Thanh toán mua thêm AI Credits hiện ở trạng thái thử nghiệm / tạm tắt trên môi trường sản xuất cho tới khi có thông báo chính thức.
            </p>
          </article>

          <article className="rounded-2xl border border-border bg-surface p-6 flex flex-col gap-3">
            <h2 className="font-headline text-lg font-bold">4. Nội dung cộng đồng &amp; hành vi bị cấm</h2>
            <p className="text-on-surface-muted">
              Không đăng tải nội dung vi phạm pháp luật, lừa đảo, spam, phát tán mã độc, hoặc cố tình khai thác/quá tải hệ thống API và AI. Quản trị viên có quyền ẩn nội dung vi phạm hoặc tạm khóa tài khoản gây ảnh hưởng tới người dùng khác.
            </p>
          </article>

          <article className="rounded-2xl border border-border bg-surface p-6 flex flex-col gap-3">
            <h2 className="font-headline text-lg font-bold">5. Xóa tài khoản &amp; thay đổi điều khoản</h2>
            <p className="text-on-surface-muted">
              Bạn có thể tự xuất dữ liệu cá nhân (JSON) hoặc xóa/ẩn danh hóa tài khoản trong phần Cài đặt bất cứ lúc nào. Khi cập nhật điều khoản quan trọng, chúng tôi sẽ cập nhật số phiên bản và thông báo trên nền tảng.
            </p>
          </article>
        </section>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link href="/privacy" className="px-4 py-2 rounded-full border border-border text-sm font-label font-semibold text-on-surface hover:border-primary hover:text-primary transition-colors">
            Xem Chính sách bảo mật
          </Link>
          <Link href="/register" className="px-4 py-2 rounded-full bg-primary text-on-primary text-sm font-label font-semibold hover:bg-primary-hover transition-colors">
            Quay lại đăng ký
          </Link>
        </div>
      </main>
    </PublicLayout>
  );
}
