import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"stay-04"}>



<main className={"flex-1 max-w-[960px] w-full mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg"}>
  <div>
    <h1 className={"font-headline text-headline-md text-on-surface"}>
      {"Chọn nền tảng để kiểm tra & đặt phòng"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
      {"Chỗ ở: "}
      <strong className={"text-on-surface"}>
        {"LengKeng Homestay Đồi Thông"}
      </strong>
      {" • 18/12 – 21/12/2026 (4 người lớn, 2 phòng)"}
    </p>
  </div>
  <div className={"p-gutter-md rounded-xl bg-secondary border border-border flex items-start gap-3"}>
    <span className={"material-symbols-outlined text-[20px] text-primary shrink-0 mt-0.5"} aria-hidden={"true"}>
      {"verified_user"}
    </span>
    <p className={"font-body text-body-md text-on-secondary"}>
      {"TripMate AI không trực tiếp bán phòng. Tình trạng phòng trống, giá cập nhật, thanh toán và chính sách huỷ phòng do nền tảng đối tác xử lý hoàn toàn."}
    </p>
  </div>
  <div className={"grid grid-cols-1 md:grid-cols-3 gap-gutter-lg"}>
    <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col justify-between gap-4"}>
      <div>
        <span className={"px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
          {"Đối tác toàn cầu"}
        </span>
        <h2 className={"font-title text-title-lg text-on-surface mt-2"}>
          {"Booking.com"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
          {"Kiểm tra phòng trống thực tế và các lựa chọn huỷ miễn phí trực tiếp trên Booking.com."}
        </p>
      </div>
      <Link href={"/screens/stay-05"} className={"inline-flex items-center justify-center gap-1.5 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"}>
        <span>
          {"Mở Booking.com"}
        </span>
        <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
          {"open_in_new"}
        </span>
      </Link>
    </article>
    <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col justify-between gap-4"}>
      <div>
        <span className={"px-2.5 py-1 rounded-full bg-background border border-border text-on-surface-muted font-label text-label-sm"}>
          {"Phổ biến tại Châu Á"}
        </span>
        <h2 className={"font-title text-title-lg text-on-surface mt-2"}>
          {"Agoda"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
          {"Xem hạng phòng và ưu đãi thành viên trực tiếp trên trang Agoda."}
        </p>
      </div>
      <Link href={"/screens/stay-05"} className={"inline-flex items-center justify-center gap-1.5 py-2.5 rounded-md border border-border bg-surface text-on-surface hover:bg-background font-label text-label-md"}>
        <span>
          {"Mở Agoda"}
        </span>
        <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
          {"open_in_new"}
        </span>
      </Link>
    </article>
    <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col justify-between gap-4"}>
      <div>
        <span className={"px-2.5 py-1 rounded-full bg-background border border-border text-on-surface-muted font-label text-label-sm"}>
          {"Hỗ trợ tiếng Việt"}
        </span>
        <h2 className={"font-title text-title-lg text-on-surface mt-2"}>
          {"Traveloka"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
          {"Tìm phòng và thanh toán nội địa trực tiếp trên nền tảng Traveloka."}
        </p>
      </div>
      <Link href={"/screens/stay-05"} className={"inline-flex items-center justify-center gap-1.5 py-2.5 rounded-md border border-border bg-surface text-on-surface hover:bg-background font-label text-label-md"}>
        <span>
          {"Mở Traveloka"}
        </span>
        <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
          {"open_in_new"}
        </span>
      </Link>
    </article>
  </div>
</main>

    </div>
  );
}
