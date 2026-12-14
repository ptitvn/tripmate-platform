import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"pub-help"}>



<main className={"flex-1 max-w-[1120px] w-full mx-auto px-gutter-md lg:px-gutter-lg py-12 flex flex-col gap-10"}>
  <section className={"bg-primary-container border border-primary/20 rounded-xl p-8 text-center flex flex-col items-center gap-4"}>
    <h1 className={"font-headline text-headline-lg-mobile lg:text-headline-lg text-on-primary-container"}>
      {"Trung tâm trợ giúp TripMate AI"}
    </h1>
    <p className={"font-body text-body-lg text-on-primary-container max-w-2xl"}>
      {"Tìm nhanh hướng dẫn sử dụng AI Travel Planner, quản lý chi tiêu nhóm, đặt chỗ qua đối tác và thanh toán VietQR."}
    </p>
    <form className={"w-full max-w-xl flex gap-2 mt-2"} data-next-route={"/search"}>
      <input type={"search"} aria-label={"Tìm kiếm câu hỏi"} placeholder={"Nhập từ khóa: AI credit, VietQR, chia tiền nhóm..."} className={"flex-1 rounded-lg border border-border bg-surface px-4 py-3 font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} />
      <button type={"submit"} className={"px-5 py-3 rounded-lg bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg shrink-0"}>
        {"Tìm kiếm"}
      </button>
    </form>
  </section>
  <section className={"grid grid-cols-1 md:grid-cols-3 gap-5"}>
    <article className={"bg-surface border border-border rounded-xl p-5 flex flex-col gap-2"}>
      <span className={"material-symbols-outlined text-primary text-[24px]"} aria-hidden={"true"}>
        {"auto_awesome"}
      </span>
      <h2 className={"font-title text-title-lg"}>
        {"AI Travel Planner & Credits"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Cách tính credit khi tạo 3 phương án và chỉnh sửa thủ công hoàn toàn miễn phí."}
      </p>
    </article>
    <article className={"bg-surface border border-border rounded-xl p-5 flex flex-col gap-2"}>
      <span className={"material-symbols-outlined text-primary text-[24px]"} aria-hidden={"true"}>
        {"hotel"}
      </span>
      <h2 className={"font-title text-title-lg"}>
        {"Đặt phòng qua đối tác"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"TripMate AI chuyển hướng sang Booking.com, Agoda, Traveloka để bạn kiểm tra giá và phòng trống thực tế."}
      </p>
    </article>
    <article className={"bg-surface border border-border rounded-xl p-5 flex flex-col gap-2"}>
      <span className={"material-symbols-outlined text-primary text-[24px]"} aria-hidden={"true"}>
        {"qr_code_2"}
      </span>
      <h2 className={"font-title text-title-lg"}>
        {"Thanh toán VietQR & Gói dịch vụ"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Hướng dẫn thanh toán gói Trip Pass, Premium và kiểm tra lịch sử giao dịch."}
      </p>
    </article>
  </section>
  <section className={"bg-surface border border-border rounded-xl p-6 flex flex-col gap-4"}>
    <h2 className={"font-title text-title-lg"}>
      {"Câu hỏi phổ biến"}
    </h2>
    <div className={"divide-y divide-border"}>
      <div className={"py-4"}>
        <h3 className={"font-title text-title-md"}>
          {"Điền bảng câu hỏi sở thích AI có tốn credit không?"}
        </h3>
        <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
          {"Không. Việc thu thập thông tin sở thích, chỉnh sửa thủ công và lưu chuyến đi đều hoàn toàn miễn phí (0 credit)."}
        </p>
      </div>
      <div className={"py-4"}>
        <h3 className={"font-title text-title-md"}>
          {"Tôi có thể chia sẻ chuyến đi cho bạn bè không có tài khoản không?"}
        </h3>
        <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
          {"Bạn có thể xuất liên kết xem công khai, nhưng để chỉnh sửa lịch trình hoặc tham gia chia tiền nhóm, thành viên cần đăng nhập TripMate AI."}
        </p>
      </div>
    </div>
    <div className={"pt-2"}>
      <Link href={"/contact"} className={"inline-flex items-center gap-2 font-label text-label-lg text-primary hover:underline"}>
        {"Chưa tìm thấy câu trả lời? Liên hệ đội ngũ hỗ trợ →"}
      </Link>
    </div>
  </section>
</main>



    </div>
  );
}
