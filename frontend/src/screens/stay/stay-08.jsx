import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"stay-08"}>



<main className={"flex-1 max-w-[960px] w-full mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg"}>
  <section className={"bg-surface border border-border rounded-xl overflow-hidden"}>
    <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"LengKeng Homestay"} className={"w-full h-56 object-cover"} loading={"lazy"} decoding={"async"} />
    <div className={"p-gutter-lg flex flex-col gap-4"}>
      <div className={"flex flex-wrap items-center justify-between gap-2"}>
        <div>
          <span className={"px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
            {"Đã lưu từ Booking.com"}
          </span>
          <h1 className={"font-headline text-headline-sm text-on-surface mt-1.5"}>
            {"LengKeng Homestay Đồi Thông"}
          </h1>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"57/4 Hoàng Hoa Thám, Phường 3, TP. Đà Lạt"}
          </p>
        </div>
        <p className={"font-mono text-headline-sm text-primary tabular-nums"}>
          {"3.600.000₫"}
        </p>
      </div>
      <div className={"grid grid-cols-1 sm:grid-cols-3 gap-3"}>
        <div className={"p-3 rounded-lg bg-background border border-border"}>
          <p className={"font-label text-label-sm text-on-surface-muted"}>
            {"Nhận phòng"}
          </p>
          <p className={"font-mono text-mono-md text-on-surface tabular-nums mt-0.5"}>
            {"18/12/2026 • 14:00"}
          </p>
        </div>
        <div className={"p-3 rounded-lg bg-background border border-border"}>
          <p className={"font-label text-label-sm text-on-surface-muted"}>
            {"Trả phòng"}
          </p>
          <p className={"font-mono text-mono-md text-on-surface tabular-nums mt-0.5"}>
            {"21/12/2026 • 12:00"}
          </p>
        </div>
        <div className={"p-3 rounded-lg bg-background border border-border"}>
          <p className={"font-label text-label-sm text-on-surface-muted"}>
            {"Mã đặt phòng đối tác"}
          </p>
          <p className={"font-mono text-mono-md text-on-surface mt-0.5"}>
            {"BK-48291042"}
          </p>
        </div>
      </div>
      <div className={"flex flex-wrap items-center gap-3 pt-2"}>
        <Link href={"/budget"} className={"px-4 py-2.5 rounded-md bg-secondary text-on-secondary font-label text-label-md"}>
          {"Đã đồng bộ vào Ngân sách"}
        </Link>
        <Link href={"/itinerary"} className={"px-4 py-2.5 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"}>
          {"Xem trên Lịch trình"}
        </Link>
      </div>
    </div>
  </section>
</main>

    </div>
  );
}
