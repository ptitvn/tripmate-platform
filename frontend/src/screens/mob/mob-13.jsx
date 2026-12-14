import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"mob-13"}>

<header className={"sticky top-0 z-20 h-14 bg-surface border-b border-border px-4 flex items-center justify-between"}>
  <Link href={"/screens/mob-11"} aria-label={"Quay lại"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center"}>
    <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
      {"arrow_back"}
    </span>
  </Link>
  <span className={"font-title text-title-md truncate px-2"}>
    {"Đà Lạt Săn Mây 4N3Đ"}
  </span>
  <Link href={"/screens/mob-18"} aria-label={"Thành viên"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center"}>
    <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
      {"group"}
    </span>
  </Link>
</header>

<main className={"flex-1 flex flex-col gap-4 pb-8"}>
  <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đà Lạt"} className={"w-full h-36 object-cover"} loading={"lazy"} decoding={"async"} />
  <nav aria-label={"Điều hướng chuyến đi"} className={"px-4 flex gap-2 overflow-x-auto pb-1"}>
    <Link href={"/screens/mob-13"} className={"px-3 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-sm shrink-0"}>
      {"Tổng quan"}
    </Link>
    <Link href={"/screens/mob-14"} className={"px-3 py-1.5 rounded-full bg-surface border border-border font-label text-label-sm shrink-0"}>
      {"Lịch trình"}
    </Link>
    <Link href={"/screens/mob-17"} className={"px-3 py-1.5 rounded-full bg-surface border border-border font-label text-label-sm shrink-0"}>
      {"Chỗ ở"}
    </Link>
    <Link href={"/screens/mob-19"} className={"px-3 py-1.5 rounded-full bg-surface border border-border font-label text-label-sm shrink-0"}>
      {"Ngân sách"}
    </Link>
    <Link href={"/screens/mob-23"} className={"px-3 py-1.5 rounded-full bg-surface border border-border font-label text-label-sm shrink-0"}>
      {"Checklist"}
    </Link>
  </nav>
  <section className={"px-4 grid grid-cols-2 gap-3"}>
    <div className={"bg-surface border border-border rounded-xl p-3.5"}>
      <span className={"font-label text-label-sm text-on-surface-muted block"}>
        {"Ngày đi"}
      </span>
      <span className={"font-mono text-title-md"}>
        {"20/12 – 23/12"}
      </span>
    </div>
    <div className={"bg-surface border border-border rounded-xl p-3.5"}>
      <span className={"font-label text-label-sm text-on-surface-muted block"}>
        {"Ngân sách"}
      </span>
      <span className={"font-mono text-title-md text-primary"}>
        {"12.000.000₫"}
      </span>
    </div>
  </section>
  <section className={"px-4 flex flex-col gap-2.5"}>
    <h2 className={"font-title text-title-lg"}>
      {"Truy cập nhanh"}
    </h2>
    <Link href={"/screens/mob-14"} className={"bg-surface border border-border rounded-xl p-3.5 flex items-center justify-between"}>
      <span className={"font-title text-title-md"}>
        {"Xem lịch trình 4 ngày (14 điểm)"}
      </span>
      <span className={"material-symbols-outlined text-primary"} aria-hidden={"true"}>
        {"chevron_right"}
      </span>
    </Link>
    <Link href={"/screens/mob-19"} className={"bg-surface border border-border rounded-xl p-3.5 flex items-center justify-between"}>
      <span className={"font-title text-title-md"}>
        {"Ngân sách & Chia tiền nhóm"}
      </span>
      <span className={"material-symbols-outlined text-primary"} aria-hidden={"true"}>
        {"chevron_right"}
      </span>
    </Link>
    <Link href={"/screens/mob-23"} className={"bg-surface border border-border rounded-xl p-3.5 flex items-center justify-between"}>
      <span className={"font-title text-title-md"}>
        {"Danh sách chuẩn bị (14/20)"}
      </span>
      <span className={"material-symbols-outlined text-primary"} aria-hidden={"true"}>
        {"chevron_right"}
      </span>
    </Link>
  </section>
</main>

    </div>
  );
}
