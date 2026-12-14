import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"mob-06"}>

<header className={"sticky top-0 z-20 h-14 bg-surface border-b border-border px-4 flex items-center justify-between"}>
  <Link href={"/screens/mob-10"} aria-label={"Quay lại"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center"}>
    <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
      {"arrow_back"}
    </span>
  </Link>
  <span className={"font-title text-title-md"}>
    {"Tìm chỗ ở"}
  </span>
  <Link href={"/screens/mob-05"} className={"font-label text-label-sm text-primary"}>
    {"Bản đồ"}
  </Link>
</header>

<main className={"flex-1 p-4 flex flex-col gap-4"}>
  <section className={"bg-surface border border-border rounded-xl p-3.5 flex flex-col gap-2.5"}>
    <input type={"text"} aria-label={"Điểm đến chỗ ở"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} defaultValue={"Đà Lạt • 20/12 – 23/12 • 4 khách"} />
    <button type={"button"} className={"w-full py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
      {"Tìm phòng qua đối tác"}
    </button>
  </section>
  <div className={"p-3 rounded-lg bg-secondary text-on-secondary font-body text-body-md"}>
    {"\n      TripMate kết nối bạn với Booking.com, Agoda và Traveloka để so sánh giá và đặt phòng trực tiếp.\n    "}
  </div>
  <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
    <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Ana Mandara Villas Dalat"} className={"w-full h-40 object-cover"} loading={"lazy"} decoding={"async"} />
    <div className={"p-3.5 flex flex-col gap-2"}>
      <div className={"flex items-start justify-between gap-2"}>
        <h2 className={"font-title text-title-md text-on-surface"}>
          {"Ana Mandara Villas Dalat Resort"}
        </h2>
        <span className={"font-mono text-label-sm text-accent-text shrink-0"}>
          {"9.1/10"}
        </span>
      </div>
      <span className={"font-mono text-title-md text-primary tabular-nums"}>
        {"2.150.000₫ / đêm"}
      </span>
      <Link href={"/screens/stay-04"} className={"w-full py-2.5 rounded-md bg-primary text-on-primary text-center font-label text-label-md"}>
        {"Chọn nền tảng đặt phòng →"}
      </Link>
    </div>
  </article>
</main>

    </div>
  );
}
