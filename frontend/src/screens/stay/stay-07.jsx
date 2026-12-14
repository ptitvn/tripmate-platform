import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"stay-07"}>



<main className={"flex-1 max-w-[1040px] w-full mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg"}>
  <div>
    <h1 className={"font-headline text-headline-md text-on-surface"}>
      {"Chỗ ở đã lưu cho Đà Lạt 4N3Đ"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
      {"Quản lý mã đặt phòng, ngày nhận/trả và chi phí lưu trú của cả nhóm."}
    </p>
  </div>
  <div className={"flex flex-col gap-4"}>
    <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col md:flex-row gap-4 items-start"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"LengKeng Homestay"} className={"w-full md:w-56 h-40 rounded-lg object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
      <div className={"flex-1 flex flex-col gap-2"}>
        <div className={"flex flex-wrap items-center justify-between gap-2"}>
          <span className={"px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
            {"Đã lưu từ Booking.com"}
          </span>
          <span className={"font-mono text-mono-md text-primary tabular-nums"}>
            {"3.600.000₫ (3 đêm)"}
          </span>
        </div>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"LengKeng Homestay Đồi Thông"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Nhận: 18/12 (14:00) • Trả: 21/12 (12:00) • Mã đặt phòng: "}
          <span className={"font-mono text-on-surface"}>
            {"BK-48291042"}
          </span>
        </p>
        <div className={"flex flex-wrap items-center gap-2 pt-2"}>
          <Link href={"/screens/stay-08"} className={"px-3.5 py-2 rounded-md bg-secondary text-on-secondary font-label text-label-md"}>
            {"Xem chi tiết"}
          </Link>
          <Link href={"/screens/stay-09"} className={"px-3.5 py-2 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"}>
            {"Chỉnh sửa"}
          </Link>
          <Link href={"/screens/fin-04"} className={"px-3.5 py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"}>
            {"+ Thêm vào ngân sách"}
          </Link>
        </div>
      </div>
    </article>
  </div>
</main>

    </div>
  );
}
