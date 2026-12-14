import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"tab-03"}>

<header className={"sticky top-0 z-20 h-16 bg-surface border-b border-border px-6 flex items-center justify-between"}>
  <div className={"flex items-center gap-3"}>
    <Link href={"/screens/tab-01"} aria-label={"Quay lại"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center"}>
      <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
        {"arrow_back"}
      </span>
    </Link>
    <div>
      <h1 className={"font-title text-title-md"}>
        {"Đà Lạt Mùa Đông 4N3Đ"}
      </h1>
      <span className={"font-mono text-label-sm text-on-surface-muted tabular-nums"}>
        {"20/12 – 23/12 · 4 thành viên"}
      </span>
    </div>
  </div>
  <div className={"flex gap-2"}>
    <Link href={"/screens/tab-02"} className={"px-3.5 py-2 rounded-md border border-border font-label text-label-md"}>
      {"Xem bản đồ"}
    </Link>
    <button type={"button"} className={"px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
      {"+ Thêm hoạt động"}
    </button>
  </div>
</header>

<main className={"flex-1 p-6 grid grid-cols-12 gap-6"}>
  <aside className={"col-span-4 flex flex-col gap-2"}>
    <button type={"button"} className={"p-3.5 rounded-xl bg-primary text-on-primary text-left"} data-demo-action={"placeholder"}>
      <span className={"font-title text-title-md block"}>
        {"Ngày 1 · 20/12"}
      </span>
      <span className={"font-label text-label-sm"}>
        {"4 hoạt động · Săn mây Cầu Đất"}
      </span>
    </button>
    <button type={"button"} className={"p-3.5 rounded-xl bg-surface border border-border text-left"} data-demo-action={"placeholder"}>
      <span className={"font-title text-title-md block"}>
        {"Ngày 2 · 21/12"}
      </span>
      <span className={"font-label text-label-sm text-on-surface-muted"}>
        {"5 hoạt động · Hồ Tuyền Lâm"}
      </span>
    </button>
    <button type={"button"} className={"p-3.5 rounded-xl bg-surface border border-border text-left"} data-demo-action={"placeholder"}>
      <span className={"font-title text-title-md block"}>
        {"Ngày 3 · 22/12"}
      </span>
      <span className={"font-label text-label-sm text-on-surface-muted"}>
        {"3 hoạt động · Thác Datanla"}
      </span>
    </button>
    <button type={"button"} className={"p-3.5 rounded-xl bg-surface border border-border text-left"} data-demo-action={"placeholder"}>
      <span className={"font-title text-title-md block"}>
        {"Ngày 4 · 23/12"}
      </span>
      <span className={"font-label text-label-sm text-on-surface-muted"}>
        {"2 hoạt động · Chợ Đà Lạt"}
      </span>
    </button>
  </aside>
  <section className={"col-span-8 flex flex-col gap-3"}>
    <article className={"bg-surface border border-border rounded-xl p-4 flex flex-col gap-1.5"}>
      <div className={"flex justify-between font-mono text-label-sm text-primary tabular-nums"}>
        <span>
          {"06:30 – 08:30"}
        </span>
        <span>
          {"2 giờ"}
        </span>
      </div>
      <h2 className={"font-title text-title-lg"}>
        {"Đồi chè Cầu Đất Farm"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Săn mây sáng sớm, uống cà phê tại quán container."}
      </p>
    </article>
    <article className={"bg-surface border border-border rounded-xl p-4 flex flex-col gap-1.5"}>
      <div className={"flex justify-between font-mono text-label-sm text-primary tabular-nums"}>
        <span>
          {"12:00 – 13:30"}
        </span>
        <span>
          {"1.5 giờ"}
        </span>
      </div>
      <h2 className={"font-title text-title-lg"}>
        {"Lẩu gà lá é Tao Ngộ"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Ước tính: 450.000₫ / nhóm 4 người."}
      </p>
    </article>
    <article className={"bg-surface border border-border rounded-xl p-4 flex flex-col gap-1.5"}>
      <div className={"flex justify-between font-mono text-label-sm text-primary tabular-nums"}>
        <span>
          {"15:30 – 17:30"}
        </span>
        <span>
          {"2 giờ"}
        </span>
      </div>
      <h2 className={"font-title text-title-lg"}>
        {"Tiệm Cà Phê Túi Mơ To"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Ngắm hoàng hôn thung lũng đèn lồng."}
      </p>
    </article>
  </section>
</main>

    </div>
  );
}
