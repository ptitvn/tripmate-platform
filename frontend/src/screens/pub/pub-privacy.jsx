
export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"pub-privacy"}>
<main className={"flex-1 max-w-[880px] w-full mx-auto px-gutter-md lg:px-gutter-lg py-12 flex flex-col gap-6"}>
  <div className={"bg-warning-container border border-warning/40 rounded-xl p-4 flex items-start gap-3 text-on-warning-container"}>
    <span className={"material-symbols-outlined text-[20px] shrink-0 mt-0.5"} aria-hidden={"true"}>
      {"edit_document"}
    </span>
    <p className={"font-body text-body-md"}>
      <strong>
        {"Bản nháp tham khảo:"}
      </strong>
      {" Chính sách bảo mật dưới đây là nội dung mẫu phục vụ thiết kế và cần được đội ngũ pháp lý phê duyệt trước khi vận hành thực tế."}
    </p>
  </div>
  <article className={"bg-surface border border-border rounded-xl p-8 flex flex-col gap-5"}>
    <div>
      <h1 className={"font-headline text-headline-md text-on-surface"}>
        {"Chính sách bảo mật dữ liệu TripMate AI"}
      </h1>
      <p className={"font-mono text-label-md text-on-surface-muted mt-1"}>
        {"Phiên bản nháp · Cập nhật gần nhất: 10/12/2026"}
      </p>
    </div>
    <section className={"flex flex-col gap-2"}>
      <h2 className={"font-title text-title-lg"}>
        {"1. Dữ liệu thu thập"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Chúng tôi thu thập thông tin tài khoản (họ tên, email), hồ sơ sở thích du lịch bạn tự cung cấp và dữ liệu lịch trình/chi tiêu trong các chuyến đi bạn tạo để vận hành dịch vụ."}
      </p>
    </section>
    <section className={"flex flex-col gap-2"}>
      <h2 className={"font-title text-title-lg"}>
        {"2. Quyền riêng tư chuyến đi"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Mặc định mọi chuyến đi và bảng chia tiền nhóm ở chế độ riêng tư, chỉ thành viên được mời mới có quyền xem hoặc chỉnh sửa. Lịch trình chỉ hiển thị công khai khi bạn chủ động nhấn \"Xuất bản lên Cộng đồng\"."}
      </p>
    </section>
    <section className={"flex flex-col gap-2"}>
      <h2 className={"font-title text-title-lg"}>
        {"3. Phân tích lưu lượng và hành vi sử dụng (Web Analytics)"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"TripMate AI sử dụng Vercel Web Analytics, thống kê nghiệp vụ nội bộ (Product Analytics) và tùy chọn Google Analytics 4 trên môi trường production để đo lường hiệu năng và cải thiện trải nghiệm. Hệ thống không gửi họ tên, email, số điện thoại, dữ liệu tài chính hay nội dung lịch trình cá nhân sang bất kỳ dịch vụ phân tích bên ngoài nào; sự kiện nội bộ không lưu địa chỉ IP hay session token và tự động dọn dẹp sau 180 ngày."}
      </p>
    </section>
    <section className={"flex flex-col gap-2"}>
      <h2 className={"font-title text-title-lg"}>
        {"4. Liên hệ về dữ liệu cá nhân"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Mọi yêu cầu hỗ trợ về dữ liệu tài khoản có thể gửi về hello@tripmate.vn."}
      </p>
    </section>
  </article>
</main>



    </div>
  );
}
