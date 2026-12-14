
export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"pub-terms"}>
<main className={"flex-1 max-w-[880px] w-full mx-auto px-gutter-md lg:px-gutter-lg py-12 flex flex-col gap-6"}>
  <div className={"bg-warning-container border border-warning/40 rounded-xl p-4 flex items-start gap-3 text-on-warning-container"}>
    <span className={"material-symbols-outlined text-[20px] shrink-0 mt-0.5"} aria-hidden={"true"}>
      {"edit_document"}
    </span>
    <p className={"font-body text-body-md"}>
      <strong>
        {"Bản nháp tham khảo:"}
      </strong>
      {" Nội dung Điều khoản sử dụng dưới đây là văn bản mẫu phục vụ thiết kế giao diện và cần được bộ phận pháp lý rà soát trước khi phát hành chính thức."}
    </p>
  </div>
  <article className={"bg-surface border border-border rounded-xl p-8 flex flex-col gap-5"}>
    <div>
      <h1 className={"font-headline text-headline-md text-on-surface"}>
        {"Điều khoản sử dụng dịch vụ TripMate AI"}
      </h1>
      <p className={"font-mono text-label-md text-on-surface-muted mt-1"}>
        {"Phiên bản nháp · Cập nhật gần nhất: 10/12/2026"}
      </p>
    </div>
    <section className={"flex flex-col gap-2"}>
      <h2 className={"font-title text-title-lg"}>
        {"1. Phạm vi dịch vụ"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"TripMate AI cung cấp công cụ lập kế hoạch du lịch, đề xuất lịch trình bằng AI, quản lý chi tiêu nhóm và chuyển hướng tìm kiếm chỗ ở sang các đối tác bên thứ ba (Booking.com, Agoda, Traveloka). TripMate AI không trực tiếp bán phòng khách sạn hay vé máy bay."}
      </p>
    </section>
    <section className={"flex flex-col gap-2"}>
      <h2 className={"font-title text-title-lg"}>
        {"2. Tài khoản & Bảo mật truy cập"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Người dùng cần đăng nhập để truy cập dữ liệu chuyến đi cá nhân, quản lý ngân sách nhóm và sử dụng AI Travel Planner. Bạn chịu trách nhiệm bảo mật thông tin đăng nhập của mình."}
      </p>
    </section>
    <section className={"flex flex-col gap-2"}>
      <h2 className={"font-title text-title-lg"}>
        {"3. Gợi ý AI & Chi phí ước tính"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Mọi lịch trình, giờ mở cửa và chi phí do AI đề xuất chỉ mang tính tham khảo ước tính. Người dùng nên kiểm tra lại thông tin thực tế tại điểm đến hoặc trên nền tảng đặt phòng đối tác trước khi thanh toán."}
      </p>
    </section>
  </article>
</main>



    </div>
  );
}
