import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"mob-17"}>

<header className={"sticky top-0 z-20 h-14 bg-surface border-b border-border px-4 flex items-center justify-between"}>
  <Link href={"/screens/mob-13"} aria-label={"Quay lại"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center"}>
    <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
      {"arrow_back"}
    </span>
  </Link>
  <h1 className={"font-title text-title-md"}>
    {"Lưu trú đã đặt"}
  </h1>
  <Link href={"/screens/mob-06"} className={"font-label text-label-sm text-primary"}>
    {"Tìm thêm"}
  </Link>
</header>

<main className={"flex-1 p-4 flex flex-col gap-4 pb-24"}>
  <section className={"bg-surface border border-border rounded-xl p-4 flex items-center justify-between"}>
    <div>
      <span className={"font-label text-label-sm text-on-surface-muted"}>
        {"Tổng chi phí lưu trú (3 đêm)"}
      </span>
      <p className={"font-headline text-headline-sm font-mono tabular-nums mt-0.5"}>
        {"4.350.000₫"}
      </p>
    </div>
    <span className={"px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
      {"Đã xác nhận"}
    </span>
  </section>
  <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
    <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Ana Mandara Villas Dalat"} className={"w-full h-40 object-cover"} loading={"lazy"} decoding={"async"} />
    <div className={"p-4 flex flex-col gap-2.5"}>
      <div className={"flex items-center justify-between"}>
        <span className={"px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm"}>
          {"Booking.com"}
        </span>
        <span className={"font-mono text-label-sm text-on-surface-muted tabular-nums"}>
          {"Mã: BK-88412"}
        </span>
      </div>
      <h2 className={"font-title text-title-lg"}>
        {"Ana Mandara Villas Dalat Resort"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Đường Lê Lai, Phường 5, Đà Lạt · 2 phòng Deluxe"}
      </p>
      <div className={"grid grid-cols-2 gap-2 pt-2 border-t border-border font-mono text-label-sm tabular-nums"}>
        <div>
          <span className={"text-on-surface-muted block font-label"}>
            {"Nhận phòng"}
          </span>
          <span className={"text-on-surface"}>
            {"20/12 · 14:00"}
          </span>
        </div>
        <div>
          <span className={"text-on-surface-muted block font-label"}>
            {"Trả phòng"}
          </span>
          <span className={"text-on-surface"}>
            {"23/12 · 12:00"}
          </span>
        </div>
      </div>
      <div className={"flex gap-2 pt-2"}>
        <Link href={"/screens/mob-05"} className={"flex-1 py-2.5 rounded-md border border-border text-center font-label text-label-md"}>
          {"Xem bản đồ"}
        </Link>
        <Link href={"/screens/mob-20"} className={"flex-1 py-2.5 rounded-md bg-secondary text-on-secondary text-center font-label text-label-md"}>
          {"Chia tiền phòng"}
        </Link>
      </div>
    </div>
  </article>
  <section className={"bg-surface border border-border rounded-xl p-3.5 flex items-start gap-2.5"}>
    <span className={"material-symbols-outlined text-[18px] text-primary mt-0.5"} aria-hidden={"true"}>
      {"info"}
    </span>
    <p className={"font-body text-body-md text-on-surface-muted"}>
      {"TripMate lưu thông tin đặt phòng từ đối tác ngoài (Booking.com, Agoda, Traveloka) để đồng bộ lịch trình và chia chi phí nhóm."}
    </p>
  </section>
</main>

<div className={"sticky bottom-0 bg-surface border-t border-border p-3"}>
  <Link href={"/screens/mob-06"} className={"block w-full py-3 rounded-md bg-primary text-on-primary font-label text-label-lg text-center"}>
    {"+ Lưu thêm chỗ ở mới"}
  </Link>
</div>

    </div>
  );
}
