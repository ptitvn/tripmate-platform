import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"mob-19"}>

<header className={"sticky top-0 z-20 h-14 bg-surface border-b border-border px-4 flex items-center justify-between"}>
  <Link href={"/screens/mob-13"} aria-label={"Quay lại"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center"}>
    <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
      {"arrow_back"}
    </span>
  </Link>
  <h1 className={"font-title text-title-md"}>
    {"Ngân sách & Chi tiêu"}
  </h1>
  <Link href={"/screens/mob-22"} className={"font-label text-label-sm text-primary"}>
    {"Quyết toán"}
  </Link>
</header>

<main className={"flex-1 p-4 flex flex-col gap-4 pb-24"}>
  <section className={"bg-surface border border-border rounded-xl p-4 flex flex-col gap-3"}>
    <div className={"flex items-center justify-between"}>
      <span className={"font-label text-label-sm text-on-surface-muted"}>
        {"Đã chi / Ngân sách nhóm"}
      </span>
      <span className={"font-mono text-label-sm text-primary tabular-nums"}>
        {"62%"}
      </span>
    </div>
    <div className={"flex items-baseline gap-1.5"}>
      <span className={"font-headline text-headline-md font-mono tabular-nums"}>
        {"8.680.000₫"}
      </span>
      <span className={"font-mono text-body-md text-on-surface-muted tabular-nums"}>
        {"/ 14.000.000₫"}
      </span>
    </div>
    <div className={"w-full h-2.5 rounded-full bg-background overflow-hidden"}>
      <div className={"h-full bg-primary rounded-full"} style={{"width": "62%"}}></div>
    </div>
    <div className={"grid grid-cols-2 gap-2 pt-1"}>
      <Link href={"/screens/mob-21"} className={"py-2 rounded-md bg-secondary text-on-secondary font-label text-label-md text-center"}>
        {"Chia tiền nhóm"}
      </Link>
      <Link href={"/screens/mob-22"} className={"py-2 rounded-md border border-border font-label text-label-md text-center"}>
        {"Xem công nợ"}
      </Link>
    </div>
  </section>
  <section className={"flex flex-col gap-2.5"}>
    <h2 className={"font-title text-title-md"}>
      {"Khoản chi gần đây"}
    </h2>
    <article className={"bg-surface border border-border rounded-xl p-3.5 flex items-center justify-between gap-3"}>
      <div>
        <h3 className={"font-title text-title-md"}>
          {"Đặt phòng Ana Mandara"}
        </h3>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Minh Anh trả · Chia đều 4 người"}
        </p>
      </div>
      <span className={"font-mono text-title-md text-on-surface tabular-nums shrink-0"}>
        {"4.350.000₫"}
      </span>
    </article>
    <article className={"bg-surface border border-border rounded-xl p-3.5 flex items-center justify-between gap-3"}>
      <div>
        <h3 className={"font-title text-title-md"}>
          {"Thuê xe máy 3 ngày"}
        </h3>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Quốc Bảo trả · Chia đều 4 người"}
        </p>
      </div>
      <span className={"font-mono text-title-md text-on-surface tabular-nums shrink-0"}>
        {"1.080.000₫"}
      </span>
    </article>
    <article className={"bg-surface border border-border rounded-xl p-3.5 flex items-center justify-between gap-3"}>
      <div>
        <h3 className={"font-title text-title-md"}>
          {"Lẩu gà lá é Tao Ngộ"}
        </h3>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Thảo Nhi trả · Chia đều 4 người"}
        </p>
      </div>
      <span className={"font-mono text-title-md text-on-surface tabular-nums shrink-0"}>
        {"450.000₫"}
      </span>
    </article>
  </section>
</main>

<div className={"sticky bottom-0 bg-surface border-t border-border p-3"}>
  <Link href={"/screens/mob-20"} className={"block w-full py-3 rounded-md bg-primary text-on-primary font-label text-label-lg text-center"}>
    {"+ Thêm khoản chi mới"}
  </Link>
</div>

    </div>
  );
}
